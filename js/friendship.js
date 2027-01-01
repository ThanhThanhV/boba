// Pure Friendship 5-tier system: Stranger -> Regular -> Friend -> Close Friend -> Soulmate.
window.BaristaFriendship = (() => {
  const { t } = window.I18N;
  const GIFT_COST = 80;
  const GIFT_HEARTS = 2;

  const TIERS = [
    { level: 0, minHearts: 0,  get name() { return t('friend.tier.0'); },   icon: '👋', get perk() { return t('friend.perk.0'); } },
    { level: 1, minHearts: 3,  get name() { return t('friend.tier.1'); }, icon: '❤️', get perk() { return t('friend.perk.1'); } },
    { level: 2, minHearts: 10, get name() { return t('friend.tier.2'); },     icon: '🤝', get perk() { return t('friend.perk.2'); } },
    { level: 3, minHearts: 25, get name() { return t('friend.tier.3'); },   icon: '🌟', get perk() { return t('friend.perk.3'); } },
    { level: 4, minHearts: 50, get name() { return t('friend.tier.4'); },     icon: '👑', get perk() { return t('friend.perk.4'); } }
  ];

  const STORIES = {
    cat: {
      get 1() { return t('story.cat.1'); },
      get 2() { return t('story.cat.2'); },
      get 3() { return t('story.cat.3'); },
      get 4() { return t('story.cat.4'); }
    },
    bear: {
      get 1() { return t('story.bear.1'); },
      get 2() { return t('story.bear.2'); },
      get 3() { return t('story.bear.3'); },
      get 4() { return t('story.bear.4'); }
    },
    fox: {
      get 1() { return t('story.fox.1'); },
      get 2() { return t('story.fox.2'); },
      get 3() { return t('story.fox.3'); },
      get 4() { return t('story.fox.4'); }
    },
    bunny: {
      get 1() { return t('story.bunny.1'); },
      get 2() { return t('story.bunny.2'); },
      get 3() { return t('story.bunny.3'); },
      get 4() { return t('story.bunny.4'); }
    },
    corgi: {
      get 1() { return t('story.corgi.1'); },
      get 2() { return t('story.corgi.2'); },
      get 3() { return t('story.corgi.3'); },
      get 4() { return t('story.corgi.4'); }
    },
    capybara: {
      get 1() { return t('story.capybara.1'); },
      get 2() { return t('story.capybara.2'); },
      get 3() { return t('story.capybara.3'); },
      get 4() { return t('story.capybara.4'); }
    },
    platypus: {
      get 1() { return t('story.platypus.1'); },
      get 2() { return t('story.platypus.2'); },
      get 3() { return t('story.platypus.3'); },
      get 4() { return t('story.platypus.4'); }
    }
  };

  const SOULMATE_MASCOTS = {
    cat:      { id: 'cat',      icon: '🔔', get name() { return t('mascot.cat'); } },
    bear:     { id: 'bear',     icon: '🧸', get name() { return t('mascot.bear'); } },
    fox:      { id: 'fox',      icon: '👓', get name() { return t('mascot.fox'); } },
    bunny:    { id: 'bunny',    icon: '🖼️', get name() { return t('mascot.bunny'); } },
    corgi:    { id: 'corgi',    icon: '🏆', get name() { return t('mascot.corgi'); } },
    capybara: { id: 'capybara', icon: '🍊', get name() { return t('mascot.capybara'); } },
    platypus: { id: 'platypus', icon: '👑', get name() { return t('mascot.platypus'); } }
  };

  function getTier(hearts) {
    const h = Math.max(0, Math.floor(Number(hearts) || 0));
    let cur = TIERS[0];
    for (const t of TIERS) {
      if (h >= t.minHearts) cur = t;
    }
    return cur;
  }

  function getNextTier(hearts) {
    const h = Math.max(0, Math.floor(Number(hearts) || 0));
    return TIERS.find((t) => h < t.minHearts) || null;
  }

  function getStory(custId, hearts) {
    const tier = getTier(hearts);
    const s = STORIES[custId];
    return s?.[tier.level] || '';
  }

  // Tier-ups between two heart snapshots (start and end of a shift), highest new tier per guest.
  function tierMoments(before, after, customers, limit = 2) {
    const out = [];
    (customers || []).forEach((c) => {
      const from = getTier(before?.[c.id] || 0).level;
      const to = getTier(after?.[c.id] || 0);
      if (to.level > from && STORIES[c.id]?.[to.level]) {
        out.push({ id: c.id, name: c.name, img: c.expressions?.star3 || c.img, tier: to, line: STORIES[c.id][to.level] });
      }
    });
    return out.sort((a, b) => b.tier.level - a.tier.level).slice(0, limit);
  }

  function findAvailableSnack(profile) {
    const snacks = profile?.snackStock;
    if (!snacks || typeof snacks !== 'object') return null;
    for (const id of ['croissant', 'mochi', 'macaron']) {
      if ((Number(snacks[id]) || 0) >= 1) return id;
    }
    return null;
  }

  function canGift(profile, custId, customers) {
    if (!profile || !custId) return { ok: false, reason: t('friend.invalid') };
    const cust = (customers || []).find((c) => c.id === custId);
    if (!cust) return { ok: false, reason: t('friend.unknown') };
    if (profile.stars < (cust.reqStars || 0)) return { ok: false, reason: t('friend.stars', { n: cust.reqStars }) };
    const hearts = profile.hearts?.[custId] || 0;
    if (hearts < 10) return { ok: false, reason: t('friend.lock') };
    if (hearts >= 99) return { ok: false, reason: t('friend.full') };
    const sameDay = profile.giftedCustDay === profile.day;
    const giftedToday = sameDay && Array.isArray(profile.giftedCustIds) ? profile.giftedCustIds : [];
    if (giftedToday.includes(custId)) return { ok: false, reason: t('friend.given') };
    const canUseCoins = (profile.coins || 0) >= GIFT_COST;
    const snackId = findAvailableSnack(profile);
    const canUseSnack = !!snackId;
    if (!canUseCoins && !canUseSnack) {
      return { ok: false, canUseCoins: false, canUseSnack: false, snackId: null, reason: t('friend.missing', { n: GIFT_COST - (profile.coins || 0) }) };
    }
    return { ok: true, cost: GIFT_COST, heartsGain: GIFT_HEARTS, canUseCoins, canUseSnack, snackId };
  }

  function getUnlockedCharacterRecipes(profile, data) {
    const list = data?.CHARACTER_RECIPES || [];
    const owned = profile?.ownedLiquids || [];
    const hearts = profile?.hearts || {};
    return list.filter(
      (r) => (hearts[r.ownerCustId] || 0) >= 25 && r.reqLiquids.every((l) => owned.includes(l))
    );
  }

  function getSoulmateMascots(profile) {
    const hearts = profile?.hearts || {};
    return Object.keys(SOULMATE_MASCOTS)
      .filter((id) => (Number(hearts[id]) || 0) >= 50)
      .map((id) => SOULMATE_MASCOTS[id]);
  }

  function getSoulmateCount(profile) {
    const hearts = profile?.hearts || {};
    return Object.values(hearts).filter((h) => (Number(h) || 0) >= 50).length;
  }

  function getSoulmateTipBonus(profile) {
    return getSoulmateCount(profile) * 0.03;
  }

  return {
    tierMoments, GIFT_COST, GIFT_HEARTS, TIERS, STORIES, SOULMATE_MASCOTS,
    getTier, getNextTier, getStory, canGift,
    getUnlockedCharacterRecipes, getSoulmateMascots, getSoulmateCount, getSoulmateTipBonus
  };
})();
