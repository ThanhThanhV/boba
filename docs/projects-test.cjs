const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const env = { window: {} };
for (const file of ['recipes', 'barista-xp', 'decor-studio', 'daily-meta', 'projects']) {
  vm.runInNewContext(fs.readFileSync('js/' + file + '.js', 'utf8'), env);
}
const P = env.window.BaristaProjects;
const XP = env.window.BaristaXP;

function lvXp(lv) {
  let sum = 0;
  for (let i = 1; i < lv; i++) sum += XP.xpForLevel(i);
  return sum;
}

test('5D Projects unlock at Lv.30 or after buying all coin shop items', () => {
  const locked = { baristaXp: lvXp(29), journal: { metrics: { milestones: {} } }, decorStudio: { owned: [] } };
  assert.equal(P.unlocked(locked), false);
  assert.equal(P.unlocked({ ...locked, baristaXp: lvXp(30) }), true);
  assert.equal(P.unlocked({ ...locked, journal: { metrics: { milestones: { allShopDay: 12, masterShopDay: 24 } } } }), true);
});

test('5D Projects enforce gameplay gates, exact 15k/25k/40k costs, ticket tints and display toggle', () => {
  const p = {
    coins: 100000,
    baristaXp: lvXp(42),
    hearts: { cat: 50, bear: 50, fox: 50 },
    unlockedSignatures: ['a', 'b', 'c'],
    journal: { days: 10, served: 120, excellent: 30, cards: ['cat','bear','fox','bunny','corgi','capybara'], metrics: { milestones: {} } },
    journey: { stamps: 4 },
    dailyMeta: { tickets: 5 },
    projects: P.clean()
  };

  // Total 4 projects x (15k + 25k + 40k) = 320,000 coins
  const totalSink = P.CATALOG.reduce((s, pr) => s + pr.steps.reduce((a, st) => a + st.cost, 0), 0);
  assert.equal(totalSink, 320000);

  // Build terrace 1 -> 2 -> 3
  const r1 = P.buildNext(p, 'terrace');
  assert.equal(r1.ok, true);
  assert.equal(p.coins, 85000);
  assert.equal(p.projects.items.terrace.stage, 1);

  const r2 = P.buildNext(p, 'terrace');
  assert.equal(r2.ok, true);
  assert.equal(p.coins, 60000);

  const r3 = P.buildNext(p, 'terrace');
  assert.equal(r3.ok, true);
  assert.equal(p.coins, 20000);
  assert.equal(P.buildNext(p, 'terrace').ok, false); // capped at 3

  // Ticket tint purchase & free switch back
  assert.equal(P.selectOrBuyTint(p, 'terrace', 'rose').ok, true);
  assert.equal(p.dailyMeta.tickets, 2);
  assert.equal(P.selectOrBuyTint(p, 'terrace', 'indigo').ok, false); // only 2 tickets left (needs 3)
  assert.equal(P.selectOrBuyTint(p, 'terrace', 'warm').ok, true); // free switch back
  assert.equal(p.dailyMeta.tickets, 2);

  // Display toggle
  assert.equal(P.getDisplayed(p).length, 1);
  P.toggleDisplay(p, 'terrace');
  assert.equal(P.getDisplayed(p).length, 0);
  P.toggleDisplay(p, 'terrace');
  assert.equal(P.getDisplayed(p).length, 1);
});

test('5D Projects sanitize corrupted data safely without granting unbuilt stages or tints', () => {
  const cleaned = P.clean({
    items: {
      terrace: { stage: 99, tints: ['bad', 'rose', 'rose'], tint: 'bad', show: true },
      photo_corner: { stage: 0, show: true },
      __proto__: { stage: 3 }
    }
  });
  assert.equal(cleaned.items.terrace.stage, 3);
  assert.equal(cleaned.items.terrace.tint, 'warm');
  assert.deepEqual(JSON.parse(JSON.stringify(cleaned.items.terrace.tints)), ['warm', 'rose']);
  assert.equal(cleaned.items.photo_corner.show, false);
});

test('5D unlocks below Lv.30 when every coin-priced Studio item is owned', () => {
  const items = env.window.BaristaDecorStudio.ITEMS.filter((i) => i.currency === 'coins');
  assert.ok(items.length > 0);
  const base = { baristaXp: 0, journal: { metrics: { milestones: {} } } };
  assert.equal(P.unlocked({ ...base, decorStudio: { owned: items.slice(1).map((i) => i.id) } }), false);
  assert.equal(P.unlocked({ ...base, decorStudio: { owned: items.map((i) => i.id) } }), true);
});

