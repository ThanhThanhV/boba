'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('js/i18n.js', 'utf8');
function load(search = '', language = 'en-US') {
  const window = { location: { search }, navigator: { language } };
  vm.runInNewContext(source, { window, URLSearchParams });
  return window.I18N;
}

test('every HTML key has nonempty Vietnamese and English copy', () => {
  const { vi, en } = load().tables;
  assert.deepEqual(Object.keys(vi).sort(), Object.keys(en).sort());
  for (const key of Object.keys(vi)) assert.ok(vi[key].trim() && en[key].trim(), key);
  const html = fs.readFileSync('index.html', 'utf8');
  for (const [, key] of html.matchAll(/data-i18n(?:-[a-z]+)?="([^"]+)"/g)) {
    assert.ok(Object.hasOwn(vi, key), key);
  }
  assert.doesNotMatch(html.replace(/<!--[\s\S]*?-->|<[^>]*>/g, ''), /[đĐạ-ỹ]/u);
});

test('Cozy Mode explains the missing speed bonus in both languages', () => {
  const { vi, en } = load().tables;
  assert.match(vi['settings.cozyHelp'], /không có thưởng tốc độ/);
  assert.match(en['settings.cozyHelp'], /no speed bonus/i);
  for (const table of [vi, en]) assert.notEqual(table['settings.cozyOn'], table['settings.cozyOff']);
});

test('day 1 previews the configured check-in reward and daily hot drink in both languages', () => {
  const reward = { label: '+73 🪙' };
  assert.equal(load('?lang=vi').t('report.day2Preview', reward), '🎁 Ngày 2: điểm danh +73 🪙 · món Hot');
  assert.equal(load('?lang=en').t('report.day2Preview', reward), '🎁 Day 2: daily gift +73 🪙 · Hot drink');
});

test('English separates Busy days from Rush and uses consistent café terms', () => {
  const { en } = load().tables;
  for (const key of ['play.rush', 'pace.k.rush', 'stock.firstRush', 'stock.rush']) {
    assert.match(en[key], /busy day/i, key);
  }
  assert.match(en['start.rush'], /Rush/);
  for (const [key, value] of Object.entries(en)) {
    assert.doesNotMatch(value, /purple chips|\bpp\b|customers?|Riddle guests|Cat Helper|Décor|Tea Shop|Besties?|\bsnacks?\b|\btreats\b|\bbranches\b/i, key);
  }
  const { BRANCHES, SHOP_RANKS, EQUIPMENT } = loadCatalog().BARISTA_DATA;
  for (const café of BRANCHES) assert.equal(en['branch.' + café.id], '☕ ' + café.name_en);
  assert.equal(SHOP_RANKS.find(rank => rank.id === 'C').name_en, 'Trending Café');
  assert.equal(EQUIPMENT.find(item => item.id === 'helper').name_en, 'Helper Cat 🐱');
});

test('set bonus and signature badges use translations', () => {
  const game = fs.readFileSync('js/game.js', 'utf8');
  assert.doesNotMatch(game, /Set Bonus|⭐ SIG/);
});

test('guest help follows the active VIP and mystery unlock days in both languages', () => {
  const game = fs.readFileSync('js/game.js', 'utf8');
  const pace = game.match(/const PACE = [\s\S]*?const paceDay = [^;]+;/)[0];
  const help = game.match(/function openHelpModal\(\) \{[\s\S]*?\n  \}/)[0];
  const guests = {};
  const stub = { style: {}, classList: { add() {} } };
  for (const lang of ['vi', 'en']) {
    const { t } = load('?lang=' + lang);
    const profile = { tutorials: { pace: 'v2' } };
    const context = vm.createContext({
      t, profile, guidedTutorialActive: false, closeAllModals() {},
      window: { BaristaAudio: { playPop() {} } },
      document: { getElementById: id => id === 'helpGuests' ? guests : stub }
    });
    vm.runInContext(pace + '\n' + help, context);
    for (const mode of ['v2', 'legacy']) {
      profile.tutorials.pace = mode;
      const days = vm.runInContext('openHelpModal(); PACE[profile.tutorials.pace]', context);
      if (mode === 'v2') assert.deepEqual([days.vip, days.mystery], [5, 10]);
      const label = lang === 'vi' ? 'Ngày ' : 'Day ';
      assert.ok(guests.textContent.includes(label + days.vip), guests.textContent);
      assert.ok(guests.textContent.includes(label + days.mystery), guests.textContent);
      assert.equal(guests.textContent, t('help.guests', days));
    }
  }
});

