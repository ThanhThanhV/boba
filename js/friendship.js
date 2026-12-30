// Pure Friendship 5-tier system: Stranger -> Regular -> Friend -> Close Friend -> Soulmate.
window.BaristaFriendship = (() => {
  const GIFT_COST = 80;
  const GIFT_HEARTS = 2;

  const TIERS = [
    { level: 0, minHearts: 0,  name: 'Người lạ',   icon: '👋', perk: 'Gặp gỡ tại quán' },
    { level: 1, minHearts: 3,  name: 'Khách quen', icon: '❤️', perk: '+10 🪙 tiền boa mỗi lần ghé' },
    { level: 2, minHearts: 10, name: 'Bạn bè',     icon: '🤝', perk: 'Mở câu chuyện & Tặng quà (+2 ❤️)' },
    { level: 3, minHearts: 25, name: 'Bạn thân',   icon: '🌟', perk: 'Mở Công thức Độc Quyền của khách!' },
    { level: 4, minHearts: 50, name: 'Tri kỷ',     icon: '👑', perk: 'Linh vật độc quyền (+3% boa toàn quán)' }
  ];

  const STORIES = {
    cat: {
      2: 'Mochi hay ngồi bàn góc cửa sổ nghe nhạc lofi và chấm điểm độ thơm của cà phê rang mỗi sáng.',
      3: 'Mochi tiết lộ công thức gia truyền: Cà phê muối béo mịn — bí quyết tỉnh táo cả buổi chiều!',
      4: 'Chiếc chuông mèo may mắn Mochi tặng đang treo ngay quầy pha, khách nào bước vào cũng mỉm cười.'
    },
    bear: {
      2: 'Gấu Bơ có cuốn sổ nhỏ chuyên vẽ lại những lớp kem tươi tròn nhất cậu từng thấy.',
      3: 'Gấu Bơ chia sẻ món tủ: Matcha Mây Kem Đôi — gấp đôi độ béo mịn từ sữa và trà xanh!',
      4: 'Bức tượng gấu ôm ly matcha của Bơ trở thành biểu tượng ấm áp nhất tiệm.'
    },
    fox: {
      2: 'Cáo Kính là lập trình viên làm việc từ xa, luôn ghé quán sau mỗi chặng đạp xe leo dốc.',
      3: 'Cáo Kính nghiên cứu ra Soda Cam Chanh Đá Tuyết — mát lạnh bùng vị ngay ngụm đầu tiên!',
      4: 'Cặp kính tròn trang trí do Cáo Kính tặng mang lại nét tinh tế cho cả quầy bar.'
    },
    bunny: {
      2: 'Thỏ Bông là họa sĩ minh họa, mê phối màu hồng-tím từ những ly trà sữa phân tầng.',
      3: 'Thỏ Bông sáng tác riêng món Dâu Taro Ngọt Ngào — hai sắc màu mộng mơ trong một ly!',
      4: 'Khung tranh màu nước của Thỏ Bông khiến ai ghé quán cũng muốn chụp ảnh check-in.'
    },
    corgi: {
      2: 'Corgi Phô Mai là đội trưởng đội bóng phố, luôn rủ cả nhóm ghé quán sau giờ tập.',
      3: 'Corgi đặt riêng món Bạc Xỉu Hoàng Kim — đậm đà năng lượng cho nhà vô địch!',
      4: 'Chiếc cúp mini vàng Corgi tặng đặt cạnh máy pha tỏa sáng rực rỡ cả quầy.'
    },
    capybara: {
      2: 'Capybara có thể ngồi đọc hết một cuốn tiểu thuyết giữa giờ cao điểm mà vẫn bình thản lạ kỳ.',
      3: 'Capybara bật mí Trà Xanh Yuzu Thư Giãn — hương cam mát dịu xóa tan mọi mệt mỏi.',
      4: 'Quả quýt vàng đặt trên quầy như lời chúc bình an và thong thả cho từng ca làm.'
    }
  };

  const SOULMATE_MASCOTS = {
    cat:      { id: 'cat',      icon: '🔔', name: 'Chuông Mèo May Mắn' },
    bear:     { id: 'bear',     icon: '🧸', name: 'Tượng Gấu Matcha' },
    fox:      { id: 'fox',      icon: '👓', name: 'Kính Tròn Cáo' },
    bunny:    { id: 'bunny',    icon: '🖼️', name: 'Tranh Màu Nước' },
    corgi:    { id: 'corgi',    icon: '🏆', name: 'Cúp Vàng Corgi' },
    capybara: { id: 'capybara', icon: '🍊', name: 'Quýt Vàng Bình An' }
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
    if (!s || tier.level < 2) return '';
    return s[tier.level] || s[2] || '';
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
    if (!profile || !custId) return { ok: false, reason: 'Không hợp lệ' };
    const cust = (customers || []).find((c) => c.id === custId);
    if (!cust) return { ok: false, reason: 'Không tìm thấy khách' };
    if (profile.stars < (cust.reqStars || 0)) return { ok: false, reason: `Cần ${cust.reqStars} ⭐` };
    const hearts = profile.hearts?.[custId] || 0;
    if (hearts < 10) return { ok: false, reason: 'Mở ở 10 ❤️ (Bạn bè)' };
    if (hearts >= 99) return { ok: false, reason: 'Đã tối đa ❤️' };
    const sameDay = profile.giftedCustDay === profile.day;
    const giftedToday = sameDay && Array.isArray(profile.giftedCustIds) ? profile.giftedCustIds : [];
    if (giftedToday.includes(custId)) return { ok: false, reason: 'Đã tặng hôm nay ✓' };
    const canUseCoins = (profile.coins || 0) >= GIFT_COST;
    const snackId = findAvailableSnack(profile);
    const canUseSnack = !!snackId;
    if (!canUseCoins && !canUseSnack) {
      return { ok: false, canUseCoins: false, canUseSnack: false, snackId: null, reason: `Thiếu ${GIFT_COST - (profile.coins || 0)} 🪙` };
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
    GIFT_COST, GIFT_HEARTS, TIERS, STORIES, SOULMATE_MASCOTS,
    getTier, getNextTier, getStory, canGift,
    getUnlockedCharacterRecipes, getSoulmateMascots, getSoulmateCount, getSoulmateTipBonus
  };
})();
