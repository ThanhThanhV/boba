// Career milestones. No system clock, network or random numbers are used here.
window.BaristaJournal = (() => {
  const { t } = window.I18N;
  const INVITE_COST = 70;
  const PITY_STREAK = 3;
  const events = [
    ['☕',12,'good'],
    ['🌟',8,'excellent'],
    ['🌿',3,'clean'],
    ['👑',4,'vip']
  ];
  const letters = {
    get cat() { return t('letter.cat'); },
    get bear() { return t('letter.bear'); },
    get fox() { return t('letter.fox'); },
    get bunny() { return t('letter.bunny'); },
    get corgi() { return t('letter.corgi'); },
    get capybara() { return t('letter.capybara'); },
    get platypus() { return t('letter.platypus'); }
  };
  const themes = () => [
    ['classic','☕',t('theme.classic'),t('theme.classic.hint'), () => true],
    ['bloom','🌸',t('theme.bloom'),t('theme.bloom.hint'), j => j.days >= 1],
    ['coast','🐚',t('theme.coast'),t('theme.coast.hint'), j => j.cards.length >= 2],
    ['night','🌙',t('theme.night'),t('theme.night.hint'), j => j.wins >= 1],
    ['citrus','🍊',t('theme.citrus'),t('theme.citrus.hint'), j => j.served >= 50]
  ];
  const count = value => Number.isSafeInteger(value) ? Math.max(0, Math.min(999999999, value)) : 0;
  const fields = ['day','served','stars','lost','sales','tips','other','cost','good','excellent','clean','vip','bonus'];
  const milestoneKeys = [
    'branch1Day', 'branch1Min', 'branch2Day', 'branch2Min',
    'rankSDay', 'rankSMin', 'allShopDay', 'allShopMin',
    'allCardsDay', 'allCardsMin',
    'masterShopDay', 'masterShopMin', 'studioDay', 'studioMin', 'fullShopDay', 'fullShopMin'
  ];
  const validDateRe = /^\d{4}-\d{2}-\d{2}$/;

  function cleanMetrics(raw) {
    const m = raw && typeof raw === 'object' ? raw : {};
    const rawDates = Array.isArray(m.activeDates) ? m.activeDates.filter(d => typeof d === 'string' && validDateRe.test(d)) : [];
    const activeDates = [...new Set(rawDates)].sort().slice(-60);
    const rawMs = m.milestones && typeof m.milestones === 'object' ? m.milestones : {};
    const milestones = Object.fromEntries(milestoneKeys.map(k => [k, count(rawMs[k])]));
    return {
      playSec: count(m.playSec),
      flawless: count(m.flawless),
      stuckAt5CardsDays: count(m.stuckAt5CardsDays),
      activeDates,
      milestones
    };
  }

  function clean(raw) {
    const j = { since:count(raw?.since), days:count(raw?.days), served:count(raw?.served),
      excellent:count(raw?.excellent), clean:count(raw?.clean), wins:count(raw?.wins),
      cardDryStreak: Math.min(999, count(raw?.cardDryStreak)),
      cards: Object.keys(letters).filter(id => Array.isArray(raw?.cards) && raw.cards.includes(id)),
      theme:'classic', history:[], metrics: cleanMetrics(raw?.metrics) };
    if (Array.isArray(raw?.history)) {
      for (const row of raw.history.slice(-30)) {
        if (!count(row?.day) || row.day <= (j.history.at(-1)?.day || 0)) continue;
        j.history.push(Object.fromEntries(fields.map(key => [key, count(row[key])])));
      }
    }
    if (themes().some(([id,,,,available]) => raw?.theme === id && available(j))) j.theme = raw.theme;
    return j;
  }

  function likes(order, snack) {
    const has = (...ids) => order.layers.some(l => ids.includes(l.liquid));
    switch (order.customer.id) {
      case 'cat': return ['iced_coffee','bac_xiu'].includes(order.recipe.id);
      case 'bear': return ['matcha_cream','matcha_latte'].includes(order.recipe.id) && order.toppings.includes('cream');
      case 'fox': return has('mango','soda');
      case 'bunny': return has('strawberry','taro');
      case 'corgi': return has('milk','mango') || !!order.recipe.isSignature;
      case 'capybara': return has('matcha','taro') || !!(snack && order.snack === snack);
      case 'platypus': return has('soda') || (order.toppings || []).includes('boba') || !!order.recipe.isTripleLayer;
      default: return false;
    }
  }

  function favoriteRecipesFor(custId, unlockedRecipes) {
    return (unlockedRecipes || []).filter(r =>
      likes({ customer: { id: custId }, recipe: r, layers: r.layers, toppings: r.toppings, snack: null }, null)
    );
  }

  function canInvite(profile, custId, unlockedRecipes, customers) {
    if (!profile || !custId || !letters[custId]) return { ok: false, reason: t('invite.invalid') };
    const cust = (customers || []).find(c => c.id === custId);
    if (!cust) return { ok: false, reason: t('friend.unknown') };
    if (profile.stars < (cust.reqStars || 0)) return { ok: false, reason: t('friend.stars', { n: cust.reqStars }) };
    if (profile.journal?.cards?.includes(custId)) return { ok: false, reason: t('invite.owned') };
    if (profile.pendingInviteCustId === custId) return { ok: false, reason: t('invite.sent') };
    if (profile.pendingInviteCustId) return { ok: false, reason: t('invite.busy') };
    const favs = favoriteRecipesFor(custId, unlockedRecipes);
    if (favs.length === 0) return { ok: false, reason: t('invite.ingredients') };
    if (profile.coins < INVITE_COST) return { ok: false, reason: t('friend.missing', { n: INVITE_COST - profile.coins }) };
    return { ok: true, cost: INVITE_COST, recipes: favs };
  }

  function recordDate(j, isoDate) {
    if (!j || !j.metrics || typeof isoDate !== 'string' || !validDateRe.test(isoDate)) return;
    if (!j.metrics.activeDates.includes(isoDate)) {
      j.metrics.activeDates.push(isoDate);
      j.metrics.activeDates.sort();
      if (j.metrics.activeDates.length > 60) j.metrics.activeDates.shift();
    }
  }

  function recordMilestones(profile, data) {
    const j = profile?.journal;
    if (!j || !j.metrics) return;
    const ms = j.metrics.milestones;
    const day = Math.max(1, count(profile.day));
    const min = Math.max(1, Math.round((j.metrics.playSec || 0) / 60));
    if (profile.branch >= 1 && !ms.branch1Day) { ms.branch1Day = day; ms.branch1Min = min; }
    if (profile.branch >= 2 && !ms.branch2Day) { ms.branch2Day = day; ms.branch2Min = min; }
    if (profile.stars >= 160 && !ms.rankSDay) { ms.rankSDay = day; ms.rankSMin = min; }
    if ((j.cards || []).length >= Object.keys(letters).length && !ms.allCardsDay) {
      ms.allCardsDay = day; ms.allCardsMin = min;
    }
    // allShopDay is the original basic shop milestone. Never rewrite historical dates.
    if (data && !ms.allShopDay) {
      const allLiq = Object.keys(data.LIQUIDS).every(id => (profile.ownedLiquids || []).includes(id));
      const allEq = data.EQUIPMENT.every(eq => (profile.equip?.[eq.id] || 0) >= eq.prices.length);
      const allDec = data.DECORS.every(d => (profile.decors || []).includes(d.id));
      const allSkin = data.CUP_SKINS.every(s => (profile.ownedSkins || []).includes(s.id));
      if (profile.branch >= 2 && allLiq && allEq && allDec && allSkin) {
        ms.allShopDay = day; ms.allShopMin = min;
      }
    }
    if (data && !ms.masterShopDay && data.EQUIPMENT.length && data.EQUIPMENT.every(eq =>
      eq.masterPrices?.length && (profile.equip?.[eq.id] || 0) >= eq.prices.length + eq.masterPrices.length)) {
      ms.masterShopDay = day; ms.masterShopMin = min;
    }
    const items = window.BaristaDecorStudio?.ITEMS;
    if (!ms.studioDay && items?.length && items.every(it => profile.decorStudio?.owned?.includes(it.id))) {
      ms.studioDay = day; ms.studioMin = min;
    }
    if (!ms.fullShopDay && ms.allShopDay && ms.masterShopDay && ms.studioDay) {
      ms.fullShopDay = day; ms.fullShopMin = min;
    }
  }

  function updateCardStreak(j, hadNewCard, hasEligibleMissingCard) {
    if (!j) return;
    if (hadNewCard) {
      j.cardDryStreak = 0;
    } else if (hasEligibleMissingCard) {
      j.cardDryStreak = Math.min(999, (j.cardDryStreak || 0) + 1);
    }
    if ((j.cards || []).length === Object.keys(letters).length - 1 && j.metrics) {
      j.metrics.stuckAt5CardsDays = count(j.metrics.stuckAt5CardsDays) + 1;
    }
  }

  function badges(profile) {
    const j = profile.journal;
    return [
      ['🌸',t('badge.open'),t('unit.shifts'),j.days,1],
      ['🎯',t('badge.steady'),t('unit.perfect'),j.excellent,10],
      ['🫶',t('badge.clean'),t('unit.clean'),j.clean,5],
      ['🧋',t('badge.pro'),t('unit.served'),j.served,50],
      ['💌',t('badge.penpal'),t('unit.cards'),j.cards.length,2],
      ['🐾',t('badge.friends'),t('unit.cards'),j.cards.length,Object.keys(letters).length],
      ['🏅',t('badge.champ'),t('unit.weeks'),j.wins,1],
      ['🌈',t('badge.seasons'),t('unit.weeks'),j.wins,4],
      ['⚡',t('badge.fast'),t('unit.rush'),profile.bestEndless,10],
      ['🧪',t('badge.invent'),t('unit.sig'),profile.unlockedSignatures.length,3],
      ['🏡',t('badge.chain'),t('unit.branches'),profile.branch+1,3],
      ['🏆',t('badge.master'),t('unit.perfect'),j.excellent,100]
    ];
  }

  function week(j, day) {
    const start = j.since || day;
    const index = Math.max(0, Math.floor((day-start)/7));
    const first = start + index*7;
    const [icon,target,metric] = events[index % events.length];
    const title = t('week.' + metric);
    const task = t('week.task.' + metric);
    const rows = j.history.filter(row => row.day >= first && row.day < first+7);
    const progress = rows.reduce((sum,row) => sum+row[metric],0);
    return { icon,title,task,target,metric,first,last:first+6,index,progress,won:rows.some(row => row.bonus > 0) };
  }

  function measures(shift) {
    const good = shift.reviews.filter(r => !r.walkout && r.stars >= 2);
    return { good:good.length, excellent:good.filter(r => r.stars===3).length,
      clean:Number(shift.servedCount > 0 && !shift.walkouts), vip:good.filter(r => r.isVip).length };
  }

  function profit(row) {
    return row.sales + row.tips + row.other + row.bonus - row.cost;
  }

  // Called once inside the same transaction as rent, quests, expiry and day increment.
  function closeDay(j, shift, other, cost) {
    if (shift.day <= (j.history.at(-1)?.day || 0)) return 0;
    if (!j.since) j.since = shift.day;
    const event = week(j,shift.day);
    const row = { day:shift.day, served:shift.servedCount, stars:shift.starsSum, lost:shift.walkouts,
      sales:shift.earnedSales, tips:shift.earnedTips, other, cost, ...measures(shift), bonus:0 };
    if (!event.won && event.progress + row[event.metric] >= event.target) {
      row.bonus = 40;
      j.wins++;
    }
    j.history.push(row);
    if (j.history.length > 30) j.history.shift();
    j.days++;
    j.served += row.served;
    j.excellent += row.excellent;
    j.clean += row.clean;
    return row.bonus;
  }

  return {
    INVITE_COST, PITY_STREAK,
    clean, likes, favoriteRecipesFor, canInvite,
    recordDate, recordMilestones, updateCardStreak,
    badges, week, measures, profit, closeDay, letters, get themes() { return themes(); }
  };
})();
