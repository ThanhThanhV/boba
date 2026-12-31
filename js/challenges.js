// Pure 30-Stage Independent Challenge Mode (3 stars per stage, one-time first-clear rewards).
window.BaristaChallenges = (() => {
  const { t } = window.I18N;
  const TYPES = [
    { id: 'precision', icon: '🎯' },
    { id: 'speed',     icon: '⚡' },
    { id: 'no_helper', icon: '🐾' },
    { id: 'mystery',   icon: '🕵️' },
    { id: 'vip_rush',  icon: '👑' },
    { id: 'zero_waste',icon: '♻️' }
  ].map(type => ({
    ...type,
    get label() { return t('challenge.' + type.id); },
    get desc() { return t('challenge.' + type.id + '.desc'); }
  }));

  // Deterministic recipe pools using progressively richer drinks across 30 stages
  const EASY_RECIPES = ['iced_coffee', 'bac_xiu', 'matcha_cream', 'matcha_latte', 'dirty_matcha'];
  const MID_RECIPES = [...EASY_RECIPES, 'strawberry_boba', 'mango_tea', 'sunset_tea'];
  const HARD_RECIPES = [...MID_RECIPES, 'taro_boba', 'taro_latte', 'ocean_soda', 'galaxy_soda'];

  const STAGES = Array.from({ length: 30 }, (_, idx) => {
    const id = idx + 1;
    const typeObj = TYPES[idx % TYPES.length];
    const tier = Math.floor(idx / 6); // 0..4
    const count = Math.min(5, 2 + Math.floor(idx / 7)); // 2..5 customers per stage
    const pool = tier === 0 ? EASY_RECIPES : tier <= 2 ? MID_RECIPES : HARD_RECIPES;
    const recipeIds = [];
    for (let k = 0; k < count; k++) {
      recipeIds.push(pool[(idx * 3 + k * 2) % pool.length]);
    }
    const isMilestone = id % 5 === 0;
    return {
      id,
      type: typeObj.id,
      icon: typeObj.icon,
      get title() { return t('challenge.stage', { id, label: typeObj.label }); },
      get desc() { return t('challenge.desc', { desc: typeObj.desc, count }); },
      count,
      recipeIds,
      patienceMult: typeObj.id === 'speed' ? 0.72 : typeObj.id === 'vip_rush' ? 0.78 : Math.max(0.76, 1.0 - tier * 0.04),
      noHelper: typeObj.id === 'no_helper',
      allMystery: typeObj.id === 'mystery',
      allVip: typeObj.id === 'vip_rush',
      zeroWaste: typeObj.id === 'zero_waste',
      rewardCoins: 30 + id * 4,
      rewardXp: 30 + id * 3,
      rewardTickets3Star: isMilestone ? 2 : 1
    };
  });

  // Daily special: one stage per real date, the same for every player on that date.
  function dateSeed(isoDate) {
    let h = 2166136261;
    const s = String(isoDate || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function dailyStage(isoDate) {
    let seed = dateSeed(isoDate);
    const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) >>> 16;
    const typeObj = TYPES[next() % TYPES.length];
    const pool = next() % 2 ? HARD_RECIPES : MID_RECIPES;
    const recipeIds = [];
    for (let k = 0; k < 4; k++) recipeIds.push(pool[next() % pool.length]);
    return {
      id: 'daily', daily: true, date: isoDate,
      type: typeObj.id, icon: typeObj.icon,
      get title() { return t('dailyc.title', { icon: typeObj.icon, label: typeObj.label }); },
      get desc() { return t('challenge.desc', { desc: typeObj.desc, count: 4 }); },
      count: 4,
      recipeIds,
      level: 24, custOffset: next() % 6,
      patienceMult: typeObj.id === 'speed' ? 0.72 : typeObj.id === 'vip_rush' ? 0.78 : 0.84,
      noHelper: typeObj.id === 'no_helper',
      allMystery: typeObj.id === 'mystery',
      allVip: typeObj.id === 'vip_rush',
      zeroWaste: typeObj.id === 'zero_waste'
    };
  }

  const clamp = (v, min, max) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.floor(n))) : min;
  };

  function clean(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const stars = {};
    if (r.stars && typeof r.stars === 'object') {
      for (let id = 1; id <= STAGES.length; id++) {
        const s = clamp(r.stars[String(id)], 0, 3);
        if (s > 0) stars[String(id)] = s;
      }
    }
    const cleanList = arr => [...new Set(
      (Array.isArray(arr) ? arr : []).map(n => clamp(n, 0, STAGES.length)).filter(n => n >= 1)
    )];
    return {
      stars,
      claimed1: cleanList(r.claimed1),
      claimed3: cleanList(r.claimed3)
    };
  }

  function isUnlocked(chState, stageId) {
    if (stageId <= 1) return true;
    return (chState?.stars?.[String(stageId - 1)] || 0) >= 1;
  }

  function totalStars(chState) {
    if (!chState || !chState.stars) return 0;
    return Object.values(chState.stars).reduce((s, n) => s + (Number(n) || 0), 0);
  }

  function evaluateRun(stage, results, trashes = 0) {
    const total = stage.count;
    const served = results.filter(r => !r.walkout);
    const threeStars = served.filter(r => r.stars === 3).length;
    const passedOrders = served.filter(r => r.stars >= 2).length;
    const walkouts = results.filter(r => r.walkout).length;

    let stageStars = 0;
    if (walkouts === 0 && passedOrders === total) {
      if (threeStars === total && (!stage.zeroWaste || trashes === 0)) {
        stageStars = 3;
      } else if (threeStars >= Math.ceil(total / 2) && (!stage.zeroWaste || trashes === 0)) {
        stageStars = 2;
      } else {
        stageStars = 1;
      }
    } else if (passedOrders >= Math.ceil(total * 0.6)) {
      stageStars = 1;
    }
    if (stage.zeroWaste && trashes > 0 && stageStars > 1) {
      stageStars = 1;
    }
    return { stageStars, threeStars, passedOrders, walkouts, trashes };
  }

  function settleStage(chState, stage, stageStars) {
    const key = String(stage.id);
    const prev = chState.stars[key] || 0;
    if (stageStars > prev) chState.stars[key] = stageStars;

    let coins = 0;
    let xp = 0;
    let tickets = 0;
    if (stageStars >= 1 && !chState.claimed1.includes(stage.id)) {
      chState.claimed1.push(stage.id);
      coins += stage.rewardCoins;
      xp += stage.rewardXp;
    }
    if (stageStars >= 3 && !chState.claimed3.includes(stage.id)) {
      chState.claimed3.push(stage.id);
      tickets += stage.rewardTickets3Star;
    }
    return { coins, xp, tickets, bestStars: chState.stars[key] || 0 };
  }

  return {
    STAGES, TYPES,
    clean, isUnlocked, totalStars, evaluateRun, settleStage, dailyStage
  };
})();
