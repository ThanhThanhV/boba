const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '../js', name), 'utf8');
const game = read('game.js');

test('startup loads only owned jars, stocked trays, ice and unlocked portraits', () => {
  const urls = [];
  const profile = {
    stars: 0, ownedLiquids: ['coffee', 'milk', 'matcha'],
    toppingStock: { boba: 3, cream: 3, berry: 0, citrus: 0 }
  };
  const context = vm.createContext({
    window: {}, profile, preloadedImgs: new Map(),
    Image: class { set src(url) { urls.push(url.split('?')[0]); } }
  });
  vm.runInContext(read('recipes.js'), context);
  vm.runInContext(read('dock-art.js'), context);
  const { DockArt, BARISTA_DATA } = context.window;
  context.CUSTOMERS = BARISTA_DATA.CUSTOMERS;
  for (const name of ['getUnlockedCustomers', 'cacheImage', 'preloadCustomerExpressions']) {
    const start = game.indexOf('  function ' + name + '(');
    assert.ok(start >= 0);
    vm.runInContext(game.slice(start, game.indexOf('\n  }', start) + 4), context);
  }
  DockArt.preload(profile);
  context.preloadCustomerExpressions();
  assert.deepEqual(urls.sort(), [
    'jar_coffee', 'jar_milk', 'jar_matcha', 'tray_ice', 'tray_boba', 'tray_cream',
    'cust_cat', 'cust_bear', 'cust_fox', 'cust_bunny'
  ].map(name => 'assets/' + name + '.png').sort());

  profile.stars = 15;
  context.preloadCustomerExpressions();
  assert.equal(urls.at(-1), 'assets/cust_corgi.svg');
  for (const html of [
    DockArt.createLiquidDispenserHTML(BARISTA_DATA.LIQUIDS.strawberry),
    DockArt.createToppingTrayHTML(BARISTA_DATA.TOPPINGS.berry)
  ]) {
    const src = html.match(/src="([^"?]+)/)[1];
    assert.ok(fs.existsSync(path.join(__dirname, '..', src)), src);
  }
});

// Exercise the game's own lifecycle and UI functions without starting the renderer.
function setup(blocked = false) {
  const calls = [];
  const buttons = { btnDoubleCoinsAd: { style: {} }, btnSponsorAd: { style: {} }, btnReviveAd: { style: {} } };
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
    setTimeout, clearTimeout, window: { PokiSDK }, rotateQuery: { matches: false }, document, ready: true, onStartScreen: false, adBusy: false,
    isSessionActive: () => true, profile: { day: 6 }, doubleAdClaimed: false,
    gameMode: 'endless', endlessState: { lives: 0, active: false }, dayState: null,
    getDailyRent: () => 22
  });
  require('./vi-context.cjs')(context);
  vm.runInContext(read('sdk.js'), context);
  context.t = context.window.I18N.t;
  for (const name of ['syncGameplay', 'sponsorReward', 'canRevive', 'syncRewardButtons']) {
    const start = game.indexOf('  function ' + name + '(');
    assert.ok(start >= 0);
    vm.runInContext(game.slice(start, game.indexOf('\n  }', start) + 4), context);
  }
  return { calls, sdk: context.window.GameSDK, document, context, buttons, PokiSDK };
}

function mockTimer(context) {
  const timers = new Map();
  context.setTimeout = (fn, ms) => { timers.set(ms, fn); return ms; };
  context.clearTimeout = ms => timers.delete(ms);
  return timers;
}

function loadAsyncFunction(context, name) {
  const start = game.indexOf('  async function ' + name + '(');
  assert.ok(start >= 0);
  vm.runInContext(game.slice(start, game.indexOf('\n  }', start) + 4), context);
}

test('Poki init falls back after six seconds even if the SDK resolves later', async () => {
  const { sdk, context, PokiSDK } = setup();
  const timers = mockTimer(context);
  const pending = Promise.withResolvers();
  PokiSDK.init = () => pending.promise;
  const init = sdk.init();
  assert.equal(sdk.adBlocked, false);
  timers.get(6000)();
  assert.equal(await init, 'poki');
  assert.equal(timers.size, 0);
  pending.resolve();
  assert.equal(sdk.adBlocked, true);
  assert.equal(await sdk.showRewardedAd(), false);
});

test('title waits for remaining images after a decode error, capped at 1500 ms', async () => {
  const { context, document } = setup();
  const timers = mockTimer(context);
  loadAsyncFunction(context, 'waitForTitleImages');
  for (const timeout of [false, true]) {
    const pending = Promise.withResolvers();
    document.querySelectorAll = () => [{ decode: () => Promise.reject(Error()) }, { decode: () => pending.promise }];
    let done = false;
    const ready = context.waitForTitleImages().then(() => { done = true; });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(done, false);
    if (timeout) timers.get(1500)();
    else pending.resolve();
    await ready;
    assert.equal(timers.size, 0);
  }
});

