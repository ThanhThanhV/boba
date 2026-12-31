const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

// Use the real recipe catalogue and queue builder without booting the UI.
function setup() {
  const env = { console, performance, URLSearchParams, location: { search: '?lang=vi' },
    document: require('./game-document.cjs')() };
  env.window = env;
  let seed = 42;
  env.Math = Object.create(Math);
  env.Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (const file of ['i18n','recipes','liquid-physics','journal','barista-xp','journey','workshop','tales','save-manager','game']) {
    let src = fs.readFileSync('js/' + file + '.js', 'utf8');
    if (file === 'game') {
      src = src.split("document.addEventListener('contextmenu'")[0] + `
        profile.tutorials.pace = 'v2';
        window.api = { profile, dailyHotRecipe, buildDayQueue, canMakeRecipe, regular: RECIPES,
          all: Object.keys(LIQUIDS), signatures: SIGNATURE_RECIPES,
          mode: value => { gameMode = value; } };
      })();`;
    }
    vm.runInNewContext(src, env);
  }
  return env.api;
}

test('hot drink opens on day 2 and stays fixed after buying flavours', () => {
  const a = setup();
  assert.equal(a.dailyHotRecipe(), null);
  assert.ok(a.buildDayQueue(1).queue.every(o => !o.isDailyHot));
  a.profile.day = 2;
  const hot = a.dailyHotRecipe();
  assert.ok(hot.reqLiquids.every(id => a.profile.ownedLiquids.includes(id)));
  a.profile.ownedLiquids = a.all;
  assert.equal(a.dailyHotRecipe(), hot);
  for (const mode of ['practice', 'challenge', 'endless']) {
    a.mode(mode);
    assert.ok(a.buildDayQueue(2).queue.every(o => !o.isDailyHot));
  }
});

test('stable across catalogue order, evenly distributed over regular recipes only', () => {
  const a = setup(), b = setup();
  b.regular.reverse();
  for (const game of [a, b]) {
    game.profile.day = 20;
    game.profile.ownedLiquids = game.all;
    game.profile.unlockedSignatures = game.signatures.map(r => r.id);
  }
  const counts = new Map(a.regular.map(r => [r.id, 0]));
  const days = 10000;
  for (let i = 0; i < days; i++) {
    const date = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10);
    const r = a.dailyHotRecipe(date);
    assert.equal(r.id, b.dailyHotRecipe(date).id);
    assert.ok(counts.has(r.id) && !r.isSignature && !r.isCustomMix && !r.isMystery);
    counts.set(r.id, counts.get(r.id) + 1);
  }
  for (const n of counts.values()) assert.ok(Math.abs(n * counts.size / days - 1) < 0.2, String(n));
});

test('low stock retains a serveable order alongside the daily hot drink', () => {
  const a = setup();
  a.profile.day = 2;
  const id = a.dailyHotRecipe().id === 'iced_coffee' ? 'matcha' : 'coffee';
  a.profile.liquidBatches = { [id]: [{ amount: 3, daysLeft: 2 }] };
  for (let i = 0; i < 100; i++) {
    const { queue } = a.buildDayQueue(2);
    assert.ok(queue.some(a.canMakeRecipe));
    assert.ok(queue.some(o => o.isDailyHot));
  }
});

test('career queues guarantee hot drinks without revealing mystery orders or losing special guests', () => {
  const a = setup();
  a.profile.day = 30;
  a.profile.ownedLiquids = a.all;
  const hot = a.dailyHotRecipe();
  for (let i = 0; i < 100; i++) {
    const { queue } = a.buildDayQueue(30);
    assert.ok(queue.some(o => o.isDailyHot));
    assert.ok(queue.every(o => !!o.isDailyHot === (!o.isMystery && o.recipe.id === hot.id)));
    assert.equal(queue.filter(o => o.isVip).length, 2);
    assert.ok(queue.some(o => o.isMystery) && queue.some(o => o.isCritic));
  }
});
