// Pure Decor Studio: 6 Theme Sets x 6 Independent Mix-and-Match Slots (36 items).
// Soft currency (Coins) for 4 structural slots, Meta currency (Tickets) for 2 highlight slots.
window.BaristaDecorStudio = (() => {
  const SLOTS = [
    { id: 'wall',    name: 'Tường',    icon: '🎨' },
    { id: 'window',  name: 'Cửa sổ',   icon: '🪟' },
    { id: 'lights',  name: 'Đèn treo', icon: '💡' },
    { id: 'counter', name: 'Quầy gỗ',  icon: '🪵' },
    { id: 'shelf',   name: 'Kệ đồ',    icon: '🏺' },
    { id: 'mascot',  name: 'Linh vật', icon: '🧸' }
  ];

  const SETS = [
    { id: 'sakura', name: 'Sakura Mùa Xuân', icon: '🌸', accent: '#f7a8c4', wallBg: '#fff0f5', counterBg: '#d99384', tileBg: '#fde4ee', mascotEmoji: '🌸' },
    { id: 'ocean',  name: 'Ocean Vịnh Xanh', icon: '🌊', accent: '#7cd4f5', wallBg: '#ecf9ff', counterBg: '#6c9ec4', tileBg: '#def4ff', mascotEmoji: '🐚' },
    { id: 'forest', name: 'Forest Rừng Mơ',  icon: '🌲', accent: '#81c784', wallBg: '#eff8ee', counterBg: '#7a9e6d', tileBg: '#e2f2df', mascotEmoji: '🍄' },
    { id: 'galaxy', name: 'Galaxy Ngân Hà',  icon: '🌌', accent: '#b388ff', wallBg: '#f3edff', counterBg: '#6d5b9e', tileBg: '#e7dcff', mascotEmoji: '🪐' },
    { id: 'candy',  name: 'Candy Kẹo Ngọt',  icon: '🍬', accent: '#ffb74d', wallBg: '#fff6e8', counterBg: '#e8906b', tileBg: '#ffecd1', mascotEmoji: '🍭' },
    { id: 'luxury', name: 'Luxury Hoàng Gia',icon: '👑', accent: '#ffd54f', wallBg: '#fffbe6', counterBg: '#9e7438', tileBg: '#faf0cc', mascotEmoji: '👑' }
  ];

  const SLOT_COSTS = {
    wall:    [450,  650,  850,  1200, 1600, 2400],
    window:  [500,  700,  950,  1350, 1800, 2600],
    counter: [600,  850,  1100, 1500, 2100, 3000],
    shelf:   [550,  750,  1000, 1400, 1950, 2800],
    lights:  [2,    3,    3,    4,    5,    7],   // Tickets!
    mascot:  [3,    4,    4,    5,    6,    8]    // Tickets!
  };

  const ITEMS = [];
  SETS.forEach((set, sIdx) => {
    SLOTS.forEach((slot) => {
      const isTicket = slot.id === 'lights' || slot.id === 'mascot';
      const price = SLOT_COSTS[slot.id][sIdx];
      ITEMS.push({
        id: `${set.id}_${slot.id}`,
        setId: set.id,
        slotId: slot.id,
        name: `${slot.name} ${set.name.split(' ')[0]}`,
        icon: set.icon,
        currency: isTicket ? 'tickets' : 'coins',
        price
      });
    });
  });

  const VALID_ITEM_IDS = new Set(ITEMS.map((i) => i.id));
  const ITEM_BY_ID = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const SET_BY_ID = Object.fromEntries(SETS.map((s) => [s.id, s]));

  function clean(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const owned = [...new Set(
      (Array.isArray(r.owned) ? r.owned : []).filter((id) => VALID_ITEM_IDS.has(id))
    )];
    const ownedSet = new Set(owned);
    const equipped = {};
    SLOTS.forEach((s) => {
      const chosen = r.equipped?.[s.id];
      equipped[s.id] = (typeof chosen === 'string' && ownedSet.has(chosen) && ITEM_BY_ID[chosen]?.slotId === s.id)
        ? chosen
        : 'default';
    });
    return { owned, equipped };
  }

  function getActiveSetBonus(studio) {
    if (!studio || !studio.equipped) return null;
    const counts = {};
    for (const itemId of Object.values(studio.equipped)) {
      const item = ITEM_BY_ID[itemId];
      if (!item) continue;
      counts[item.setId] = (counts[item.setId] || 0) + 1;
    }
    for (const [setId, count] of Object.entries(counts)) {
      if (count >= 4) {
        return { set: SET_BY_ID[setId], count, xpBonus: 0.08 };
      }
    }
    return null;
  }

  function applyVisuals(frameEl, studio) {
    if (!frameEl || !studio || !studio.equipped) return;
    SLOTS.forEach((s) => {
      const itemId = studio.equipped[s.id];
      const item = ITEM_BY_ID[itemId];
      const set = item ? SET_BY_ID[item.setId] : null;
      if (set) {
        frameEl.dataset[`studio_${s.id}`] = set.id;
      } else {
        delete frameEl.dataset[`studio_${s.id}`];
      }
    });
    const bonus = getActiveSetBonus(studio);
    if (bonus) frameEl.dataset.studioSet = bonus.set.id;
    else delete frameEl.dataset.studioSet;
  }

  return {
    SLOTS, SETS, ITEMS, ITEM_BY_ID, SET_BY_ID,
    clean, getActiveSetBonus, applyVisuals
  };
})();
