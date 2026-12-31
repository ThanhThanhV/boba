const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '../js', name), 'utf8');
const game = read('game.js');

// Exercise the game's own lifecycle and UI functions without starting the renderer.
function setup(blocked = false) {
  const calls = [];
  const buttons = { btnDoubleCoinsAd: { style: {} }, btnSponsorAd: { style: {} } };
  const document = {
    hidden: false, modal: false,
    querySelector: selector => selector === '.modal-overlay.open' && document.modal,
    getElementById: id => buttons[id]
  };
  const PokiSDK = {
    async init() { calls.push('init'); if (blocked) throw Error('blocked'); },
    gameLoadingFinished() { calls.push('loaded'); },
    gameplayStart() { calls.push('start'); },
    gameplayStop() { calls.push('stop'); },
    async commercialBreak() { calls.push('commercial'); },
    async rewardedBreak() { calls.push('rewarded'); return true; }
  };
  const context = vm.createContext({
    window: { PokiSDK }, document, ready: true, onStartScreen: false, adBusy: false,
    isSessionActive: () => true, profile: { day: 1 }, doubleAdClaimed: false
  });
  require('./vi-context.cjs')(context);
  vm.runInContext(read('sdk.js'), context);
  for (const name of ['syncGameplay', 'syncRewardButtons']) {
    const start = game.indexOf('  function ' + name + '(');
    assert.ok(start >= 0);
    vm.runInContext(game.slice(start, game.indexOf('\n  }', start) + 4), context);
  }
  return { calls, sdk: context.window.GameSDK, document, context, buttons, PokiSDK };
}

test('Poki loads once and restores active gameplay after either break', async () => {
  const { sdk, calls } = setup();
  assert.equal(await sdk.init(), 'poki');
  sdk.gameLoadingFinished();
  sdk.gameLoadingFinished();
  sdk.gameplayStart();
  sdk.gameplayStart();
  await sdk.showCommercialBreak();
  assert.equal(await sdk.showRewardedAd(), true);
  sdk.gameplayStop();
  sdk.gameplayStop();
  assert.deepEqual(calls, ['init', 'loaded', 'start', 'stop', 'commercial', 'start', 'stop', 'rewarded', 'start', 'stop']);
});

test('menu ads never start gameplay and Poki has no client cooldown', async () => {
  const { sdk, calls } = setup();
  await sdk.init();
  await sdk.showCommercialBreak();
  await sdk.showCommercialBreak();
  await sdk.showRewardedAd();
  assert.deepEqual(calls, ['init', 'commercial', 'commercial', 'rewarded']);
});

test('modal and tab visibility pause once and resume only when both clear', async () => {
  const { sdk, calls, document, context } = setup();
  await sdk.init();
  function frames() { context.syncGameplay(); context.syncGameplay(); }
  frames();
  document.modal = true;
  frames();
  document.modal = false;
  frames();
  assert.deepEqual(calls, ['init', 'start', 'stop', 'start']);
  document.hidden = true;
  frames();
  document.modal = true;
  document.hidden = false;
  frames();
  await sdk.showRewardedAd();
  document.modal = false;
  frames();
  assert.deepEqual(calls.slice(4), ['stop', 'rewarded', 'start']);
});

test('failed init hides both rewards and cannot pay out', async () => {
  const { sdk, context, buttons, calls } = setup(true);
  await sdk.init();
  assert.equal(sdk.adBlocked, true);
  context.syncRewardButtons();
  for (const button of Object.values(buttons)) assert.equal(button.style.display, 'none');
  assert.equal(await sdk.showRewardedAd(), false);
  assert.deepEqual(calls, ['init']);
});

test('missing CDN script does not enable local mock rewards in the build', async () => {
  const { window } = require('./vi-context.cjs')();
  window.document = { querySelector: () => ({}) };
  vm.runInNewContext(read('sdk.js'), { window });
  assert.equal(await window.GameSDK.init(), 'poki');
  window.GameSDK.gameLoadingFinished();
  assert.equal(window.GameSDK.adBlocked, true);
  assert.equal(await window.GameSDK.showRewardedAd(), false);
});

test('rejected reward restores gameplay', async () => {
  const { sdk, calls, PokiSDK } = setup();
  await sdk.init();
  sdk.gameplayStart();
  PokiSDK.rewardedBreak = async () => { throw Error('offline'); };
  await assert.rejects(sdk.showRewardedAd(), /offline/);
  assert.deepEqual(calls, ['init', 'start', 'stop', 'start']);
});

test('alternate SDK keeps the three-minute commercial cooldown', async () => {
  let now = 0, count = 0;
  const SDK = { init() {}, ad: { requestAd(type, cb) { count++; cb.adFinished(); } } };
  const { window } = require('./vi-context.cjs')();
  window.CrazyGames = { SDK };
  vm.runInNewContext(read('sdk.js'), { window, Date: { now: () => now } });
  await window.GameSDK.init();
  for (now of [0, 179999, 180000]) await window.GameSDK.showCommercialBreak();
  assert.equal(count, 2);
});

test('master mute leaves first unlock lazy and suspends even without music', () => {
  const calls = [];
  const { window } = require('./vi-context.cjs')();
  window.AudioContext = class {
    constructor() { calls.push('create'); this.state = 'suspended'; }
    suspend() { calls.push('suspend'); }
    resume() { calls.push('resume'); }
  };
  const source = read('audio.js').replace('    setMasterMuted,', '    ensureCtx, setMasterMuted,');
  vm.runInNewContext(source, { window });
  const audio = window.BaristaAudio;
  audio.setMasterMuted(true);
  audio.setMasterMuted(false);
  assert.deepEqual(calls, []);
  audio.ensureCtx();
  audio.setMasterMuted(true);
  audio.setMasterMuted(false);
  assert.deepEqual(calls, ['create', 'resume', 'suspend', 'resume']);
});