test('Poki stays muted until either break settles, other platforms retain the timeout', async () => {
  for (const platform of ['poki', 'crazygames']) {
    const { context, buttons, sdk } = setup();
    await sdk.init();
    const timers = mockTimer(context);
    const muted = [];
    context.window.BaristaAudio = { setMasterMuted: value => muted.push(value) };
    buttons.adOverlay = { classList: { add() {}, remove() {} } };
    sdk.getPlatform = () => platform;
    loadAsyncFunction(context, 'runAd');
    for (const rewarded of [true, false]) {
      const pending = Promise.withResolvers();
      sdk.showRewardedAd = sdk.showCommercialBreak = () => pending.promise;
      const result = context.runAd(rewarded);
      assert.deepEqual(muted, [true]);
      assert.equal(context.adBusy, true);
      if (platform === 'poki') {
        assert.equal(timers.size, 0);
        pending.resolve(true);
        assert.equal(await result, true);
      } else {
        timers.get(90000)();
        assert.equal(await result, false);
      }
      assert.deepEqual(muted, [true, false]);
      assert.equal(context.adBusy, false);
      muted.length = 0;
    }
  }
});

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

test('rotation prompt pauses gameplay until portrait returns', async () => {
  const { sdk, calls, context } = setup();
  await sdk.init();
  context.syncGameplay();
  context.rotateQuery.matches = true;
  assert.equal(context.syncGameplay(), true);
  context.rotateQuery.matches = false;
  assert.equal(context.syncGameplay(), false);
  assert.deepEqual(calls, ['init', 'start', 'stop', 'start']);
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

test('race and shop rewards respect day, rent and prior use', () => {
  const { context, buttons } = setup();
  context.profile.day = 1;
  context.syncRewardButtons();
  assert.equal(buttons.btnSponsorAd.style.display, 'none');
  assert.equal(buttons.btnReviveAd.style.display, 'none');
  context.profile.day = 6;
  context.getDailyRent = () => 23;
  context.syncRewardButtons();
  assert.match(buttons.btnSponsorAd.textContent, /\+58 /);
  assert.equal(buttons.btnReviveAd.style.display, 'block');
  context.endlessState.reviveUsed = true;
  context.profile.sponsorUsedDay = 6;
  context.syncRewardButtons();
  assert.equal(buttons.btnSponsorAd.style.display, 'none');
  assert.equal(buttons.btnReviveAd.style.display, 'none');
});

test('failed init hides all rewards and cannot pay out', async () => {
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
  vm.runInNewContext(read('sdk.js'), { window, setTimeout, clearTimeout, Date: { now: () => now } });
  await window.GameSDK.init();
  for (now of [0, 179999, 180000]) await window.GameSDK.showCommercialBreak();
  assert.equal(count, 2);
});

test('master mute leaves first unlock lazy and suspends even without music', () => {
  const calls = [];
  const window = new EventTarget();
  window.AudioContext = class {
    constructor() { calls.push('create'); this.state = 'suspended'; }
    suspend() { calls.push('suspend'); }
    resume() { calls.push('resume'); }
  };
  vm.runInNewContext(read('audio.js'), { window });
  const audio = window.BaristaAudio;
  audio.setMasterMuted(true);
  audio.setMasterMuted(false);
  assert.deepEqual(calls, []);
  window.dispatchEvent(new Event('keydown'));
  audio.setMasterMuted(true);
  audio.setMasterMuted(false);
  assert.deepEqual(calls, ['create', 'resume', 'suspend', 'resume']);
});

for (const first of ['pointerdown', 'touchend', 'keydown']) {
  test('music waits for running context and unlocks once on ' + first, async () => {
    const window = new EventTarget();
    let ctx, resumes = 0, timers = 0;
    window.AudioContext = class {
      constructor() { ctx = this; this.state = 'suspended'; }
      async resume() {
        resumes++;
        if (resumes === 1) throw Error('gesture blocked');
        if (resumes === 3) this.state = 'running';
      }
      createGain() { return { gain: { setTargetAtTime() {} }, connect() {} }; }
    };
    const source = read('audio.js').replace('function scheduleMusicBeat() {', 'function scheduleMusicBeat() { return;');
    vm.runInNewContext(source, {
      window, setInterval() { return ++timers; }, clearInterval() { timers--; }
    });
    window.BaristaAudio.setMusicEnabled(true);
    assert.equal(resumes, 0);
    assert.equal(timers, 0);
    window.dispatchEvent(new Event(first));
    await new Promise(setImmediate);
    assert.equal(resumes, 1);
    window.dispatchEvent(new Event('pointerdown'));
    await new Promise(setImmediate);
    assert.equal(resumes, 2);
    assert.equal(timers, 0);
    window.dispatchEvent(new Event('touchend'));
    await new Promise(setImmediate);
    assert.equal(ctx.state, 'running');
    ctx.onstatechange();
    ctx.onstatechange();
    assert.equal(timers, 1);
    ctx.state = 'suspended';
    ctx.onstatechange();
    assert.equal(timers, 0);
    for (const type of ['pointerdown', 'touchend', 'keydown']) window.dispatchEvent(new Event(type));
    assert.equal(resumes, 3);
  });
}
