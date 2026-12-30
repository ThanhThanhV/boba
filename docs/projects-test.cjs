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
