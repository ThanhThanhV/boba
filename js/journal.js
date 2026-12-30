// Career milestones. No system clock, network or random numbers are used here.
window.BaristaJournal = (() => {
  const INVITE_COST = 70;
  const PITY_STREAK = 3;
  const events = [
    ['☕','Hẹn nhau ở quán','Phục vụ 12 ly từ 2 sao',12,'good'],
    ['🌟','Bàn tay vàng','Pha 8 ly đạt 3 sao',8,'excellent'],
    ['🌿','Một ngày thư thả','Kết thúc 3 ca không ai bỏ đi',3,'clean'],
    ['👑','Khách quý ghé thăm','Phục vụ 4 VIP từ 2 sao',4,'vip']
  ];
  const letters = {
    cat: 'Mùi cà phê theo tớ suốt con đường đi học. Hôm nay tớ đến sớm cả mười phút!',
    bear: 'Tớ để dành lớp kem đến cuối cùng. Cứ như một đám mây nhỏ trên đồi trà.',
    fox: 'Đạp xe hết con dốc rồi uống một ngụm mát lạnh. Đáng công thật đấy!',
    bunny: 'Tớ vẽ màu ly này lên tấm thiệp sinh nhật cho em gái. Em ấy mê lắm!',
    corgi: 'Hôm nay tớ rủ cả đội bóng tới. Nhớ để dành cho tớ chiếc ghế cạnh cửa sổ nhé!',
    capybara: 'Tớ ngồi đọc hết một chương sách ở góc quán. Lần tới tớ mang cho cậu mượn.'
  };
  const themes = [
    ['classic','☕','Gỗ mật ong','Có sẵn', () => true],
    ['bloom','🌸','Hiên hoa đào','Hoàn thành 1 ca', j => j.days >= 1],
    ['coast','🐚','Vịnh vỏ sò','Nhận 2 bưu thiếp', j => j.cards.length >= 2],
    ['night','🌙','Đêm sao băng','Thắng 1 sự kiện tuần', j => j.wins >= 1],
    ['citrus','🍊','Vườn cam nắng','Phục vụ 50 ly', j => j.served >= 50]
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
    if (themes.some(([id,,,,available]) => raw?.theme === id && available(j))) j.theme = raw.theme;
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
      default: return false;
    }
  }

  function favoriteRecipesFor(custId, unlockedRecipes) {
    return (unlockedRecipes || []).filter(r =>
      likes({ customer: { id: custId }, recipe: r, layers: r.layers, toppings: r.toppings, snack: null }, null)
    );
  }

  function canInvite(profile, custId, unlockedRecipes, customers) {
    if (!profile || !custId || !letters[custId]) return { ok: false, reason: 'Khách không hợp lệ' };
    const cust = (customers || []).find(c => c.id === custId);
    if (!cust) return { ok: false, reason: 'Không tìm thấy khách' };
    if (profile.stars < (cust.reqStars || 0)) return { ok: false, reason: `Cần ${cust.reqStars} ⭐` };
    if (profile.journal?.cards?.includes(custId)) return { ok: false, reason: 'Đã có bưu thiếp' };
    if (profile.pendingInviteCustId === custId) return { ok: false, reason: 'Đã mời ca sau ✓' };
    if (profile.pendingInviteCustId) return { ok: false, reason: 'Đã mời khách khác cho ca tới' };
    const favs = favoriteRecipesFor(custId, unlockedRecipes);
    if (favs.length === 0) return { ok: false, reason: 'Cần mở nguyên liệu phù hợp' };
    if (profile.coins < INVITE_COST) return { ok: false, reason: `Thiếu ${INVITE_COST - profile.coins} 🪙` };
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
    if ((j.cards || []).length === 5 && j.metrics) {
      j.metrics.stuckAt5CardsDays = count(j.metrics.stuckAt5CardsDays) + 1;
    }
  }

  function badges(profile) {
    const j = profile.journal;
    return [
      ['🌸','Mở cửa','ca hoàn tất',j.days,1],
      ['🎯','Chắc tay','ly 3 sao',j.excellent,10],
      ['🫶','Trọn vẹn','ca không ai bỏ đi',j.clean,5],
      ['🧋','Tay pha lành nghề','ly đã phục vụ',j.served,50],
      ['💌','Bạn qua thư','bưu thiếp',j.cards.length,2],
      ['🐾','Hội bạn thân','bưu thiếp',j.cards.length,6],
      ['🏅','Về đích','sự kiện tuần',j.wins,1],
      ['🌈','Bốn mùa','sự kiện tuần',j.wins,4],
      ['⚡','Tia chớp','ly kỷ lục Đua',profile.bestEndless,10],
      ['🧪','Nhà sáng chế','món Signature',profile.unlockedSignatures.length,3],
      ['🏡','Chủ chuỗi quán','chi nhánh',profile.branch+1,3],
      ['🏆','Bậc thầy','ly 3 sao',j.excellent,100]
    ];
  }

  function week(j, day) {
    const start = j.since || day;
    const index = Math.max(0, Math.floor((day-start)/7));
    const first = start + index*7;
    const [icon,title,task,target,metric] = events[index % events.length];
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
    badges, week, measures, profit, closeDay, letters, themes
  };
})();
