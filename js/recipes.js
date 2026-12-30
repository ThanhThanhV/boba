/**
 * Barista Data v3: 5-Pillar Economy
 * 1. Operating costs (waste + daily rent)
 * 2. Buyable Ingredients -> unlocks higher-price recipes
 * 3. Multi-level Equipment + Barista Cat Helper (automation)
 * 4. Shop Decorations (+tip%)
 * 5. Branch Expansion (3 Café Themes with revenue multipliers + Endless Rush)
 */
window.BARISTA_DATA = {
  LIQUIDS: {
    coffee: {
      id: 'coffee', name: 'Cà Phê', short: 'Cà phê', icon: '☕',
      color: '#5a3019', topColor: '#8d5634',
      density: 1.01, milkiness: 0.06, tintStrength: 1.55,
      defaultOwned: true, price: 0, restockPrice: 14, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Nguyên liệu cơ bản (tỷ trọng nhẹ, nhuộm màu mạnh).'
    },
    milk: {
      id: 'milk', name: 'Sữa Tươi', short: 'Sữa', icon: '🥛',
      color: '#f7ecd8', topColor: '#ffffff',
      density: 1.06, milkiness: 0.85, tintStrength: 0.95,
      defaultOwned: true, price: 0, restockPrice: 14, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Tỷ trọng nặng — rót dưới đáy giúp tách 2 tầng đẹp!'
    },
    matcha: {
      id: 'matcha', name: 'Matcha', short: 'Matcha', icon: '🍵',
      color: '#5ba848', topColor: '#8fd179',
      density: 1.01, milkiness: 0.25, tintStrength: 1.25,
      defaultOwned: true, price: 0, restockPrice: 14, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Trà xanh Nhật Bản — pha với Cà phê ra Dirty Matcha!'
    },
    strawberry: {
      id: 'strawberry', name: 'Sữa Dâu', short: 'Dâu', icon: '🍓',
      color: '#f26a8d', topColor: '#ffb5c9',
      density: 1.04, milkiness: 0.46, tintStrength: 1.10,
      defaultOwned: false, price: 85, restockPrice: 22, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Mở Trà Sữa Dâu & món pha trộn Hoàng Hôn / Ngân Hà! (Tặng sẵn 4 ly)'
    },
    mango: {
      id: 'mango', name: 'Trà Đào Cam', short: 'Đào cam', icon: '🍊',
      color: '#f7a520', topColor: '#ffd166',
      density: 1.01, milkiness: 0.08, tintStrength: 1.05,
      defaultOwned: false, price: 130, restockPrice: 22, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Mở Trà Đào Cam & pha với Soda ra Xanh Ngọc Bích! (Tặng sẵn 4 ly)'
    },
    taro: {
      id: 'taro', name: 'Khoai Môn', short: 'Khoai môn', icon: '🟣',
      color: '#9b72d4', topColor: '#c9aef0',
      density: 1.05, milkiness: 0.55, tintStrength: 1.10,
      defaultOwned: false, price: 210, restockPrice: 30, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Mở 2 món Khoai Môn béo ngậy (40–44 🪙/ly)! (Tặng sẵn 4 ly)'
    },
    soda: {
      id: 'soda', name: 'Soda Biển', short: 'Soda', icon: '🫧',
      color: '#259ee6', topColor: '#80d4ff',
      density: 1.00, milkiness: 0.04, tintStrength: 0.90,
      defaultOwned: false, price: 310, restockPrice: 30, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Soda trong nhẹ — pha với Dâu ra Tím Ngân Hà (52 🪙)! (Tặng sẵn 4 ly)'
    }
  },

  TOPPINGS: {
    ice: { id: 'ice', name: 'Đá viên', icon: '🧊', multi: true, unlimited: true },
    boba: { id: 'boba', name: 'Trân châu', icon: '⚫', multi: false, restockPrice: 6, packSize: 3, maxStock: 9, shelfLifeDays: 1 },
    cream: { id: 'cream', name: 'Kem tươi', icon: '🍦', multi: false, restockPrice: 6, packSize: 3, maxStock: 9, shelfLifeDays: 1 },
    berry: { id: 'berry', name: 'Lát dâu', icon: '🍓', multi: false, restockPrice: 6, packSize: 3, maxStock: 9, shelfLifeDays: 1 },
    citrus: { id: 'citrus', name: 'Cam/Chanh', icon: '🍊', multi: false, restockPrice: 6, packSize: 3, maxStock: 9, shelfLifeDays: 1 }
  },

  CUSTOMERS: [
    {
      id: 'cat', name: 'Mèo Mochi', img: 'assets/cust_cat.png', fav: 'Cà Phê Đá & Bạc Xỉu',
      expressions: {
        idle: 'assets/cust_cat.png',
        sip: 'assets/cust_cat_sip.png',
        star3: 'assets/cust_cat_star3.png',
        star2: 'assets/cust_cat_star2.png',
        star1: 'assets/cust_cat_star1.png',
        angry: 'assets/cust_cat_angry.png',
        impatient: 'assets/cust_cat_impatient.png'
      }
    },
    {
      id: 'bear', name: 'Gấu Bơ', img: 'assets/cust_bear.png', fav: 'Matcha Kem Tươi',
      expressions: {
        idle: 'assets/cust_bear.png',
        sip: 'assets/cust_bear_sip.png',
        star3: 'assets/cust_bear_star3.png',
        star2: 'assets/cust_bear_star2.png',
        star1: 'assets/cust_bear_star1.png',
        angry: 'assets/cust_bear_angry.png',
        impatient: 'assets/cust_bear_impatient.png'
      }
    },
    {
      id: 'fox', name: 'Cáo Kính', img: 'assets/cust_fox.png', fav: 'Trà Đào Cam & Soda',
      expressions: {
        idle: 'assets/cust_fox.png',
        sip: 'assets/cust_fox_sip.png',
        star3: 'assets/cust_fox_star3.png',
        star2: 'assets/cust_fox_star2.png',
        star1: 'assets/cust_fox_star1.png',
        angry: 'assets/cust_fox_angry.png',
        impatient: 'assets/cust_fox_impatient.png'
      }
    },
    {
      id: 'bunny', name: 'Thỏ Bông', img: 'assets/cust_bunny.png', fav: 'Trà Sữa Dâu & Khoai Môn',
      expressions: {
        idle: 'assets/cust_bunny.png',
        sip: 'assets/cust_bunny_sip.png',
        star3: 'assets/cust_bunny_star3.png',
        star2: 'assets/cust_bunny_star2.png',
        star1: 'assets/cust_bunny_star1.png',
        angry: 'assets/cust_bunny_angry.png',
        impatient: 'assets/cust_bunny_impatient.png'
      }
    },
    {
      id: 'corgi', name: 'Corgi Phô Mai', img: 'assets/cust_corgi.svg', fav: 'Sữa Tươi, Đào Cam & Signature',
      reqStars: 15, tipBonus: 0.12, patienceMult: 1.0,
      expressions: { idle: 'assets/cust_corgi.svg' }
    },
    {
      id: 'capybara', name: 'Capybara Thư Giãn', img: 'assets/cust_capybara.svg', fav: 'Matcha, Khoai Môn & Bánh Ngọt',
      reqStars: 35, tipBonus: 0.18, patienceMult: 1.25,
      expressions: { idle: 'assets/cust_capybara.svg' }
    }
  ],

  RECIPES: [
    {
      id: 'iced_coffee', name: 'Cà Phê Đá', img: 'assets/cup_coffee.png',
      reqLiquids: ['coffee'], basePrice: 22, needsShake: false,
      quote: 'Cho mình 1 ly Cà Phê Đá mát lạnh nhé!',
      riddle: 'Buồn ngủ quá… cho 1 ly vị ĐẮNG màu nâu đậm và 3 muỗng đá cho tỉnh táo nhé!',
      layers: [{ liquid: 'coffee', amount: 1.00 }], ice: 3, toppings: []
    },
    {
      id: 'bac_xiu', name: 'Bạc Xỉu 2 Tầng', img: 'assets/cup_coffee.png',
      reqLiquids: ['milk', 'coffee'], basePrice: 26, needsShake: false,
      quote: '1 Bạc Xỉu: sữa tươi dưới, cà phê trên nha!',
      riddle: 'Mình muốn món 2 tầng: nhiều SỮA TRẮNG ở dưới, rót thêm CÀ PHÊ ở trên và 2 muỗng đá!',
      layers: [{ liquid: 'milk', amount: 0.60 }, { liquid: 'coffee', amount: 0.40 }], ice: 2, toppings: []
    },
    {
      id: 'matcha_cream', name: 'Matcha Kem Tươi', img: 'assets/cup_matcha.png',
      reqLiquids: ['matcha'], basePrice: 28, needsShake: true,
      quote: 'Cho 1 ly Matcha lắc đều, phủ thêm kem tươi!',
      riddle: 'Làm giúp ly trà màu XANH LÁ (nhớ LẮC ĐỀU), thêm 2 đá và xịt KEM TƯƠI nhé!',
      layers: [{ liquid: 'matcha', amount: 1.00 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'matcha_latte', name: 'Matcha Latte 2 Tầng', img: 'assets/cup_matcha.png',
      reqLiquids: ['milk', 'matcha'], basePrice: 31, needsShake: false,
      quote: 'Rót Sữa tươi trước rồi thêm Matcha lên trên nhé!',
      riddle: 'Tầng dưới màu TRẮNG béo, tầng trên trà XANH LÁ, 2 muỗng đá và phủ KEM TƯƠI nha!',
      layers: [{ liquid: 'milk', amount: 0.55 }, { liquid: 'matcha', amount: 0.45 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'strawberry_boba', name: 'Trà Sữa Dâu Trân Châu', img: 'assets/cup_strawberry.png',
      reqLiquids: ['strawberry'], basePrice: 36, needsShake: true,
      quote: 'Sữa Dâu lắc đều full topping: trân châu, kem, lát dâu!',
      riddle: 'Cho ly màu HỒNG ngọt ngào (LẮC ĐỀU nha), 2 đá, hạt đen DAI DAI, KEM TƯƠI và LÁT DÂU!',
      layers: [{ liquid: 'strawberry', amount: 1.00 }], ice: 2, toppings: ['boba', 'cream', 'berry']
    },
    {
      id: 'mango_tea', name: 'Trà Đào Cam Sả', img: 'assets/cup_mango.png',
      reqLiquids: ['mango'], basePrice: 34, needsShake: true,
      quote: 'Trời nắng quá, 1 Trà Đào Cam lắc lạnh nhiều đá nha!',
      riddle: 'Trời nóng quá! Cho ly màu VÀNG CAM chua ngọt (LẮC LẠNH), thật nhiều đá (4 muỗng) và lát CAM!',
      layers: [{ liquid: 'mango', amount: 1.00 }], ice: 4, toppings: ['citrus']
    },
    {
      id: 'taro_boba', name: 'Khoai Môn Trân Châu', img: 'assets/cup_taro.png',
      reqLiquids: ['taro'], basePrice: 40, needsShake: true,
      quote: 'Cho mình Khoai Môn lắc béo ngậy kèm trân châu đen!',
      riddle: 'Mình thèm vị màu TÍM béo ngậy (LẮC ĐỀU nhé), 2 muỗng đá và TRÂN CHÂU đen!',
      layers: [{ liquid: 'taro', amount: 1.00 }], ice: 2, toppings: ['boba']
    },
    {
      id: 'taro_latte', name: 'Khoai Môn Sữa Kem', img: 'assets/cup_taro.png',
      reqLiquids: ['milk', 'taro'], basePrice: 44, needsShake: false,
      quote: 'Khoai Môn 2 tầng: sữa dưới, khoai môn trên, thêm kem!',
      riddle: 'Pha 2 tầng SỮA TRẮNG dưới + KHOAI MÔN TÍM trên, 2 đá, TRÂN CHÂU và KEM TƯƠI nhé!',
      layers: [{ liquid: 'milk', amount: 0.50 }, { liquid: 'taro', amount: 0.50 }], ice: 2, toppings: ['boba', 'cream']
    },
    {
      id: 'ocean_soda', name: 'Soda Đại Dương', img: 'assets/cup_soda.png',
      reqLiquids: ['soda'], basePrice: 48, needsShake: false,
      quote: 'Soda xanh mát thật nhiều đá và lát cam chanh nhé!',
      riddle: 'Cho ly có ga màu XANH BIỂN cực mát, 4 muỗng đá và gài lát CAM CHANH lên miệng ly!',
      layers: [{ liquid: 'soda', amount: 1.00 }], ice: 4, toppings: ['citrus']
    },
    {
      id: 'dirty_matcha', name: 'Dirty Matcha (Pha trộn)', img: 'assets/cup_matcha.png',
      reqLiquids: ['matcha', 'coffee'], basePrice: 33, needsShake: false,
      quote: 'Pha Matcha cùng Cà phê cho ra màu nâu rêu Dirty Matcha, thêm kem nhé!',
      riddle: 'Món phá cách! Hòa TRÀ XANH với CÀ PHÊ (tự đổi màu nâu rêu), 2 đá và phủ KEM TƯƠI!',
      layers: [{ liquid: 'matcha', amount: 0.55 }, { liquid: 'coffee', amount: 0.45 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'sunset_tea', name: 'Trà Hoàng Hôn (Pha trộn)', img: 'assets/cup_mango.png',
      reqLiquids: ['strawberry', 'mango'], basePrice: 42, needsShake: true,
      quote: 'Hòa Sữa Dâu + Trà Đào Cam rồi LẮC ĐỀU thành màu hoàng hôn nhé!',
      riddle: 'Trộn màu HỒNG DÂU cùng VÀNG ĐÀO CAM rồi LẮC ĐỀU, 3 đá và gài lát CAM!',
      layers: [{ liquid: 'strawberry', amount: 0.50 }, { liquid: 'mango', amount: 0.50 }], ice: 3, toppings: ['citrus']
    },
    {
      id: 'galaxy_soda', name: 'Soda Tím Ngân Hà (Pha trộn)', img: 'assets/cup_taro.png',
      reqLiquids: ['strawberry', 'soda'], basePrice: 52, needsShake: true,
      quote: 'Pha Dâu + Soda Biển rồi LẮC ĐỀU để đổi sang màu Tím Ngân Hà cực đẹp!',
      riddle: 'Phép màu quang học! Pha SỮA DÂU với SODA XANH rồi LẮC ĐỀU ra màu Tím, 4 đá và lát CAM CHANH!',
      layers: [{ liquid: 'strawberry', amount: 0.50 }, { liquid: 'soda', amount: 0.50 }], ice: 4, toppings: ['citrus']
    }
  ],

  EQUIPMENT: [
    {
      id: 'nozzle', name: 'Vòi Rót Thông Minh', icon: '🎯',
      prices: [85, 190, 340],
      masterPrices: [1200, 2600],
      buffs: ['Vùng PERFECT rộng +20%', 'Vùng PERFECT rộng +40%', 'Vùng PERFECT siêu rộng +65%'],
      masterBuffs: ['Bậc Thầy: Vùng PERFECT rộng +80%', 'Bậc Thầy: Vùng PERFECT rộng +95%']
    },
    {
      id: 'espresso_lvl', name: 'Máy Pha Áp Suất', icon: '⚙️',
      prices: [95, 220, 390],
      masterPrices: [1400, 3000],
      buffs: ['+5 🪙 giá bán mọi ly', '+10 🪙 giá bán mọi ly', '+16 🪙 giá bán mọi ly'],
      masterBuffs: ['Bậc Thầy: +24 🪙 giá bán mọi ly', 'Bậc Thầy: +34 🪙 giá bán mọi ly']
    },
    {
      id: 'speaker', name: 'Loa Nhạc Lofi', icon: '🎵',
      prices: [75, 165, 300],
      masterPrices: [1100, 2300],
      buffs: ['Khách chờ lâu hơn +20%', 'Khách chờ lâu hơn +40%', 'Khách chờ lâu hơn +65%'],
      masterBuffs: ['Bậc Thầy: Khách chờ lâu hơn +85%', 'Bậc Thầy: Khách chờ lâu hơn +110%']
    },
    {
      id: 'fridge', name: 'Tủ Lạnh Bảo Quản', icon: '❄️',
      prices: [140, 290, 520],
      masterPrices: [1600, 3400],
      buffs: [
        'HSD nước tăng 4 ngày • Kho chứa 15 ly/vị',
        'HSD nước tăng 5 ngày • Kho chứa 18 ly/vị',
        'HSD nước 6 ngày • Kho 22 ly • Giữ 1 phần mỗi topping qua đêm!'
      ],
      masterBuffs: [
        'Bậc Thầy: HSD nước 7 ngày • Kho 26 ly • Giữ 2 phần mỗi topping!',
        'Bậc Thầy: HSD nước 8 ngày • Kho 30 ly • Giữ 3 topping & 1 bánh qua đêm!'
      ]
    },
    {
      id: 'helper', name: 'Mèo Phụ Bếp 🐱', icon: '🐾',
      prices: [220, 440, 740],
      masterPrices: [1800, 3800],
      dailyWages: [0, 14, 24, 38, 52, 68],
      buffs: [
        'Tự bỏ đúng số Đá! (Lương: 14 🪙/ngày)',
        'Tự bỏ Đá + Trân châu & Hoa quả! (Lương: 24 🪙/ngày)',
        'Tự bỏ Đá + Topping + ×1.4 Tiền boa! (Lương: 38 🪙/ngày)'
      ],
      masterBuffs: [
        'Bậc Thầy: Tự thêm cả Kem tươi + ×1.5 Tiền boa! (Lương: 52 🪙/ngày)',
        'Bậc Thầy: Full tự động Topping + ×1.65 Tiền boa! (Lương: 68 🪙/ngày)'
      ]
    }
  ],

  DECORS: [
    { id: 'plant', name: 'Chậu Cây Treo', price: 80, icon: '🌿', buff: '+10% tiền boa mỗi ly' },
    { id: 'lights', name: 'Dây Đèn Vàng Ấm', price: 140, icon: '✨', buff: '+12% tiền boa mỗi ly' },
    { id: 'espresso', name: 'Máy Pha Đồng Cổ', price: 220, icon: '☕', buff: '+15% tiền boa mỗi ly' },
    { id: 'pastry', name: 'Tủ Bánh Croissant', price: 320, icon: '🥐', buff: '+20% tiền boa mỗi ly' },
    { id: 'luckycat', name: 'Mèo Thần Tài', price: 440, icon: '🐱', buff: '+40 🪙 thưởng mỗi cuối ngày' }
  ],

  BRANCHES: [
    {
      id: 0,
      name: 'Tiệm Nhỏ Nắng Chiều',
      short: 'Tiệm Nhỏ',
      themeClass: 'theme-cozy',
      price: 0,
      reqStars: 0,
      rent: 22,
      priceMult: 1.0,
      extraCustomers: 0,
      desc: 'Quầy café ấm cúng khởi nghiệp của bạn.'
    },
    {
      id: 1,
      name: 'Quán Sân Vườn Xanh',
      short: 'Sân Vườn',
      themeClass: 'theme-garden',
      price: 680,
      reqStars: 24,
      rent: 48,
      priceMult: 1.25,
      extraCustomers: 1,
      desc: 'Giá bán +25% • Đông khách • Bản sắc: +5% thưởng Thời tiết & +15% giá Bánh Ngọt!'
    },
    {
      id: 2,
      name: 'Rooftop Phố Đêm ✨',
      short: 'Rooftop Đêm',
      themeClass: 'theme-rooftop',
      price: 1650,
      reqStars: 55,
      rent: 82,
      priceMult: 1.55,
      extraCustomers: 2,
      desc: 'Giá bán +55% • Bản sắc: Mở Đơn 3 Tầng thượng hạng & Giờ Vàng (+20% boa 2 khách cuối)!'
    }
  ],

  SHOP_RANKS: [
    { id: 'F', name: 'Quán Mới Mở', reqStars: 0, priceBonus: 0.00, icon: '🌱' },
    { id: 'D', name: 'Quán Quen Xóm', reqStars: 15, priceBonus: 0.04, icon: '☕' },
    { id: 'C', name: 'Tiệm Trà Hot', reqStars: 35, priceBonus: 0.08, icon: '🔥' },
    { id: 'B', name: 'Quán Tủ Phố', reqStars: 65, priceBonus: 0.12, icon: '🌟' },
    { id: 'A', name: 'Thương Hiệu Xịn', reqStars: 105, priceBonus: 0.16, icon: '💎' },
    { id: 'S', name: 'Huyền Thoại Barista', reqStars: 160, priceBonus: 0.20, icon: '👑' }
  ],

  WEATHERS: {
    sunny: {
      id: 'sunny', name: 'Nắng Đẹp', icon: '☀️',
      desc: 'Thời tiết đẹp, lượng khách và sở thích cân bằng.',
      extraCustomers: 0, priceBonus: 0, tipBonus: 0,
      favLiquids: []
    },
    hot: {
      id: 'hot', name: 'Nắng Gắt', icon: '🔥',
      desc: 'Trời nóng! Khách chuộng Soda, Đào Cam, Dâu nhiều đá (+10% giá món lạnh).',
      extraCustomers: 0, priceBonus: 0.10, tipBonus: 0,
      favLiquids: ['soda', 'mango', 'strawberry']
    },
    rainy: {
      id: 'rainy', name: 'Mưa Lạnh', icon: '🌧️',
      desc: 'Trời mưa! Khách chuộng Cà Phê, Matcha, Khoai Môn ít đá (+15% tiền boa).',
      extraCustomers: 0, priceBonus: 0, tipBonus: 0.15,
      favLiquids: ['coffee', 'matcha', 'taro']
    },
    festival: {
      id: 'festival', name: 'Lễ Hội Phố', icon: '🎉',
      desc: 'Phố đông vui! +1 khách, thích Mix Riêng & +10% giá mọi ly!',
      extraCustomers: 1, priceBonus: 0.10, tipBonus: 0.05,
      favLiquids: []
    }
  },

  MARKETING_PACKS: [
    {
      id: 'none', name: 'Không quảng cáo', icon: '🔇', price: 0,
      extraCustomers: 0, extraVips: 0, priceBonus: 0, tipBonus: 0,
      desc: 'Bán tự nhiên, không tốn thêm chi phí.'
    },
    {
      id: 'flyer', name: 'Phát Tờ Rơi', icon: '📄', price: 45,
      extraCustomers: 2, extraVips: 0, priceBonus: 0, tipBonus: 0.15,
      desc: '+2 khách hôm nay & +15% tiền boa!'
    },
    {
      id: 'ads', name: 'Chạy Ads MXH', icon: '📱', price: 95,
      extraCustomers: 2, extraVips: 1, priceBonus: 0.15, tipBonus: 0.10,
      desc: '+2 khách • +1 VIP ×1.8 • +15% giá bán!'
    },
    {
      id: 'influencer', name: 'Mời Influencer', icon: '🌟', price: 170,
      extraCustomers: 3, extraVips: 2, priceBonus: 0.25, tipBonus: 0.20,
      desc: '+3 khách • +2 VIP ×1.8 • +25% giá bán!'
    }
  ],

  SNACKS: {
    croissant: {
      id: 'croissant', name: 'Bánh Sừng Bò', short: 'Croissant', icon: '🥐',
      restockPrice: 18, packSize: 3, maxStock: 6, sellPrice: 18, shelfLifeDays: 1
    },
    mochi: {
      id: 'mochi', name: 'Bánh Mochi', short: 'Mochi', icon: '🍡',
      restockPrice: 24, packSize: 3, maxStock: 6, sellPrice: 24, shelfLifeDays: 1
    },
    macaron: {
      id: 'macaron', name: 'Bánh Macaron', short: 'Macaron', icon: '🧁',
      restockPrice: 30, packSize: 3, maxStock: 6, sellPrice: 30, shelfLifeDays: 1
    }
  },

  SIGNATURE_RECIPES: [
    {
      id: 'sig_royal_matcha', name: 'Espresso Matcha Hoàng Gia', img: 'assets/cup_matcha.png',
      reqLiquids: ['coffee', 'matcha'], basePrice: 58, needsShake: false, isSignature: true,
      quote: 'Cho mình món Signature: Matcha & Cà phê Hoàng Gia phủ kem nhé!',
      riddle: 'Món Signature xanh-nâu thượng hạng phủ kem tươi!',
      layers: [{ liquid: 'matcha', amount: 0.60 }, { liquid: 'coffee', amount: 0.40 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'sig_berry_cheese', name: 'Dâu Tây Mây Kem', img: 'assets/cup_strawberry.png',
      reqLiquids: ['milk', 'strawberry'], basePrice: 62, needsShake: false, isSignature: true,
      quote: '1 ly Signature Dâu Tây Mây Kem 2 tầng full trân châu, kem & lát dâu!',
      riddle: 'Món Signature 2 tầng sữa dâu ngọt ngào full topping!',
      layers: [{ liquid: 'milk', amount: 0.50 }, { liquid: 'strawberry', amount: 0.50 }], ice: 2, toppings: ['boba', 'cream', 'berry']
    },
    {
      id: 'sig_emerald_tropics', name: 'Nhiệt Đới Ngọc Bích', img: 'assets/cup_soda.png',
      reqLiquids: ['mango', 'soda'], basePrice: 66, needsShake: true, isSignature: true,
      quote: 'Lắc giúp mình ly Signature Đào Cam + Soda Ngọc Bích nhiều đá nhé!',
      riddle: 'Món Signature xanh ngọc bích mát lạnh!',
      layers: [{ liquid: 'mango', amount: 0.50 }, { liquid: 'soda', amount: 0.50 }], ice: 4, toppings: ['citrus']
    },
    {
      id: 'sig_taro_berry', name: 'Khoai Môn Dâu Mây Hồng', img: 'assets/cup_taro.png',
      reqLiquids: ['taro', 'strawberry'], basePrice: 72, needsShake: true, isSignature: true,
      quote: 'Cho 1 ly Signature Khoai Môn + Dâu lắc đều kèm trân châu & kem tươi!',
      riddle: 'Món Signature tím hồng béo mịn!',
      layers: [{ liquid: 'taro', amount: 0.55 }, { liquid: 'strawberry', amount: 0.45 }], ice: 2, toppings: ['boba', 'cream']
    },
    {
      id: 'sig_taro_espresso', name: 'Cà Phê Khoai Môn Béo', img: 'assets/cup_taro.png',
      reqLiquids: ['taro', 'coffee'], basePrice: 74, needsShake: false, isSignature: true,
      quote: '1 ly Signature 2 tầng Khoai Môn dưới, Cà phê trên phủ kem tươi!',
      riddle: 'Món Signature khoai môn cà phê 2 tầng!',
      layers: [{ liquid: 'taro', amount: 0.60 }, { liquid: 'coffee', amount: 0.40 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'sig_galaxy_taro', name: 'Ngân Hà Tím Huyền Ảo', img: 'assets/cup_taro.png',
      reqLiquids: ['taro', 'soda'], basePrice: 82, needsShake: true, isSignature: true,
      quote: 'Món Signature đắt giá nhất: Khoai Môn + Soda Biển lắc đều, trân châu & cam!',
      riddle: 'Món Signature ngân hà tím lấp lánh!',
      layers: [{ liquid: 'taro', amount: 0.50 }, { liquid: 'soda', amount: 0.50 }], ice: 3, toppings: ['boba', 'citrus']
    }
  ],

  CHARACTER_RECIPES: [
    {
      id: 'char_mochi_salted', ownerCustId: 'cat', name: 'Cà Phê Muối Kem Mochi', img: 'assets/cup_coffee.png',
      reqLiquids: ['milk', 'coffee'], basePrice: 78, needsShake: false, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Mochi: Sữa dưới, Cà phê trên, 2 đá & lớp kem béo mịn!',
      riddle: 'Món độc quyền của Mèo Mochi: Bạc xỉu 2 tầng phủ kem tươi!',
      layers: [{ liquid: 'milk', amount: 0.45 }, { liquid: 'coffee', amount: 0.55 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'char_bear_cloud', ownerCustId: 'bear', name: 'Matcha Mây Kem Gấu Bơ', img: 'assets/cup_matcha.png',
      reqLiquids: ['milk', 'matcha'], basePrice: 82, needsShake: false, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Gấu Bơ: Sữa & Matcha 2 tầng, thêm trân châu & kem tươi!',
      riddle: 'Món độc quyền của Gấu Bơ: Matcha sữa 2 tầng kèm trân châu và kem!',
      layers: [{ liquid: 'milk', amount: 0.50 }, { liquid: 'matcha', amount: 0.50 }], ice: 2, toppings: ['boba', 'cream']
    },
    {
      id: 'char_fox_sparkle', ownerCustId: 'fox', name: 'Soda Cam Tuyết Cáo Kính', img: 'assets/cup_soda.png',
      reqLiquids: ['mango', 'soda'], basePrice: 86, needsShake: true, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Cáo Kính: Đào Cam + Soda lắc lạnh 4 đá & lát cam!',
      riddle: 'Món độc quyền của Cáo Kính: Đào cam soda lắc thật nhiều đá!',
      layers: [{ liquid: 'mango', amount: 0.40 }, { liquid: 'soda', amount: 0.60 }], ice: 4, toppings: ['citrus']
    },
    {
      id: 'char_bunny_dream', ownerCustId: 'bunny', name: 'Dâu Taro Mộng Mơ Thỏ Bông', img: 'assets/cup_strawberry.png',
      reqLiquids: ['taro', 'strawberry'], basePrice: 90, needsShake: true, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Thỏ Bông: Khoai môn + Dâu lắc đều, trân châu, kem & lát dâu!',
      riddle: 'Món độc quyền của Thỏ Bông: Khoai môn sữa dâu full topping hồng tím!',
      layers: [{ liquid: 'taro', amount: 0.50 }, { liquid: 'strawberry', amount: 0.50 }], ice: 2, toppings: ['boba', 'cream', 'berry']
    },
    {
      id: 'char_corgi_gold', ownerCustId: 'corgi', name: 'Bạc Xỉu Hoàng Kim Corgi', img: 'assets/cup_mango.png',
      reqLiquids: ['milk', 'mango'], basePrice: 88, needsShake: false, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Corgi: 2 tầng Sữa & Đào Cam vàng óng, phủ kem & cam!',
      riddle: 'Món độc quyền của Corgi: 2 tầng sữa đào cam phủ kem tươi!',
      layers: [{ liquid: 'milk', amount: 0.55 }, { liquid: 'mango', amount: 0.45 }], ice: 3, toppings: ['cream', 'citrus']
    },
    {
      id: 'char_capy_yuzu', ownerCustId: 'capybara', name: 'Trà Xanh Yuzu Capybara', img: 'assets/cup_matcha.png',
      reqLiquids: ['matcha', 'mango'], basePrice: 94, needsShake: true, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Capybara: Matcha + Đào Cam lắc dịu, 2 đá & lát cam thơm!',
      riddle: 'Món độc quyền của Capybara: Matcha đào cam thanh mát!',
      layers: [{ liquid: 'matcha', amount: 0.55 }, { liquid: 'mango', amount: 0.45 }], ice: 2, toppings: ['citrus']
    }
  ],

  TRIPLE_LAYER_RECIPES: [
    {
      id: 'triple_matcha_mocha', name: 'Matcha Mocha 3 Tầng', img: 'assets/cup_matcha.png',
      reqLiquids: ['milk', 'matcha', 'coffee'], basePrice: 76, needsShake: false, isTripleLayer: true,
      quote: 'Đặc sản Rooftop 3 tầng: Sữa dưới, Matcha giữa, Cà phê trên cùng phủ kem!',
      riddle: 'Món 3 tầng Rooftop: Sữa trắng + Trà xanh + Cà phê nâu và kem tươi!',
      layers: [{ liquid: 'milk', amount: 0.40 }, { liquid: 'matcha', amount: 0.30 }, { liquid: 'coffee', amount: 0.30 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'triple_sunset_berry', name: 'Hoàng Hôn Rooftop 3 Tầng', img: 'assets/cup_strawberry.png',
      reqLiquids: ['milk', 'strawberry', 'mango'], basePrice: 84, needsShake: false, isTripleLayer: true,
      quote: 'Đặc sản Rooftop 3 tầng: Sữa + Sữa Dâu + Đào Cam kèm trân châu & lát dâu!',
      riddle: 'Món 3 tầng Rooftop: Sữa, Dâu hồng, Đào cam kèm trân châu & lát dâu!',
      layers: [{ liquid: 'milk', amount: 0.35 }, { liquid: 'strawberry', amount: 0.35 }, { liquid: 'mango', amount: 0.30 }], ice: 3, toppings: ['boba', 'berry']
    },
    {
      id: 'triple_midnight_galaxy', name: 'Phố Đêm Ngân Hà 3 Tầng', img: 'assets/cup_taro.png',
      reqLiquids: ['taro', 'strawberry', 'soda'], basePrice: 92, needsShake: false, isTripleLayer: true,
      quote: 'Đỉnh cao Rooftop 3 tầng: Khoai Môn + Dâu + Soda Biển, 3 đá & cam chanh!',
      riddle: 'Món 3 tầng Rooftop: Khoai môn tím + Dâu hồng + Soda xanh và cam chanh!',
      layers: [{ liquid: 'taro', amount: 0.35 }, { liquid: 'strawberry', amount: 0.35 }, { liquid: 'soda', amount: 0.30 }], ice: 3, toppings: ['citrus']
    }
  ],

  CUP_SKINS: [
    {
      id: 'classic', name: 'Ly Thủy Tinh Chuẩn', icon: '🥤', price: 0,
      priceBonus: 0, tipBonus: 0,
      desc: 'Ly thủy tinh trong suốt nguyên bản của quán.'
    },
    {
      id: 'cat_ears', name: 'Nắp Tai Mèo Kem', icon: '🐱', price: 380,
      priceBonus: 0, tipBonus: 0.08,
      desc: 'Nắp vòm gắn tai mèo siêu dễ thương • +8% tiền boa!'
    },
    {
      id: 'bear_gold', name: 'Ly Gấu Viền Vàng', icon: '🐻', price: 780,
      priceBonus: 0.05, tipBonus: 0.10,
      desc: 'Tai gấu nâu + viền vàng ánh kim • +5% giá bán & +10% boa!'
    },
    {
      id: 'crystal_star', name: 'Ly Pha Lê Sao Trời', icon: '💎', price: 1450,
      priceBonus: 0.12, tipBonus: 0.12,
      desc: 'Ánh pha lê xanh ngọc lấp lánh • +12% giá bán & +12% boa!'
    },
    {
      id: 'royal_crown', name: 'Ly Hoàng Gia Vương Miện', icon: '👑', price: 2400,
      priceBonus: 0.20, tipBonus: 0.15,
      desc: 'Vương miện vàng trên nắp ly • +20% giá bán & +15% boa!'
    }
  ]
};
