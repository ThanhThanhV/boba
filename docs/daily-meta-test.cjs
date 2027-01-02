const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const env = require('./vi-context.cjs')();
for (const file of ['daily-meta', 'decor-studio']) {
  vm.runInNewContext(fs.readFileSync('js/' + file + '.js', 'utf8'), env);
}
const DM = env.window.BaristaDailyMeta;
const DS = env.window.BaristaDecorStudio;

test('graduate trades are independent of the two daily offers and leave inputs unchanged', () => {
  const meta = Object.freeze(DM.clean({ tickets: 7, exchangeCount: 2 }));
  assert.equal(DM.exchangeGraduate(meta, 9999), null);
  assert.equal(DM.exchangeGraduate({ tickets: 999999 }, 10000), null);
  let balance = { coins: 30000, tickets: meta.tickets };
  for (let i = 1; i <= 3; i++) {
    balance = DM.exchangeGraduate({ ...meta, tickets: balance.tickets }, balance.coins);
    assert.equal(balance.coins, 30000 - i * 10000);
    assert.equal(balance.tickets, 7 + i);
  }
  assert.equal(DM.exchangeGraduate(meta, 10000).tickets, 8);
});

test('7-day check-in never resets streak when skipping days and cycles after day 7', () => {
  const m = DM.clean();
  assert.equal(DM.canCheckin(m, '2026-12-01'), true);
  const r1 = DM.claimCheckin(m, '2026-12-01');
  assert.equal(r1.day, 1);
  assert.equal(r1.coins, 40);
  assert.equal(DM.canCheckin(m, '2026-12-01'), false);

  // Skip 5 days -> still continues at Day 2!
  const r2 = DM.claimCheckin(m, '2026-12-06');
  assert.equal(r2.day, 2);
  assert.equal(r2.tickets, 1);
  assert.equal(m.tickets, 1);

  // Claim days 3..7
  ['2026-12-07','2026-12-08','2026-12-09','2026-12-10','2026-12-15'].forEach(d => DM.claimCheckin(m, d));
  assert.equal(m.checkinStep, 0);
  assert.equal(m.checkinCycles, 1);
  assert.equal(m.tickets, 7); // 1 + 1 + 2 + 3
});

test('Real-day quests reset on new YYYY-MM-DD and coin->ticket exchange caps at 2/day', () => {
  const m = DM.clean();
  DM.syncDate(m, '2026-12-30');
  assert.equal(m.quests.length, 3);
  const firstQ = m.quests[0];
  DM.addProgress(m, '2026-12-30', firstQ.id, firstQ.target);
  const claimed = DM.claimQuest(m, firstQ.id);
  assert.equal(claimed.id, firstQ.id);
  assert.equal(DM.claimQuest(m, firstQ.id), null); // no duplicate claim

  // Exchange limits
  assert.equal(DM.getExchangeOffer(m, '2026-12-30').price, 600);
  m.exchangeCount = 1;
  assert.equal(DM.getExchangeOffer(m, '2026-12-30').price, 1200);
  m.exchangeCount = 2;
  assert.equal(DM.getExchangeOffer(m, '2026-12-30').available, false);

  // Next real day resets quests & exchange count
  assert.equal(DM.getExchangeOffer(m, '2026-12-31').available, true);
  assert.equal(DM.getExchangeOffer(m, '2026-12-31').price, 600);
  assert.equal(m.quests.every(q => q.progress === 0 && !q.claimed), true);
});

test('Decor Studio has 36 items, sanitizes unowned slots & activates Set Bonus at 4/6', () => {
  assert.equal(DS.ITEMS.length, 36);
  const totalCoinSink = DS.ITEMS.filter(i => i.currency === 'coins').reduce((s, i) => s + i.price, 0);
  assert.ok(totalCoinSink >= 30000, 'Expected >= 30k coin sink, got ' + totalCoinSink);

  const s = DS.clean({
    owned: ['sakura_wall', 'sakura_window', 'sakura_counter', 'sakura_shelf', 'ocean_mascot', 'invalid_id'],
    equipped: {
      wall: 'sakura_wall',
      window: 'sakura_window',
      counter: 'sakura_counter',
      shelf: 'sakura_shelf',
      lights: 'luxury_lights', // unowned -> must fall back to default
      mascot: 'ocean_mascot'
    }
  });
  assert.equal(s.owned.length, 5);
  assert.equal(s.equipped.lights, 'default');
  assert.equal(s.equipped.mascot, 'ocean_mascot');
  const bonus = DS.getActiveSetBonus(s);
  assert.ok(bonus && bonus.set.id === 'sakura' && bonus.count === 4 && bonus.xpBonus === 0.08);
});