test('game labels and plain-language backup messages exist in both languages', () => {
  for (const table of Object.values(load().tables)) {
    for (const key of ['rank.levelLabel', 'rank.maxLabel', 'play.trendBadge', 'order.mixBadge',
      'order.vipBadge', 'order.vipBonusBadge', 'order.signatureBadge', 'save.schema']) {
      assert.ok(table[key]?.trim(), key);
    }
    for (const [key, value] of Object.entries(table)) {
      if (key.startsWith('save.')) assert.doesNotMatch(value, /localstorage|schema|checksum|base64/i, key);
    }
    assert.match(table['save.fail.prefix'], /BP3\./);
  }
});

test('URL, saved preference, browser, then English', () => {
  assert.equal(load('?lang=vi').resolveLang('en'), 'vi');
  assert.equal(load('?lang=en', 'vi-VN').resolveLang('vi'), 'en');
  assert.equal(load('?lang=fr', 'vi-VN').resolveLang('en'), 'en');
  assert.equal(load('', 'vi-VN').lang, 'vi');
  assert.equal(load('', 'ja').resolveLang('fr'), 'en');
});

test('interpolation, Vietnamese fallback and locale changes', () => {
  const api = load();
  assert.equal(api.t('start.resume', { n: 0 }), '▶ RESUME DAY 0');
  assert.equal(api.t('motion.system', { name: '$&' }), '⚙️ Auto motion ($&)');
  delete api.tables.en['start.week'];
  assert.equal(api.t('start.week', { n: 3, name: 'Hoa' }), '📔 Sổ quán · Tuần 3 · Hoa');
  assert.equal(api.fmt(1234.5), '1,234.5');
  api.setLang('vi');
  assert.equal(api.fmt(1234.5), '1.234,5');
  assert.equal(api.t('start.play'), '▶ MỞ QUÁN NGAY!');
});

function loadCatalog() {
  const { window } = require('./vi-context.cjs')();
  vm.runInNewContext(fs.readFileSync('js/recipes.js', 'utf8'), { window });
  return window;
}

test('English copy contains no Vietnamese accents or unexpected untranslated keys', () => {
  const { vi, en } = load().tables;
  const shared = new Set([
    'app.title', 'app.logo', 'app.ribbon', 'combo.perfect', 'book.lab', 'gate.rnd',
    'keys.toppingKeys', 'keys.snackKeys', 'keys.space', 'keys.enter', 'keys.h',
    'goal.challenge', 'check.ice', 'order.mix', 'order.vipBadge', 'play.added', 'practice.withXp',
    'score.liquid', 'score.ice', 'score.toppings', 'tray.percent', 'tray.scoop', 'tray.scoops',
    'unlock.level', 'counter.level', 'counter.board', 'tray.fill', 'tray.ice', 'save.schema',
    'plan.guests', 'stock.stepEach', 'stock.qtyVal', 'stock.costLine', 'report.next', 'proj.intro'
  ]);
  function checkEnglish(value, path) {
    const copy = value.normalize('NFC').replace(/(?<!\p{L})cafés?(?!\p{L})/giu, '');
    assert.doesNotMatch(copy, /[àáâãèéêìíòóôõùúýăđĩũơưạ-ỹ]/iu, path + ': ' + value);
  }
  for (const [key, value] of Object.entries(en)) {
    checkEnglish(value, key);
    if (value === vi[key]) assert.ok(shared.delete(key), 'Untranslated: ' + key);
  }
  assert.deepEqual([...shared], [], 'Remove obsolete shared keys');

  function scanCatalog(data, path, english = false) {
    for (const [key, value] of Object.entries(data)) {
      const field = path + '.' + key;
      const isEnglish = english || key.endsWith('_en');
      if (value && typeof value === 'object') scanCatalog(value, field, isEnglish);
      else if (isEnglish && typeof value === 'string') checkEnglish(value, field);
    }
  }
  scanCatalog(loadCatalog().BARISTA_DATA, 'BARISTA_DATA');
});

