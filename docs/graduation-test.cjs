const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const env = require('./vi-context.cjs')();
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

  // Lv.44 -> locked preview
  assert.match(G.render(p, D.RECIPES), /Còn 1 cấp/);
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

test('Lv.40–44 preview never accesses graduation state', () => {
  assert.equal(G.render(gradProfile(39)), '');
  for (let lv = 40; lv < 45; lv++) {
    const p = gradProfile(lv);
    const before = p.graduation;
    const html = G.render(new Proxy(p, {
      get(target, key) {
        assert.notEqual(key, 'graduation');
        return target[key];
      }
    }));
    assert.equal(p.graduation, before);
    assert.match(html, /Sắp mở: Chặng Tốt Nghiệp/);
    assert.ok(html.includes('Còn ' + (45 - lv) + ' cấp'));
    assert.equal(html.match(/<span /g).length, 5);
    assert.doesNotMatch(html, /data-grad-|done|grad-stats/);
  }
  assert.match(G.render(gradProfile(45)), /class="done">Lv\.45/);
});

function gradProfile(lv, extra = {}) {
  return {
    day: 300, stars: 200, baristaXp: lvXp(lv), hearts: {},
    journal: { days: 1, served: 1, excellent: 1, cards: [] },
    journey: { stamps: 0 }, challenges: { stars: {} }, projects: { items: {} },
    graduation: G.clean(), ...extra
  };
}

test('5E render() shows the right steps from Lv.46 to Lv.50', () => {
  for (const lv of [46, 47, 48, 49, 50]) {
    const html = G.render(gradProfile(lv), D.RECIPES);
    assert.ok(html.includes('grad-card'), 'card at Lv.' + lv);
    assert.equal(html.includes('grad-stats'), true, 'summary at Lv.' + lv);
    assert.equal(html.includes('data-grad-drink'), lv >= 47, 'drink picker at Lv.' + lv);
    assert.equal(html.includes('data-grad-partner'), lv >= 48, 'partner picker at Lv.' + lv);
    assert.equal(html.includes('BẰNG TỐT NGHIỆP'), lv >= 50, 'diploma at Lv.' + lv);
  }
});

test('5E Lv.47 drink picker lists every owned recipe, not only the first 12', () => {
  const owned = [...D.RECIPES, ...D.SIGNATURE_RECIPES, ...D.CHARACTER_RECIPES, ...D.TRIPLE_LAYER_RECIPES];
  assert.ok(owned.length > 12);
  const p = gradProfile(47);
  const html = G.render(p, owned);
  for (const r of owned) assert.ok(html.includes(`data-grad-drink="${r.id}"`), 'listed ' + r.id);
  const sig = D.SIGNATURE_RECIPES[0], tri = D.TRIPLE_LAYER_RECIPES[0], chr = D.CHARACTER_RECIPES[0];
  for (const r of [sig, tri, chr]) assert.equal(G.setSignatureDrink(p, r.id, owned), true, 'pick ' + r.id);
});

test('Graduation picks require an explicit valid selection, even for the defaults', () => {
  const p = gradProfile(48);
  const dirty = G.clean({ drinkPicked: 'false', partnerPicked: 1 });
  assert.equal(dirty.drinkPicked, false);
  assert.equal(dirty.partnerPicked, false);
  assert.equal(G.setSignatureDrink(p, 'missing', D.RECIPES), false);
  assert.equal(G.setPartner(p, 'missing'), false);
  assert.doesNotMatch(G.render(p, D.RECIPES), /aria-pressed="true"/);
  assert.ok(G.setSignatureDrink(p, 'iced_coffee', D.RECIPES));
  assert.equal(p.graduation.drinkPicked, true);
  assert.equal(p.graduation.partnerPicked, false);
  assert.ok(G.setPartner(p, 'cat'));
  assert.equal(p.graduation.partnerPicked, true);
  const html = G.render(p, D.RECIPES);
  assert.match(html, /data-grad-drink="iced_coffee" aria-pressed="true"/);
  assert.match(html, /data-grad-partner="cat" aria-pressed="true"/);
  assert.equal(html.match(/aria-pressed="true"/g).length, 2);
});

test('Graduation picks the highest base price from the unlocked menu once unless already chosen', () => {
  const menu = D.RECIPES.filter(r => ['iced_coffee', 'bac_xiu'].includes(r.id));
  const p = gradProfile(50);
  assert.ok(G.sync(p, 0, menu));
  assert.equal(p.graduation.sigDrinkId, 'bac_xiu');
  assert.equal(p.graduation.drinkPicked, false);
  assert.equal(G.sync(p, 0, D.RECIPES), false);
  assert.equal(p.graduation.sigDrinkId, 'bac_xiu');
  const chosen = gradProfile(49);
  assert.ok(G.setSignatureDrink(chosen, 'iced_coffee', menu));
  chosen.baristaXp = lvXp(50);
  G.sync(chosen, 0, menu);
  assert.equal(chosen.graduation.sigDrinkId, 'iced_coffee');
});

