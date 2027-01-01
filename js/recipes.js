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
      id: 'coffee', name: 'Cà Phê', name_en: 'Coffee', short: 'Cà phê', short_en: 'Coffee', icon: '☕',
      color: '#5a3019', topColor: '#8d5634',
      density: 1.01, milkiness: 0.06, tintStrength: 1.55,
      defaultOwned: true, price: 0, restockPrice: 14, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Nguyên liệu cơ bản (tỷ trọng nhẹ, nhuộm màu mạnh).',
      desc_en: 'Floats on milk. A little turns the whole cup brown.'
    },
    milk: {
      id: 'milk', name: 'Sữa Tươi', name_en: 'Fresh Milk', short: 'Sữa', short_en: 'Milk', icon: '🥛',
      color: '#f7ecd8', topColor: '#ffffff',
      density: 1.06, milkiness: 0.85, tintStrength: 0.95,
      defaultOwned: true, price: 0, restockPrice: 14, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Tỷ trọng nặng — rót dưới đáy giúp tách 2 tầng đẹp!',
      desc_en: 'Pour this dense white milk first for clean layers.'
    },
    matcha: {
      id: 'matcha', name: 'Matcha', name_en: 'Matcha', short: 'Matcha', short_en: 'Matcha', icon: '🍵',
      color: '#5ba848', topColor: '#8fd179',
      density: 1.01, milkiness: 0.25, tintStrength: 1.25,
      defaultOwned: true, price: 0, restockPrice: 14, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Trà xanh Nhật Bản — pha với Cà phê ra Dirty Matcha!',
      desc_en: 'Japanese green tea. Add coffee for Dirty Matcha!'
    },
    strawberry: {
      id: 'strawberry', name: 'Sữa Dâu', name_en: 'Strawberry Milk', short: 'Dâu', short_en: 'Berry', icon: '🍓',
      color: '#f26a8d', topColor: '#ffb5c9',
      density: 1.04, milkiness: 0.46, tintStrength: 1.10,
      defaultOwned: false, price: 85, restockPrice: 22, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Mở Trà Sữa Dâu & món pha trộn Hoàng Hôn / Ngân Hà! (Tặng sẵn 4 ly)',
      desc_en: 'Unlocks Strawberry Boba, Sunset Tea and Galaxy Soda. Includes 4 servings.'
    },
    mango: {
      id: 'mango', name: 'Trà Đào Cam', name_en: 'Peach Orange Tea', short: 'Đào cam', short_en: 'Peach', icon: '🍊',
      color: '#f7a520', topColor: '#ffd166',
      density: 1.01, milkiness: 0.08, tintStrength: 1.05,
      defaultOwned: false, price: 130, restockPrice: 22, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Mở Trà Đào Cam & pha với Soda ra Xanh Ngọc Bích! (Tặng sẵn 4 ly)',
      desc_en: 'Mix with soda for Emerald Fizz. Includes 4 servings.'
    },
    taro: {
      id: 'taro', name: 'Khoai Môn', name_en: 'Taro', short: 'Khoai môn', short_en: 'Taro', icon: '🟣',
      color: '#9b72d4', topColor: '#c9aef0',
      density: 1.05, milkiness: 0.55, tintStrength: 1.10,
      defaultOwned: false, price: 210, restockPrice: 30, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Mở 2 món Khoai Môn béo ngậy (40–44 🪙/ly)! (Tặng sẵn 4 ly)',
      desc_en: 'Unlocks two creamy taro drinks (40–44 🪙 each). Includes 4 servings.'
    },
    soda: {
      id: 'soda', name: 'Soda Biển', name_en: 'Ocean Soda', short: 'Soda', short_en: 'Soda', icon: '🫧',
      color: '#259ee6', topColor: '#80d4ff',
      density: 1.00, milkiness: 0.04, tintStrength: 0.90,
      defaultOwned: false, price: 310, restockPrice: 30, packSize: 4, maxStock: 12, shelfLifeDays: 3,
      desc: 'Soda trong nhẹ — pha với Dâu ra Tím Ngân Hà (52 🪙)! (Tặng sẵn 4 ly)',
      desc_en: 'Add strawberry for Galaxy Soda (52 🪙). Includes 4 servings.'
    }
  },

  TOPPINGS: {
    ice: { id: 'ice', name: 'Đá viên', name_en: 'Ice', icon: '🧊', multi: true, unlimited: true },
    boba: { id: 'boba', name: 'Trân châu', name_en: 'Boba', icon: '⚫', multi: false, restockPrice: 6, packSize: 3, maxStock: 9, shelfLifeDays: 1 },
    cream: { id: 'cream', name: 'Kem tươi', name_en: 'Whipped Cream', icon: '🍦', multi: false, restockPrice: 6, packSize: 3, maxStock: 9, shelfLifeDays: 1 },
    berry: { id: 'berry', name: 'Lát dâu', name_en: 'Strawberry Slice', icon: '🍓', multi: false, restockPrice: 6, packSize: 3, maxStock: 9, shelfLifeDays: 1 },
    citrus: { id: 'citrus', name: 'Cam/Chanh', name_en: 'Citrus Slice', icon: '🍊', multi: false, restockPrice: 6, packSize: 3, maxStock: 9, shelfLifeDays: 1 }
  },

  CUSTOMERS: [
    {
      id: 'cat', name: 'Mèo Mochi', name_en: 'Mochi the Cat', img: 'assets/cust_cat.png', fav: 'Cà Phê Đá & Bạc Xỉu', fav_en: 'Iced Coffee & Sweet Milk Coffee',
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
      id: 'bear', name: 'Gấu Bơ', name_en: 'Bo the Bear', img: 'assets/cust_bear.png', fav: 'Matcha Kem Tươi', fav_en: 'Matcha Cream',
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
      id: 'fox', name: 'Cáo Kính', name_en: 'Specs the Fox', img: 'assets/cust_fox.png', fav: 'Trà Đào Cam & Soda', fav_en: 'Peach orange tea & soda',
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
      id: 'bunny', name: 'Thỏ Bông', name_en: 'Fluffy the Bunny', img: 'assets/cust_bunny.png', fav: 'Trà Sữa Dâu & Khoai Môn', fav_en: 'Strawberry milk tea & taro',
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
      id: 'corgi', name: 'Corgi Phô Mai', name_en: 'Cheddar the Corgi', img: 'assets/cust_corgi.png', fav: 'Sữa Tươi, Đào Cam & Signature', fav_en: 'Milk, peach orange tea & Signatures',
      reqStars: 15, tipBonus: 0.12, patienceMult: 1.0,
      expressions: {
        idle: 'assets/cust_corgi.png',
        sip: 'assets/cust_corgi_sip.png',
        star3: 'assets/cust_corgi_star3.png',
        star2: 'assets/cust_corgi_star2.png',
        star1: 'assets/cust_corgi_star1.png',
        angry: 'assets/cust_corgi_angry.png',
        impatient: 'assets/cust_corgi_impatient.png'
      }
    },
    {
      id: 'capybara', name: 'Capybara Thư Giãn', name_en: 'Chill Capybara', img: 'assets/cust_capybara.png', fav: 'Matcha, Khoai Môn & Bánh Ngọt', fav_en: 'Matcha, taro & pastries',
      reqStars: 35, tipBonus: 0.18, patienceMult: 1.25,
      expressions: {
        idle: 'assets/cust_capybara.png',
        sip: 'assets/cust_capybara_sip.png',
        star3: 'assets/cust_capybara_star3.png',
        star2: 'assets/cust_capybara_star2.png',
        star1: 'assets/cust_capybara_star1.png',
        angry: 'assets/cust_capybara_angry.png',
        impatient: 'assets/cust_capybara_impatient.png'
      }
    },
    {
      id: 'platypus', name: 'Mỏ Vịt Kem', name_en: 'Pip the Platypus', img: 'assets/cust_platypus.png', fav: 'Soda Biển, Trân Châu & Món 3 Tầng', fav_en: 'Ocean soda, boba & triple-layer drinks',
      reqStars: 65, tipBonus: 0.22, patienceMult: 0.92,
      expressions: {
        idle: 'assets/cust_platypus.png',
        sip: 'assets/cust_platypus_sip.png',
        star3: 'assets/cust_platypus_star3.png',
        star2: 'assets/cust_platypus_star2.png',
        star1: 'assets/cust_platypus_star1.png',
        angry: 'assets/cust_platypus_angry.png',
        impatient: 'assets/cust_platypus_impatient.png'
      }
    }
  ],

  RECIPES: [
    {
      id: 'iced_coffee', name: 'Cà Phê Đá', name_en: 'Cà Phê Đá (iced coffee)', img: 'assets/cup_coffee.png',
      reqLiquids: ['coffee'], basePrice: 22, needsShake: false,
      quote: 'Cho mình 1 ly Cà Phê Đá mát lạnh nhé!',
      quote_en: 'One ice-cold Vietnamese coffee, please!',
      riddle: 'Buồn ngủ quá… cho 1 ly vị ĐẮNG màu nâu đậm và 3 muỗng đá cho tỉnh táo nhé!',
      riddle_en: 'Wake me up with something dark brown and bitter! 3 scoops of ice, no shaking.',
      layers: [{ liquid: 'coffee', amount: 1.00 }], ice: 3, toppings: []
    },
    {
      id: 'bac_xiu', name: 'Bạc Xỉu 2 Tầng', name_en: 'Bạc Xỉu (sweet milk coffee)', img: 'assets/cup_coffee.png',
      reqLiquids: ['milk', 'coffee'], basePrice: 26, needsShake: false,
      quote: '1 Bạc Xỉu: sữa tươi dưới, cà phê trên nha!',
      quote_en: 'A Bạc Xỉu, please! Milk first, coffee on top.',
      riddle: 'Mình muốn món 2 tầng: nhiều SỮA TRẮNG ở dưới, rót thêm CÀ PHÊ ở trên và 2 muỗng đá!',
      riddle_en: 'Fill 60% with white milk, then pour dark brown on top. Keep the layers! 2 scoops of ice.',
      layers: [{ liquid: 'milk', amount: 0.60 }, { liquid: 'coffee', amount: 0.40 }], ice: 2, toppings: []
    },
    {
      id: 'matcha_cream', name: 'Matcha Kem Tươi', name_en: 'Matcha Cream', img: 'assets/cup_matcha.png',
      reqLiquids: ['matcha'], basePrice: 28, needsShake: true,
      quote: 'Cho 1 ly Matcha lắc đều, phủ thêm kem tươi!',
      quote_en: 'Shake my matcha and top it with whipped cream!',
      riddle: 'Làm giúp ly trà màu XANH LÁ (nhớ LẮC ĐỀU), thêm 2 đá và xịt KEM TƯƠI nhé!',
      riddle_en: 'Shake up some leafy green tea! Add 2 scoops of ice and a cloud of cream.',
      layers: [{ liquid: 'matcha', amount: 1.00 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'boba_milk', name: 'Sữa Tươi Trân Châu', name_en: 'Boba Milk', img: 'assets/cup_boba_milk.png',
      reqLiquids: ['milk'], basePrice: 24, needsShake: false,
      quote: 'Cho mình một ly sữa tươi trân châu nhé!',
      quote_en: 'One boba milk, please!',
      riddle: 'Cho mình một ly trắng như tuyết, thêm hạt đen dai dai và 2 muỗng đá, không lắc nhé!',
      riddle_en: 'Snowy white with chewy black pearls and 2 scoops of ice. No shaking, please!',
      layers: [{ liquid: 'milk', amount: 1.00 }], ice: 2, toppings: ['boba']
    },
    {
      id: 'matcha_latte', name: 'Matcha Latte 2 Tầng', name_en: 'Layered Matcha Latte', img: 'assets/cup_matcha.png',
      reqLiquids: ['milk', 'matcha'], basePrice: 31, needsShake: false,
      quote: 'Rót Sữa tươi trước rồi thêm Matcha lên trên nhé!',
      quote_en: 'Milk first, then matcha and a swirl of cream!',
      riddle: 'Tầng dưới màu TRẮNG béo, tầng trên trà XANH LÁ, 2 muỗng đá và phủ KEM TƯƠI nha!',
      riddle_en: 'Pour white milk to 55%, then layer green tea on top. Add 2 scoops of ice and cream.',
      layers: [{ liquid: 'milk', amount: 0.55 }, { liquid: 'matcha', amount: 0.45 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'strawberry_boba', name: 'Trà Sữa Dâu Trân Châu', name_en: 'Strawberry Boba', img: 'assets/cup_strawberry.png',
      reqLiquids: ['strawberry'], basePrice: 36, needsShake: true,
      quote: 'Sữa Dâu lắc đều full topping: trân châu, kem, lát dâu!',
      quote_en: 'Shake my strawberry milk! Boba, cream and a strawberry slice, please.',
      riddle: 'Cho ly màu HỒNG ngọt ngào (LẮC ĐỀU nha), 2 đá, hạt đen DAI DAI, KEM TƯƠI và LÁT DÂU!',
      riddle_en: 'Shake the pink one! Add 2 scoops of ice, chewy black pearls, cream and a strawberry slice.',
      layers: [{ liquid: 'strawberry', amount: 1.00 }], ice: 2, toppings: ['boba', 'cream', 'berry']
    },
    {
      id: 'mango_tea', name: 'Trà Đào Cam Sả', name_en: 'Trà Đào (peach orange tea)', img: 'assets/cup_mango.png',
      reqLiquids: ['mango'], basePrice: 34, needsShake: true,
      quote: 'Trời nắng quá, 1 Trà Đào Cam lắc lạnh nhiều đá nha!',
      quote_en: 'Shake my peach orange tea with extra ice, please!',
      riddle: 'Trời nóng quá! Cho ly màu VÀNG CAM chua ngọt (LẮC LẠNH), thật nhiều đá (4 muỗng) và lát CAM!',
      riddle_en: 'Shake the golden orange tea! I need 4 scoops of ice and a citrus slice to cool off.',
      layers: [{ liquid: 'mango', amount: 1.00 }], ice: 4, toppings: ['citrus']
    },
    {
      id: 'taro_boba', name: 'Khoai Môn Trân Châu', name_en: 'Taro Boba', img: 'assets/cup_taro.png',
      reqLiquids: ['taro'], basePrice: 40, needsShake: true,
      quote: 'Cho mình Khoai Môn lắc béo ngậy kèm trân châu đen!',
      quote_en: 'A creamy taro shake with black pearls, please!',
      riddle: 'Mình thèm vị màu TÍM béo ngậy (LẮC ĐỀU nhé), 2 muỗng đá và TRÂN CHÂU đen!',
      riddle_en: 'Shake something creamy and purple. Add 2 scoops of ice and chewy black pearls!',
      layers: [{ liquid: 'taro', amount: 1.00 }], ice: 2, toppings: ['boba']
    },
    {
      id: 'taro_latte', name: 'Khoai Môn Sữa Kem', name_en: 'Taro Cream Latte', img: 'assets/cup_taro.png',
      reqLiquids: ['milk', 'taro'], basePrice: 44, needsShake: false,
      quote: 'Khoai Môn 2 tầng: sữa dưới, khoai môn trên, thêm kem!',
      quote_en: 'Milk under taro, with boba and whipped cream!',
      riddle: 'Pha 2 tầng SỮA TRẮNG dưới + KHOAI MÔN TÍM trên, 2 đá, TRÂN CHÂU và KEM TƯƠI nhé!',
      riddle_en: 'Layer equal parts white milk and purple, white first. Add 2 scoops of ice, boba and cream.',
      layers: [{ liquid: 'milk', amount: 0.50 }, { liquid: 'taro', amount: 0.50 }], ice: 2, toppings: ['boba', 'cream']
    },
    {
      id: 'ocean_soda', name: 'Soda Đại Dương', name_en: 'Ocean Soda', img: 'assets/cup_soda.png',
      reqLiquids: ['soda'], basePrice: 48, needsShake: false,
      quote: 'Soda xanh mát thật nhiều đá và lát cam chanh nhé!',
      quote_en: 'Blue soda with extra ice and a citrus slice!',
      riddle: 'Cho ly có ga màu XANH BIỂN cực mát, 4 muỗng đá và gài lát CAM CHANH lên miệng ly!',
      riddle_en: 'Keep the blue bubbles fizzy. No shaking! Add 4 scoops of ice and a citrus slice.',
      layers: [{ liquid: 'soda', amount: 1.00 }], ice: 4, toppings: ['citrus']
    },
    {
      id: 'dirty_matcha', name: 'Dirty Matcha (Pha trộn)', name_en: 'Dirty Matcha', img: 'assets/cup_matcha.png',
      reqLiquids: ['matcha', 'coffee'], basePrice: 33, needsShake: false,
      quote: 'Pha Matcha cùng Cà phê cho ra màu nâu rêu Dirty Matcha, thêm kem nhé!',
      quote_en: 'Coffee over matcha with a swirl of cream, please!',
      riddle: 'Món phá cách! Hòa TRÀ XANH với CÀ PHÊ (tự đổi màu nâu rêu), 2 đá và phủ KEM TƯƠI!',
      riddle_en: 'Pour 55% green tea, then dark brown coffee. No shaking! Add 2 scoops of ice and cream.',
      layers: [{ liquid: 'matcha', amount: 0.55 }, { liquid: 'coffee', amount: 0.45 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'sunset_tea', name: 'Trà Hoàng Hôn (Pha trộn)', name_en: 'Sunset Tea', img: 'assets/cup_mango.png',
      reqLiquids: ['strawberry', 'mango'], basePrice: 42, needsShake: true,
      quote: 'Hòa Sữa Dâu + Trà Đào Cam rồi LẮC ĐỀU thành màu hoàng hôn nhé!',
      quote_en: 'Shake strawberry milk and peach orange tea into a sunset!',
      riddle: 'Trộn màu HỒNG DÂU cùng VÀNG ĐÀO CAM rồi LẮC ĐỀU, 3 đá và gài lát CAM!',
      riddle_en: 'Shake equal parts pink milk and orange tea for a sunset. Add 3 scoops of ice and citrus.',
      layers: [{ liquid: 'strawberry', amount: 0.50 }, { liquid: 'mango', amount: 0.50 }], ice: 3, toppings: ['citrus']
    },
    {
      id: 'galaxy_soda', name: 'Soda Tím Ngân Hà (Pha trộn)', name_en: 'Galaxy Soda', img: 'assets/cup_taro.png',
      reqLiquids: ['strawberry', 'soda'], basePrice: 52, needsShake: true,
      quote: 'Pha Dâu + Soda Biển rồi LẮC ĐỀU để đổi sang màu Tím Ngân Hà cực đẹp!',
      quote_en: 'Shake strawberry milk with blue soda until it turns purple!',
      riddle: 'Phép màu quang học! Pha SỮA DÂU với SODA XANH rồi LẮC ĐỀU ra màu Tím, 4 đá và lát CAM CHANH!',
      riddle_en: 'Shake equal parts pink milk and blue fizz to make purple! Add 4 scoops of ice and citrus.',
      layers: [{ liquid: 'strawberry', amount: 0.50 }, { liquid: 'soda', amount: 0.50 }], ice: 4, toppings: ['citrus']
    }
  ],

  EQUIPMENT: [
    {
      id: 'nozzle', name: 'Vòi Rót Thông Minh', name_en: 'Smart Spout', icon: '🎯',
      prices: [85, 190, 340],
      masterPrices: [1200, 2600],
      buffs: ['Vùng PERFECT rộng +20%', 'Vùng PERFECT rộng +40%', 'Vùng PERFECT siêu rộng +65%'],
      buffs_en: ['+20% PERFECT zone', '+40% PERFECT zone', '+65% PERFECT zone'],
      masterBuffs: ['Bậc Thầy: Vùng PERFECT rộng +80%', 'Bậc Thầy: Vùng PERFECT rộng +95%'],
      masterBuffs_en: ['Master • +80% PERFECT zone', 'Master • +95% PERFECT zone']
    },
    {
      id: 'espresso_lvl', name: 'Máy Pha Áp Suất', name_en: 'Espresso Machine', icon: '⚙️',
      prices: [95, 220, 390],
      masterPrices: [1400, 3000],
      buffs: ['+5 🪙 giá bán mọi ly', '+10 🪙 giá bán mọi ly', '+16 🪙 giá bán mọi ly'],
      buffs_en: ['+5 🪙 per drink', '+10 🪙 per drink', '+16 🪙 per drink'],
      masterBuffs: ['Bậc Thầy: +24 🪙 giá bán mọi ly', 'Bậc Thầy: +34 🪙 giá bán mọi ly'],
      masterBuffs_en: ['Master • +24 🪙 per drink', 'Master • +34 🪙 per drink']
    },
    {
      id: 'speaker', name: 'Loa Nhạc Lofi', name_en: 'Lo-fi Speaker', icon: '🎵',
      prices: [75, 165, 300],
      masterPrices: [1100, 2300],
      buffs: ['Khách chờ lâu hơn +20%', 'Khách chờ lâu hơn +40%', 'Khách chờ lâu hơn +65%'],
      buffs_en: ['+20% patience', '+40% patience', '+65% patience'],
      masterBuffs: ['Bậc Thầy: Khách chờ lâu hơn +85%', 'Bậc Thầy: Khách chờ lâu hơn +110%'],
      masterBuffs_en: ['Master • +85% patience', 'Master • +110% patience']
    },
    {
      id: 'fridge', name: 'Tủ Lạnh Bảo Quản', name_en: 'Fridge', icon: '❄️',
      prices: [140, 290, 520],
      masterPrices: [1600, 3400],
      buffs: [
        'HSD nước tăng 4 ngày • Kho chứa 15 ly/vị',
        'HSD nước tăng 5 ngày • Kho chứa 18 ly/vị',
        'HSD nước 6 ngày • Kho 22 ly • Giữ 1 phần mỗi topping qua đêm!'
      ],
      buffs_en: ['4 days • 15 servings per flavor', '5 days • 18 servings per flavor', '6 days • 22 per flavor • Save 1 of each topping overnight'],
      masterBuffs: [
        'Bậc Thầy: HSD nước 7 ngày • Kho 26 ly • Giữ 2 phần mỗi topping!',
        'Bậc Thầy: HSD nước 8 ngày • Kho 30 ly • Giữ 3 topping & 1 bánh qua đêm!'
      ],
      masterBuffs_en: ['Master • 7 days • 26 per flavor • Save 2 of each topping', 'Master • 8 days • 30 per flavor • Save 3 of each topping and 1 pastry']
    },
    {
      id: 'helper', name: 'Mèo Phụ Bếp 🐱', name_en: 'Cat Helper 🐱', icon: '🐾',
      prices: [220, 440, 740],
      masterPrices: [1800, 3800],
      dailyWages: [0, 14, 24, 38, 52, 68],
      buffs: [
        'Tự bỏ đúng số Đá! (Lương: 14 🪙/ngày)',
        'Tự bỏ Đá + Trân châu & Hoa quả! (Lương: 24 🪙/ngày)',
        'Tự bỏ Đá + Topping + ×1.4 Tiền boa! (Lương: 38 🪙/ngày)'
      ],
      buffs_en: ['Auto ice • 14 🪙/day', 'Auto ice, boba and fruit • 24 🪙/day', 'Auto ice and toppings • ×1.4 tips • 38 🪙/day'],
      masterBuffs: [
        'Bậc Thầy: Tự thêm cả Kem tươi + ×1.5 Tiền boa! (Lương: 52 🪙/ngày)',
        'Bậc Thầy: Full tự động Topping + ×1.65 Tiền boa! (Lương: 68 🪙/ngày)'
      ],
      masterBuffs_en: ['Master • Auto cream too • ×1.5 tips • 52 🪙/day', 'Master • All toppings automatic • ×1.65 tips • 68 🪙/day']
    }
  ],

  DECORS: [
    { id: 'plant', name: 'Chậu Cây Treo', name_en: 'Hanging Plant', price: 80, icon: '🌿', buff: '+10% tiền boa mỗi ly', buff_en: '+10% tips' },
    { id: 'lights', name: 'Dây Đèn Vàng Ấm', name_en: 'Fairy Lights', price: 140, icon: '✨', buff: '+12% tiền boa mỗi ly', buff_en: '+12% tips' },
    { id: 'espresso', name: 'Máy Pha Đồng Cổ', name_en: 'Vintage Espresso Machine', price: 220, icon: '☕', buff: '+15% tiền boa mỗi ly', buff_en: '+15% tips' },
    { id: 'pastry', name: 'Tủ Bánh Croissant', name_en: 'Croissant Case', price: 320, icon: '🥐', buff: '+20% tiền boa mỗi ly', buff_en: '+20% tips' },
    { id: 'luckycat', name: 'Mèo Thần Tài', name_en: 'Lucky Cat', price: 440, icon: '🐱', buff: '+40 🪙 thưởng mỗi cuối ngày', buff_en: '+40 🪙 at closing' }
  ],

  BRANCHES: [
    {
      id: 0,
      name: 'Tiệm Nhỏ Nắng Chiều',
      name_en: 'Afternoon Sun Café',
      short: 'Tiệm Nhỏ',
      short_en: 'Sun Café',
      themeClass: 'theme-cozy',
      price: 0,
      reqStars: 0,
      rent: 22,
      priceMult: 1.0,
      extraCustomers: 0,
      desc: 'Quầy café ấm cúng khởi nghiệp của bạn.',
      desc_en: 'Your first cozy coffee stand.'
    },
    {
      id: 1,
      name: 'Quán Sân Vườn Xanh',
      name_en: 'Garden Café',
      short: 'Sân Vườn',
      short_en: 'Garden',
      themeClass: 'theme-garden',
      price: 680,
      reqStars: 24,
      rent: 48,
      priceMult: 1.25,
      extraCustomers: 1,
      desc: 'Giá bán +25% • Đông khách • Bản sắc: +5% thưởng Thời tiết & +15% giá Bánh Ngọt!',
      desc_en: '+25% prices • More guests • +5% weather bonus and +15% pastry prices'
    },
    {
      id: 2,
      name: 'Rooftop Phố Đêm ✨',
      name_en: 'City Lights Rooftop ✨',
      short: 'Rooftop Đêm',
      short_en: 'Rooftop',
      themeClass: 'theme-rooftop',
      price: 1650,
      reqStars: 55,
      rent: 82,
      priceMult: 1.55,
      extraCustomers: 2,
      desc: 'Giá bán +55% • Bản sắc: Mở Đơn 3 Tầng thượng hạng & Giờ Vàng (+20% boa 2 khách cuối)!',
      desc_en: '+55% prices • Unlocks triple layers and Golden Hour (+20% tips from the last 2 guests)'
    }
  ],

  SHOP_RANKS: [
    { id: 'F', name: 'Quán Mới Mở', name_en: 'New Café', reqStars: 0, priceBonus: 0.00, icon: '🌱' },
    { id: 'D', name: 'Quán Quen Xóm', name_en: 'Local Favorite', reqStars: 15, priceBonus: 0.04, icon: '☕' },
    { id: 'C', name: 'Tiệm Trà Hot', name_en: 'Trending Tea Shop', reqStars: 35, priceBonus: 0.08, icon: '🔥' },
    { id: 'B', name: 'Quán Tủ Phố', name_en: 'City Favorite', reqStars: 65, priceBonus: 0.12, icon: '🌟' },
    { id: 'A', name: 'Thương Hiệu Xịn', name_en: 'Premium Brand', reqStars: 105, priceBonus: 0.16, icon: '💎' },
    { id: 'S', name: 'Huyền Thoại Barista', name_en: 'Barista Legend', reqStars: 160, priceBonus: 0.20, icon: '👑' }
  ],

  WEATHERS: {
    sunny: {
      id: 'sunny', name: 'Nắng Đẹp', name_en: 'Sunny', icon: '☀️',
      desc: 'Thời tiết đẹp, lượng khách và sở thích cân bằng.',
      desc_en: 'A steady crowd with a mix of tastes.',
      extraCustomers: 0, priceBonus: 0, tipBonus: 0,
      favLiquids: []
    },
    hot: {
      id: 'hot', name: 'Nắng Gắt', name_en: 'Heat Wave', icon: '🔥',
      desc: 'Trời nóng! Khách chuộng Soda, Đào Cam, Dâu nhiều đá (+10% giá món lạnh).',
      desc_en: 'Extra ice for soda, peach orange tea and strawberry drinks! +10% on those drinks.',
      extraCustomers: 0, priceBonus: 0.10, tipBonus: 0,
      favLiquids: ['soda', 'mango', 'strawberry']
    },
    rainy: {
      id: 'rainy', name: 'Mưa Lạnh', name_en: 'Rainy', icon: '🌧️',
      desc: 'Trời mưa! Khách chuộng Cà Phê, Matcha, Khoai Môn ít đá (+15% tiền boa).',
      desc_en: 'Less ice today! Coffee, matcha and taro are popular. +15% tips.',
      extraCustomers: 0, priceBonus: 0, tipBonus: 0.15,
      favLiquids: ['coffee', 'matcha', 'taro']
    },
    festival: {
      id: 'festival', name: 'Lễ Hội Phố', name_en: 'Street Festival', icon: '🎉',
      desc: 'Phố đông vui! +1 khách, thích Mix Riêng & +10% giá mọi ly!',
      desc_en: '+1 guest • More custom mixes • +10% drink prices',
      extraCustomers: 1, priceBonus: 0.10, tipBonus: 0.05,
      favLiquids: []
    }
  },

  MARKETING_PACKS: [
    {
      id: 'none', name: 'Không quảng cáo', name_en: 'No Ads', icon: '🔇', price: 0,
      extraCustomers: 0, extraVips: 0, priceBonus: 0, tipBonus: 0,
      desc: 'Bán tự nhiên, không tốn thêm chi phí.',
      desc_en: 'Rely on walk-ins at no extra cost.'
    },
    {
      id: 'flyer', name: 'Phát Tờ Rơi', name_en: 'Flyers', icon: '📄', price: 45,
      extraCustomers: 2, extraVips: 0, priceBonus: 0, tipBonus: 0.15,
      desc: '+2 khách hôm nay & +15% tiền boa!',
      desc_en: '+2 guests today • +15% tips'
    },
    {
      id: 'ads', name: 'Chạy Ads MXH', name_en: 'Social Ads', icon: '📱', price: 95,
      extraCustomers: 2, extraVips: 1, priceBonus: 0.15, tipBonus: 0.10,
      desc: '+2 khách • +1 VIP ×1.8 • +15% giá bán!',
      desc_en: '+2 guests • +1 VIP ×1.8 • +15% prices'
    },
    {
      id: 'influencer', name: 'Mời Influencer', name_en: 'Invite an Influencer', icon: '🌟', price: 170,
      extraCustomers: 3, extraVips: 2, priceBonus: 0.25, tipBonus: 0.20,
      desc: '+3 khách • +2 VIP ×1.8 • +25% giá bán!',
      desc_en: '+3 guests • +2 VIPs ×1.8 • +25% prices'
    }
  ],

  SNACKS: {
    croissant: {
      id: 'croissant', name: 'Bánh Sừng Bò', name_en: 'Croissant', short: 'Croissant', short_en: 'Croissant', icon: '🥐',
      restockPrice: 18, packSize: 3, maxStock: 6, sellPrice: 18, shelfLifeDays: 1
    },
    mochi: {
      id: 'mochi', name: 'Bánh Mochi', name_en: 'Mochi', short: 'Mochi', short_en: 'Mochi', icon: '🍡',
      restockPrice: 24, packSize: 3, maxStock: 6, sellPrice: 24, shelfLifeDays: 1
    },
    macaron: {
      id: 'macaron', name: 'Bánh Macaron', name_en: 'Macaron', short: 'Macaron', short_en: 'Macaron', icon: '🧁',
      restockPrice: 30, packSize: 3, maxStock: 6, sellPrice: 30, shelfLifeDays: 1
    }
  },

  SIGNATURE_RECIPES: [
    {
      id: 'sig_royal_matcha', name: 'Espresso Matcha Hoàng Gia', name_en: 'Royal Matcha Espresso', img: 'assets/cup_matcha.png',
      reqLiquids: ['coffee', 'matcha'], basePrice: 58, needsShake: false, isSignature: true,
      quote: 'Cho mình món Signature: Matcha & Cà phê Hoàng Gia phủ kem nhé!',
      quote_en: 'The Royal Matcha Signature with coffee and cream, please!',
      riddle: 'Món Signature xanh-nâu thượng hạng phủ kem tươi!',
      riddle_en: 'My royal blend starts with 60% green tea, then brown coffee. No shaking! 2 scoops of ice and cream.',
      layers: [{ liquid: 'matcha', amount: 0.60 }, { liquid: 'coffee', amount: 0.40 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'sig_berry_cheese', name: 'Dâu Tây Mây Kem', name_en: 'Strawberry Cloud', img: 'assets/cup_strawberry.png',
      reqLiquids: ['milk', 'strawberry'], basePrice: 62, needsShake: false, isSignature: true,
      quote: '1 ly Signature Dâu Tây Mây Kem 2 tầng full trân châu, kem & lát dâu!',
      quote_en: 'Layer milk and strawberry milk with boba, cream and a strawberry slice!',
      riddle: 'Món Signature 2 tầng sữa dâu ngọt ngào full topping!',
      riddle_en: 'Layer white and pink milk half and half, white first. Add 2 scoops of ice, boba, cream and a strawberry slice.',
      layers: [{ liquid: 'milk', amount: 0.50 }, { liquid: 'strawberry', amount: 0.50 }], ice: 2, toppings: ['boba', 'cream', 'berry']
    },
    {
      id: 'sig_emerald_tropics', name: 'Nhiệt Đới Ngọc Bích', name_en: 'Emerald Fizz', img: 'assets/cup_soda.png',
      reqLiquids: ['mango', 'soda'], basePrice: 66, needsShake: true, isSignature: true,
      quote: 'Lắc giúp mình ly Signature Đào Cam + Soda Ngọc Bích nhiều đá nhé!',
      quote_en: 'Shake peach orange tea with ocean soda and lots of ice!',
      riddle: 'Món Signature xanh ngọc bích mát lạnh!',
      riddle_en: 'Shake equal parts orange tea and blue fizz to make emerald green. Add 4 scoops of ice and citrus!',
      layers: [{ liquid: 'mango', amount: 0.50 }, { liquid: 'soda', amount: 0.50 }], ice: 4, toppings: ['citrus']
    },
    {
      id: 'sig_taro_berry', name: 'Khoai Môn Dâu Mây Hồng', name_en: 'Pink Taro Cloud', img: 'assets/cup_taro.png',
      reqLiquids: ['taro', 'strawberry'], basePrice: 72, needsShake: true, isSignature: true,
      quote: 'Cho 1 ly Signature Khoai Môn + Dâu lắc đều kèm trân châu & kem tươi!',
      quote_en: 'Shake taro with strawberry milk, then add boba and cream!',
      riddle: 'Món Signature tím hồng béo mịn!',
      riddle_en: 'Start with 55% purple, fill with pink and shake! Add 2 scoops of ice, boba and cream.',
      layers: [{ liquid: 'taro', amount: 0.55 }, { liquid: 'strawberry', amount: 0.45 }], ice: 2, toppings: ['boba', 'cream']
    },
    {
      id: 'sig_taro_espresso', name: 'Cà Phê Khoai Môn Béo', name_en: 'Taro Espresso', img: 'assets/cup_taro.png',
      reqLiquids: ['taro', 'coffee'], basePrice: 74, needsShake: false, isSignature: true,
      quote: '1 ly Signature 2 tầng Khoai Môn dưới, Cà phê trên phủ kem tươi!',
      quote_en: 'Layer coffee over taro and top it with cream!',
      riddle: 'Món Signature khoai môn cà phê 2 tầng!',
      riddle_en: 'Make a purple base up to 60%, then layer brown coffee on top. Add 2 scoops of ice and cream.',
      layers: [{ liquid: 'taro', amount: 0.60 }, { liquid: 'coffee', amount: 0.40 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'sig_galaxy_taro', name: 'Ngân Hà Tím Huyền Ảo', name_en: 'Taro Galaxy', img: 'assets/cup_taro.png',
      reqLiquids: ['taro', 'soda'], basePrice: 82, needsShake: true, isSignature: true,
      quote: 'Món Signature đắt giá nhất: Khoai Môn + Soda Biển lắc đều, trân châu & cam!',
      quote_en: 'Shake taro with ocean soda! Boba and citrus on top.',
      riddle: 'Món Signature ngân hà tím lấp lánh!',
      riddle_en: 'Shake equal parts creamy purple and fizzy blue! Add 3 scoops of ice, boba and citrus.',
      layers: [{ liquid: 'taro', amount: 0.50 }, { liquid: 'soda', amount: 0.50 }], ice: 3, toppings: ['boba', 'citrus']
    }
  ],

  CHARACTER_RECIPES: [
    {
      id: 'char_mochi_salted', ownerCustId: 'cat', name: 'Cà Phê Muối Kem Mochi', name_en: 'Mochi’s Cà Phê Muối', img: 'assets/cup_coffee.png',
      reqLiquids: ['milk', 'coffee'], basePrice: 78, needsShake: false, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Mochi: Sữa dưới, Cà phê trên, 2 đá & lớp kem béo mịn!',
      quote_en: 'Mochi’s salted coffee, please! Milk, then coffee and a swirl of cream.',
      riddle: 'Món độc quyền của Mèo Mochi: Bạc xỉu 2 tầng phủ kem tươi!',
      riddle_en: 'Mochi likes 45% white milk with dark brown layered on top. Add 2 scoops of ice and cream.',
      layers: [{ liquid: 'milk', amount: 0.45 }, { liquid: 'coffee', amount: 0.55 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'char_bear_cloud', ownerCustId: 'bear', name: 'Matcha Mây Kem Gấu Bơ', name_en: 'Bo’s Matcha Cloud', img: 'assets/cup_matcha.png',
      reqLiquids: ['milk', 'matcha'], basePrice: 82, needsShake: false, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Gấu Bơ: Sữa & Matcha 2 tầng, thêm trân châu & kem tươi!',
      quote_en: 'Bo’s special, please! Matcha over milk with boba and cream.',
      riddle: 'Món độc quyền của Gấu Bơ: Matcha sữa 2 tầng kèm trân châu và kem!',
      riddle_en: 'Bo likes equal layers of white milk and green tea, white first. Add 2 scoops of ice, boba and cream.',
      layers: [{ liquid: 'milk', amount: 0.50 }, { liquid: 'matcha', amount: 0.50 }], ice: 2, toppings: ['boba', 'cream']
    },
    {
      id: 'char_fox_sparkle', ownerCustId: 'fox', name: 'Soda Cam Tuyết Cáo Kính', name_en: 'Specs’ Citrus Fizz', img: 'assets/cup_soda.png',
      reqLiquids: ['mango', 'soda'], basePrice: 86, needsShake: true, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Cáo Kính: Đào Cam + Soda lắc lạnh 4 đá & lát cam!',
      quote_en: 'Shake peach orange tea and soda for Specs! Extra ice and citrus.',
      riddle: 'Món độc quyền của Cáo Kính: Đào cam soda lắc thật nhiều đá!',
      riddle_en: 'Specs likes 40% orange tea, then blue fizz. Shake and add 4 scoops of ice and citrus!',
      layers: [{ liquid: 'mango', amount: 0.40 }, { liquid: 'soda', amount: 0.60 }], ice: 4, toppings: ['citrus']
    },
    {
      id: 'char_bunny_dream', ownerCustId: 'bunny', name: 'Dâu Taro Mộng Mơ Thỏ Bông', name_en: 'Fluffy’s Berry Taro', img: 'assets/cup_strawberry.png',
      reqLiquids: ['taro', 'strawberry'], basePrice: 90, needsShake: true, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Thỏ Bông: Khoai môn + Dâu lắc đều, trân châu, kem & lát dâu!',
      quote_en: 'Shake taro and strawberry milk for Fluffy! Boba, cream and a strawberry slice.',
      riddle: 'Món độc quyền của Thỏ Bông: Khoai môn sữa dâu full topping hồng tím!',
      riddle_en: 'Shake equal parts purple and pink for Fluffy. Add 2 scoops of ice, boba, cream and a strawberry slice.',
      layers: [{ liquid: 'taro', amount: 0.50 }, { liquid: 'strawberry', amount: 0.50 }], ice: 2, toppings: ['boba', 'cream', 'berry']
    },
    {
      id: 'char_corgi_gold', ownerCustId: 'corgi', name: 'Bạc Xỉu Hoàng Kim Corgi', name_en: 'Cheddar’s Golden Latte', img: 'assets/cup_mango.png',
      reqLiquids: ['milk', 'mango'], basePrice: 88, needsShake: false, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Corgi: 2 tầng Sữa & Đào Cam vàng óng, phủ kem & cam!',
      quote_en: 'Peach orange tea over milk for Cheddar! Add cream and citrus.',
      riddle: 'Món độc quyền của Corgi: 2 tầng sữa đào cam phủ kem tươi!',
      riddle_en: 'Cheddar likes 55% white milk with orange tea layered on top. Add 3 scoops of ice, cream and citrus.',
      layers: [{ liquid: 'milk', amount: 0.55 }, { liquid: 'mango', amount: 0.45 }], ice: 3, toppings: ['cream', 'citrus']
    },
    {
      id: 'char_capy_yuzu', ownerCustId: 'capybara', name: 'Trà Xanh Yuzu Capybara', name_en: 'Capy’s Yuzu Matcha', img: 'assets/cup_matcha.png',
      reqLiquids: ['matcha', 'mango'], basePrice: 94, needsShake: true, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Capybara: Matcha + Đào Cam lắc dịu, 2 đá & lát cam thơm!',
      quote_en: 'Shake matcha and peach orange tea for Capy! Add a citrus slice.',
      riddle: 'Món độc quyền của Capybara: Matcha đào cam thanh mát!',
      riddle_en: 'Capy likes 55% green tea, then orange tea. Shake and add 2 scoops of ice and citrus!',
      layers: [{ liquid: 'matcha', amount: 0.55 }, { liquid: 'mango', amount: 0.45 }], ice: 2, toppings: ['citrus']
    },
    {
      id: 'char_platypus_fizz', ownerCustId: 'platypus', name: 'Soda Mây Sữa Mỏ Vịt', name_en: 'Pip’s Cloud Fizz', img: 'assets/cup_soda.png',
      reqLiquids: ['milk', 'soda'], basePrice: 96, needsShake: false, isCharacterRecipe: true,
      quote: 'Món Bạn Thân Mỏ Vịt Kem: 2 tầng Sữa & Soda Biển, 3 đá, trân châu & kem tươi!',
      quote_en: 'Pip’s special, please! Ocean soda over milk with boba and cream.',
      riddle: 'Món độc quyền của Mỏ Vịt Kem: 2 tầng SỮA TRẮNG dưới + SODA XANH trên, 3 đá, TRÂN CHÂU & KEM TƯƠI!',
      riddle_en: 'Pip likes equal layers of white milk and blue fizz, white first. Add 3 scoops of ice, boba and cream.',
      layers: [{ liquid: 'milk', amount: 0.50 }, { liquid: 'soda', amount: 0.50 }], ice: 3, toppings: ['boba', 'cream']
    }
  ],

  TRIPLE_LAYER_RECIPES: [
    {
      id: 'triple_matcha_mocha', name: 'Matcha Mocha 3 Tầng', name_en: 'Triple Matcha Mocha', img: 'assets/cup_matcha.png',
      reqLiquids: ['milk', 'matcha', 'coffee'], basePrice: 76, needsShake: false, isTripleLayer: true,
      quote: 'Đặc sản Rooftop 3 tầng: Sữa dưới, Matcha giữa, Cà phê trên cùng phủ kem!',
      quote_en: 'Layer milk, matcha and coffee, then top with cream!',
      riddle: 'Món 3 tầng Rooftop: Sữa trắng + Trà xanh + Cà phê nâu và kem tươi!',
      riddle_en: 'Stack white, green and dark brown from the bottom up (40%, 30%, 30%). Add 2 scoops of ice and cream.',
      layers: [{ liquid: 'milk', amount: 0.40 }, { liquid: 'matcha', amount: 0.30 }, { liquid: 'coffee', amount: 0.30 }], ice: 2, toppings: ['cream']
    },
    {
      id: 'triple_sunset_berry', name: 'Hoàng Hôn Rooftop 3 Tầng', name_en: 'Rooftop Sunset', img: 'assets/cup_strawberry.png',
      reqLiquids: ['milk', 'strawberry', 'mango'], basePrice: 84, needsShake: false, isTripleLayer: true,
      quote: 'Đặc sản Rooftop 3 tầng: Sữa + Sữa Dâu + Đào Cam kèm trân châu & lát dâu!',
      quote_en: 'Layer milk, strawberry milk and peach orange tea. Add boba and a strawberry slice!',
      riddle: 'Món 3 tầng Rooftop: Sữa, Dâu hồng, Đào cam kèm trân châu & lát dâu!',
      riddle_en: 'Stack white, pink and orange from the bottom up (35%, 35%, 30%). Add 3 scoops of ice, boba and a strawberry slice.',
      layers: [{ liquid: 'milk', amount: 0.35 }, { liquid: 'strawberry', amount: 0.35 }, { liquid: 'mango', amount: 0.30 }], ice: 3, toppings: ['boba', 'berry']
    },
    {
      id: 'triple_midnight_galaxy', name: 'Phố Đêm Ngân Hà 3 Tầng', name_en: 'Midnight Galaxy', img: 'assets/cup_taro.png',
      reqLiquids: ['taro', 'strawberry', 'soda'], basePrice: 92, needsShake: false, isTripleLayer: true,
      quote: 'Đỉnh cao Rooftop 3 tầng: Khoai Môn + Dâu + Soda Biển, 3 đá & cam chanh!',
      quote_en: 'Layer taro, strawberry milk and ocean soda. Add a citrus slice!',
      riddle: 'Món 3 tầng Rooftop: Khoai môn tím + Dâu hồng + Soda xanh và cam chanh!',
      riddle_en: 'Stack purple, pink and blue from the bottom up (35%, 35%, 30%). Add 3 scoops of ice and citrus.',
      layers: [{ liquid: 'taro', amount: 0.35 }, { liquid: 'strawberry', amount: 0.35 }, { liquid: 'soda', amount: 0.30 }], ice: 3, toppings: ['citrus']
    }
  ],

  CUP_SKINS: [
    {
      id: 'classic', name: 'Ly Thủy Tinh Chuẩn', name_en: 'Classic Glass', icon: '🥤', price: 0,
      priceBonus: 0, tipBonus: 0,
      desc: 'Ly thủy tinh trong suốt nguyên bản của quán.',
      desc_en: 'The café’s original clear glass.'
    },
    {
      id: 'cat_ears', name: 'Nắp Tai Mèo Kem', name_en: 'Kitty Lid', icon: '🐱', price: 380,
      priceBonus: 0, tipBonus: 0.08,
      desc: 'Nắp vòm gắn tai mèo siêu dễ thương • +8% tiền boa!',
      desc_en: 'A dome with cat ears • +8% tips'
    },
    {
      id: 'bear_gold', name: 'Ly Gấu Viền Vàng', name_en: 'Golden Bear', icon: '🐻', price: 780,
      priceBonus: 0.05, tipBonus: 0.10,
      desc: 'Tai gấu nâu + viền vàng ánh kim • +5% giá bán & +10% boa!',
      desc_en: 'Bear ears and a gold rim • +5% prices and +10% tips'
    },
    {
      id: 'crystal_star', name: 'Ly Pha Lê Sao Trời', name_en: 'Crystal Star', icon: '💎', price: 1450,
      priceBonus: 0.12, tipBonus: 0.12,
      desc: 'Ánh pha lê xanh ngọc lấp lánh • +12% giá bán & +12% boa!',
      desc_en: 'Sparkling blue crystal • +12% prices and +12% tips'
    },
    {
      id: 'royal_crown', name: 'Ly Hoàng Gia Vương Miện', name_en: 'Royal Crown', icon: '👑', price: 2400,
      priceBonus: 0.20, tipBonus: 0.15,
      desc: 'Vương miện vàng trên nắp ly • +20% giá bán & +15% boa!',
      desc_en: 'A gold crown on the lid • +20% prices and +15% tips'
    }
  ]
};

// Resolve on read so existing references follow language changes, including
// modules that load the data before I18N. Standalone simulations stay in vi.
for (const group of Object.values(window.BARISTA_DATA)) {
  for (const item of Object.values(group)) {
    for (const key of Object.keys(item)) {
      if (!key.endsWith('_en')) continue;
      const field = key.slice(0, -3);
      const vi = item[field];
      Object.defineProperty(item, field, {
        enumerable: true,
        get: () => window.I18N?.lang === 'en' ? item[key] || vi : vi
      });
    }
  }
}