test('each customer has two short reactions per star rating in both languages', () => {
  const { CUSTOMERS } = loadCatalog().BARISTA_DATA;
  const { vi, en } = load().tables;
  for (const { id } of CUSTOMERS) {
    for (const stars of [1, 2, 3]) {
      const key = `voice.${id}.${stars}`;
      for (const table of [vi, en]) {
        const lines = [table[key + '.0'], table[key + '.1']];
        assert.notEqual(...lines, key);
        for (const line of lines) assert.ok(line?.trim() && line.trim().split(/\s+/).length <= 6, key);
      }
    }
  }
});

test('dock labels follow language switches on the same ingredients', () => {
  const window = loadCatalog();
  const { LIQUIDS, TOPPINGS } = window.BARISTA_DATA;
  const labels = {
    coffee: ['Cà phê', 'Coffee'], milk: ['Sữa', 'Milk'], matcha: ['Matcha', 'Matcha'],
    strawberry: ['Dâu', 'Berry'], mango: ['Đào cam', 'Peach'], taro: ['Khoai môn', 'Taro'],
    soda: ['Soda', 'Soda'], ice: ['Đá', 'Ice'], boba: ['Trân châu', 'Boba'],
    cream: ['Kem', 'Cream'], berry: ['Lát dâu', 'Berries'], citrus: ['Cam chanh', 'Citrus']
  };
  for (const lang of ['vi', 'en', 'vi']) {
    window.I18N = load('?lang=' + lang);
    for (const item of [...Object.values(LIQUIDS), ...Object.values(TOPPINGS)]) {
      assert.equal(item.short, labels[item.id][lang === 'vi' ? 0 : 1], item.id);
    }
  }
});

test('catalog copy follows language changes on existing references and defaults to vi', () => {
  const window = loadCatalog();
  const data = window.BARISTA_DATA;
  const original = JSON.stringify(data);
  const bacXiu = data.RECIPES.find(r => r.id === 'bac_xiu');
  assert.equal(bacXiu.name, 'Bạc Xỉu 2 Tầng');
  window.I18N = load('?lang=en');
  assert.equal(bacXiu.name, 'Sweet Milk Coffee');
  assert.equal(data.LIQUIDS.coffee.short, 'Coffee');
  for (const group of Object.values(data)) {
    for (const item of Object.values(group)) {
      for (const key of ['name', 'short', 'desc', 'fav', 'quote', 'riddle', 'buff', 'buffs', 'masterBuffs']) {
        if (!(key in item)) continue;
        const label = item.id + '.' + key;
        assert.equal(item[key], item[key + '_en'], label);
        for (const text of [item[key]].flat()) assert.ok(text.trim(), label);
      }
      if (item.buffs) {
        assert.equal(item.buffs.length, item.prices.length);
        assert.equal(item.masterBuffs.length, item.masterPrices.length);
      }
    }
  }
  data.LIQUIDS.coffee.short_en = undefined;
  assert.equal(data.LIQUIDS.coffee.short, 'Cà phê');
  data.LIQUIDS.coffee.short_en = 'Coffee';
  window.I18N.setLang('vi');
  assert.equal(JSON.stringify(data), original);
});

test('English riddles give colors in pour order, ice count, shake cues and toppings', () => {
  const window = loadCatalog();
  window.I18N = load('?lang=en');
  const colors = { coffee: 'brown', milk: 'white', matcha: 'green', strawberry: 'pink',
    mango: 'orange', taro: 'purple', soda: 'blue' };
  const hints = { boba: /boba|pearls/i, cream: /cream\b/i, berry: /strawberry slice/i, citrus: /citrus/i };
  const data = window.BARISTA_DATA;
  for (const recipe of [...data.RECIPES, ...data.SIGNATURE_RECIPES, ...data.CHARACTER_RECIPES, ...data.TRIPLE_LAYER_RECIPES]) {
    const { id, riddle } = recipe;
    const sequence = recipe.layers.map(layer => colors[layer.liquid]).join('.*');
    assert.match(riddle, new RegExp(sequence, 'i'), id);
    assert.ok(riddle.includes(recipe.ice + ' scoops of ice'), id);
    assert.equal(/\bshake\b/i.test(riddle), recipe.needsShake, id);
    for (const topping of recipe.toppings) assert.match(riddle, hints[topping], id);
  }
});