const plain = (o) => JSON.parse(JSON.stringify(o));
test('Daily special pays once per date from 2 stars and keeps the best result', () => {
  const m = DM.clean();
  assert.deepEqual(plain(m.dailyChallenge), { date: '', best: 0, claimed: false });
  const t0 = m.tickets;
  assert.equal(DM.settleDaily(m, '2027-01-05', 1).tickets, 0);
  const win = DM.settleDaily(m, '2027-01-05', 2);
  assert.equal(win.first, true);
  assert.equal(win.tickets, DM.DAILY_CHALLENGE_REWARD.tickets);
  assert.equal(win.xp, DM.DAILY_CHALLENGE_REWARD.xp);
  assert.equal(m.tickets, t0 + 1);
  const replay = DM.settleDaily(m, '2027-01-05', 3);
  assert.equal(replay.tickets + replay.xp, 0);
  assert.equal(replay.best, 3);
  assert.equal(m.tickets, t0 + 1);
  assert.deepEqual(plain(DM.dailyBest(m, '2027-01-05')), { best: 3, claimed: true });
  assert.deepEqual(plain(DM.dailyBest(m, '2027-01-06')), { best: 0, claimed: false });
  assert.equal(DM.settleDaily(m, '2027-01-06', 2).first, true, 'a new date pays again');
  const restored = DM.clean(JSON.parse(JSON.stringify(m)));
  assert.deepEqual(plain(restored.dailyChallenge), { date: '2027-01-06', best: 2, claimed: true });
  assert.deepEqual(plain(DM.clean({ tickets: 3 }).dailyChallenge), { date: '', best: 0, claimed: false }, 'old saves load');
  assert.equal(DM.settleDaily(m, 'bad-date', 3).tickets, 0);
});

test('Without BaristaPace filter, quest selection stays identical and deterministic', () => {
  delete env.window.BaristaPace;
  const dates = Array.from({ length: 31 }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`);
  const seen = new Set();
  const sample = {};
  for (const d of dates) {
    const m = DM.clean();
    DM.syncDate(m, d);
    const ids = m.quests.map((q) => q.id);
    assert.equal(ids.length, 3);
    assert.equal(new Set(ids).size, 3);
    ids.forEach((id) => seen.add(id));
    sample[d] = ids;
  }
  assert.ok(seen.has('real_vip'), 'unfiltered pool still draws real_vip');
  assert.ok(seen.has('real_special'), 'unfiltered pool still draws real_special');
  // Exact match against the legacy full-pool hash/shuffle for a fixed date
  const ref = DM.clean();
  DM.syncDate(ref, '2026-12-30');
  assert.deepEqual(ref.quests.map((q) => q.id), sample['2026-12-30']);
});

test('BaristaPace.questOk filters new daily quests and replaces only 0-progress disallowed quests on same day', () => {
  const dates = Array.from({ length: 31 }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`);
  try {
    env.window.BaristaPace = { questOk: (id) => id !== 'real_vip' && id !== 'real_special' };
    for (const d of dates) {
      const m1 = DM.clean();
      const m2 = DM.clean();
      DM.syncDate(m1, d);
      DM.syncDate(m2, d);
      const ids1 = m1.quests.map((q) => q.id);
      const ids2 = m2.quests.map((q) => q.id);
      assert.deepEqual(ids1, ids2, 'deterministic per date: ' + d);
      assert.equal(ids1.length, 3);
      assert.equal(new Set(ids1).size, 3);
      assert.ok(!ids1.includes('real_vip'), 'no real_vip on ' + d);
      assert.ok(!ids1.includes('real_special'), 'no real_special on ' + d);
    }

    // Same-day save containing disallowed real_vip & real_special at progress 0 -> replaced deterministically
    const makeLegacyDay = () => DM.clean({
      questDate: '2026-12-15',
      exchangeDate: '2026-12-15',
      quests: [
        { id: 'real_vip', progress: 0, claimed: false },
        { id: 'real_3star', progress: 3, claimed: false },
        { id: 'real_special', progress: 0, claimed: false }
      ]
    });
    const a = makeLegacyDay();
    const b = makeLegacyDay();
    assert.equal(DM.syncDate(a, '2026-12-15'), true);
    assert.equal(DM.syncDate(b, '2026-12-15'), true);
    assert.deepEqual(a.quests.map((q) => q.id), b.quests.map((q) => q.id), 'same-day replacement is deterministic');
    assert.equal(new Set(a.quests.map((q) => q.id)).size, 3);
    assert.equal(a.quests[1].id, 'real_3star');
    assert.equal(a.quests[1].progress, 3, 'existing valid quest keeps progress');
    assert.ok(!a.quests.some((q) => q.id === 'real_vip' || q.id === 'real_special'));
    assert.equal(DM.syncDate(a, '2026-12-15'), false, 'second same-day sync makes no further change');

    // Disallowed quest WITH progress > 0 is preserved; 0-progress disallowed quest in same set is replaced
    const inProgress = DM.clean({
      questDate: '2026-12-15',
      exchangeDate: '2026-12-15',
      quests: [
        { id: 'real_vip', progress: 1, claimed: false },
        { id: 'real_special', progress: 0, claimed: false },
        { id: 'real_shifts', progress: 0, claimed: false }
      ]
    });
    assert.equal(DM.syncDate(inProgress, '2026-12-15'), true);
    assert.equal(inProgress.quests[0].id, 'real_vip');
    assert.equal(inProgress.quests[0].progress, 1, 'disallowed quest with progress is kept');
    assert.notEqual(inProgress.quests[1].id, 'real_special', 'disallowed 0-progress quest is replaced');
    assert.equal(inProgress.quests[2].id, 'real_shifts');
    assert.equal(new Set(inProgress.quests.map((q) => q.id)).size, 3);

    // Already-claimed disallowed quest is preserved
    const claimed = DM.clean({
      questDate: '2026-12-15',
      exchangeDate: '2026-12-15',
      quests: [
        { id: 'real_vip', progress: 2, claimed: true },
        { id: 'real_3star', progress: 0, claimed: false },
        { id: 'real_clean', progress: 0, claimed: false }
      ]
    });
    assert.equal(DM.syncDate(claimed, '2026-12-15'), false);
    assert.equal(claimed.quests[0].id, 'real_vip');
    assert.equal(claimed.quests[0].claimed, true);
  } finally {
    delete env.window.BaristaPace;
  }
});

