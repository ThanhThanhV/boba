// Stage 5E: Lv.45..50 Graduation Journey, Counter Trophy & Post-50 Replay.
// Never gates Lv.50 rewards on side stories or 5D projects; preserves all XP and assets.
window.BaristaGraduation = (() => {
  const PREVIEW_LV = 45;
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
  const PARTNER_QUOTES = {
    cat: ['Meo~ Tớ ghé ủng hộ quán của Barista Huyền Thoại đây!', 'Chuông may mắn của tớ reo vang từ lúc bạn tốt nghiệp đó!'],
    bear: ['Gấu Bơ tới chung vui nè! Cho tớ một ly thật đặc biệt nhé.', 'Từ ngày bạn lên Lv.50, quán thơm mùi Matcha hơn hẳn!'],
    fox: ['Cáo Kính ghi chép: quán này xứng đáng 5 sao. Pha cho tớ nhé!', 'Tớ dẫn cả đám bạn tới khoe Barista tốt nghiệp đây!'],
    bunny: ['Thỏ Bông mang hoa tới chúc mừng nè! Pha cho tớ một ly nha~', 'Tớ kể với cả xóm về Lễ Tốt Nghiệp của bạn rồi đó!'],
    corgi: ['Gâu! Corgi Phô Mai tới cổ vũ chủ quán Huyền Thoại!', 'Tớ chạy một mạch tới đây chỉ để uống ly của bạn đó!'],
    capybara: ['Capybara thong thả ghé quán… ly của bạn làm ngày dài dịu lại.', 'Ngồi đây ngắm bạn pha là thấy bình yên rồi~']
  };
  const HOUSE_SIG_QUOTE = 'Cho mình đúng Món Đại Diện của quán nhé!';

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
      sigDrinkId: typeof r.sigDrinkId === 'string' && (!drinks.size || drinks.has(r.sigDrinkId)) ? r.sigDrinkId : 'iced_coffee',
      partnerId: typeof r.partnerId === 'string' && (!custs.size || custs.has(r.partnerId)) ? r.partnerId : 'cat',
      postShifts: graduated ? count(r.postShifts) : 0,
      lastPostDay: graduated ? count(r.lastPostDay) : 0
    };
  }

  // Idempotent sync: players who reach Lv.50 (including legacy Lv.50 saves) unlock graduation immediately once.
  // shiftDay = the career day being played or closed right now (0 when outside a shift).
  // That shift is the graduation shift, so it never counts as a post-Lv.50 shift.
  function sync(p, shiftDay = 0) {
    if (!p) return false;
    if (!p.graduation) p.graduation = clean();
    const lv = getLevel(p);
    if (lv >= GRAD_LV && !p.graduation.graduated) {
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
    return true;
  }

  function setPartner(p, custId) {
    if (!p || getLevel(p) < PARTNER_LV) return false;
    const c = (window.BARISTA_DATA?.CUSTOMERS || []).find((x) => x.id === custId);
    if (!c || (p.stars || 0) < (c.reqStars || 0)) return false;
    p.graduation.partnerId = custId;
    return true;
  }

  function toggleTrophy(p) {
    if (!p?.graduation?.graduated) return false;
    p.graduation.showTrophy = !p.graduation.showTrophy;
    return true;
  }

  function render(p, unlockedRecipes = []) {
    const lv = getLevel(p);
    if (lv < PREVIEW_LV) return '';
    sync(p);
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

    const stepsHtml = `
      <div class="grad-steps">
        <span class="${lv >= PREVIEW_LV ? 'done' : ''}">Lv.45 Xem trước</span>
        <span class="${lv >= SUMMARY_LV ? 'done' : ''}">Lv.46 Tổng kết</span>
        <span class="${lv >= DRINK_LV ? 'done' : ''}">Lv.47 Món đại diện</span>
        <span class="${lv >= PARTNER_LV ? 'done' : ''}">Lv.48 Khách đồng hành</span>
        <span class="${lv >= GRAD_LV ? 'done' : ''}">Lv.50 Tốt nghiệp</span>
      </div>`;

    const summaryHtml = lv >= SUMMARY_LV ? `
      <div class="grad-stats">
        <div>Ca đã chốt: <b>${p.journal?.days || 0}</b> · Ly đã bán: <b>${p.journal?.served || 0}</b> (${p.journal?.excellent || 0} ly 3⭐)</div>
        <div>Tri kỷ: <b>${soulmates}/6</b> · Bưu thiếp: <b>${p.journal?.cards?.length || 0}/6</b> · Dấu 5A: <b>${p.journey?.stamps || 0}</b></div>
        <div>Thử thách: <b>${chStars}/90 ⭐</b> · Dự án 5D: <b>${projDone}/12</b> · Kỷ lục Đua: <b>${p.bestEndless || 0}</b></div>
      </div>` : '';

    const drinkPickerHtml = lv >= DRINK_LV ? `
      <div class="grad-picker">
        <label>🧋 Món đại diện: <b>${drink?.name || 'Cà Phê Đá'}</b></label>
        <div class="grad-chips">${(unlockedRecipes.length ? unlockedRecipes : allRecs.slice(0, 6)).map((r) =>
          `<button data-grad-drink="${r.id}" aria-pressed="${g.sigDrinkId === r.id}">${r.name}</button>`
        ).join('')}</div>
      </div>` : '';

    const partnerPickerHtml = lv >= PARTNER_LV ? `
      <div class="grad-picker">
        <label>🐾 Khách đồng hành: <b>${partner?.name || 'Mèo Mochi'}</b></label>
        <div class="grad-chips">${(data?.CUSTOMERS || []).filter((c) => (p.stars || 0) >= (c.reqStars || 0)).map((c) =>
          `<button data-grad-partner="${c.id}" aria-pressed="${g.partnerId === c.id}">${c.name}</button>`
        ).join('')}</div>
      </div>` : '';

    const diplomaHtml = g.graduated ? `
      <div class="grad-diploma">
        <div class="grad-diploma-head">
          <img src="${partner?.img || ''}" alt="${partner?.name || ''}"/>
          <div>
            <b>🎓 BẰNG TỐT NGHIỆP BARISTA HUYỀN THOẠI · LV.50</b><br>
            <small>Món đại diện: <b>${drink?.name || ''}</b> · Đồng hành: <b>${partner?.name || ''}</b></small><br>
            <small>Cấp ngày ${g.graduatedDay} · Ca chơi tiếp sau Lv.50: <b>${g.postShifts}</b></small>
          </div>
        </div>
        <p>“Cảm ơn chủ quán đã giữ ngọn lửa ấm áp suốt hành trình Boba Paws. Mọi tài sản, XP và kỷ niệm đều được giữ nguyên để bạn tự do quay lại bất cứ lúc nào!”</p>
        <div class="grad-actions">
          <button data-grad-trophy="1">${g.showTrophy ? 'Ẩn Cúp & Bảng hiệu Lv.50' : '🏆 Trưng Cúp & Bảng hiệu Lv.50'}</button>
          <button data-grad-replay="workshop">🧪 Chơi lại Ca chủ đề</button>
          <button data-grad-replay="projects">🏗️ Mở Dự án 5D</button>
          <button data-grad-replay="challenges">🏆 30 Màn Thử Thách</button>
        </div>
      </div>` : `<small>${lv >= READY_LV ? '✨ Chỉ còn 1 cấp nữa là mở Lễ Tốt Nghiệp & Cúp đặt quầy Lv.50!' : `Còn ${GRAD_LV - lv} cấp để nhận Cúp Huyền Thoại Lv.50 (không yêu cầu hoàn thành truyện phụ).`}</small>`;

    return `<section class="grad-card ${g.graduated ? 'graduated' : ''}">
      <h3>${g.graduated ? '🎓 Lễ Tốt Nghiệp Barista Lv.50' : `🎓 Hướng tới Lễ Tốt Nghiệp (Lv.${lv}/50)`}</h3>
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
    return q ? q[count(day) % q.length] : HOUSE_SIG_QUOTE;
  }

  // Bonus coins for serving the honorary visit; 0 for any normal order.
  function visitBonus(order, stars) {
    return (order?.isHouseSignature && stars === 3 ? HOUSE_SIG_TIP : 0) + (order?.isGradPartner && stars >= 2 ? PARTNER_TIP : 0);
  }

  return {
    HOUSE_SIG_TIP, PARTNER_TIP, PARTNER_PATIENCE, HOUSE_SIG_QUOTE,
    pickShiftAppearance, partnerQuote, visitBonus,
    PREVIEW_LV, SUMMARY_LV, DRINK_LV, PARTNER_LV, READY_LV, GRAD_LV,
    clean, sync, markCelebrated, recordPostShift, setSignatureDrink, setPartner, toggleTrophy, render
  };
})();