test('5D every project x step enforces its gameplay gate and exact 15k/25k/40k price', () => {
  const COSTS = [15000, 25000, 40000];
  // Lv.30: projects open, but no step condition is met.
  const low = () => ({
    coins: 999999, baristaXp: lvXp(30), hearts: {}, unlockedSignatures: [],
    journal: { days: 0, served: 0, excellent: 0, cards: [], metrics: { milestones: {} } },
    journey: { stamps: 0 }, dailyMeta: { tickets: 0 }, projects: P.clean()
  });
  // Lv.42 with every condition met.
  const high = () => ({
    ...low(), baristaXp: lvXp(42), hearts: { cat: 50, bear: 50, fox: 50 }, unlockedSignatures: ['a', 'b', 'c'],
    journal: { days: 10, served: 120, excellent: 30, cards: ['cat','bear','fox','bunny','corgi','capybara'], metrics: { milestones: {} } },
    journey: { stamps: 4 }
  });
  assert.equal(P.CATALOG.length, 4);
  for (const proj of P.CATALOG) {
    assert.equal(proj.steps.length, 3);
    for (let stage = 0; stage < 3; stage++) {
      const step = proj.steps[stage];
      assert.equal(step.cost, COSTS[stage], `${proj.id} step ${stage + 1} price`);

      const blocked = low();
      blocked.projects.items[proj.id].stage = stage;
      const chk = P.canBuildNext(blocked, proj.id);
      assert.equal(chk.ok, false, `${proj.id} step ${stage + 1} gated`);
      assert.equal(chk.reason, step.reqLabel);
      assert.equal(P.buildNext(blocked, proj.id).ok, false);
      assert.equal(blocked.coins, 999999, 'no debit when gated');

      const poor = high();
      poor.coins = step.cost - 1;
      poor.projects.items[proj.id].stage = stage;
      assert.equal(P.buildNext(poor, proj.id).ok, false, 'not enough coins');
      assert.equal(poor.coins, step.cost - 1);

      const ok = high();
      ok.projects.items[proj.id].stage = stage;
      const res = P.buildNext(ok, proj.id);
      assert.equal(res.ok, true, `${proj.id} step ${stage + 1} builds`);
      assert.equal(ok.coins, 999999 - step.cost);
      assert.equal(ok.projects.items[proj.id].stage, stage + 1);
    }
    const done = high();
    done.projects.items[proj.id].stage = 3;
    assert.equal(P.buildNext(done, proj.id).ok, false, 'no repeat purchase after 3/3');
    assert.equal(done.coins, 999999);
  }
});

test('5D a 3-ticket tint is refused without spending when tickets are short', () => {
  const p = { dailyMeta: { tickets: 2 }, projects: P.clean() };
  p.projects.items.gallery.stage = 1;
  const res = P.selectOrBuyTint(p, 'gallery', 'royal');
  assert.equal(res.ok, false);
  assert.equal(p.dailyMeta.tickets, 2);
  assert.equal(p.projects.items.gallery.tint, 'ivory');
  assert.deepEqual(JSON.parse(JSON.stringify(p.projects.items.gallery.tints)), ['ivory']);
  p.dailyMeta.tickets = 3;
  assert.equal(P.selectOrBuyTint(p, 'gallery', 'royal').ok, true);
  assert.equal(p.dailyMeta.tickets, 0);
  assert.equal(P.selectOrBuyTint(p, 'gallery', 'royal').purchased, false, 'owned tint is free to reselect');
});

test('5D getDisplayed gives each shown project its own tint colour', () => {
  const p = { projects: P.clean() };
  Object.assign(p.projects.items.terrace, { stage: 1, show: true, tints: ['warm', 'rose'], tint: 'rose' });
  Object.assign(p.projects.items.photo_corner, { stage: 2, show: true, tints: ['cream', 'mint'], tint: 'mint' });
  const shown = P.getDisplayed(p);
  assert.deepEqual(JSON.parse(JSON.stringify(shown.map((x) => x.color))), ['#d96c8e', '#46a68c']);
});
