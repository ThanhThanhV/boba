// Stage 5D: Long-Term Decor Projects (4 areas x 3 steps = 320,000 coins sink + surplus Ticket color tints).
// Completely separate from barista57 Full Shop milestone; never gates stories, XP or Lv.50 graduation.
window.BaristaProjects = (() => {
  const TINT_COST = 3; // Tickets per extra color palette

  const CATALOG = [
    {
      id: 'terrace',
      icon: '🌅',
      name: 'Sân Thượng Ánh Hoàng Hôn',
      tints: [
        { id: 'warm',   name: 'Nắng Chiều',   color: '#e59a54', cost: 0 },
        { id: 'rose',   name: 'Hoàng Hôn Hồng', color: '#d96c8e', cost: TINT_COST },
        { id: 'indigo', name: 'Chạng Vạng Tím', color: '#6b5eb8', cost: TINT_COST }
      ],
      steps: [
        {
          cost: 15000,
          name: 'Dựng giàn gỗ & đèn dây sân thượng',
          reqLabel: 'Đạt ít nhất 5 ca đã chốt',
          check: (p) => (p.journal?.days || 0) >= 5
        },
        {
          cost: 25000,
          name: 'Bố trí ghế mây & cây xanh đón gió',
          reqLabel: 'Phục vụ ít nhất 20 ly đạt 3⭐',
          check: (p) => (p.journal?.excellent || 0) >= 20
        },
        {
          cost: 40000,
          name: 'Khánh thành Sân Thượng Ánh Hoàng Hôn',
          reqLabel: 'Đạt Barista Lv.32 hoặc có ít nhất 1 Tri kỷ',
          check: (p) => getLevel(p) >= 32 || soulmateCount(p) >= 1
        }
      ]
    },
    {
      id: 'photo_corner',
      icon: '📸',
      name: 'Góc Check-in Kỷ Niệm',
      tints: [
        { id: 'cream',  name: 'Kem Phim Cũ',  color: '#d4a359', cost: 0 },
        { id: 'pastel', name: 'Pastel Kẹo',   color: '#e87ca8', cost: TINT_COST },
        { id: 'mint',   name: 'Bạc Hà Sáng',  color: '#46a68c', cost: TINT_COST }
      ],
      steps: [
        {
          cost: 15000,
          name: 'Tường bưu thiếp khách quen',
          reqLabel: 'Sưu tập đủ 6/6 bưu thiếp',
          check: (p) => (p.journal?.cards?.length || 0) >= 6
        },
        {
          cost: 25000,
          name: 'Phông nền ly trà sữa nghệ thuật',
          reqLabel: 'Mở ít nhất 3 món Signature',
          check: (p) => (p.unlockedSignatures?.length || 0) >= 3
        },
        {
          cost: 40000,
          name: 'Khánh thành Góc Check-in Studio',
          reqLabel: 'Đạt Barista Lv.35 hoặc có ít nhất 3 Tri kỷ',
          check: (p) => getLevel(p) >= 35 || soulmateCount(p) >= 3
        }
      ]
    },
    {
      id: 'roastery',
      icon: '☕',
      name: 'Góc Rang Xay Thủ Công',
      tints: [
        { id: 'copper', name: 'Đồng Cổ Điển', color: '#b56537', cost: 0 },
        { id: 'walnut', name: 'Gỗ Óc Chó',    color: '#6e452b', cost: TINT_COST },
        { id: 'gold',   name: 'Vàng Nghệ Nhân', color: '#c79b2c', cost: TINT_COST }
      ],
      steps: [
        {
          cost: 15000,
          name: 'Quầy hạt rang nguyên bản',
          reqLabel: 'Đạt Barista Lv.32',
          check: (p) => getLevel(p) >= 32
        },
        {
          cost: 25000,
          name: 'Máy xay đồng thủ công',
          reqLabel: 'Phục vụ tổng cộng ít nhất 100 ly',
          check: (p) => (p.journal?.served || 0) >= 100
        },
        {
          cost: 40000,
          name: 'Khánh thành Góc Hương Nghệ Nhân',
          reqLabel: 'Đạt Barista Lv.38',
          check: (p) => getLevel(p) >= 38
        }
      ]
    },
    {
      id: 'gallery',
      icon: '🏛️',
      name: 'Triển Lãm Kỷ Niệm Quán',
      tints: [
        { id: 'ivory',  name: 'Ngà Bảo Tàng', color: '#c9a675', cost: 0 },
        { id: 'royal',  name: 'Nhung Hoàng Gia', color: '#6b479e', cost: TINT_COST },
        { id: 'jade',   name: 'Ngọc Bích',    color: '#2e8268', cost: TINT_COST }
      ],
      steps: [
        {
          cost: 15000,
          name: 'Tủ kính trưng bày nhãn ly',
          reqLabel: 'Đạt Barista Lv.35',
          check: (p) => getLevel(p) >= 35
        },
        {
          cost: 25000,
          name: 'Khung tranh hành trình quán',
          reqLabel: 'Đạt ít nhất 4 dấu Hành trình hoặc Lv.38',
          check: (p) => (p.journey?.stamps || 0) >= 4 || getLevel(p) >= 38
        },
        {
          cost: 40000,
          name: 'Khánh thành Phòng Triển Lãm Boba Paws',
          reqLabel: 'Đạt Barista Lv.42',
          check: (p) => getLevel(p) >= 42
        }
      ]
    }
  ];

  const BY_ID = Object.fromEntries(CATALOG.map((c) => [c.id, c]));

  function getLevel(p) {
    return window.BaristaXP ? window.BaristaXP.getLevelInfo(p?.baristaXp || 0).level : 1;
  }

  function soulmateCount(p) {
    return Object.values(p?.hearts || {}).filter((h) => (Number(h) || 0) >= 50).length;
  }

  function unlocked(p) {
    if (!p) return false;
    if (getLevel(p) >= 30) return true;
    const ms = p.journal?.metrics?.milestones;
    if (ms?.allShopDay && ms?.masterShopDay) return true;
    // Also unlock if all coin-priced Studio items (24 items) are owned
    const studioItems = window.BaristaDecorStudio?.ITEMS || [];
    const coinItems = studioItems.filter((i) => i.currency === 'coins');
    if (coinItems.length > 0 && coinItems.every((i) => p.decorStudio?.owned?.includes(i.id))) return true;
    return false;
  }

  function clean(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const items = {};
    for (const proj of CATALOG) {
      const entry = r.items?.[proj.id];
      const validTints = new Set(proj.tints.map((t) => t.id));
      const defaultTint = proj.tints[0].id;
      const stage = Number.isSafeInteger(entry?.stage) ? Math.max(0, Math.min(3, entry.stage)) : 0;
      const ownedTints = [...new Set([
        defaultTint,
        ...(Array.isArray(entry?.tints) ? entry.tints.filter((id) => validTints.has(id)) : [])
      ])];
      const activeTint = ownedTints.includes(entry?.tint) ? entry.tint : defaultTint;
      items[proj.id] = {
        stage,
        tints: ownedTints,
        tint: activeTint,
        show: stage > 0 && entry?.show !== false
      };
    }
    return { items };
  }

  function canBuildNext(p, projId) {
    const proj = BY_ID[projId];
    if (!proj || !p || !unlocked(p)) return { ok: false, reason: 'Mở ở Lv.30 hoặc sau khi mua hết đồ Xu' };
    const st = p.projects?.items?.[projId];
    if (!st || st.stage >= proj.steps.length) return { ok: false, reason: 'Đã hoàn thành 3/3 ✓' };
    const step = proj.steps[st.stage];
    if (!step.check(p)) return { ok: false, reason: step.reqLabel };
    if ((p.coins || 0) < step.cost) {
      return { ok: false, reason: `Thiếu ${(step.cost - (p.coins || 0)).toLocaleString('vi-VN')} 🪙`, cost: step.cost };
    }
    return { ok: true, step, nextStage: st.stage + 1, cost: step.cost };
  }

  function buildNext(p, projId) {
    const check = canBuildNext(p, projId);
    if (!check.ok) return { ok: false, reason: check.reason };
    p.coins -= check.cost;
    const st = p.projects.items[projId];
    st.stage = check.nextStage;
    st.show = true;
    return { ok: true, stage: st.stage, cost: check.cost, step: check.step, proj: BY_ID[projId] };
  }

  function selectOrBuyTint(p, projId, tintId) {
    const proj = BY_ID[projId];
    const st = p?.projects?.items?.[projId];
    if (!proj || !st || st.stage <= 0) return { ok: false, reason: 'Cần xây ít nhất Bước 1' };
    const tint = proj.tints.find((t) => t.id === tintId);
    if (!tint) return { ok: false, reason: 'Bảng màu không hợp lệ' };
    if (st.tints.includes(tintId)) {
      st.tint = tintId;
      return { ok: true, purchased: false, tint };
    }
    const tickets = p.dailyMeta?.tickets || 0;
    if (tickets < tint.cost) return { ok: false, reason: `Thiếu ${tint.cost - tickets} 🎟️` };
    p.dailyMeta.tickets -= tint.cost;
    st.tints.push(tintId);
    st.tint = tintId;
    return { ok: true, purchased: true, cost: tint.cost, tint };
  }

  function toggleDisplay(p, projId) {
    const st = p?.projects?.items?.[projId];
    if (!st || st.stage <= 0) return false;
    st.show = !st.show;
    return true;
  }

  function getDisplayed(p) {
    const out = [];
    for (const proj of CATALOG) {
      const st = p?.projects?.items?.[proj.id];
      if (!st || st.stage <= 0 || !st.show) continue;
      const tintObj = proj.tints.find((t) => t.id === st.tint) || proj.tints[0];
      out.push({ id: proj.id, icon: proj.icon, name: proj.name, stage: st.stage, color: tintObj.color, tintName: tintObj.name });
    }
    return out;
  }

  function render(p, armedKey = '') {
    const isOpen = unlocked(p);
    if (!isOpen) {
      return `<div class="log-event"><h3>🏗️ Dự án trang trí dài hạn</h3>
        Mở khóa khi đạt <b>Barista Lv.30</b> hoặc mua hết toàn bộ nhóm đồ Xu.<br>
        Mỗi dự án gồm 3 bước (15.000 / 25.000 / 40.000 🪙) kết hợp mục tiêu thực chơi và lựa chọn bảng màu bằng 🎟️ Tem dư. Hoàn toàn độc lập, không ảnh hưởng mốc Toàn bộ Shop hay cốt truyện!</div>`;
    }
    const coins = (p.coins || 0).toLocaleString('vi-VN');
    const tickets = p.dailyMeta?.tickets || 0;
    const totalBuilt = CATALOG.reduce((s, c) => s + (p.projects?.items?.[c.id]?.stage || 0), 0);
    const cards = CATALOG.map((proj) => {
      const st = p.projects.items[proj.id];
      const activeTint = proj.tints.find((t) => t.id === st.tint) || proj.tints[0];
      const nextStep = proj.steps[st.stage];
      let actionHtml = '';
      if (nextStep) {
        const check = canBuildNext(p, proj.id);
        const key = `${proj.id}:${st.stage}`;
        const armed = armedKey === key;
        const costStr = nextStep.cost.toLocaleString('vi-VN');
        actionHtml = `
          <div class="proj-step">
            <b>Bước ${st.stage + 1}/3: ${nextStep.name}</b>
            <small>Điều kiện: ${nextStep.reqLabel} · Chi phí: <b>${costStr} 🪙</b></small>
            <button data-proj-build="${proj.id}" data-proj-stage="${st.stage}" ${check.ok ? '' : 'disabled'}>
              ${armed ? `⚠️ Bấm lần nữa xác nhận chi ${costStr} 🪙` : check.ok ? `🏗️ Xây Bước ${st.stage + 1} (${costStr} 🪙)` : check.reason}
            </button>
          </div>`;
      } else {
        actionHtml = `<div class="proj-done">✨ Đã khánh thành trọn vẹn 3/3 bước!</div>`;
      }

      const tintBar = st.stage > 0 ? `
        <div class="proj-tints">
          ${proj.tints.map((t) => {
            const owned = st.tints.includes(t.id);
            const selected = st.tint === t.id;
            const label = selected ? `✓ ${t.name}` : owned ? t.name : `${t.name} (${t.cost}🎟️)`;
            return `<button data-proj-tint="${proj.id}" data-tint-id="${t.id}" aria-pressed="${selected}" style="--tint:${t.color}">${label}</button>`;
          }).join('')}
          <button data-proj-toggle="${proj.id}">${st.show ? 'Ẩn khỏi quầy' : 'Trưng trên quầy'}</button>
        </div>` : '';

      return `<section class="proj-card" style="--proj-color:${activeTint.color}">
        <div class="proj-head"><b>${proj.icon} ${proj.name}</b><span>${st.stage}/3 bước</span></div>
        ${actionHtml}
        ${tintBar}
      </section>`;
    }).join('');

    return `<h3>🏗️ Dự Án Dài Hạn (${totalBuilt}/${CATALOG.length * 3} bước)</h3>
      <p>Số dư: <b>${coins} 🪙</b> · <b>${tickets} 🎟️</b>. Tách riêng khỏi mốc Toàn bộ Shop. Các khoản chi lớn yêu cầu bấm xác nhận 2 lần.</p>
      ${cards}`;
  }

  return {
    TINT_COST, CATALOG, BY_ID,
    unlocked, clean, canBuildNext, buildNext, selectOrBuyTint, toggleDisplay, getDisplayed, render
  };
})();
