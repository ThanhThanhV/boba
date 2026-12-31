// Pure Real-Day Meta System: Barista Tickets (🎟️), 7-Day Check-in (no streak penalty),
// YYYY-MM-DD Real-Day Quests, and Coin -> Ticket exchange sink.
window.BaristaDailyMeta = (() => {
  const { t } = window.I18N;
  const EXCHANGE_PRICES = [600, 1200]; // Max 2 exchanges per real day
  const GRADUATE_EXCHANGE_PRICE = 10000;
  const MAX_TICKETS = 999999;
  const VALID_DATE = /^\d{4}-\d{2}-\d{2}$/;

  const CHECKIN_REWARDS = [
    { day: 1, label: '+40 🪙',           coins: 40,  tickets: 0, xp: 0  },
    { day: 2, label: '+1 🎟️',            coins: 0,   tickets: 1, xp: 0  },
    { day: 3, label: '+80 🪙 & +30 XP',  coins: 80,  tickets: 0, xp: 30 },
    { day: 4, label: '+1 🎟️',            coins: 0,   tickets: 1, xp: 0  },
    { day: 5, label: '+120 🪙 & +50 XP', coins: 120, tickets: 0, xp: 50 },
    { day: 6, label: '+2 🎟️',            coins: 0,   tickets: 2, xp: 0  },
    { day: 7, label: '+3 🎟️ & +100 XP',  coins: 0,   tickets: 3, xp: 100 }
  ];

  const QUEST_POOL = [
    { id: 'real_3star',   target: 8,  rewardTickets: 1, rewardXp: 40 },
    { id: 'real_shifts',  target: 2,  rewardTickets: 1, rewardXp: 45 },
    { id: 'real_clean',   target: 1,  rewardTickets: 1, rewardXp: 35 },
    { id: 'real_vip',     target: 2,  rewardTickets: 2, rewardXp: 50 },
    { id: 'real_perfect', target: 10, rewardTickets: 1, rewardXp: 35 },
    { id: 'real_special', target: 3,  rewardTickets: 2, rewardXp: 50 }
  ].map(q => ({ ...q, get title() { return t('daily.' + q.id); } }));

  const clamp = (v, min, max) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.floor(n))) : min;
  };

  function hashDate(isoDate) {
    let h = 2166136261;
    for (let i = 0; i < isoDate.length; i++) {
      h ^= isoDate.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function isQuestAllowed(id) {
    const fn = window.BaristaPace?.questOk;
    return typeof fn === 'function' ? !!fn(id) : true;
  }

  function makeQuestEntry(q) {
    return {
      id: q.id,
      get title() { return t('daily.' + this.id); },
      target: q.target,
      progress: 0,
      rewardTickets: q.rewardTickets,
      rewardXp: q.rewardXp,
      claimed: false
    };
  }

  function shufflePoolForDate(isoDate, items) {
    let seed = hashDate(VALID_DATE.test(isoDate) ? isoDate : '2026-01-01');
    const pool = items.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool;
  }

  function eligibleQuestPool() {
    const filtered = QUEST_POOL.filter((q) => isQuestAllowed(q.id));
    return filtered.length >= 3 ? filtered : QUEST_POOL;
  }

  function generateQuestsForDate(isoDate) {
    return shufflePoolForDate(isoDate, eligibleQuestPool()).slice(0, 3).map(makeQuestEntry);
  }

  const DAILY_CHALLENGE_REWARD = { tickets: 1, xp: 40, minStars: 2 };
  function cleanDailyChallenge(raw) {
    const d = raw && typeof raw === 'object' ? raw : {};
    const date = typeof d.date === 'string' && VALID_DATE.test(d.date) ? d.date : '';
    return { date, best: date ? clamp(d.best, 0, 3) : 0, claimed: !!date && !!d.claimed };
  }
  // Records a daily-challenge run. Pays tickets once per date, from the first run with 2+ stars.
  function settleDaily(meta, isoDate, stars) {
    if (!meta || !VALID_DATE.test(isoDate)) return { tickets: 0, xp: 0, best: 0, first: false };
    if (!meta.dailyChallenge || meta.dailyChallenge.date !== isoDate) {
      meta.dailyChallenge = { date: isoDate, best: 0, claimed: false };
    }
    const dc = meta.dailyChallenge;
    const s = clamp(stars, 0, 3);
    dc.best = Math.max(dc.best, s);
    if (s >= DAILY_CHALLENGE_REWARD.minStars && !dc.claimed) {
      dc.claimed = true;
      meta.tickets += DAILY_CHALLENGE_REWARD.tickets;
      return { tickets: DAILY_CHALLENGE_REWARD.tickets, xp: DAILY_CHALLENGE_REWARD.xp, best: dc.best, first: true };
    }
    return { tickets: 0, xp: 0, best: dc.best, first: false };
  }
  function dailyBest(meta, isoDate) {
    const dc = meta?.dailyChallenge;
    return dc && dc.date === isoDate ? { best: dc.best, claimed: dc.claimed } : { best: 0, claimed: false };
  }

  function clean(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const questDate = typeof r.questDate === 'string' && VALID_DATE.test(r.questDate) ? r.questDate : '';
    const validIds = new Set(QUEST_POOL.map((q) => q.id));
    const quests = Array.isArray(r.quests)
      ? r.quests
          .filter((q) => q && validIds.has(q.id))
          .slice(0, 3)
          .map((q) => {
            const tpl = QUEST_POOL.find((p) => p.id === q.id);
            return {
              id: tpl.id,
              get title() { return t('daily.' + this.id); },
              target: tpl.target,
              progress: clamp(q.progress, 0, tpl.target),
              rewardTickets: tpl.rewardTickets,
              rewardXp: tpl.rewardXp,
              claimed: !!q.claimed
            };
          })
      : [];

    return {
      tickets: clamp(r.tickets, 0, MAX_TICKETS),
      lastCheckinDate: typeof r.lastCheckinDate === 'string' && VALID_DATE.test(r.lastCheckinDate) ? r.lastCheckinDate : '',
      checkinStep: clamp(r.checkinStep, 0, 6),
      checkinCycles: clamp(r.checkinCycles, 0, 9999),
      questDate,
      quests,
      exchangeDate: typeof r.exchangeDate === 'string' && VALID_DATE.test(r.exchangeDate) ? r.exchangeDate : '',
      exchangeCount: clamp(r.exchangeCount, 0, EXCHANGE_PRICES.length),
      dailyChallenge: cleanDailyChallenge(r.dailyChallenge)
    };
  }

  function syncDate(meta, isoDate) {
    if (!meta || !VALID_DATE.test(isoDate)) return false;
    let changed = false;
    if (meta.questDate !== isoDate || meta.quests.length !== 3) {
      meta.questDate = isoDate;
      meta.quests = generateQuestsForDate(isoDate);
      changed = true;
    } else {
      const replaceIdx = [];
      for (let i = 0; i < meta.quests.length; i++) {
        const q = meta.quests[i];
        if (!isQuestAllowed(q.id) && !q.claimed && q.progress === 0) replaceIdx.push(i);
      }
      if (replaceIdx.length > 0) {
        const used = new Set(meta.quests.map((q) => q.id));
        const candidates = shufflePoolForDate(isoDate, eligibleQuestPool());
        for (const i of replaceIdx) {
          const next = candidates.find((c) => isQuestAllowed(c.id) && !used.has(c.id));
          if (!next) continue;
          meta.quests[i] = makeQuestEntry(next);
          used.add(next.id);
          changed = true;
        }
      }
    }
    if (meta.exchangeDate !== isoDate) {
      meta.exchangeDate = isoDate;
      meta.exchangeCount = 0;
      changed = true;
    }
    return changed;
  }

  function canCheckin(meta, isoDate) {
    return !!(meta && VALID_DATE.test(isoDate) && meta.lastCheckinDate !== isoDate);
  }

  function claimCheckin(meta, isoDate) {
    if (!canCheckin(meta, isoDate)) return null;
    const reward = CHECKIN_REWARDS[meta.checkinStep] || CHECKIN_REWARDS[0];
    meta.lastCheckinDate = isoDate;
    meta.tickets += reward.tickets;
    if (meta.checkinStep >= CHECKIN_REWARDS.length - 1) {
      meta.checkinStep = 0;
      meta.checkinCycles++;
    } else {
      meta.checkinStep++;
    }
    return reward;
  }

  function addProgress(meta, isoDate, type, amount = 1) {
    if (!meta || amount <= 0) return false;
    syncDate(meta, isoDate);
    let newlyDone = false;
    for (const q of meta.quests) {
      if (q.id !== type || q.claimed) continue;
      const wasDone = q.progress >= q.target;
      q.progress = Math.min(q.target, q.progress + Math.floor(amount));
      if (!wasDone && q.progress >= q.target) newlyDone = true;
    }
    return newlyDone;
  }

  function claimQuest(meta, questId) {
    if (!meta || !Array.isArray(meta.quests)) return null;
    const q = meta.quests.find((x) => x.id === questId);
    if (!q || q.claimed || q.progress < q.target) return null;
    q.claimed = true;
    meta.tickets += q.rewardTickets;
    return q;
  }

  function exchangeGraduate(meta, coins) {
    if (!Number.isFinite(coins) || coins < GRADUATE_EXCHANGE_PRICE || meta.tickets >= MAX_TICKETS) return null;
    return { coins: coins - GRADUATE_EXCHANGE_PRICE, tickets: meta.tickets + 1 };
  }

  function getExchangeOffer(meta, isoDate) {
    syncDate(meta, isoDate);
    const used = meta.exchangeCount || 0;
    if (used >= EXCHANGE_PRICES.length) {
      return { available: false, used, max: EXCHANGE_PRICES.length, price: 0 };
    }
    return { available: true, used, max: EXCHANGE_PRICES.length, price: EXCHANGE_PRICES[used] };
  }

  function hasPendingClaims(meta, isoDate) {
    if (!meta || !VALID_DATE.test(isoDate)) return false;
    if (canCheckin(meta, isoDate)) return true;
    if (meta.questDate === isoDate && meta.quests.some((q) => !q.claimed && q.progress >= q.target)) return true;
    return false;
  }

  return {
    EXCHANGE_PRICES, GRADUATE_EXCHANGE_PRICE, exchangeGraduate, CHECKIN_REWARDS, QUEST_POOL, DAILY_CHALLENGE_REWARD,
    clean, syncDate, canCheckin, claimCheckin, settleDaily, dailyBest,
    addProgress, claimQuest, getExchangeOffer, hasPendingClaims
  };
})();
