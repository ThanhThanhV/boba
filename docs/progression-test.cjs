const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const env = require('./vi-context.cjs')();
for (const file of ['daily-meta', 'journal', 'friendship', 'barista-xp', 'goals', 'recipes', 'decor-studio', 'graduation']) {
  vm.runInNewContext(fs.readFileSync('js/' + file + '.js', 'utf8'), env);
}
const F = env.window.BaristaFriendship;
const XP = env.window.BaristaXP;
const D = env.window.BARISTA_DATA;

test('Fourth regular recipe is Boba Milk with starter ingredients', () => {
  const r = D.RECIPES[3];
  assert.equal(r.id, 'boba_milk');
  assert.deepEqual([...r.reqLiquids], ['milk']);
  assert.deepEqual([...r.toppings], ['boba']);
  assert.deepEqual(Array.from(r.layers, l => [l.liquid, l.amount]), [['milk', 1]]);
  assert.equal(r.ice, 2);
  assert.equal(r.needsShake, false);
  assert.equal(r.basePrice, 24);
  assert.ok(fs.existsSync(r.img));
  for (const key of ['name', 'quote', 'riddle']) assert.ok(r[key] && r[key + '_en']);
});

test('Friendship 5 tiers, stories, gifting rules & character recipes', () => {
  assert.equal(F.getTier(0).level, 0);
  assert.equal(F.getTier(3).level, 1);
  assert.equal(F.getTier(10).level, 2);
  assert.equal(F.getTier(25).level, 3);
  assert.equal(F.getTier(50).level, 4);
  assert.equal(F.getStory('cat', 2), '');
  assert.equal(F.getStory('cat', 3), env.window.I18N.t('story.cat.1'));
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

test('All 7 character recipes sum to 1.0 liquid and map to real customers', () => {
  assert.equal(D.CHARACTER_RECIPES.length, 7);
  const custIds = new Set(D.CUSTOMERS.map(c => c.id));
  for (const r of D.CHARACTER_RECIPES) {
    assert.ok(custIds.has(r.ownerCustId), r.id);
    const total = r.layers.reduce((s, l) => s + l.amount, 0);
    assert.ok(Math.abs(total - 1) < 1e-6, r.id);
  }
});

test('Graduation takes priority over Studio from Lv.40 and tracks each milestone interval', () => {
  const data = { ...D, EQUIPMENT: [], DECORS: [], CUP_SKINS: [], CUSTOMERS: [], SIGNATURE_RECIPES: [] };
  const p = { branch: D.BRANCHES.length - 1, stars: 9999, ownedLiquids: Object.keys(D.LIQUIDS),
    journal: { days: 100, excellent: 100, clean: 5, served: 500, wins: 4, cards: D.CUSTOMERS.map(c => c.id) },
    unlockedSignatures: D.SIGNATURE_RECIPES.map(r => r.id), bestEndless: 10, baristaXp: 0 };
  const goal = () => env.window.BaristaGoals.getNextGoal(p, data);
  for (let i = 1; i < 39; i++) p.baristaXp += XP.xpForLevel(i);
  assert.equal(goal().action.tab, 'shift');
  assert.equal(goal().pct, 80);
  p.decorStudio = { owned: [] };
  assert.equal(goal().id, 'studio');
  for (const [lv, pct] of [[40, 0], [41, 20], [42, 40], [43, 60], [44, 80], [45, 0]]) {
    p.baristaXp += XP.xpForLevel(lv - 1);
    const g = goal();
    assert.equal(g.id, 'barista_lv');
    assert.equal(g.action.tab, 'journey');
    assert.equal(g.pct, pct);
    if (lv < 45) assert.match(g.shortLabel, /^Lv\.45.*Tốt nghiệp/);
  }
});

test('Each milestone has a short next-level label in both languages', () => {
  for (const lang of ['vi', 'en']) {
    for (const { level } of XP.MILESTONES) {
      const key = 'rank.next.' + level;
      const label = env.window.I18N.tables[lang][key];
      assert.ok(label?.trim() && label.length <= 32, lang + ' ' + key);
      assert.doesNotMatch(label, /^Lv\./);
    }
  }
});

test('Barista level milestones: label and progress target agree for every level, incl. 5C theme levels', () => {
  const levels = Array.from(XP.MILESTONES, (m) => m.level);
  for (const lv of [20, 25, 30, 35, 40, 45, 50]) assert.ok(levels.includes(lv), 'milestone Lv.' + lv);
  for (let lv = 1; lv < XP.MAX_LEVEL; lv++) {
    const m = XP.nextMilestone(lv);
    assert.ok(m && m.level > lv, 'next milestone above Lv.' + lv);
    assert.ok(XP.nextMilestoneReward(lv).startsWith('Lv.' + m.level), 'label matches target at Lv.' + lv);
    assert.ok(!levels.some((x) => x > lv && x < m.level), 'no milestone skipped at Lv.' + lv);
  }
  assert.equal(XP.nextMilestone(XP.MAX_LEVEL), null);
  assert.ok(XP.nextMilestoneReward(XP.MAX_LEVEL).includes('Lv.50'));
});

test('Claimable check-in and daily quests precede shop goals only while available', () => {
  const daily = env.window.BaristaDailyMeta;
  const now = new Date();
  const today = [now.getFullYear(), String(now.getMonth()+1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  const meta = daily.clean();
  daily.syncDate(meta, today);
  const p = { branch: 0, stars: 0, coins: 0, dailyMeta: meta };
  const goal = () => env.window.BaristaGoals.getNextGoal(p, D);
  assert.equal(goal().id, 'daily_meta');
  daily.claimCheckin(meta, today);
  assert.equal(goal().id, 'branch');
  const quest = meta.quests[0];
  quest.progress = quest.target;
  assert.equal(goal().id, 'daily_meta');
  assert.equal(goal().action.tab, 'daily');
  daily.claimQuest(meta, quest.id);
  assert.equal(goal().id, 'branch');
});
