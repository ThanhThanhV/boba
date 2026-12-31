const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const env = require('./vi-context.cjs')();
for (const file of ['journal', 'friendship', 'barista-xp', 'goals', 'recipes']) {
  vm.runInNewContext(fs.readFileSync('js/' + file + '.js', 'utf8'), env);
}
const F = env.window.BaristaFriendship;
const XP = env.window.BaristaXP;
const D = env.window.BARISTA_DATA;

test('Friendship 5 tiers, stories, gifting rules & character recipes', () => {
  assert.equal(F.getTier(0).level, 0);
  assert.equal(F.getTier(3).level, 1);
  assert.equal(F.getTier(10).level, 2);
  assert.equal(F.getTier(25).level, 3);
  assert.equal(F.getTier(50).level, 4);
  assert.equal(F.getStory('cat', 3), '');
  assert.ok(F.getStory('cat', 10).length > 10);
  assert.ok(F.getStory('bear', 50).length > 10);

  const p = {
    day: 4, coins: 200, stars: 40,
    ownedLiquids: ['coffee', 'milk', 'matcha', 'strawberry', 'mango', 'taro', 'soda'],
    hearts: { cat: 10, bear: 25, fox: 50, bunny: 2, corgi: 0, capybara: 50 },
    giftedCustDay: 4, giftedCustIds: ['bear']
  };
  assert.equal(F.canGift(p, 'bunny', D.CUSTOMERS).ok, false); // <10 hearts
  assert.equal(F.canGift(p, 'bear', D.CUSTOMERS).ok, false);  // already gifted today
  assert.equal(F.canGift(p, 'cat', D.CUSTOMERS).ok, true);
  assert.equal(F.canGift({ ...p, coins: 50 }, 'cat', D.CUSTOMERS).ok, false);
  const withSnack = F.canGift({ ...p, coins: 10, snackStock: { croissant: 1 } }, 'cat', D.CUSTOMERS);
  assert.equal(withSnack.ok, true);
  assert.equal(withSnack.canUseCoins, false);
  assert.equal(withSnack.canUseSnack, true);
  assert.equal(withSnack.snackId, 'croissant');
  const withMochi = F.canGift({ ...p, coins: 10, snackStock: { mochi: 2 } }, 'cat', D.CUSTOMERS);
  assert.equal(withMochi.ok, true);
  assert.equal(withMochi.snackId, 'mochi');
  const withMacaron = F.canGift({ ...p, coins: 10, snackStock: { macaron: 1 } }, 'cat', D.CUSTOMERS);
  assert.equal(withMacaron.ok, true);
  assert.equal(withMacaron.snackId, 'macaron');

  const unlockedChars = F.getUnlockedCharacterRecipes(p, D);
  assert.equal(unlockedChars.length, 3); // bear(25), fox(50), capybara(50)
  assert.equal(F.getSoulmateCount(p), 2); // fox, capybara
  assert.equal(F.getSoulmateMascots(p).length, 2);
  assert.ok(Math.abs(F.getSoulmateTipBonus(p) - 0.06) < 1e-9);
});

test('Barista XP curve 1..50, pour FX unlocks, Master gate & legacy estimation', () => {
  const lv1 = XP.getLevelInfo(0);
  assert.equal(lv1.level, 1);
  assert.equal(lv1.pourFx, 'classic');
  assert.equal(lv1.masterUnlocked, false);

  // Sum exact XP to reach Lv.6, Lv.12, Lv.15, Lv.30, Lv.50
  const sumTo = target => {
    let total = 0;
    for (let l = 1; l < target; l++) total += XP.xpForLevel(l);
    return total;
  };
  assert.equal(XP.getLevelInfo(sumTo(6)).pourFx, 'golden');
  assert.equal(XP.getLevelInfo(sumTo(12)).masterUnlocked, true);
  assert.equal(XP.getLevelInfo(sumTo(15)).pourFx, 'starlight');
  assert.equal(XP.getLevelInfo(sumTo(30)).pourFx, 'rainbow');
  const maxInfo = XP.getLevelInfo(sumTo(50) + 999999);
  assert.equal(maxInfo.level, 50);
  assert.equal(maxInfo.pct, 100);

  const est = XP.estimateLegacyXp({ journal: { served: 100, excellent: 50, wins: 2 } });
  assert.equal(est, 100 * 14 + 50 * 6 + 2 * 80);
});

test('All 6 character recipes sum to 1.0 liquid and map to real customers', () => {
  assert.equal(D.CHARACTER_RECIPES.length, 6);
  const custIds = new Set(D.CUSTOMERS.map(c => c.id));
  for (const r of D.CHARACTER_RECIPES) {
    assert.ok(custIds.has(r.ownerCustId), r.id);
    const total = r.layers.reduce((s, l) => s + l.amount, 0);
    assert.ok(Math.abs(total - 1) < 1e-6, r.id);
  }
});

test('Barista level milestones: label and progress target agree for every level, incl. 5C theme levels', () => {
  const levels = Array.from(XP.MILESTONES, (m) => m.level);
  for (const lv of [25, 30, 35, 40, 45, 50]) assert.ok(levels.includes(lv), 'milestone Lv.' + lv);
  for (let lv = 1; lv < XP.MAX_LEVEL; lv++) {
    const m = XP.nextMilestone(lv);
    assert.ok(m && m.level > lv, 'next milestone above Lv.' + lv);
    assert.ok(XP.nextMilestoneReward(lv).startsWith('Lv.' + m.level), 'label matches target at Lv.' + lv);
    assert.ok(!levels.some((x) => x > lv && x < m.level), 'no milestone skipped at Lv.' + lv);
  }
  assert.equal(XP.nextMilestone(XP.MAX_LEVEL), null);
  assert.ok(XP.nextMilestoneReward(XP.MAX_LEVEL).includes('Lv.50'));
});
