// Stage 5E: Lv.45..50 Graduation Journey, Counter Trophy & Post-50 Replay.
// Never gates Lv.50 rewards on side stories or 5D projects; preserves all XP and assets.
window.BaristaGraduation = (() => {
  const PREVIEW_LV = 45;
  const PEEK_LV = PREVIEW_LV - 5;
  const SUMMARY_LV = 46;
  const DRINK_LV = 47;
  const PARTNER_LV = 48;
  const READY_LV = 49;
  const GRAD_LV = 50;

  const count = (n) => (Number.isSafeInteger(n) && n > 0 ? Math.min(n, 99999999) : 0);

  // Post-Lv.50 living rewards: small on purpose (well under 1% of a late-game shift's profit, no XP).
  const HOUSE_SIG_TIP = 6;      // 3 stars on the house signature drink
  const PARTNER_TIP = 5;        // 2+ stars for the honorary partner
  const PARTNER_PATIENCE = 1.15;
  // Quotes are looked up when a visit is generated, so they follow the current language.
  const tr = (key, vars) => window.I18N.t(key, vars);
  const PARTNER_QUOTES = Object.fromEntries(['cat', 'bear', 'fox', 'bunny', 'corgi', 'capybara', 'platypus']
    .map((id) => [id, [0, 1].map((n) => 'grad.quote.' + id + '.' + n)]));

  function getLevel(p) {
    return window.BaristaXP ? window.BaristaXP.getLevelInfo(p?.baristaXp || 0).level : 1;
  }

  function validDrinkIds() {
    const d = window.BARISTA_DATA;
    if (!d) return new Set();
    return new Set([
      ...(d.RECIPES || []).map((r) => r.id),
      ...(d.SIGNATURE_RECIPES || []).map((r) => r.id),
      ...(d.CHARACTER_RECIPES || []).map((r) => r.id),
      ...(d.TRIPLE_LAYER_RECIPES || []).map((r) => r.id)
    ]);
  }

  function validCustomerIds() {
    const d = window.BARISTA_DATA;
    return new Set((d?.CUSTOMERS || []).map((c) => c.id));
  }

  function clean(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const drinks = validDrinkIds();
    const custs = validCustomerIds();
    const graduated = !!r.graduated;
    return {
      graduated,
      graduatedDay: graduated ? count(r.graduatedDay) : 0,
      celebrated: graduated && !!r.celebrated,
      showTrophy: graduated && r.showTrophy !== false,
      drinkPicked: r.drinkPicked === undefined ? graduated : r.drinkPicked === true,
      partnerPicked: r.partnerPicked === undefined ? graduated : r.partnerPicked === true,
      sigDrinkId: typeof r.sigDrinkId === 'string' && (!drinks.size || drinks.has(r.sigDrinkId)) ? r.sigDrinkId : 'iced_coffee',
      partnerId: typeof r.partnerId === 'string' && (!custs.size || custs.has(r.partnerId)) ? r.partnerId : 'cat',
      postShifts: graduated ? count(r.postShifts) : 0,
      lastPostDay: graduated ? count(r.lastPostDay) : 0
    };
  }

  // Idempotent sync: players who reach Lv.50 (including legacy Lv.50 saves) unlock graduation immediately once.
  // shiftDay = the career day being played or closed right now (0 when outside a shift).
  // That shift is the graduation shift, so it never counts as a post-Lv.50 shift.
  function sync(p, shiftDay = 0, unlockedRecipes = []) {
    if (!p) return false;
    if (!p.graduation) p.graduation = clean();
    const lv = getLevel(p);
    if (lv >= GRAD_LV && !p.graduation.graduated) {
      if (!p.graduation.drinkPicked) {
        let best;
        for (const recipe of unlockedRecipes) {
          if (Number.isFinite(recipe.basePrice) && (!best || recipe.basePrice > best.basePrice)) best = recipe;
        }
        if (best) p.graduation.sigDrinkId = best.id;
      }
      p.graduation.graduated = true;
      p.graduation.graduatedDay = Math.max(1, count(p.day));
      p.graduation.showTrophy = true;
      p.graduation.lastPostDay = count(shiftDay) || Math.max(0, p.graduation.graduatedDay - 1);
      return true;
    }
    return false;
  }

  // Returns true exactly once per save: the first time a graduated profile should be congratulated.
  function markCelebrated(p) {
    if (!p?.graduation?.graduated || p.graduation.celebrated) return false;
    p.graduation.celebrated = true;
    return true;
  }

  function recordPostShift(p, day) {
    if (!p?.graduation?.graduated || !count(day)) return false;
    if (day <= p.graduation.lastPostDay) return false;
    p.graduation.lastPostDay = day;
    p.graduation.postShifts = count(p.graduation.postShifts) + 1;
    return true;
  }

  function setSignatureDrink(p, drinkId, unlockedRecipes) {
    if (!p || getLevel(p) < DRINK_LV) return false;
    const allowed = new Set((unlockedRecipes || []).map((r) => r.id));
    if (!allowed.has(drinkId)) return false;
    p.graduation.sigDrinkId = drinkId;
    p.graduation.drinkPicked = true;
    return true;
  }

  function setPartner(p, custId) {
    if (!p || getLevel(p) < PARTNER_LV) return false;
    const c = (window.BARISTA_DATA?.CUSTOMERS || []).find((x) => x.id === custId);
    if (!c || (p.stars || 0) < (c.reqStars || 0)) return false;
    p.graduation.partnerId = custId;
    p.graduation.partnerPicked = true;
    return true;
  }

  function toggleTrophy(p) {
    if (!p?.graduation?.graduated) return false;
    p.graduation.showTrophy = !p.graduation.showTrophy;
    return true;
  }

  function render(p, unlockedRecipes = []) {
    const lv = getLevel(p);
    if (lv < PEEK_LV) return '';
    const stepsHtml = `
      <div class="grad-steps">
        ${[PREVIEW_LV, SUMMARY_LV, DRINK_LV, PARTNER_LV, GRAD_LV].map(step =>
          `<span class="${lv >= step ? 'done' : ''}">${tr('grad.step.' + step)}</span>`
        ).join('')}
      </div>`;
    if (lv < PREVIEW_LV) {
      const n = PREVIEW_LV - lv;
      return `<section class="grad-card">
        <h3>${tr('grad.peek')}</h3>
        ${stepsHtml}
        <small>${n === 1 ? tr('grad.peekOneLeft') : tr('grad.peekLevelsLeft', { n })}</small>
      </section>`;
    }
    sync(p, 0, unlockedRecipes);
    const g = p.graduation;
    const data = window.BARISTA_DATA;
    const partner = (data?.CUSTOMERS || []).find((c) => c.id === g.partnerId) || data?.CUSTOMERS?.[0];
    const allRecs = [
      ...(data?.RECIPES || []),
      ...(data?.SIGNATURE_RECIPES || []),
      ...(data?.CHARACTER_RECIPES || []),
      ...(data?.TRIPLE_LAYER_RECIPES || [])
    ];
    const drink = allRecs.find((r) => r.id === g.sigDrinkId) || allRecs[0];
    const soulmates = Object.values(p.hearts || {}).filter((h) => (Number(h) || 0) >= 50).length;
    const chStars = window.BaristaChallenges ? window.BaristaChallenges.totalStars(p.challenges) : 0;
    const projDone = Object.values(p.projects?.items || {}).reduce((s, it) => s + (it.stage || 0), 0);

    const summaryHtml = lv >= SUMMARY_LV ? `
      <div class="grad-stats">
        <div>${tr('grad.stats.0', { days: p.journal?.days || 0, served: p.journal?.served || 0, excellent: p.journal?.excellent || 0 })}</div>
        <div>${tr('grad.stats.1', { soulmates, cards: p.journal?.cards?.length || 0, stamps: p.journey?.stamps || 0, total: (data?.CUSTOMERS || []).length || 7 })}</div>
        <div>${tr('grad.stats.2', { stars: chStars, projects: projDone, rush: p.bestEndless || 0 })}</div>
      </div>` : '';

    const drinkPickerHtml = lv >= DRINK_LV ? `
      <div class="grad-picker">
        <label>${tr('grad.drink')} <b>${drink?.name || tr('grad.drinkDefault')}</b></label>
        <div class="grad-chips">${(unlockedRecipes.length ? unlockedRecipes : allRecs.slice(0, 6)).map((r) =>
          `<button data-grad-drink="${r.id}" aria-pressed="${g.drinkPicked && g.sigDrinkId === r.id}">${r.name}</button>`
        ).join('')}</div>
      </div>` : '';

    const partnerPickerHtml = lv >= PARTNER_LV ? `
      <div class="grad-picker">
        <label>${tr('grad.partner')} <b>${partner?.name || tr('alt.cat')}</b></label>
        <div class="grad-chips">${(data?.CUSTOMERS || []).filter((c) => (p.stars || 0) >= (c.reqStars || 0)).map((c) =>
          `<button data-grad-partner="${c.id}" aria-pressed="${g.partnerPicked && g.partnerId === c.id}">${c.name}</button>`
        ).join('')}</div>
      </div>` : '';

    const diplomaHtml = g.graduated ? `
      <div class="grad-diploma">
        <div class="grad-diploma-head">
          <img src="${partner?.img || ''}" alt="${partner?.name || ''}"/>
          <div>
            <b>${tr('grad.diploma')}</b><br>
            <small>${tr('grad.diplomaPicks', { drink: drink?.name || '', partner: partner?.name || '' })}</small><br>
            <small>${tr('grad.diplomaDay', { day: g.graduatedDay, n: g.postShifts })}</small>
          </div>
        </div>
        <p>${tr('grad.thanks')}</p>
        <div class="grad-actions">
          <button data-grad-trophy="1">${g.showTrophy ? tr('grad.hideTrophy') : tr('grad.showTrophy')}</button>
          <button data-grad-replay="workshop">${tr('grad.replay.workshop')}</button>
          <button data-grad-replay="projects">${tr('grad.replay.projects')}</button>
          <button data-grad-replay="challenges">${tr('grad.replay.challenges')}</button>
        </div>
      </div>` : `<small>${lv >= READY_LV ? tr('grad.oneLeft') : tr('grad.levelsLeft', { n: GRAD_LV - lv })}</small>`;

    return `<section class="grad-card ${g.graduated ? 'graduated' : ''}">
      <h3>${g.graduated ? tr('grad.title') : tr('grad.towards', { lv })}</h3>
      ${stepsHtml}
      ${summaryHtml}
      ${drinkPickerHtml}
      ${partnerPickerHtml}
      ${diplomaHtml}
    </section>`;
  }

  // Picks the queue slot for the post-Lv.50 honorary visit. Pure and deterministic (no RNG),
  // so non-graduated days and the economy audit stay identical.
  // slots[i].special marks VIP / mystery / critic / postcard slots that must not be replaced.
  function pickShiftAppearance(p, slots, opts = {}) {
    if (!p?.graduation?.graduated || !Array.isArray(slots)) return null;
    const sig = !!opts.sigAvailable, partner = !!opts.partnerAvailable;
    if (!sig && !partner) return null;
    const pid = partner ? p.graduation.partnerId : null;
    // Like the normal queue, avoid the same guest twice in a row when the partner drops by.
    const nextToPartner = (i) => !!pid && (slots[i - 1]?.custId === pid || slots[i + 1]?.custId === pid);
    let slot = -1;
    for (let i = slots.length - 1; i >= 1; i--) {
      if (slots[i]?.special) continue;
      if (slot < 0) slot = i;
      if (!nextToPartner(i)) { slot = i; break; }
    }
    return slot < 0 ? null : { slot, sigDrinkId: sig ? p.graduation.sigDrinkId : null, partnerId: pid };
  }

  function partnerQuote(custId, day) {
    const q = PARTNER_QUOTES[custId];
    return q ? tr(q[count(day) % q.length]) : tr('grad.houseQuote');
  }

  // Bonus coins for serving the honorary visit; 0 for any normal order.
  function visitBonus(order, stars) {
    return (order?.isHouseSignature && stars === 3 ? HOUSE_SIG_TIP : 0) + (order?.isGradPartner && stars >= 2 ? PARTNER_TIP : 0);
  }

  return {
    HOUSE_SIG_TIP, PARTNER_TIP, PARTNER_PATIENCE,
    get HOUSE_SIG_QUOTE() { return tr('grad.houseQuote'); },
    pickShiftAppearance, partnerQuote, visitBonus,
    PEEK_LV, PREVIEW_LV, SUMMARY_LV, DRINK_LV, PARTNER_LV, READY_LV, GRAD_LV,
    clean, sync, markCelebrated, recordPostShift, setSignatureDrink, setPartner, toggleTrophy, render
  };
})();