test('game.js BaristaPace.questOk gates v2 Day 2 quests and counts ice-only custom orders as special', () => {
  const gEnv = {
    console, TextEncoder, TextDecoder, atob, btoa, Math: Object.create(Math),
    setTimeout, clearTimeout, performance, assert,
    URLSearchParams, location: { search: '?lang=vi' },
    document: require('./game-document.cjs')()
  };
  gEnv.window = gEnv;
  function probe() {
    // 1. v2 Day 2: never draws real_vip or real_special across 31 consecutive real dates
    profile.tutorials.pace = 'v2';
    profile.day = 2;
    assert.equal(window.BaristaPace.questOk('real_vip'), false);
    assert.equal(window.BaristaPace.questOk('real_special'), false);
    assert.equal(window.BaristaPace.questOk('real_3star'), true);
    for (let d = 1; d <= 31; d++) {
      const iso = `2026-12-${String(d).padStart(2, '0')}`;
      const m = dailyMeta.clean();
      dailyMeta.syncDate(m, iso);
      assert.equal(m.quests.length, 3);
      assert.ok(!m.quests.some((q) => q.id === 'real_vip' || q.id === 'real_special'), 'Day 2 v2 got locked quest on ' + iso);
    }

    // v2 Day 3 still blocks real_special (custom orders open Day 4) and real_vip
    profile.day = 3;
    assert.equal(window.BaristaPace.questOk('real_special'), false);
    assert.equal(window.BaristaPace.questOk('real_vip'), false);

    // v2 Day 4 unlocks real_special (custom orders) but still blocks real_vip
    profile.day = 4;
    assert.equal(window.BaristaPace.questOk('real_special'), true);
    assert.equal(window.BaristaPace.questOk('real_vip'), false);

    // v2 daily tab & daily_meta goal stay closed on Days 2-4 (when tickets === 0) and open on Day 5
    profile.dailyMeta = dailyMeta.clean();
    for (const d of [2, 3, 4]) {
      profile.day = d;
      assert.equal(window.BaristaPace.dailyOpen(), false, 'v2 day ' + d + ' hides daily');
      assert.notEqual(window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA).id, 'daily_meta', 'v2 day ' + d + ' skips daily_meta goal');
    }
    // Existing tickets > 0 keeps daily open even before Day 5
    profile.day = 2;
    profile.dailyMeta.tickets = 1;
    assert.equal(window.BaristaPace.dailyOpen(), true, 'tickets > 0 keeps daily open');
    assert.equal(window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA).id, 'daily_meta', 'tickets > 0 allows daily_meta goal');
    profile.dailyMeta.tickets = 0;

    // v2 Day 5 unlocks real_vip and daily meta as well
    profile.day = 5;
    assert.equal(window.BaristaPace.questOk('real_vip'), true);
    assert.equal(window.BaristaPace.questOk('real_special'), true);
    assert.equal(window.BaristaPace.dailyOpen(), true);
    assert.equal(window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA).id, 'daily_meta');

    // Legacy save allows every quest and daily meta even on Day 2
    profile.tutorials.pace = 'legacy';
    profile.day = 2;
    assert.equal(window.BaristaPace.questOk('real_vip'), true);
    assert.equal(window.BaristaPace.questOk('real_special'), true);
    assert.equal(window.BaristaPace.dailyOpen(), true);
    assert.equal(window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA).id, 'daily_meta');

    // 2. Ice-only customized regular order counts for both real_special and serve_special
    profile.tutorials.pace = 'v2';
    profile.day = 4;
    gameMode = 'career';
    const today = '2026-12-31';
    const origToday = todayIsoDate;
    todayIsoDate = () => today;
    try {
      profile.dailyMeta = dailyMeta.clean({
        questDate: today,
        quests: [
          { id: 'real_special', progress: 0, claimed: false },
          { id: 'real_3star', progress: 0, claimed: false },
          { id: 'real_clean', progress: 0, claimed: false }
        ]
      });
      const shiftSpecial = { id: 'serve_special', progress: 0, target: 2, claimed: false };
      dayState = { day: 4, quests: [shiftSpecial] };

      const base = makeSingleOrder(RECIPES[0], CUSTOMERS[0], false, false, 3, -1, { basic: true });
      const iceOnly = { ...base, ice: base.recipe.ice === 0 ? 3 : 0 };
      const plainSig = makeSingleOrder(SIGNATURE_RECIPES[0], CUSTOMERS[0], false, false, 8, -1, { basic: true });

      assert.equal(isCustomizedOrder(base), false);
      assert.equal(isShiftSpecialOrder(base), false);
      assert.equal(isSpecialOrder(base), false);

      assert.equal(isCustomizedOrder(iceOnly), true);
      assert.equal(isShiftSpecialOrder(iceOnly), true);
      assert.equal(isSpecialOrder(iceOnly), true);

      progressSpecialOrders(base, 3);
      assert.equal(profile.dailyMeta.quests[0].progress, 0);
      assert.equal(shiftSpecial.progress, 0);

      progressSpecialOrders(iceOnly, 1);
      assert.equal(profile.dailyMeta.quests[0].progress, 0, '1-star ice-custom order gives no credit');
      assert.equal(shiftSpecial.progress, 0);

      progressSpecialOrders(iceOnly, 2);
      assert.equal(profile.dailyMeta.quests[0].progress, 1, 'ice-only custom order advances real_special');
      assert.equal(shiftSpecial.progress, 1, 'ice-only custom order advances serve_special');

      progressSpecialOrders(plainSig, 3);
      assert.equal(profile.dailyMeta.quests[0].progress, 2, 'plain Signature advances real_special');
      assert.equal(shiftSpecial.progress, 1, 'plain Signature does not advance serve_special');
    } finally {
      todayIsoDate = origToday;
    }
  }
  for (const file of ['i18n', 'recipes', 'liquid-physics', 'journal', 'friendship', 'barista-xp', 'daily-meta', 'decor-studio', 'challenges', 'goals', 'journey', 'workshop', 'tales', 'save-manager', 'game']) {
    let src = fs.readFileSync('js/' + file + '.js', 'utf8');
    if (file === 'game') {
      const marker = "document.addEventListener('contextmenu'";
      assert.ok(src.includes(marker), 'game boot marker changed');
      src = src.split(marker)[0] + '(' + probe.toString() + ')();})();';
    }
    vm.runInNewContext(src, gEnv);
  }
});
