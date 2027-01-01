'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const dir = 'dist/poki/';
const read = name => fs.readFileSync(name, 'utf8');
const names = Array.from(read('index.html').matchAll(/src="js\/([\w-]+)\.js/g), m => m[1]);
const source = Object.fromEntries(names.map(name => [name, read('js/' + name + '.js')]));
let built, html, bundle, css;

test.before(() => {
  execFileSync(process.execPath, ['scripts/build-poki.cjs'], { stdio: 'inherit' });
  html = read(dir + 'index.html');
  function hashed(pattern) {
    const [, name, hash] = html.match(pattern);
    const content = read(dir + name);
    assert.equal(createHash('sha256').update(content).digest('hex').slice(0, 8), hash);
    return content;
  }
  bundle = hashed(/src="(app\.([a-f0-9]{8})\.js)"/);
  css = hashed(/href="(style\.([a-f0-9]{8})\.css)"/);
  new vm.Script(bundle);
  const parts = bundle.split('\n;\n');
  assert.equal(parts.length, names.length);
  built = Object.fromEntries(names.map((name, i) => [name, parts[i]]));
});

test('Poki ships only the SDK and hashed bundle, with all images resolved', () => {
  assert.equal(html.match(/<script\b/g).length, 2);
  assert.match(html, /poki-sdk\.js"><\/script>\s*<script src="app\./);
  assert.ok(!fs.existsSync(dir + 'js'));
  const text = [html, bundle, css].join('\n');
  assert.doesNotMatch(text, /crazygames|assets\/(?!favicon-32)[\w.{}$*-]+\.png/i);
  assert.match(bundle, /toDataURL\('image\/png'\)/);
  assert.match(built.game, /assets\/cup_coffee\.webp/);
  for (const [file] of text.matchAll(/assets\/[\w.-]+\.(?:png|webp|svg)/g)) {
    assert.ok(fs.existsSync(dir + file), file);
  }
  const window = {};
  const requests = [];
  const Image = class { set src(url) { requests.push(url.split('?')[0]); } };
  vm.runInNewContext(built.recipes + '\n;\n' + built['dock-art'], { window, Image });
  const { LIQUIDS, TOPPINGS, CUSTOMERS } = window.BARISTA_DATA;
  window.DockArt.preload({ ownedLiquids: Object.keys(LIQUIDS),
    toppingStock: Object.fromEntries(Object.keys(TOPPINGS).map(id => [id, 1])) });
  assert.equal(requests.length, Object.keys(LIQUIDS).length + Object.keys(TOPPINGS).length);
  for (const file of requests) assert.ok(fs.existsSync(dir + file), file);

  // Upper bound with all customers unlocked, both favicons and the SDK.
  assert.doesNotMatch(built.game, /DockArt\??\.preload/);
  const title = new Set(['index.html', ...CUSTOMERS.map(c => c.img)]);
  for (const [, url] of html.matchAll(/(?:src|href)="(?!#)([^"]+)"/g)) title.add(url);
  assert.ok(title.size <= 16, Array.from(title).join(', '));
  const files = fs.readdirSync(dir, { recursive: true }).filter(f => fs.statSync(dir + f).isFile());
  assert.deepEqual(files.filter(f => f.endsWith('.png')).map(f => f.split(/[\\/]/).pop()), ['favicon-32.png']);
  assert.ok(files.reduce((sum, f) => sum + fs.statSync(dir + f).size, 0) <= 1800000);
});

function runtime(scripts) {
  const env = { TextEncoder, TextDecoder, btoa, atob, setTimeout, clearTimeout,
    localStorage: { getItem: () => null, setItem() {} } };
  env.window = env;
  require('./vi-context.cjs')(env);
  for (const name of ['recipes','journal','journey','workshop','projects','graduation','tales',
    'friendship','barista-xp','daily-meta','decor-studio','challenges','coach','save-manager']) {
    vm.runInNewContext(scripts[name], env);
  }
  Object.assign(env, env.BARISTA_DATA);
  vm.runInNewContext(scripts.game.match(/function restoreCareer\([\s\S]*?\n  \}/)[0], env);
  return env;
}

test('BP3 resumes a shift across PNG and WebP builds in either direction', () => {
  const png = runtime(source), webp = runtime(built);
  const state = png.SaveManager.createDefaultState();
  const order = { customerId: 'cat', recipe: {}, layers: [{ liquid: 'milk', amount: 1 }],
    toppings: [], price: 10, patience: 20, maxPatience: 30 };
  state.career = { day: state.day, active: true, comboStreak: 0, weather: 'sunny',
    earnedSales: 20, earnedTips: 0, restockCost: 0, servedCount: 2, walkouts: 0, starsSum: 5,
    index: 2, queue: [order, order, order],
    quests: Array(3).fill({ progress: 0, target: 1, rewardCoins: 1, rewardStars: 0 }),
    reviews: [{ stars: 3, custExprImg: 'assets/cust_cat_star3.png' },
      { stars: 2, custExprImg: 'assets/cust_corgi.png' }] };
  function transfer(from, to, ext) {
    const code = from.SaveManager.exportCode(state);
    assert.match(code, /^BP3\./);
    const result = to.SaveManager.importCode(code, s => !!to.restoreCareer(s.career, s.day));
    assert.ok(result.ok, result.error);
    const shift = to.restoreCareer(result.state.career, state.day);
    assert.equal(shift.reviews[0].custExprImg, 'assets/cust_cat_star3.' + ext);
    assert.equal(shift.reviews[1].custExprImg, 'assets/cust_corgi.' + ext);
    state.career.reviews = shift.reviews;
  }
  transfer(png, webp, 'webp');
  transfer(webp, png, 'png');
  // Legacy SVG paths are valid in saves and must bypass raster conversion.
  state.career.reviews[1].custExprImg = 'assets/cust_legacy.svg';
  assert.equal(webp.restoreCareer(state.career, state.day).reviews[1].custExprImg, 'assets/cust_legacy.svg');
  state.career.reviews[0].custExprImg = 'assets/cust_cat.webp"';
  assert.equal(webp.restoreCareer(state.career, state.day), null);
});
