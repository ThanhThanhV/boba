// Pure Barista Level 1-50 XP progression, titles, pour FX unlocks, and Master Upgrade gate.
window.BaristaXP = (() => {
  const MAX_LEVEL = 50;
  const MASTER_UNLOCK_LEVEL = 12;

  const TITLES = [
    { minLv: 1,  title: 'Tập Sự Pha Chế',       icon: '🌱' },
    { minLv: 6,  title: 'Barista Quầy Sáng',    icon: '☕' },
    { minLv: 12, title: 'Chuyên Gia Phân Tầng', icon: '✨' },
    { minLv: 20, title: 'Nghệ Nhân Trà Sữa',    icon: '🧋' },
    { minLv: 32, title: 'Bậc Thầy Pha Chế',     icon: '🏅' },
    { minLv: 45, title: 'Huyền Thoại Boba',     icon: '👑' }
  ];

  function xpForLevel(lv) {
    if (lv >= MAX_LEVEL) return 0;
    return Math.round(60 + lv * 22 + Math.pow(lv, 1.45) * 8);
  }

  function getLevelInfo(totalXp) {
    let xp = Math.max(0, Math.floor(Number(totalXp) || 0));
    let level = 1;
    while (level < MAX_LEVEL) {
      const req = xpForLevel(level);
      if (xp < req) break;
      xp -= req;
      level++;
    }
    const nextXp = level < MAX_LEVEL ? xpForLevel(level) : 0;
    const pct = level >= MAX_LEVEL ? 100 : Math.min(100, Math.round((xp / Math.max(1, nextXp)) * 100));

    let rankObj = TITLES[0];
    for (const t of TITLES) {
      if (level >= t.minLv) rankObj = t;
    }

    const pourFx = level >= 30 ? 'rainbow' : level >= 15 ? 'starlight' : level >= 6 ? 'golden' : 'classic';
    return {
      level,
      curXp: level >= MAX_LEVEL ? 0 : xp,
      nextXp,
      pct,
      title: rankObj.title,
      icon: rankObj.icon,
      pourFx,
      masterUnlocked: level >= MASTER_UNLOCK_LEVEL
    };
  }

  function estimateLegacyXp(raw) {
    const j = raw?.journal;
    if (!j || typeof j !== 'object') return 0;
    const served = Math.max(0, Number(j.served) || 0);
    const exc = Math.max(0, Number(j.excellent) || 0);
    const wins = Math.max(0, Number(j.wins) || 0);
    return Math.min(9999999, Math.round(served * 14 + exc * 6 + wins * 80));
  }

  // Single source of truth for level milestones (Next Goal label and progress bar both use it).
  const MILESTONES = [
    { level: 6, text: 'Lv.6: Mở hiệu ứng tia rót Ánh Vàng ✨' },
    { level: MASTER_UNLOCK_LEVEL, text: `Lv.${MASTER_UNLOCK_LEVEL}: Mở Nâng Cấp Bậc Thầy (Lv.4–5 thiết bị)!` },
    { level: 15, text: 'Lv.15: Mở hiệu ứng tia rót Sao Đêm 🌟' },
    { level: 20, text: 'Lv.20: Danh hiệu Nghệ Nhân Trà Sữa 🧋' },
    { level: 25, text: 'Lv.25 · Tiệc trà Sân Vườn trong Sổ quán 🌿' },
    { level: 30, text: 'Lv.30 · Tia rót Cầu Vồng và Đêm ba tầng 🌙' },
    { level: 32, text: 'Lv.32: Danh hiệu Bậc Thầy Pha Chế 🏅' },
    { level: 35, text: 'Lv.35 · Ca chủ đề Bàn thử vị 🧪' },
    { level: 40, text: 'Lv.40 · Ca chủ đề Lễ hội bạn bè 🎉' },
    { level: 45, text: 'Lv.45: Huyền Thoại Boba 👑 · Tuần lễ Barista' },
    { level: 46, text: 'Lv.46 · Sổ Tổng Kết Hành Trình 📖' },
    { level: 47, text: 'Lv.47 · Chọn Món Đại Diện Quán 🧋' },
    { level: 48, text: 'Lv.48 · Chọn Khách Đồng Hành Danh Dự 🐾' },
    { level: 50, text: 'Lv.50 · Lễ Tốt Nghiệp & Cúp Huyền Thoại 🏆' }
  ];

  function nextMilestone(level) {
    return MILESTONES.find((m) => m.level > level) || null;
  }

  function nextMilestoneReward(level) {
    const m = nextMilestone(level);
    return m ? m.text : '👑 Đã chạm đỉnh Barista Lv.50!';
  }

  return {
    MAX_LEVEL, MASTER_UNLOCK_LEVEL, TITLES,
    MILESTONES, xpForLevel, getLevelInfo, estimateLegacyXp, nextMilestone, nextMilestoneReward
  };
})();