function loadMeta() {
  const env = require('./vi-context.cjs')();
  for (const name of ['recipes', 'journal', 'journey', 'workshop', 'projects', 'graduation',
    'tales', 'friendship', 'barista-xp', 'daily-meta',
    'decor-studio', 'challenges', 'goals', 'save-manager']) {
    vm.runInNewContext(fs.readFileSync('js/' + name + '.js', 'utf8'), env);
  }
  return env.window;
}

test('meta catalogs, saved daily quests and errors follow live language changes', () => {
  const { I18N, BaristaDailyMeta: daily, BaristaJournal: journal, BaristaChallenges: challenges,
    BaristaDecorStudio: studio, BaristaFriendship: friends, BaristaXP: xp, SaveManager: db,
    BaristaGoals: goals, BARISTA_DATA: data } = loadMeta();
  const meta = daily.clean();
  daily.syncDate(meta, '2026-12-31');
  const saved = daily.clean(JSON.parse(JSON.stringify(meta)));
  const stage = challenges.STAGES[0], item = studio.ITEMS[0];
  const guest = friends.getTier(10);
  const profile = db.createDefaultState();
  const now = new Date();
  profile.dailyMeta.lastCheckinDate = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
  const goal = () => goals.getNextGoal(profile, data).shortLabel;
  const before = JSON.stringify(saved);
  assert.equal(I18N.lang, 'vi');
  assert.match(stage.title, /^Màn 1/);
  assert.match(goal(), /Sân Vườn/);
  I18N.setLang('en');
  assert.equal(stage.title, 'Stage 1 · Precision');
  assert.match(stage.desc, /2 guests/);
  assert.equal(item.name, 'Sakura Wall');
  assert.equal(guest.name, 'Friend');
  assert.match(friends.getStory('bear', 10), /Bo/);
  assert.equal(xp.getLevelInfo(0).title, 'Trainee');
  assert.match(journal.letters.cat, /coffee/);
  assert.equal(journal.themes[0][2], 'Honey wood');
  assert.match(goal(), /Garden/);
  assert.match(db.importCode('invalid').error, /must start with BP3/);
  for (const q of [...saved.quests, ...meta.quests]) {
    assert.equal(q.title, I18N.tables.en['daily.' + q.id]);
  }
  I18N.setLang('vi');
  assert.equal(JSON.stringify(saved), before);
  assert.equal(guest.name, 'Bạn bè');
  assert.match(stage.title, /^Màn 1/);
});

test('save migration preserves supported languages and leaves legacy saves automatic', () => {
  const db = loadMeta().SaveManager;
  const base = db.createDefaultState();
  for (const lang of ['vi', 'en', undefined, 'invalid', 1]) {
    const state = db.migrateAndSanitize({ ...base, settings: { lang } });
    assert.equal(state.settings.lang, ['vi', 'en'].includes(lang) ? lang : undefined);
  }
});

// p18-limit: keep on-screen copy short so players read it at a glance.
// Words = tokens with a letter or digit, after removing HTML tags and {placeholders}; emoji don't count.
test('on-screen copy stays within the p18 word limits in both languages', () => {
  const { vi, en } = load().tables;
  const words = s => s.replace(/<[^>]*>/g, ' ').replace(/\{\w+\}/g, ' ').split(/\s+/)
    .filter(w => /[\p{L}\p{N}]/u.test(w)).length;
  const limits = { coach: 8, guide: 7, play: 6, report: 8, tray: 3, help: 8 };
  // Each exception says why the text may be longer.
  const exceptions = {
    'tray.hold': 'tooltip (title) on the jar, not shown on touch screens',
    'tray.tap': 'tooltip (title) on the bin, not shown on touch screens',
    'tray.locked': 'tooltip (title) explaining a locked bin',
    'report.saveWarning': 'save-loss warning: must stay explicit (not cut in p18)'
  };
  const over = [];
  for (const [lang, table] of [['vi', vi], ['en', en]]) {
    for (const [key, value] of Object.entries(table)) {
      const limit = limits[key.split('.')[0]];
      if (!limit || Object.hasOwn(exceptions, key)) continue;
      if (words(value) > limit) over.push(`${lang} ${key} (${words(value)}>${limit}): ${value}`);
    }
  }
  assert.deepEqual(over, []);
  for (const [key, why] of Object.entries(exceptions)) assert.ok(Object.hasOwn(vi, key) && why.length > 10, key);
});