test('5E the graduation shift itself is not a post-Lv.50 shift', () => {
  // Reached Lv.50 during the shift of day 300 (shiftDay passed in).
  const p = gradProfile(50);
  assert.equal(G.sync(p, 300), true);
  assert.equal(p.graduation.graduatedDay, 300);
  assert.equal(G.recordPostShift(p, 300), false);
  assert.equal(p.graduation.postShifts, 0);
  assert.equal(G.recordPostShift(p, 301), true);
  assert.equal(p.graduation.postShifts, 1);

  // Legacy Lv.50 save opened between shifts (day 300 not played yet): day 300 counts.
  const legacy = gradProfile(50);
  assert.equal(G.sync(legacy), true);
  assert.equal(G.recordPostShift(legacy, 300), true);
  assert.equal(legacy.graduation.postShifts, 1);
});

test('5E clean() zeroes post-50 counters until graduated', () => {
  const c = G.clean({ graduated: false, postShifts: 7, lastPostDay: 99 });
  assert.equal(c.postShifts, 0);
  assert.equal(c.lastPostDay, 0);
  const g = G.clean({ graduated: true, graduatedDay: 10, postShifts: 7, lastPostDay: 99 });
  assert.equal(g.postShifts, 7);
  assert.equal(g.lastPostDay, 99);
});

test('5E celebration fires exactly once and survives a save round-trip', () => {
  const p = gradProfile(49);
  assert.equal(G.markCelebrated(p), false, 'not graduated yet');
  p.baristaXp = lvXp(50);
  G.sync(p);
  assert.equal(G.markCelebrated(p), true);
  assert.equal(G.markCelebrated(p), false);
  const reloaded = { ...p, graduation: G.clean(JSON.parse(JSON.stringify(p.graduation))) };
  assert.equal(G.markCelebrated(reloaded), false, 'not again after reload');
});

test('5E post-Lv.50 visit: deterministic slot, never replaces special orders, only after graduating', () => {
  const p = gradProfile(49);
  const slots = [{ special: false }, { special: false }, { special: true }, { special: false }, { special: true }];
  assert.equal(G.pickShiftAppearance(p, slots, { sigAvailable: true, partnerAvailable: true }), null, 'not before Lv.50');
  p.baristaXp = lvXp(50);
  G.sync(p);
  Object.assign(p.graduation, { sigDrinkId: 'matcha_latte', partnerId: 'bear' });
  const pick = G.pickShiftAppearance(p, slots, { sigAvailable: true, partnerAvailable: true });
  assert.deepEqual({ ...pick }, { slot: 3, sigDrinkId: 'matcha_latte', partnerId: 'bear' });
  assert.equal(G.pickShiftAppearance(p, slots, { sigAvailable: false, partnerAvailable: true }).sigDrinkId, null, 'drink missing ingredients');
  assert.equal(G.pickShiftAppearance(p, slots, { sigAvailable: false, partnerAvailable: false }), null);
  assert.equal(G.pickShiftAppearance(p, [{ special: false }, { special: true }], { sigAvailable: true }), null, 'slot 0 is never used');
  const lined = [{}, { custId: 'cat' }, { custId: 'fox' }, { custId: 'bear' }, { custId: 'cat' }];
  assert.equal(G.pickShiftAppearance(p, lined, { sigAvailable: true, partnerAvailable: true }).slot, 3, 'skips a slot right next to the partner');
  assert.equal(G.pickShiftAppearance(p, lined, { sigAvailable: true, partnerAvailable: false }).slot, 4, 'adjacency only matters for the partner');
  assert.equal(G.pickShiftAppearance(p, [{ custId: 'bear' }, {}], { partnerAvailable: true }).slot, 1, 'falls back to the last free slot');
  assert.ok(G.partnerQuote('bear', 7).length > 10);
});

test('5E visit bonus is tiny and only for the honorary order', () => {
  assert.equal(G.visitBonus({}, 3), 0);
  assert.equal(G.visitBonus({ isHouseSignature: true }, 2), 0);
  assert.equal(G.visitBonus({ isHouseSignature: true }, 3), G.HOUSE_SIG_TIP);
  assert.equal(G.visitBonus({ isGradPartner: true }, 1), 0);
  assert.equal(G.visitBonus({ isGradPartner: true }, 2), G.PARTNER_TIP);
  assert.equal(G.visitBonus({ isGradPartner: true, isHouseSignature: true }, 3), 11);
  assert.ok(G.HOUSE_SIG_TIP + G.PARTNER_TIP <= 12);
});
