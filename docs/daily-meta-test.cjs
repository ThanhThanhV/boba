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
