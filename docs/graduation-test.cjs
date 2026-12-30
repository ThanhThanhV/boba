const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const env = { window: {} };
for (const file of ['recipes', 'barista-xp', 'challenges', 'projects', 'graduation']) {
  vm.runInNewContext(fs.readFileSync('js/' + file + '.js', 'utf8'), env);
}
const G = env.window.BaristaGraduation;
const XP = env.window.BaristaXP;
const D = env.window.BARISTA_DATA;

function lvXp(lv) {
  let sum = 0;
  for (let i = 1; i < lv; i++) sum += XP.xpForLevel(i);
  return sum;
}

test('5E Graduation unlocks progressively from Lv.45 to Lv.50 without gating on tales or 5D', () => {
  const p = {
    day: 250,
    stars: 200,
    baristaXp: lvXp(44),
    hearts: { cat: 10 },
    journal: { days: 200, served: 1600, excellent: 1200, cards: ['cat'] },
    journey: { stamps: 20 },
    challenges: { stars: {} },
    projects: { items: {} },
    graduation: G.clean()
  };

  // Lv.44 -> hidden
  assert.equal(G.render(p, D.RECIPES), '');
  assert.equal(G.sync(p), false);

  // Lv.45 -> preview visible, drink/partner still locked
  p.baristaXp = lvXp(45);
  assert.ok(G.render(p, D.RECIPES).includes('Hướng tới Lễ Tốt Nghiệp'));
  assert.equal(G.setSignatureDrink(p, 'matcha_latte', D.RECIPES), false);
  assert.equal(G.setPartner(p, 'bear'), false);

  // Lv.47 -> drink selection unlocked; Lv.48 -> partner selection unlocked
  p.baristaXp = lvXp(47);
  assert.equal(G.setSignatureDrink(p, 'matcha_latte', D.RECIPES), true);
  assert.equal(p.graduation.sigDrinkId, 'matcha_latte');
  assert.equal(G.setPartner(p, 'bear'), false);
  p.baristaXp = lvXp(48);
  assert.equal(G.setPartner(p, 'bear'), true);
  assert.equal(p.graduation.partnerId, 'bear');

  // Lv.50 -> immediate one-time unlock even with 0 tales and 0 projects
  p.baristaXp = lvXp(50);
  assert.equal(G.sync(p), true);
  assert.equal(G.sync(p), false); // idempotent
  assert.equal(p.graduation.graduated, true);
  assert.equal(p.graduation.graduatedDay, 250);
  assert.equal(p.graduation.showTrophy, true);

  // Post-Lv.50 shift tracking once per day
  assert.equal(G.recordPostShift(p, 251), true);
  assert.equal(G.recordPostShift(p, 251), false);
  assert.equal(G.recordPostShift(p, 252), true);
  assert.equal(p.graduation.postShifts, 2);

  // Trophy toggle
  assert.equal(G.toggleTrophy(p), true);
  assert.equal(p.graduation.showTrophy, false);
  assert.equal(G.toggleTrophy(p), true);
  assert.equal(p.graduation.showTrophy, true);
});

test('5E Graduation sanitizes corrupted save data safely', () => {
  const c = G.clean({ graduated: false, showTrophy: true, sigDrinkId: 'bad', partnerId: 'bad', postShifts: -5 });
  assert.equal(c.graduated, false);
  assert.equal(c.showTrophy, false);
  assert.equal(c.sigDrinkId, 'iced_coffee');
  assert.equal(c.partnerId, 'cat');
  assert.equal(c.postShifts, 0);
});
