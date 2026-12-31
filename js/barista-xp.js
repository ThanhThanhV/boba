// Pure Barista Level 1-50 XP progression, titles, pour FX unlocks, and Master Upgrade gate.
window.BaristaXP = (() => {
  const { t } = window.I18N;
  const MAX_LEVEL = 50;
  const MASTER_UNLOCK_LEVEL = 12;

  const TITLES = [
    { minLv: 1, icon: '🌱' },
    { minLv: 6, icon: '☕' },
    { minLv: 12, icon: '✨' },
    { minLv: 20, icon: '🧋' },
    { minLv: 32, icon: '🏅' },
    { minLv: 45, icon: '👑' }
  ].map(rank => ({ ...rank, get title() { return t('unlock.rank.' + rank.minLv); } }));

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
  const MILESTONES = [6, MASTER_UNLOCK_LEVEL, 15, 20, 25, 30, 32, 35, 40, 45, 46, 47, 48, 50]
    .map(level => ({ level, get text() { return t('rank.milestone.' + level); } }));

  function nextMilestone(level) {
    return MILESTONES.find((m) => m.level > level) || null;
  }

  function nextMilestoneReward(level) {
    const m = nextMilestone(level);
    return m ? m.text : t('rank.milestone.max');
  }

  return {
    MAX_LEVEL, MASTER_UNLOCK_LEVEL, TITLES,
    MILESTONES, xpForLevel, getLevelInfo, estimateLegacyXp, nextMilestone, nextMilestoneReward
  };
})();
