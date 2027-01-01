// usage: node scenes.cjs <repoDir> <w> <h> <outDir>
// Copies the game, adds an eval hook inside game.js's closure, and screenshots set-up scenes (Vietnamese).
const { spawn } = require('node:child_process');
const fs = require('node:fs'); const os = require('node:os'); const path = require('node:path');
const [repo, w, h, outDir] = process.argv.slice(2);
const UI_LANG = process.env.UI_LANG || 'vi-VN'; // e.g. UI_LANG=en-US
fs.mkdirSync(outDir, { recursive: true });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'scenes-'));
for (const f of ['assets', 'js', 'index.html', 'style.css', 'manifest.json', 'apple-touch-icon.png']) fs.cpSync(path.join(repo, f), path.join(dir, f), { recursive: true });
const gp = path.join(dir, 'js/game.js');
fs.writeFileSync(gp, fs.readFileSync(gp, 'utf8').replace(/\}\)\(\);\s*$/, 'window.__dbg = (s) => eval(s);\n})();'));
const udir = fs.mkdtempSync(path.join(os.tmpdir(), 'scenes-chrome-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless', '--disable-gpu', '--no-first-run', '--mute-audio', '--hide-scrollbars', `--lang=${UI_LANG}`, `--accept-lang=${UI_LANG}`,
  '--allow-file-access-from-files', '--remote-debugging-port=0', `--user-data-dir=${udir}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
setTimeout(() => { console.error('TIMEOUT'); chrome.kill(); process.exit(2); }, 150000);

const PREP = `
  const prep = (day, extra = {}) => {
    showStartScreen();
    profile = SaveManager.reset();
    profile.day = day; profile.needsRestock = false; profile.coins = 300; profile.stars = 40;
    MECHANIC_TUTORIAL_KEYS.forEach(k => { profile.tutorials[k] = true; });
    Object.keys(profile.tutorials).forEach(k => { if (k.startsWith('c_')) profile.tutorials[k] = true; });
    profile.tutorials.outOfStock = true; profile.tutorials.favorite = true;
    Object.assign(profile.tutorials, extra.tut || {});
    if (extra.liquids) { profile.ownedLiquids = [...extra.liquids]; extra.liquids.forEach(id => { profile.liquidBatches[id] = [{ amount: 8, daysLeft: 3 }]; }); }
    hideStartScreen(); startDay(day);
  };
  const use = (rec, opts = {}) => {
    order = makeSingleOrder(rec, CUSTOMERS[0], false, !!opts.mystery, profile.day, -1, { basic: true });
    Object.assign(order, opts.set || {});
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    renderOrderTicket();
  };
  const refresh = () => { renderSnackTrayBar?.(); updateChecklistAndHints(); updateShakeButton(); updateServeButton(); fitOrderTicket(); };
`;
const SCENES = {
  title2: `profile = SaveManager.reset(); profile.day = 3; profile.coins = 120; showStartScreen();`,
  shake: `prep(3); use(RECIPES.find(r => r.needsShake && r.layers.length === 1)); cup.layers = structuredClone(order.layers); for (let i = 0; i < order.ice; i++) addTopping('ice'); refresh();`,
  layered: `prep(3); use([...RECIPES].find(r => r.layers.length >= 2)); const a = order.layers[0]; cup.layers = [{ liquid: a.liquid, amount: a.amount * 0.55 }]; refresh();`,
  layeredZone: `prep(3); use([...RECIPES].find(r => r.layers.length >= 2)); const a = order.layers[0]; cup.layers = [{ liquid: a.liquid, amount: a.amount }]; pouringLiquid = a.liquid; refresh();`,
  snack: `prep(7, { tut: { c_snack_tray: false } }); use(RECIPES[0], { set: { snack: 'croissant' } }); profile.snackStock = Object.assign(profile.snackStock || {}, { croissant: 3 }); cup.layers = structuredClone(order.layers); for (let i = 0; i < order.ice; i++) addTopping('ice'); order.toppings.forEach(t => addTopping(t)); refresh();`,
  tray2: `prep(9, { tut: { c_tray_pager: false }, liquids: ['coffee','milk','matcha','strawberry','mango','taro'] }); liquidTrayPage = 0; renderDispensers(); use(RECIPES.find(r => r.id === 'taro_boba')); refresh();`,
  trash: `prep(3, { tut: { c_trash: false } }); use(RECIPES.find(r => r.layers.length === 1 && r.layers[0].liquid === 'milk')); cup.layers = [{ liquid: 'coffee', amount: 0.4 }]; refresh();`,
  mystery: `prep(10); use(RECIPES.find(r => r.riddle), { mystery: true }); refresh();`,
  restock4: `showStartScreen(); profile = SaveManager.reset(); profile.day = 4; profile.needsRestock = true; profile.coins = 160; Object.keys(profile.tutorials).forEach(k => { if (k.startsWith('c_')) profile.tutorials[k] = true; }); hideStartScreen(); openRestockModal(4);`,
  report2: `prep(2); dayState.servedCount = 5; dayState.earnedSales = 120; dayState.starsSum = 13; dayState.reviews = Array.from({ length: 5 }, () => ({ stars: 3, walkout: false })); finishDay();`,
  shop3: `showStartScreen(); profile = SaveManager.reset(); profile.day = 3; profile.coins = 200; Object.keys(profile.tutorials).forEach(k => { if (k.startsWith('c_')) profile.tutorials[k] = true; }); hideStartScreen(); openShopModal('equipment');`,
  // Journey of the first 10 minutes
  day1first: `showStartScreen(); profile = SaveManager.reset(); document.getElementById('btnStartPlay').click();`,
  report1: `showStartScreen(); profile = SaveManager.reset(); document.getElementById('btnStartPlay').click(); dayState.servedCount = 4; dayState.earnedSales = 96; dayState.starsSum = 11; dayState.reviews = Array.from({ length: 4 }, () => ({ stars: 3, walkout: false })); finishDay();`,
  custom2: `prep(2, { tut: { custom: false } }); const b = RECIPES.find(r => r.id === 'boba_milk'); use(b, { set: { ice: 4, toppings: ['cream'], hasToppingMod: true } }); order.quote = orderQuote(b, order.ice, order.toppings, null); refresh();`,
  vip5: `prep(5); order = makeSingleOrder(RECIPES.find(r => r.id === 'iced_coffee') || RECIPES[1], CUSTOMERS[1], true, false, 5, -1, { basic: true }); dayState.queue[dayState.index] = order; cup = createEmptyCup(); renderOrderTicket(); refresh();`,
  quests4: `prep(4); openQuestsModal('shift');`,
  recipes4: `prep(4); openRecipesModal('recipes');`,
  journal5: `showStartScreen(); profile = SaveManager.reset(); profile.day = 5; Object.keys(profile.tutorials).forEach(k => { if (k.startsWith('c_')) profile.tutorials[k] = true; }); openJournal('week');`,
  settings3: `prep(3); openSettingsModal();`,
  help: `prep(2); openHelpModal();`,
  modes6: `showStartScreen(); profile = SaveManager.reset(); profile.day = 6; Object.keys(profile.tutorials).forEach(k => { if (k.startsWith('c_')) profile.tutorials[k] = true; }); showStartScreen(); document.getElementById('btnModes').click();`,
  challenges9: `showStartScreen(); profile = SaveManager.reset(); profile.day = 9; Object.keys(profile.tutorials).forEach(k => { if (k.startsWith('c_')) profile.tutorials[k] = true; }); openChallengesModal();`,
  // Beyond the first 10 minutes
  branches10: `prep(10); profile.coins = 900; profile.stars = 120; openShopModal('branches');`,
  rnd6: `prep(6); openRecipesModal('rnd');`,
  endless: `showStartScreen(); profile = SaveManager.reset(); profile.day = 8; Object.keys(profile.tutorials).forEach(k => { if (k.startsWith('c_')) profile.tutorials[k] = true; }); startEndlessMode(true);`,
  challengePlay: `showStartScreen(); profile = SaveManager.reset(); profile.day = 9; Object.keys(profile.tutorials).forEach(k => { if (k.startsWith('c_')) profile.tutorials[k] = true; }); hideStartScreen(); startChallenge(1);`,
  practice: `showStartScreen(); profile = SaveManager.reset(); profile.day = 4; Object.keys(profile.tutorials).forEach(k => { if (k.startsWith('c_')) profile.tutorials[k] = true; }); practicePicker();`
};
const only = process.env.SCENES ? new Set(process.env.SCENES.split(',')) : null;

(async () => {
  let ws; const pf = path.join(udir, 'DevToolsActivePort');
  for (let i = 0; i < 150 && !fs.existsSync(pf); i++) await sleep(100);
  const port = fs.readFileSync(pf, 'utf8').trim().split(/\s+/)[0];
  for (let i = 0; i < 60 && !ws; i++) { try { const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const p = list.find(t => t.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); ws.opened = new Promise(r => ws.onopen = r); } } catch {} if (!ws) await sleep(250); }
  await ws.opened;
  let id = 0; const pending = {}; const errs = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending[m.id]) { pending[m.id](m); delete pending[m.id]; } if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true }); return r.result?.exceptionDetails ? 'EXC ' + (r.result.exceptionDetails.exception?.description || '').split('\n')[0] : r.result?.result?.value; };
  await send('Runtime.enable'); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 800 });
  await send('Page.navigate', { url: 'file:///' + path.join(dir, 'index.html').replace(/\\/g, '/') }); await sleep(4000);
  await ev(`localStorage.clear()`); await send('Page.reload'); await sleep(4000);
  for (const [name, code] of Object.entries(SCENES).filter(([n]) => !only || only.has(n))) {
    const res = await ev(`window.__dbg(${JSON.stringify(PREP + code + '; "ok"')})`);
    await sleep(900);
    const r = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, `${name}_${w}x${h}.png`), Buffer.from(r.result.data, 'base64'));
    console.log(name, res);
    await ev(`window.__dbg("pouringLiquid = null; closeAllModals(); 1")`);
  }
  console.log(errs.length ? 'ERRORS\n' + errs.join('\n') : 'no errors');
  chrome.kill(); process.exit(0);
})().catch(e => { console.error(e); chrome.kill(); process.exit(1); });
