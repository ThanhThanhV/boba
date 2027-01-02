// Run with Node 22 and CHROME_PATH set to Chrome/Edge. Only a fresh temporary
// browser profile and a temporary game copy are used. No player data is opened.
// TQ_TOUCH_ONLY=1 runs just the touch targets, festival board and (at 320x568) rotation checks.
// TQ_ADS_ONLY=1 runs just sponsored supplies and race revival.
// P16_CSS_ONLY=1 checks the crowded order ticket and side controls.
// P19_SHAKE_ONLY=1 checks shake cues and side controls.
// P19_HAND_ONLY=1 checks in-shift guidance.
// P19_STEPS_ONLY=1 checks ticket steps, request chips and layout.
// P20_RESTOCK_ONLY=1 checks Day 4 stock labels and warnings.
// P20_GEAR_ONLY=1 checks equipment levels, prices and maintenance.
// P20_TITLE_ONLY=1 checks title visibility and paused playback after the fade.
// P17_OPEN_ONLY=1 checks the opening menu, trays and discard rules.
// P17_LID_ONLY=1 checks the served PNG, reduced motion and serving times.
// P17_SCORE_ONLY=1 checks score animations, challenge timing and tap to advance.
// P17_CLIFF_ONLY=1 checks day report previews, progress and reminders.
// P17_VOICE_ONLY=1 checks customer speech after serving.
// P16_FIX15_ONLY=1 with VIEWPORT=320,568 checks day 1, HUD bounds and rotation.
// P16_DESKTOP_ONLY=1 checks side panels and frame bounds on desktop and phones.
// P22_LAYOUT_ONLY=1 checks recipe, branch, mystery and challenge layouts in both languages.
// VIEWPORT=390,844 (default) | 320,568 | 360,800 | 412,915 phones, 1366,768 desktop. PROBE_RETENTION=1 for the
// retention-boundary pass. The run fails if the emulated viewport does not match VIEWPORT exactly.
// The standalone Chrome pass is run separately from node --test docs/*-test.cjs.
if (process.env.NODE_TEST_CONTEXT) {
  require('node:test').skip('Chrome integration (run node docs/browser-test.cjs separately)', () => {});
  return;
}
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'barista-test-'));
const browser = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
for (const file of ['assets', 'js', 'index.html', 'style.css', 'manifest.json', 'apple-touch-icon.png']) {
  fs.cpSync(file, path.join(dir, file), { recursive: true });
}
const game = path.join(dir, 'js/game.js');
const source = fs.readFileSync(game, 'utf8');
fs.writeFileSync(game, source.replaceAll('requestAnimationFrame(tick);', '').replace('    ready = true;', '    ready = true; setTimeout(browserTests, 10);')
  .replace(/\}\)\(\);\s*$/, browserTests.toString() + '\n})();'));
const page = path.join(dir, 'index.html');
fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('<body>', `<body>
  <pre hidden id="result">WAIT</pre><script>
  window.touchOnly = ${process.env.TQ_TOUCH_ONLY === '1'};
  window.openOnly = ${process.env.P17_OPEN_ONLY === '1'};
  window.lidOnly = ${process.env.P17_LID_ONLY === '1'};
  window.pourCueOnly = ${process.env.P19_POUR_ONLY === '1'};
  window.shakeCueOnly = ${process.env.P19_SHAKE_ONLY === '1'};
  window.handOnly = ${process.env.P19_HAND_ONLY === '1'};
  window.stepsOnly = ${process.env.P19_STEPS_ONLY === '1'};
  window.restockOnly = ${process.env.P20_RESTOCK_ONLY === '1'};
  window.titleOnly = ${process.env.P20_TITLE_ONLY === '1'};
  window.dockOnly = ${process.env.P22_DOCK_ONLY === '1'};
  window.layoutOnly = ${process.env.P22_LAYOUT_ONLY === '1'};
  window.copyOnly = ${process.env.P21_COPY_ONLY === '1'};
  window.gearOnly = ${process.env.P20_GEAR_ONLY === '1'};
  window.scoreOnly = ${process.env.P17_SCORE_ONLY === '1'};
  window.cliffOnly = ${process.env.P17_CLIFF_ONLY === '1'};
  window.voiceOnly = ${process.env.P17_VOICE_ONLY === '1'};
  window.cssOnly = ${process.env.P16_CSS_ONLY === '1'};
  window.desktopOnly = ${process.env.P16_DESKTOP_ONLY === '1'};
  window.fix15Only = ${process.env.P16_FIX15_ONLY === '1'};
  window.cozyOnly = ${process.env.P16_COZY_ONLY === '1'};
  window.adsOnly = ${process.env.TQ_ADS_ONLY === '1'};
  window.probeRetention = ${process.env.PROBE_RETENTION === '1'};
  window.toastOnly = ${process.env.RT_TOAST_ONLY === '1'};
  window.oosOnly = ${process.env.RT_OOS_ONLY === '1'};
  window.rentOnly = ${process.env.GC_RENT_ONLY === '1'};
  window.comebackOnly = ${process.env.GC_COMEBACK_ONLY === '1'};
  window.saveWarnOnly = ${process.env.SV_WARN_ONLY === '1'};
  window.hotOnly = ${process.env.GC_HOT_ONLY === '1'};
  window.iconOnly = ${process.env.GC_ICON_ONLY === '1'};
  window.momentOnly = ${process.env.GC_MOMENT_ONLY === '1'};
  window.noticeOnly = ${process.env.LV_NOTICE_ONLY === '1'};
  window.projectOnly = ${process.env.LV_PROJECT_ONLY === '1'};
  window.sideXpOnly = ${process.env.LV_SIDEXP_ONLY === '1'};
  window.replayOnly = ${process.env.GD_REPLAY_ONLY === '1'};
  window.gradPeekOnly = ${process.env.LV_GRADPEEK_ONLY === '1'};
  window.gradFixesOnly = ${process.env.GD_FIXES_ONLY === '1'};
  window.expectedViewport = ${JSON.stringify(process.env.VIEWPORT || '390,844')};
  window.onerror = (m,f,l) => document.getElementById('result').textContent='ERROR '+m+' '+l;
  </script>`));
// Headless Chrome cannot make a window narrower than 500px, so --window-size=390,844 used to test a 500px
// page. The page is now driven through the DevTools Protocol, which emulates the exact viewport. Below 500px
// wide it is a touch phone (DPR 2, no hover, coarse pointer); wider is a desktop with a mouse.
const [vw, vh] = (process.env.VIEWPORT || '390,844').split(/[,x]/).map(Number);
const phone = vw < 500;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function runInChrome() {
  const profileDir = path.join(dir, 'profile');
  const chrome = spawn(browser, ['--headless', '--disable-gpu', '--disable-background-networking', '--no-first-run',
    '--hide-scrollbars', '--remote-debugging-port=0', '--user-data-dir=' + profileDir, 'about:blank'],
  { windowsHide: true, stdio: 'ignore' });
  let ws;
  try {
    const portFile = path.join(profileDir, 'DevToolsActivePort');
    for (let i = 0; i < 150 && !fs.existsSync(portFile); i++) await sleep(100);
    const port = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim();
    let pageTarget;
    for (let i = 0; i < 50 && !pageTarget; i++) {
      try { pageTarget = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'); } catch { /* not ready */ }
      if (!pageTarget) await sleep(100);
    }
    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let seq = 0;
    const pending = new Map();
    const lidOnly = process.env.P17_LID_ONLY === '1';
    const errors = [];
    ws.onmessage = (m) => {
      const msg = JSON.parse(m.data);
      if (lidOnly && msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.text);
      if (lidOnly && msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        errors.push(msg.params.args.map(a => a.value ?? a.description).join(' '));
      }
      if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++seq;
      pending.set(id, (msg) => msg.error ? reject(Error(method + ': ' + msg.error.message)) : resolve(msg.result));
      ws.send(JSON.stringify({ id, method, params }));
    });
    await send('Page.enable');
    if (lidOnly) await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: vw, height: vh, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
    await send('Emulation.setTouchEmulationEnabled', { enabled: phone, maxTouchPoints: phone ? 5 : 1 });
    await send('Emulation.setEmulatedMedia', { features: [
      ...(lidOnly || process.env.P17_SCORE_ONLY === '1' || process.env.P17_VOICE_ONLY === '1' ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : []),
      { name: 'hover', value: phone ? 'none' : 'hover' }, { name: 'pointer', value: phone ? 'coarse' : 'fine' }] });
    // Same fast-forwarded clock as the old --virtual-time-budget=95000 run.
    await send('Emulation.setVirtualTimePolicy', { policy: 'pause' });
    const url = require('node:url').pathToFileURL(page);
    url.searchParams.set('lang', process.env.LANG === 'en' ? 'en' : 'vi');
    await send('Page.navigate', { url: url.href });
    await send('Emulation.setVirtualTimePolicy', { policy: 'pauseIfNetworkFetchesPending', budget: process.env.LANG === 'en' ? 220000 : 95000 });
    const read = async () => (await send('Runtime.evaluate', {
      expression: `(() => { const r = document.getElementById('result'); return r ? r.textContent : 'WAIT'; })()`, returnByValue: true
    })).result.value;
    const viewport = (await send('Runtime.evaluate', { expression: 'innerWidth + "x" + innerHeight', returnByValue: true })).result.value;
    if (viewport !== `${vw}x${vh}`) return `ERROR viewport is ${viewport}, expected ${vw}x${vh}`;
    const deadline = Date.now() + 60000;
    let text = 'WAIT';
    while (text === 'WAIT' && Date.now() < deadline) { await sleep(250); text = await read(); }
    if (process.env.P16_DESKTOP_ONLY === '1' && vw >= 980 && text.startsWith('PASS')) {
      await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      await send('Emulation.setEmulatedMedia', { features: [
        { name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }] });
      const hidden = await send('Runtime.evaluate', {
        expression: `['desktopLeft', 'desktopRight'].every(id => getComputedStyle(document.getElementById(id)).display === 'none')`,
        returnByValue: true
      });
      if (!hidden.result.value) return 'ERROR panels visible on wide touch screen';
      text += ', wide touch screen';
    }
    if (lidOnly && errors.length) return 'ERROR ' + errors.join(', ');
    if (!lidOnly && process.env.P19_POUR_ONLY !== '1' && process.env.P19_SHAKE_ONLY !== '1' && process.env.P19_HAND_ONLY !== '1' && process.env.P19_STEPS_ONLY !== '1' && process.env.P17_CLIFF_ONLY !== '1' && process.env.P17_VOICE_ONLY !== '1' && vw === 320 && vh === 568 && text.startsWith('PASS')) {
      await send('Emulation.setDeviceMetricsOverride', { width: 568, height: 320, deviceScaleFactor: 2, mobile: true });
      const promptVisible = async () => (await send('Runtime.evaluate', {
        expression: `innerWidth === 568 && innerHeight === 320 &&
          document.elementFromPoint(284,160) === document.getElementById('rotatePrompt')`,
        returnByValue: true
      })).result.value;
      if (!await promptVisible()) return 'ERROR missing touch landscape prompt';
      if (process.env.P16_FIX15_ONLY === '1') {
        const probe = async () => (await send('Runtime.evaluate', {
          expression: 'window.rotationProbe()', returnByValue: true
        })).result.value;
        if (await probe() !== 0) return 'ERROR landscape timer ran';
        await send('Emulation.setDeviceMetricsOverride', { width: vw, height: vh, deviceScaleFactor: 2, mobile: true });
        if (await probe() !== 1) return 'ERROR portrait timer did not resume';
        await send('Emulation.setDeviceMetricsOverride', { width: 568, height: 320, deviceScaleFactor: 2, mobile: true });
      }
      await send('Emulation.setTouchEmulationEnabled', { enabled: false });
      await send('Emulation.setEmulatedMedia', { features: [] });
      if (await promptVisible()) return 'ERROR landscape prompt on mouse';
      text += ', 568x320 touch and mouse';
    }
    return text === 'WAIT' ? 'ERROR timeout: tests did not finish' : text;
  } finally {
    try { ws?.close(); } catch { /* closed */ }
    chrome.kill();
    await sleep(300); // let Chrome release the profile before the temp folder is removed
  }
}

(async () => {
  let result;
  try {
    result = await runInChrome();
  } catch (err) {
    result = 'ERROR ' + err.message;
  } finally {
    const tmp = path.resolve(require('node:os').tmpdir());
    const target = fs.realpathSync(dir);
    if (path.dirname(target) === fs.realpathSync(tmp) && /^barista-test-[a-zA-Z0-9]+$/.test(path.basename(target))) {
      fs.rmSync(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    }
  }
  console.log(result);
  if (!result?.startsWith('PASS')) process.exitCode = 1;
})();

async function browserTests() {
  const el = id => document.getElementById(id);
  const click = id => el(id).click();
  const shown = id => !el(id).hidden && getComputedStyle(el(id)).display !== 'none';
  const gone = id => el(id).hidden && getComputedStyle(el(id)).display === 'none';
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const saved = () => JSON.parse(localStorage.getItem('boba_paws_barista_save_v3')).d;
  const checks = [];
  // Restoring a code is two taps: preview, then confirm (rt-bp3).
  const importSave = () => { click('btnImportSave'); click('btnImportSave'); };
  // Most suites test game rules, not the day-by-day schedule, so they run on the older (legacy) pace.
  // testOnboarding and testPace switch to the new-player schedule with window.paceV2.
  const resetBase = SaveManager.reset.bind(SaveManager);
  SaveManager.reset = (...args) => {
    const fresh = resetBase(...args);
    fresh.tutorials.pace = window.paceV2 ? 'v2' : 'legacy';
    return fresh;
  };
  profile.tutorials.pace = 'legacy';
  function check(ok, name) {
    if (!ok) throw Error(name);
    checks.push(name);
  }
  function checkFlawless(mode) {
    const report = el('cupReport');
    const chips = [...report.querySelectorAll('.score-chips span')];
    check(shown('cupReport') && report.querySelector('.score-stamp')?.textContent === t('score.flawless')
      && chips.map(c => c.textContent).join('|') === '💧 50/50|🧊 25/25|✨ 25/25'
      && chips.every(c => !c.classList.contains('partial')), mode + ' flawless chips');
    const ticket = el('orderTicket');
    check(ticket.scrollWidth <= ticket.clientWidth && ticket.scrollHeight <= ticket.clientHeight,
      mode + ' score fits ticket');
  }
  function reachable(id) {
    const button = el(id);
    const r = button.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!button.contains(hit)) throw Error(id + ' covered by ' + hit?.outerHTML.slice(0,80) + JSON.stringify(r));
    return r.width && r.height && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth;
  }
  function checkTap(id) {
    // The button rect excludes ::before. Probe the browser's actual hit area from its visible center.
    const button = el(id), rect = button.getBoundingClientRect();
    const x = Math.floor(rect.left + rect.width / 2), y = Math.floor(rect.top + rect.height / 2);
    const hits = (x, y) => button.contains(document.elementFromPoint(x, y));
    let left = x, right = x, top = y, bottom = y;
    while (left > 0 && hits(left - 1, y)) left--;
    while (right < innerWidth && hits(right, y)) right++;
    while (top > 0 && hits(x, top - 1)) top--;
    while (bottom < innerHeight && hits(x, bottom)) bottom++;
    const actions = button.closest('.hud-actions');
    if (actions) {
      const boundary = actions.getBoundingClientRect().left;
      const stars = el('starText').parentElement.getBoundingClientRect();
      check(left >= Math.floor(boundary) && left >= stars.right, id + ' inside HUD at ' + left);
    }
    check(reachable(id) && right - left >= 32 && bottom - top >= 32,
      id + ' target ' + (right - left) + 'x' + (bottom - top));
  }
  function checkReport() {
    const box = el('dayModal').querySelector('.modal-box');
    box.getAnimations().forEach(a => a.finish());
    check(!el('dayDetails').open && el('daySummary').children.length === 3 &&
      !el('dayBreakdown').checkVisibility({ contentVisibilityAuto: true }), 'compact report');
    const row = profile.journal.history.at(-1);
    const amounts = [...el('daySummary').children].map(line => line.lastElementChild.textContent);
    check(amounts[2] === (journal.profit(row) > 0 ? '+' : '') + fmt(journal.profit(row)) + ' 🪙', 'summary matches journal');
    check(!box.scrollTop && !box.querySelector('.day-body').scrollTop && reachable('btnStartNextDay'), 'visible next day');
    el('dayDetails').querySelector('summary').click();
    CoachGuide.positionCoach(); // The native toggle event runs after this synchronous check.
    check(el('dayBreakdown').getClientRects().length && reachable('btnStartNextDay'), 'expand report');
  }
  function checkDockLabels() {
    const buttons = document.querySelectorAll('.liquid-btn, .top-btn');
    check(buttons.length > Object.keys(TOPPINGS).length, 'liquids and toppings visible');
    for (const btn of buttons) {
      const jar = !!btn.dataset.liquid;
      const item = jar ? LIQUIDS[btn.dataset.liquid] : TOPPINGS[btn.dataset.top];
      const label = btn.querySelector(jar ? '.dispenser-label' : '.tray-label');
      check(label?.textContent === item.short && label.getAttribute('aria-hidden') === 'true', item.id);
      const image = btn.querySelector('img').getBoundingClientRect();
      const scale = Math.min(image.width / (jar ? 160 : 186), image.height / (jar ? 206 : 160));
      const x = image.left + image.width / 2;
      const y = image.bottom - scale * (jar ? 89 : 30);
      const range = document.createRange();
      range.selectNodeContents(label);
      const r = label.getBoundingClientRect();
      check(range.getClientRects().length === 1 && r.width > 0 && r.height > 0 &&
        Math.abs(r.left + r.width / 2 - x) + r.width / 2 <= scale * (jar ? 47 : 67) &&
        Math.abs(r.top + r.height / 2 - y) + r.height / 2 <= scale * (jar ? 12 : 10),
        item.id + ' single line inside cream band');
      check(r.top >= btn.querySelector('.stock-tag').getBoundingClientRect().bottom, item.id + ' stock');
      const key = getComputedStyle(btn, '::before');
      if (key.content !== 'none') {
        const bottom = ['top', 'height', 'paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth']
          .reduce((sum, prop) => sum + parseFloat(key[prop]), 0);
        check(r.top >= btn.getBoundingClientRect().top + bottom, item.id + ' shortcut');
      }
    }
  }

  function testCopyPolish() {
    profile = SaveManager.reset();
    const steps = [...el('helpModal').querySelectorAll('.howto-step')];
    check(steps.map(step => step.querySelector('.howto-num').textContent).join() === '1,2,3,4,5,'
      && steps[5].classList.contains('kbd-only'), 'keyboard shortcuts follow steps 1–5');
    for (const lang of ['vi', 'en']) {
      check(['help.expiry', 'stock.summary'].every(key => window.I18N.tables[lang][key].includes('✨')),
        'topping icon in help and stock ' + lang);
    }
    openChallengesModal();
    const rows = [...el('challengesList').querySelectorAll('.challenge-row')];
    check(rows.some(row => row.classList.contains('locked')) && rows.every(row =>
      (row.textContent.match(/🔒/g) || []).length === Number(row.classList.contains('locked'))),
      'one lock per locked stage');
    check(rows.every(row => {
      const [desc, reward] = row.querySelectorAll('.shop-info .d');
      return reward?.textContent.includes(t('challenge.first'))
        && reward.getBoundingClientRect().top >= desc.getBoundingClientRect().bottom;
    }), 'stage rewards below descriptions');
    closeAllModals();
  }

  function testHotTitle() {
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    profile.day = 2;
    showStartScreen();
    const visibleStartBtns = () => [...el('startScreen').querySelectorAll('button')].filter(b => b.checkVisibility()).length;
    check(el('startToday').hidden && !el('startScreen').innerText.includes('🎟️') && visibleStartBtns() <= 3,
      'day 2 title hides daily card, tickets and extra buttons');
    profile.day = 4;
    showStartScreen();
    check(el('startToday').hidden && !el('startScreen').innerText.includes('🎟️') && visibleStartBtns() <= 3,
      'day 4 title hides daily card, tickets and keeps at most 3 buttons');
    profile.day = 5;
    showStartScreen();
    const hot = dailyHotRecipe();
    const line = el('startToday').querySelector('.start-today-hot');
    check(line?.checkVisibility() && line.textContent === t('today.hot', { name: hot.name }) &&
      line.textContent.includes('+30%') && reachable('btnStartPlay'), 'day 5 hot drink on title');
    const gift = el('startToday').querySelector('.start-today-row');
    const label = gift.querySelector('span');
    check([label, line, el('btnStartDailyQuests')].every(item => getComputedStyle(item).textAlign === 'left'),
      'today card rows align left');
    check(getComputedStyle(el('startLocked')).textWrapStyle === 'balance', 'balanced tomorrow preview');
    const preview = el('startLocked');
    renderTomorrow(preview, tomorrowLabel(3));
    const items = tomorrowItems(3);
    check(items.some(item => item.includes('Trang trí')) && preview.children.length === items.length &&
      items.every((item, i) => preview.children[i].textContent.includes(item) &&
        preview.children[i].getClientRects().length === 1) && preview.scrollWidth <= preview.clientWidth,
      'tomorrow preview keeps each icon and name together');
    renderTomorrow(preview, tomorrowLabel(profile.day));
    const claim = el('btnStartCheckin').getBoundingClientRect();
    check(claim.width > 0 && claim.width < gift.getBoundingClientRect().width * 0.45,
      'title gift button takes less than 45% of the row');
    check(label.getBoundingClientRect().right <= claim.left && label.scrollWidth <= label.clientWidth,
      'title gift text fits beside the button');
    // Emoji can produce extra text fragments on the same line.
    const range = document.createRange();
    range.selectNodeContents(label);
    const lines = [];
    for (const rect of range.getClientRects()) {
      const mid = (rect.top + rect.bottom) / 2;
      if (!lines.some(line => line.top <= mid && mid <= line.bottom)) lines.push(rect);
    }
    check(lines.length >= 1 && lines.length <= 2, 'title gift text lines: ' + lines.length);
    return hot;
  }

  function testDailyHot() {
    const hot = testHotTitle();
    profile.day = 2;
    hideStartScreen();
    startDay(2);
    const match = dayState.queue.find(o => o.isDailyHot);
    check(match?.recipe.id === hot.id, 'hot order guaranteed on day 2');
    const normal = makeSingleOrder(hot, match.customer, false, false, 2, -1, { basic: true });
    check(match.price === Math.round(normal.price * 1.3), '30% drink price bonus');
    order = match;
    renderOrderTicket();
    check(el('orderPrice').textContent.includes('🔥 ' + fmt(match.price)), 'hot ticket');
    showStartScreen();
  }
  function testProjectReport() {
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    profile.day = 25;
    profile.journal.days = 24;
    profile.coins = 20000;
    for (let lv = 1; lv < 25; lv++) profile.baristaXp += baristaXp.xpForLevel(lv);
    hideStartScreen();
    startDay(25);
    finishDay();
    el('dayModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
    const body = el('dayModal').querySelector('.day-body');
    check(shown('dayProject') && el('dayProject').textContent === t('late.project'), 'buildable project in report');
    check(body.scrollHeight <= body.clientHeight && body.scrollWidth <= body.clientWidth && reachable('btnStartNextDay'),
      'project report fits (' + body.scrollHeight + '/' + body.clientHeight + ')');
    click('dayProject');
    const build = () => el('journalContent').querySelector('[data-proj-build="terrace"]');
    check(el('journalModal').classList.contains('open') && build(), 'project link opens Projects');
    build().click();
    build().click();
    click('btnCloseJournal');
    check(profile.projects.items.terrace.stage === 1 && gone('dayProject'), 'spent project reminder clears');
    closeAllModals();
    startDay(26);
    finishDay();
    check(gone('dayProject'), 'no project reminder without a ready step');
    closeAllModals();
    profile.hearts.bear = 50;
    profile.coins = 50000;
    for (let lv = 25; lv < 44; lv++) profile.baristaXp += baristaXp.xpForLevel(lv);
    startDay(27);
    finishDay();
    check(el('dayGraduation').hidden, 'Lv.44 hides graduation in report');
    closeAllModals();
    profile.baristaXp += baristaXp.xpForLevel(44);
    startDay(28);
    finishDay();
    check(shown('dayGraduation') && el('dayGraduation').textContent === t('late.gradPrep', { lv: 45 }),
      'Lv.45 shows graduation preparation in report');
    if (innerWidth === 320 && innerHeight === 568) {
      check(shown('dayGraduation') && shown('dayTale') && !shown('dayWorkshop') && !shown('dayProject')
        && !el('dayProject').hidden && !el('dayWorkshop').hidden, 'compact report prioritizes graduation and tales');
      check(body.scrollHeight <= body.clientHeight, 'compact late report fits (' + body.scrollHeight + '/' + body.clientHeight + ')');
    }
    const checkPick = (key, lv) => {
      updateGraduationReport();
      check(shown('dayGraduation') && el('dayGraduation').textContent === t(key, { lv }),
        'Lv.' + lv + ' ' + key);
      check(body.scrollHeight <= body.clientHeight && body.scrollWidth <= body.clientWidth, 'pick reminder fits');
    };
    profile.baristaXp += baristaXp.xpForLevel(45) + baristaXp.xpForLevel(46);
    checkPick('late.gradPickDrink', 47);
    profile.baristaXp += baristaXp.xpForLevel(47);
    checkPick('late.gradPickDrink', 48);
    graduation.setSignatureDrink(profile, 'iced_coffee', getUnlockedRecipes());
    checkPick('late.gradPickPartner', 48);
    graduation.setPartner(profile, 'cat');
    checkPick('late.gradPrep', 48);
    showStartScreen();
  }
  async function testLevelNotice() {
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    hideStartScreen();
    startDay(2);
    profile.hearts = { cat: 3, bear: 10, fox: 3 };
    profile.baristaXp = 5435;
    dayState.quests[0].progress = dayState.quests[0].target;
    finishDay();
    el('dayModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
    const notice = el('dayLevelNotice');
    const body = notice.parentElement;
    const toast = el('feedbackFloat');
    check(notice.checkVisibility() && /Lv\.15 · .*?(Hành trình|Journey)/.test(notice.textContent)
      && toast.textContent !== t('rank.milestone.15'), 'Lv.15 Journey in report only');
    check(!body.scrollTop && body.scrollHeight <= body.clientHeight && reachable('btnStartNextDay'),
      'level report fits (' + body.scrollHeight + '/' + body.clientHeight + ')');
    profile.baristaXp = 5435;
    profile.dailyMeta.checkinStep = 2;
    const gift = claimDailyCheckin();
    check(gift.xp && toast.textContent === t('rank.milestone.15'), 'level before check-in');
    await delay(1200);
    check(toast.textContent === t('rank.milestone.15'), 'level stays visible');
    await delay(500);
    check(toast.textContent === t('daily.checked', { label: gift.label }), 'check-in follows level');
    closeAllModals();
    startDay(31);
    function justBefore(level) {
      let xp = 0;
      for (let lv = 1; lv < level; lv++) xp += baristaXp.xpForLevel(lv);
      profile.baristaXp = xp - 1;
    }
    for (const [n, next] of [[32, null], [36, 40], [49, 50]]) {
      justBefore(n);
      applyBaristaXp(1);
      const expected = next ? t('unlock.next', { n, next, k: next - n, label: t('rank.next.' + next) })
        : t('rank.milestone.32');
      check(toast.textContent === expected, 'Lv.' + n + ' toast ' + toast.textContent);
    }
    justBefore(32);
    dayState.quests[0].progress = dayState.quests[0].target;
    finishDay();
    check(notice.textContent.includes('Lv.32') && body.scrollHeight <= body.clientHeight,
      'Lv.32 report fits (' + body.scrollHeight + '/' + body.clientHeight + ')');
    closeAllModals();
    startDay(32);
    profile.baristaXp = 5435;
    // Each auto-claimed quest gives 25 XP. Cross Lv.15 then Lv.16 in separate awards.
    dayState.quests = Array.from({ length: 1 + Math.ceil(baristaXp.xpForLevel(15) / 25) },
      () => ({ target: 1, progress: 1, rewardCoins: 0, rewardStars: 0 }));
    finishDay();
    check(/Lv\.16 · .*?(Hành trình|Journey)/.test(notice.textContent), 'highest level keeps intermediate milestone');
    closeAllModals();
    startDay(33);
    finishDay();
    check(gone('dayLevelNotice'), 'next report clears the notice');
    closeAllModals();
    startDay(34);
    justBefore(38);
    dayState.quests[0].progress = dayState.quests[0].target;
    finishDay();
    el('dayModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
    check(notice.checkVisibility() && notice.textContent === t('unlock.next', {
      n: 38, k: 2, next: 40, label: t('rank.next.40')
    }), 'Lv.38 report ' + notice.textContent);
    check(notice.scrollHeight <= 2 * parseFloat(getComputedStyle(notice).lineHeight)
      && !body.scrollTop && body.scrollHeight <= body.clientHeight && reachable('btnStartNextDay'),
      'Lv.38 report fits (' + body.scrollHeight + '/' + body.clientHeight + ')');
    closeAllModals();
    profile.coins = 1000000;
    profile.journal.days = 30;
    profile.projects = projects.clean();
    justBefore(38);
    applyBaristaXp(1);
    check(toast.textContent === t('unlock.next', { n: 38, k: 2, next: 40, label: t('rank.next.40') }),
      'affordable first step does not announce the final step');
    for (const [n, id] of [[38, 'roastery'], [42, 'gallery']]) {
      const item = profile.projects.items[id];
      item.stage = 2;
      item.builtAtDays = profile.journal.days - projects.STEP_WAIT[2];
      const expected = t('unlock.projectFinal', { n, name: projects.BY_ID[id].name });
      justBefore(n);
      applyBaristaXp(1);
      check(toast.textContent === expected, id + ' final step toast ' + toast.textContent);
      startDay(n);
      justBefore(n);
      dayState.quests[0].progress = dayState.quests[0].target;
      finishDay();
      el('dayModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
      check(notice.checkVisibility() && notice.textContent === expected, id + ' report ' + notice.textContent);
      check(notice.scrollHeight <= 2 * parseFloat(getComputedStyle(notice).lineHeight)
        && !body.scrollTop && body.scrollHeight <= body.clientHeight && reachable('btnStartNextDay'),
        id + ' report fits (' + body.scrollHeight + '/' + body.clientHeight + ')');
      closeAllModals();
    }
    await delay(1700); // Let the last level toast finish.
    startDay(35);
    justBefore(50);
    dayState.quests[0].progress = dayState.quests[0].target;
    finishDay();
    el('dayModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
    check(notice.checkVisibility() && notice.textContent.includes(t('rank.milestone.50')),
      'graduation in day report ' + notice.textContent);
    check(notice.scrollHeight <= 2 * parseFloat(getComputedStyle(notice).lineHeight)
      && !body.scrollTop && body.scrollHeight <= body.clientHeight && reachable('btnStartNextDay'),
      'graduation report fits (' + body.scrollHeight + '/' + body.clientHeight + ')');
    check(toast.textContent === t('play.graduate') && toast.classList.contains('above-modal'),
      'graduation above day report');
    check(saved().graduation.celebrated, 'day report saves graduation celebration');
    const best = getUnlockedRecipes().sort((a, b) => b.basePrice - a.basePrice)[0];
    check(best.id !== 'iced_coffee' && saved().graduation.sigDrinkId === best.id
      && saved().graduation.drinkPicked === false, 'graduation saves the most expensive unlocked drink');
    toast.textContent = '';
    await reload();
    applyBranchTheme();
    check(profile.graduation.celebrated && toast.textContent !== t('play.graduate'),
      'graduation does not repeat after reload');
    check(profile.tutorials.c_grad_card === false, 'unseen diploma survives reload');
    const legacy = saved();
    delete legacy.tutorials.c_grad_card;
    check(SaveManager.migrateAndSanitize(legacy).tutorials.c_grad_card === true,
      'existing graduates skip the new reminder');

    showStartScreen();
    profile = SaveManager.reset();
    hideStartScreen();
    startDay(31);
    await delay(2000); // Let shift announcements finish before claiming.
    justBefore(50);
    const quest = dayState.quests[0];
    quest.progress = quest.target;
    openQuestsModal('shift');
    check(claimQuest(quest.id) && toast.textContent === t('play.graduate')
      && toast.classList.contains('above-modal'), 'graduation above quest reward');
    await delay(1500);
    check(toast.textContent === t('play.graduate'), 'quest reward waits for graduation');
    await delay(200);
    check(toast.textContent.includes('🎯'), 'quest reward follows graduation ' + toast.textContent);
    closeAllModals();
    finishDay();
    const grad = el('dayGraduation');
    check(shown('dayGraduation') && grad.textContent === t('late.gradDone'), 'report links to unseen diploma');
    grad.click();
    check(document.querySelector('#journalModal.open .grad-card.graduated')
      && saved().tutorials.c_grad_card === true, 'opening diploma saves seen flag');
    el('btnCloseJournal').click();
    check(grad.hidden && el('dayModal').classList.contains('open'), 'report hides viewed diploma');

    profile.coins = 31800;
    const stamps = profile.dailyMeta.tickets;
    openQuestsModal('daily');
    const graduateBtn = el('btnExchangeGraduate');
    check(graduateBtn && !graduateBtn.disabled && graduateBtn.textContent.includes(fmt(10000)),
      'graduate trade shows the localized price');
    graduateBtn.click();
    graduateBtn.click();
    check(profile.coins === 21800 && profile.dailyMeta.tickets === stamps + 1
      && profile.dailyMeta.exchangeCount === 0, 'one graduate trade per live button');
    click('btnExchangeTicket');
    click('btnExchangeTicket');
    check(profile.coins === 20000 && el('btnExchangeTicket').disabled, 'both regular prices preserved');
    click('btnExchangeGraduate');
    click('btnExchangeGraduate');
    const traded = saved();
    check(traded.coins === 0 && traded.dailyMeta.tickets === stamps + 5 && traded.dailyMeta.exchangeCount === 2
      && el('btnExchangeGraduate').disabled, 'repeat graduate trades after regular cap until out of coins');

    showStartScreen();
    profile = SaveManager.reset();
    profile.day = 31;
    profile.coins = 10000;
    openQuestsModal('daily');
    check(el('btnExchangeTicket') && !el('btnExchangeGraduate'), 'graduate trade hidden before graduation');
    closeAllModals();
    for (const id of [1, 'daily']) {
      justBefore(15);
      startChallenge(id);
      challengeState.results = challengeState.queue.map(() => ({ stars: 3, walkout: false }));
      toast.textContent = '';
      finishChallenge();
      check(el('challengeResultModal').classList.contains('open')
        && toast.textContent === t('rank.milestone.15') && toast.classList.contains('above-modal'),
        'level above challenge result ' + id);
    }
    await delay(1700);
    // t23-quests: Days 1-4 below Barista Lv.3 hide #baristaXpCard and title Lv.N for v2, while XP and #dayLevelNotice still work
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    const visibleQuestBars = () => [...el('questsModal').querySelectorAll('.quest-bar')].filter(b => b.checkVisibility()).length;
    for (const d of [1, 4]) {
      profile.day = d;
      profile.baristaXp = d === 4 ? baristaXp.xpForLevel(1) : 0; // Lv.1 on day 1, Lv.2 on day 4
      showStartScreen();
      check(!el('startSaveSummary').textContent.includes('Lv.'), 'day ' + d + ' title hides Lv. below Lv.3');
      hideStartScreen();
      startDay(d);
      const xpBefore = profile.baristaXp;
      awardBaristaXp(10);
      check(profile.baristaXp === xpBefore + 10, 'day ' + d + ' still accumulates XP while card hidden');
      openQuestsModal('shift');
      check(!el('baristaXpCard').checkVisibility() && visibleQuestBars() <= 4,
        'day ' + d + ' quests modal hides XP card and keeps <= 4 progress bars');
      closeAllModals();
    }
    // Level-up notice at end of day still shows during Days 1-4
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    hideStartScreen();
    startDay(2);
    profile.baristaXp = baristaXp.xpForLevel(1) - 1;
    dayState.quests[0].progress = dayState.quests[0].target;
    finishDay();
    el('dayModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
    check(notice.checkVisibility() && notice.textContent.includes('Lv.2'), 'day 2 level-up still shows dayLevelNotice');
    closeAllModals();
    // Day 4 at Lv.3 reveals XP card and title Lv.3
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    profile.day = 4;
    profile.baristaXp = baristaXp.xpForLevel(1) + baristaXp.xpForLevel(2);
    showStartScreen();
    check(el('startSaveSummary').textContent.includes('Lv.3'), 'day 4 Lv.3 shows Lv.3 on title');
    hideStartScreen();
    startDay(4);
    openQuestsModal('shift');
    check(el('baristaXpCard').checkVisibility() && el('baristaXpCard').textContent.includes(t('rank.levelLabel', { level: 3 })),
      'day 4 Lv.3 shows XP card in quests modal');
    closeAllModals();
    // Day 5 at Lv.1 reveals XP card and title Lv.1
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    profile.day = 5;
    profile.baristaXp = 0;
    showStartScreen();
    check(el('startSaveSummary').textContent.includes('Lv.1'), 'day 5 Lv.1 shows Lv.1 on title');
    hideStartScreen();
    startDay(5);
    openQuestsModal('shift');
    check(el('baristaXpCard').checkVisibility() && el('baristaXpCard').textContent.includes(t('rank.levelLabel', { level: 1 })),
      'day 5 Lv.1 shows XP card in quests modal');
    closeAllModals();
    // Legacy profile on Day 1 Lv.1 still shows XP card and title Lv.1
    profile = SaveManager.reset();
    profile.tutorials.pace = 'legacy';
    profile.day = 1;
    profile.baristaXp = 0;
    showStartScreen();
    check(el('startSaveSummary').textContent.includes('Lv.1'), 'legacy day 1 shows Lv.1 on title');
    hideStartScreen();
    startDay(1);
    openQuestsModal('shift');
    check(el('baristaXpCard').checkVisibility() && el('baristaXpCard').textContent.includes(t('rank.levelLabel', { level: 1 })),
      'legacy day 1 shows XP card in quests modal');
    closeAllModals();
    showStartScreen();
  }
  function testFriendMoments() {
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    hideStartScreen();
    startDay(2);
    profile.hearts = { cat: 3, bear: 10, fox: 3 };
    finishDay();
    el('dayModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
    const body = el('dayFriends').parentElement;
    const cards = el('dayFriends').querySelectorAll('.friend-moment');
    check(cards.length === 2 && cards[1].textContent.includes(t('story.cat.1')), 'two tier cards with first story');
    const img = cards[1].querySelector('img');
    check(img.getAttribute('src') === CUSTOMERS.find(c => c.id === 'cat').expressions.star3 &&
      img.width === 40 && img.height === 40 && img.getBoundingClientRect().right <= cards[1].querySelector('b').getBoundingClientRect().left,
      'happy portrait left of tier');
    check(!body.scrollTop && body.scrollHeight <= body.clientHeight && reachable('btnStartNextDay'),
      'two moments fit (' + body.scrollHeight + '/' + body.clientHeight + ')');
    cards[1].click();
    check([...el('recipesList').querySelectorAll('.friend-story')].some(s => s.textContent.includes(t('story.cat.1'))),
      'first story in customer tab');
    const customer = CUSTOMERS.find(c => c.expressions?.star3);
    profile.hearts = { [customer.id]: 3 };
    const expressions = customer.expressions;
    try {
      customer.expressions = { ...expressions };
      delete customer.expressions.star3;
      renderFriendMoments();
      check(el('dayFriends').querySelector('img').getAttribute('src') === customer.img,
        'default portrait without star3');
    } finally {
      customer.expressions = expressions;
    }
    closeAllModals();
    showStartScreen();
  }
  function testSaveWarning() {
    const getStatus = SaveManager.getStatus;
    const badges = expected => ['btnSettings', 'btnStartSettings'].every(id =>
      el(id).classList.contains('has-save-warning') === expected);
    const only = id => document.querySelectorAll('.modal-overlay.open').length === 1 &&
      el(id).classList.contains('open');
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    try {
      for (const day of [1, 2]) {
        closeAllModals();
        SaveManager.getStatus = () => ({ ...getStatus(), ...(day === 1 ? { mode: 'memory' } : { localError: true }) });
        startDay(day);
        check(badges(true), 'save badges during day ' + day);
        finishDay();
        const body = el('daySaveWarning').parentElement;
        el('dayModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
        check(shown('daySaveWarning') && gone('dayComeback') && reachable('btnDayBackup') &&
          !body.scrollTop && body.scrollHeight <= body.clientHeight, 'save warning fits day ' + day);
        click('btnDayBackup');
        el('settingsModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
        check(only('settingsModal') && el('saveBackupDetails').open && reachable('btnExportSave'), 'backup opens only settings');
        el('settingsModal').querySelector('[data-close-modal]').click();
        check(only('dayModal') && shown('daySaveWarning'), 'close returns to report');
      }
      click('btnDayBackup');
      SaveManager.getStatus = () => ({ ...getStatus(), cloudError: true });
      saveProfile();
      el('settingsModal').querySelector('[data-close-modal]').click();
      check(badges(false) && gone('daySaveWarning') && shown('dayComeback'), 'local recovery despite cloud error');
    } finally {
      SaveManager.getStatus = getStatus;
    }
    saveProfile();
    check(badges(false) && gone('daySaveWarning'), 'normal save has no warning');
    showStartScreen();
  }
  function testLocalizedLayout() {
    function oneLine(node) {
      const range = document.createRange();
      range.selectNodeContents(node);
      const rect = range.getBoundingClientRect();
      // The game frame and modal entrance both scale the rendered text.
      const parent = node.parentElement;
      const bounds = parent.getBoundingClientRect();
      const scale = bounds.width / parent.offsetWidth;
      return rect.height > 0 && rect.height < 2 * scale * parseFloat(getComputedStyle(node).fontSize)
        && rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1;
    }
    hideStartScreen();
    for (const lang of ['vi', 'en']) {
      profile = SaveManager.reset();
      profile.tutorials.pace = 'v2';
      window.I18N.setLang(lang);
      startDay(5);
      check(window.I18N.lang === lang, lang + ' layout');
      order.isMystery = true;
      renderOrderTicket();
      if (innerWidth >= 980) {
        check(el('desktopDrink').textContent === (lang === 'en' ? 'Mystery drink' : 'Đoán món')
          && el('desktopExtras').textContent === order.recipe.riddle
          && el('desktopDrink').getBoundingClientRect().bottom <= el('desktopExtras').getBoundingClientRect().top,
          lang + ' separate mystery heading');
      }
      openRecipesModal('recipes');
      const rows = [...el('recipesList').querySelectorAll('.recipe-item')].slice(0, 5);
      check(rows.length === 5, lang + ' first five recipes');
      for (const row of rows) {
        const train = row.querySelector('.practice-small');
        check(train?.offsetWidth && row.scrollWidth <= row.clientWidth && oneLine(row.querySelector('.t')) && oneLine(row.querySelector('.d')),
          lang + ' recipe lines ' + row.querySelector('.t').textContent);
      }
      closeAllModals();
      openShopModal('branches');
      const cards = document.querySelectorAll('.branch-card .bd');
      check(cards.length === BRANCHES.length - 1 && [...cards].every((card, i) => {
        const rent = card.querySelector('.nowrap');
        return rent && rent.textContent === '· ' + t('shop.rent', { n: BRANCHES[i + 1].rent }) && oneLine(rent);
      }), lang + ' branch rents');
      startChallenge(1);
      for (const stage of challenges.STAGES) {
        challengeState.stage = stage;
        updateTopResources();
        const goal = el('goalText');
        check(oneLine(goal) && goal.textContent.includes('0/' + stage.count)
          && goal.textContent.includes(t('challenge.' + stage.type + '.desc'))
          && !goal.textContent.includes('(' + stage.count + ' '), lang + ' ' + goal.textContent);
      }
    }
  }

  function testDesktopPanels() {
    const [w, h] = window.expectedViewport.split(/[,x]/).map(Number);
    const desktop = w >= 980;
    const frame = () => el('gameFrame').getBoundingClientRect();
    check(innerWidth === w && innerHeight === h, 'viewport ' + w + 'x' + h);
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    hideStartScreen();
    startDay(1);
    check(shown('desktopLeft') === desktop && gone('desktopRight') && gone('desktopHot'), 'day 1 gates');
    check(el('desktopDrink').textContent === order.recipe.name && el('desktopLayers').children.length === order.layers.length,
      'first recipe');
    profile.career = null;
    startDay(2);
    check(['desktopLeft', 'desktopRight'].every(id => shown(id) === desktop), 'panel visibility');
    for (const id of ['recipesModal', 'challengesModal', 'questsModal', 'settingsModal']) {
      check(getComputedStyle(el(id).querySelector('.modal-box')).maxWidth === (desktop ? '376px' : '350px'),
        id + ' responsive width');
    }
    if (!desktop) {
      check(Math.abs(frame().width - w) < 1.5 && document.documentElement.scrollWidth <= w, 'phone frame');
      return;
    }
    const rect = frame();
    check(rect.width === 430 && rect.height === Math.min(840, h - 16) && rect.left === (w - 430) / 2, 'unchanged frame');
    for (const id of ['desktopLeft', 'desktopRight']) {
      const panel = el(id), box = panel.getBoundingClientRect();
      check(box.width >= 220 && box.width <= 240 && box.left >= 0 && box.right <= w && box.top >= 0 && box.bottom <= h &&
        (id === 'desktopLeft' ? box.right < rect.left : box.left > rect.right) &&
        panel.scrollHeight <= panel.clientHeight && panel.scrollWidth <= panel.clientWidth, id + ' fits');
    }
    check(shown('desktopHot') && el('desktopHot').textContent.includes(dailyHotRecipe().name) &&
      el('desktopGoal').textContent && el('desktopTomorrow').textContent === tomorrowLabel(2), 'career details');
    const q = dayState.quests[0];
    updateQuestProgress(q.id, q.target);
    check(el('desktopQuests').querySelector('progress').value === q.target &&
      !q.claimed && !el('desktopQuests').querySelector('button'), 'read-only quest progress');
    const count = el('desktopQuests').querySelector('p span');
    check(count.getClientRects().length === 1 && count.offsetTop === count.parentNode.offsetTop &&
      getComputedStyle(count).whiteSpace === 'nowrap', 'quest count stays beside title');
    const trays = [...el('toppingsRow').querySelectorAll('.top-btn')];
    check(trays[0].dataset.kbd === 'Q' && [3, 4].every(i =>
      trays[i].textContent.includes('🔒') && !trays[i].hasAttribute('data-kbd')), 'locked trays hide R and T');
    check(el('desktopGoal').matches('button') && el('desktopGoal').onclick === el('goalStrip').onclick,
      'desktop goal shares HUD action');
    click('desktopGoal');
    const modal = document.querySelector('.modal-overlay.open');
    check(modal?.id === 'shopModal' && modal.querySelector('[data-shop-tab="ingredients"].active'),
      'desktop goal opens flavors on day 2');
    for (const panel of document.querySelectorAll('.desktop-panel')) {
      const style = getComputedStyle(panel);
      check(Number(style.opacity) < .5 && style.pointerEvents === 'none', panel.id + ' inactive behind modal');
    }
    modal.querySelector('[data-close-modal]').click();
    check(getComputedStyle(el('desktopGoal')).pointerEvents === 'auto' &&
      getComputedStyle(el('desktopRight')).opacity === '1', 'panels restored after close');
    const title = el('desktopLeft').querySelector('h2');
    const before = title.textContent;
    click('btnToggleLang');
    check(title.textContent !== before && el('desktopDrink').textContent === order.recipe.name &&
      el('desktopQuests').textContent.includes(shiftTitle(q)), 'translated panels');
    el('desktopGoal').textContent = '';
    updateTopResources();
    check(el('desktopGoal').textContent === window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA).text,
      'desktop goal refreshes with resources');
    order.ice = 2;
    order.toppings = ['boba'];
    order.needsShake = true;
    order.snack = 'croissant';
    renderOrderTicket();
    check(el('desktopExtras').textContent.includes(t('order.ice', { n: fmt(2) })) &&
      el('desktopExtras').textContent.includes(TOPPINGS.boba.name) &&
      el('desktopExtras').textContent.includes(t('desktop.shake')) &&
      el('desktopExtras').textContent.includes(SNACKS.croissant.name) &&
      el('desktopLayers').textContent.includes(LIQUIDS[order.layers[0].liquid].name), 'custom recipe');
    order.isMystery = true;
    renderOrderTicket();
    check(gone('desktopLayers') && el('desktopDrink').textContent === t('order.guess'), 'mystery hidden');
    revealMysteryHint();
    check(shown('desktopLayers') && el('desktopDrink').textContent === order.recipe.name, 'mystery revealed');
    click('btnToggleLang');
    profile.career = null;
    startDay(4);
    openRecipesModal('recipes');
    const recipes = [...el('recipesList').querySelectorAll('.recipe-item')].slice(0, 5);
    check(recipes.length === 5 && recipes.every(row => row.querySelector('.practice-small') &&
      ['.t', '.d'].every(selector => {
        const line = row.querySelector(selector);
        const range = document.createRange();
        range.selectNodeContents(line);
        return range.getBoundingClientRect().height < 2 * parseFloat(getComputedStyle(line).fontSize);
      })), 'first five recipe prices and ingredients fit on their lines');
  }

  function testCozy() {
    hideStartScreen();
    for (const enabled of [false, true]) {
      profile = SaveManager.reset();
      profile.tutorials.pace = 'v2';
      profile.settings.cozyMode = enabled;
      startDay(1);
      cup.layers = structuredClone(order.layers);
      cup.iceScoops = order.ice;
      order.toppings.forEach(t => addTopping(t));
      if (order.needsShake) cup.shakes = 3;
      const tip = Math.round((enabled ? 10 : 15) * getTipMultiplier());
      serveDrink();
      check(dayState.starsSum === 3 && dayState.earnedTips === tip + (dayState.gotNewCard ? 4 : 0),
        'fast first drink tip with Cozy ' + enabled);
    }
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    profile.tutorials.c_quests = profile.tutorials.c_shop = profile.tutorials.c_recipes = true;
    startDay(2);
    for (let i = 0; i < 2; i++) {
      for (const layer of order.layers) profile.liquidBatches[layer.liquid] = [];
      refuseOutOfStockOrder();
      dayState.index++;
      loadNextCustomer();
    }
    check(dayState.walkouts === 2 && dayState.patienceWalkouts === 0, 'refusals count only in total walkouts');
    finishDay();
    check(gone('dayCozyHint') && !saved().settings.cozyHintShown, 'no Cozy hint for stock shortages');

    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    profile.tutorials.c_quests = profile.tutorials.c_shop = profile.tutorials.c_recipes = true;
    startDay(2);
    handleCareerWalkout();
    const legacy = structuredClone(profile.career);
    delete legacy.patienceWalkouts;
    check(restoreCareer(legacy)?.patienceWalkouts === 0, 'old shift defaults to zero patience walkouts');
    dayState.index++;
    loadNextCustomer();
    handleCareerWalkout();
    check(restoreCareer(profile.career)?.patienceWalkouts === 2, 'patience walkouts survive resume');
    finishDay();
    el('dayModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
    const body = el('dayCozyHint').parentElement;
    check(reachable('btnEnableCozy') && saved().settings.cozyHintShown, 'Cozy hint saved on display');
    check(body.scrollHeight <= body.clientHeight, 'Cozy report fits ' + body.scrollHeight + '/' + body.clientHeight);
    click('btnEnableCozy');
    check(gone('dayCozyHint') && saved().settings.cozyMode, 'enable Cozy from report');
    startDay(3);
    const initial = order.patience;
    tick(lastTs + 1000);
    check(order.patience === initial - 0.5, 'Cozy halves decay');
    order.patience = 0.1;
    tick(lastTs + 1000);
    check(order.patience === order.maxPatience * 0.15 && !order.serving && !dayState.walkouts
      && !patienceWrap.classList.contains('urgent'), 'Cozy customer waits calmly');
    openSettingsModal();
    el('settingsModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
    check(reachable('btnToggleCozy') && el('btnToggleCozy').getAttribute('aria-pressed') === 'true',
      'Cozy toggle is reachable and on');
    click('btnToggleCozy');
    check(!saved().settings.cozyMode, 'disable Cozy in settings');
    closeAllModals();
    dayState.walkouts = dayState.patienceWalkouts = 2;
    finishDay();
    check(gone('dayCozyHint'), 'Cozy hint never repeats');
    startDay(4);
    openSettingsModal();
    click('btnToggleCozy');
    closeAllModals();
    startEndlessMode();
    const lives = endlessState.lives;
    order.patience = 0.8;
    tick(lastTs + 1000);
    check(profile.settings.cozyMode && endlessState.lives === lives - 1, 'race still loses a life with Cozy on');
    showStartScreen();
  }

  function testComeback() {
    const row = el('dayComeback');
    const body = row.parentElement;
    function report(day) {
      closeAllModals();
      startDay(day);
      finishDay();
      el('dayModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
      const button = el('btnDayNextGoal');
      const goal = BaristaGoals.getNextGoal(profile, BARISTA_DATA, {
        skipDaily: !isDailyTabOpen(day) || shown('btnDayCheckin')
      });
      const bar = getComputedStyle(button, '::after');
      check(button.style.getPropertyValue('--goal-progress') === goal.pct + '%' &&
        parseFloat(bar.height) > 0 && bar.backgroundImage !== 'none', 'goal progress day ' + day);
      check(button.classList.contains('ready') === goal.ready &&
        button.textContent === t(goal.ready ? 'report.ready' : 'report.next', { goal: goalLabel(goal) }), 'report goal label');
      check(!body.scrollTop && body.scrollHeight <= body.clientHeight && reachable('btnStartNextDay'),
        'report fits day ' + day + ' (' + body.scrollHeight + '/' + body.clientHeight + ')');
    }
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    careerReports = 0;
    lastReminderReport = -Infinity;
    report(1);
    check(el('dayUnlockNews').textContent === t('start.tomorrow', { items: tomorrowItems(1).slice(0, 2).join(' · ') }),
      'report prioritizes at most two opening milestones');
    const preview = el('dayComebackText');
    check(!el('dayModal').innerText.includes(t('goal.claim')), 'day 1 has no gift claim');
    check(shown('btnDayOpenShop') && el('btnDayOpenShop').offsetWidth === el('btnStartNextDay').offsetWidth,
      'upgrade fills the row without an ad');
    check(row.checkVisibility() && gone('btnDayCheckin') && lastReminderReport === -Infinity &&
      preview.textContent === t('report.day2Preview', { label: dailyMeta.CHECKIN_REWARDS[0].label }),
      'day 1 previews the first gift without a claim button');
    check(preview.offsetHeight <= Math.ceil(parseFloat(getComputedStyle(preview).lineHeight)) &&
      preview.scrollWidth <= preview.clientWidth, 'day 1 preview fits one line');
    report(2);
    check(row.checkVisibility() && reachable('btnDayCheckin') &&
      row.textContent.includes(dailyMeta.CHECKIN_REWARDS[0].label) && !el('dayModal').innerText.includes('🎟️'), 'day 2 coin gift without tickets');
    check(BaristaGoals.getNextGoal(profile, BARISTA_DATA).id !== 'daily_meta' &&
      !el('btnDayNextGoal').textContent.includes(t('goal.claim')), 'day 2 goal skips daily meta');
    // Isolate check-in from any quest completed by finishing the shift.
    for (const quest of profile.dailyMeta.quests) quest.progress = 0;
    const coins = profile.coins;
    click('btnDayCheckin');
    click('btnDayCheckin');
    check(profile.coins === coins + 40 && saved().dailyMeta.checkinStep === 1, 'one claim on day 2');
    check(gone('dayComeback') && !el('dayModal').innerText.includes('🎟️'), 'day 2 claim hides tomorrow ticket preview');
    check(!el('btnDayNextGoal').textContent.includes(t('goal.claim')), 'goal refreshes after check-in');
    report(3);
    check(gone('dayComeback') && !el('dayModal').innerText.includes('🎟️'), 'day 3 hides comeback before day 5');

    // New session with today's gift already claimed, from Day 5 when daily meta opens.
    careerReports = 0;
    lastReminderReport = -Infinity;
    profile.hearts[CUSTOMERS[0].id] = 3;
    report(5);
    check(row.checkVisibility() && gone('btnDayCheckin') && row.textContent.includes(CUSTOMERS[0].name)
      && row.textContent.includes(t('report.studio')) && row.textContent.includes(dailyMeta.CHECKIN_REWARDS[1].label)
      && row.textContent.includes(t('report.hot')), 'day 5 report previews tomorrow with regular');
    report(6);
    check(gone('dayComeback'), 'skip second report');
    report(7);
    check(gone('dayComeback'), 'skip third report');
    profile.hearts[CUSTOMERS[1].id] = 24;
    profile.stars = 100;
    report(16);
    check(row.checkVisibility(), 'repeat on fourth report');
    const news = el('dayUnlockNews').textContent;
    check(news.includes(WEATHERS[profile.nextWeather].name) && news.includes(t('report.hearts', {
      n: 1, name: CUSTOMERS[1].name, tier: friendship.getNextTier(24).name
    })), 'late report previews rolled weather and nearest friend');
    showStartScreen();
    check(shown('startToday') && !el('btnStartCheckin'), 'title reflects claim');
    openQuestsModal('daily');
    check(el('btnDailyCheckin').disabled, 'daily tab reflects claim');

    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    careerReports = 0;
    lastReminderReport = -Infinity;
    report(2);
    for (const mode of ['practice', 'endless', 'challenge']) {
      gameMode = mode;
      renderDayComeback();
      check(gone('dayComeback'), 'no gift in ' + mode);
    }
    gameMode = 'career';
    delete profile.dailyMeta;
    renderDayComeback();
    check(profile.dailyMeta?.questDate === todayIsoDate() && reachable('btnDayCheckin'),
      'report initializes missing daily data for today');
    claimDailyCheckin();
    renderDayComeback();
    check(gone('dayComeback'), 'day 2 claim hides ticket reminder');
    careerReports = 0;
    lastReminderReport = -Infinity;
    report(5);
    check(row.checkVisibility() && gone('btnDayCheckin') && row.textContent.includes(t('report.studio')),
      'day 5 first report can show reminder after claim');
    profile.dailyMeta.lastCheckinDate = '';
    report(6);
    report(7);
    check(row.checkVisibility() && reachable('btnDayCheckin'), 'unclaimed gift repeats even after reminder');
    click('btnDayCheckin');
    check(gone('dayComeback'), 'later claim does not repeat reminder');
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    lastReminderReport = -Infinity;
    report(5);
    check(BaristaGoals.getNextGoal(profile, BARISTA_DATA).id === 'daily_meta' &&
      !el('btnDayNextGoal').textContent.includes(t('goal.claim')), 'day 5 report skips the duplicate gift goal');
    openQuestsModal('daily');
    click('btnDailyCheckin');
    el('questsModal').querySelector('[data-close-modal]').click();
    check(el('dayModal').classList.contains('open') && row.checkVisibility() && gone('btnDayCheckin') &&
      preview.textContent.includes(dailyMeta.CHECKIN_REWARDS[1].label), 'report reflects claim via quests');
    const next = BaristaGoals.getNextGoal(profile, BARISTA_DATA);
    check(el('btnDayNextGoal').textContent === t(next.ready ? 'report.ready' : 'report.next', { goal: goalLabel(next) }),
      'report refreshes goal after closing quests');
    showStartScreen();
  }
  function testRentReport() {
    profile = SaveManager.reset();
    profile.tutorials.pace = 'v2';
    const rent = getDailyRent(3);
    for (const day of [1, 2, 3, 4]) {
      startDay(day);
      finishDay();
      el('dayModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
      const note = el('dayUnlockNote');
      const news = el('dayUnlockNews');
      const body = news.parentElement;
      const rentNote = news.querySelector('.tomorrow-note');
      const costs = el('daySummary').children[1].firstElementChild.textContent;
      check(note.hidden && !note.checkVisibility(), 'day ' + day + ' merges unlock note into single tomorrow strip');
      check(news.checkVisibility() && news.querySelectorAll('.tomorrow-item').length <= 2,
        'day ' + day + ' tomorrow strip has at most 2 items');
      check(!body.scrollTop && body.scrollHeight <= body.clientHeight && reachable('btnStartNextDay'),
        'day ' + day + ' report fits without scrolling (' + body.scrollHeight + '/' + body.clientHeight + ')');
      if (day === 2) {
        check(costs === t('report.costs'), 'no rent in day 2 expenses');
        check(rentNote?.checkVisibility() && rentNote.textContent === t('report.rentTomorrow', { n: rent })
          && news.getBoundingClientRect().bottom <= body.getBoundingClientRect().bottom,
          'day 2 shows rent warning inside tomorrow strip before expanding');
      } else if (day === 3) {
        check(costs === t('report.costs') + ' ' + t('report.includesRent', { n: rent })
          && !rentNote, 'day 3 shows rent in expenses and retires the warning');
      } else {
        check(!rentNote, 'day ' + day + ' has no rent warning');
      }
      checkReport();
      check(note.hidden && !note.checkVisibility(), 'day ' + day + ' keeps unlock note hidden after expanding details');
      closeAllModals();
    }
    // Legacy profile preserves the old #dayUnlockNote inside details without merging.
    profile = SaveManager.reset();
    profile.tutorials.pace = 'legacy';
    startDay(2);
    finishDay();
    check(!el('dayUnlockNote').hidden && !el('dayUnlockNews').querySelector('.tomorrow-note'),
      'legacy profile preserves unlock note in details');
    closeAllModals();
    showStartScreen();
  }
  async function reload() {
    window.dispatchEvent(new Event('pagehide'));
    showStartScreen();
    profile = await SaveManager.init();
    click('btnStartPlay');
  }
  function keyPrevented(code, type = 'keydown') {
    const event = new KeyboardEvent(type, {code, bubbles:true, cancelable:true});
    document.activeElement.dispatchEvent(event);
    return event.defaultPrevented;
  }
  async function testToast() {
    showStartScreen();
    profile = SaveManager.reset();
    const toast = el('feedbackFloat');
    const above = id => Number(getComputedStyle(toast).zIndex) > Number(getComputedStyle(el(id)).zIndex)
      && getComputedStyle(toast).pointerEvents === 'none';
    profile.baristaXp = 999999;
    graduation.sync(profile);
    celebrateGraduationIfDue();
    check(saved().graduation.celebrated && toast.textContent.includes('TỐT NGHIỆP'), 'graduation saved immediately');
    check(above('startScreen'), 'graduation above start screen');
    await delay(1700); // The graduation notice has priority for 1.6 seconds.

    click('btnStartPlay');
    openQuestsModal('daily');
    const cells = state => document.querySelectorAll('.checkin-day.' + state);
    check(cells('today').length === 1 && cells('today')[0].textContent.startsWith('N1'), 'first check-in available');
    click('btnDailyCheckin');
    check(above('questsModal') && toast.textContent.includes('Điểm danh'), 'check-in above modal');
    check(cells('done').length === 1 && !cells('today').length, 'claimed day does not highlight tomorrow');
    profile.dailyMeta.checkinStep = 6;
    profile.dailyMeta.lastCheckinDate = '';
    openQuestsModal('daily');
    check(cells('done').length === 6 && cells('today')[0].textContent.startsWith('N7'), 'last check-in available');
    click('btnDailyCheckin');
    check(cells('done').length === 7 && !cells('today').length, 'completed check-in cycle');
    closeAllModals();
    popFeedback('OK');
    check(!above('questsModal'), 'normal toast layer restored');

    profile.challenges = challenges.clean({ stars: { 3: 1, 4: 1 } });
    startChallenge(4);
    const hint = el('orderChecklist').querySelector('.hint-reveal-btn');
    check(hint.disabled && hint.textContent === '💡 🔒'
      && hint.getAttribute('aria-label') === t('order.noHint'), 'challenge hint locked');
    check(gone('orderPrice') && !/🪙|boa/i.test(el('orderTicket').textContent + el('pourGuide').textContent), 'mystery challenge hides coins');
    startChallenge(5);
    check(order.isVip && el('orderTitle').textContent.includes('VIP') && !/×1\.8|🪙|boa/i.test(el('orderTicket').textContent), 'VIP challenge hides earnings');
    showStartScreen();
    click('btnStartPlay');
    check(shown('orderPrice') && el('orderPrice').textContent.includes('🪙'), 'career price restored');
  }
  async function testResultExit() {
    const onlyModal = id => document.querySelectorAll('.modal-overlay.open').length === 1
      && el(id).classList.contains('open');
    showStartScreen();
    profile = SaveManager.reset();
    profile.day = 4;
    click('btnStartPlay');
    cup.layers = [{ liquid: order.layers[0].liquid, amount: 0.25 }];
    showStartScreen();
    const career = saved().career;
    click('btnStartChallenges');
    el('challengesList').querySelector('[data-challenge-stage="1"]').click();
    const challengeTime = order.patience;
    tick(lastTs + 5000);
    check(order.patience === challengeTime - 1, 'challenge caps stalled frame');
    for (let i = 0; i < challengeState.queue.length; i++) {
      cup.layers = structuredClone(order.layers);
      cup.iceScoops = order.ice;
      order.toppings.forEach(t => addTopping(t));
      if (order.needsShake) cup.shakes = 3;
      serveDrink();
      checkFlawless('challenge');
      check(saved().journal.metrics.flawless === i + 1, 'challenge flawless saved');
      if (i === challengeState.queue.length - 1) {
        click('btnSettings');
        check(onlyModal('settingsModal'), 'settings open before stage ends');
        await delay(1150);
      } else click('cupReport');
    }
    check(onlyModal('challengeResultModal'), 'stage result replaces settings');
    check(el('btnExitChallengeResult').textContent === '🏠 Thoát Thử Thách', 'challenge exit label');
    click('btnBackChallenges');
    check(onlyModal('challengesModal'), 'stage list replaces result');
    check(keyPrevented('Escape'), 'Esc closes stage list');
    check(onlyModal('challengeResultModal'), 'closing list restores stage result');
    check(!keyPrevented('Escape') && onlyModal('challengeResultModal'), 'Esc keeps stage result');
    click('btnExitChallengeResult');
    check(onStartScreen && !document.querySelector('.modal-overlay.open'), 'exit result to title');
    check(JSON.stringify(saved().career) === JSON.stringify(career), 'exit preserves career save');
    click('btnStartPlay');
    check(dayState.day === career.day && dayState.index === career.index
      && JSON.stringify(cup.layers) === JSON.stringify(career.cup.layers), 'resume unfinished career drink');

    showStartScreen();
    click('btnStartEndless');
    const raceTime = order.patience;
    tick(lastTs + 5000);
    check(order.patience === raceTime - 1, 'race caps stalled frame');
    handleEndlessStrike('test');
    handleEndlessStrike('test');
    click('btnSettings');
    check(onlyModal('settingsModal'), 'settings open before last strike');
    handleEndlessStrike('test');
    check(onlyModal('endlessModal'), 'endless result replaces settings');
    check(!keyPrevented('Escape') && onlyModal('endlessModal'), 'Esc keeps race result');
  }
  function testGradFixes() {
    check(!Object.values(I18N.tables.vi).some(s => /\b5[A-E]\b/.test(s)), 'no internal stage codes in Vietnamese');
    profile = SaveManager.reset();
    Object.assign(profile, {
      day: 200, branch: 2, stars: 300, bestEndless: 10, baristaXp: 76199,
      ownedLiquids: Object.keys(LIQUIDS), ownedSkins: CUP_SKINS.map(s => s.id),
      decors: DECORS.map(d => d.id), unlockedSignatures: SIGNATURE_RECIPES.map(r => r.id)
    });
    profile.dailyMeta.lastCheckinDate = todayIsoDate();
    Object.assign(profile.journal, { days: 35, served: 200, excellent: 110, clean: 9, wins: 4, cards: CUSTOMERS.map(c => c.id) });
    for (const e of EQUIPMENT) profile.equip[e.id] = 5;
    for (const c of CUSTOMERS) profile.hearts[c.id] = 50;
    for (const s of challenges.STAGES) profile.challenges.stars[s.id] = 3;
    profile.decorStudio.owned = decorStudio.ITEMS.map(i => i.id);
    for (const id of Object.keys(tales.catalog)) profile.tales.records[id] = { chapter: 3, style: 0, guest: id === 'cat' ? 'bear' : 'cat', shifts: 0, progress: 0, from: 0 };
    for (const k of Object.keys(workshop.series)) profile.workshop[k].done = workshop.series[k].rounds.map(r => r.id);
    for (const it of Object.values(profile.projects.items)) it.stage = 3;
    graduation.sync(profile, 0, getUnlockedRecipes());
    profile.graduation.celebrated = true;
    showStartScreen();
    openJournal('journey');
    const board = el('gradSignboard').querySelector('.grad-board-drink');
    const before = board.textContent;
    el('journalContent').querySelector('[data-grad-drink="matcha_latte"]').click();
    check(board.textContent !== before && board.textContent.includes('Matcha'), 'signboard changes immediately');
    click('btnCloseJournal');

    // Reserve a snack for every regular order so the honorary visit always replaces one.
    const original = makeSingleOrder, snack = SNACK_IDS[0];
    for (const id of profile.ownedLiquids) profile.liquidBatches[id] = [{ amount: 8, daysLeft: 3 }];
    for (const id of CUSTOM_TOPPING_IDS) profile.toppingStock[id] = 8;
    profile.snackStock = Object.fromEntries(SNACK_IDS.map(id => [id, id === snack ? 20 : 0]));
    let remaining;
    try {
      makeSingleOrder = (...args) => {
        const opts = args[6];
        const o = original(...args);
        if (opts.remainingSnacks) {
          remaining = opts.remainingSnacks;
          if (!o.snack) {
            o.snack = snack;
            remaining[snack]--;
          }
        }
        return o;
      };
      const { queue } = buildDayQueue(profile.day);
      check(queue.some(o => o.isGradPartner && !o.snack) &&
        remaining[snack] + queue.filter(o => o.snack === snack).length === 20, 'honorary visit releases snack');
    } finally {
      makeSingleOrder = original;
    }

    const goal = BaristaGoals.getNextGoal(profile, BARISTA_DATA);
    check(goal.id === 'complete' && goal.action.type === 'endless', 'complete goal opens Rush');
    click('goalStrip');
    check(gameMode === 'endless' && endlessState.active && !onStartScreen && el('startScreen').classList.contains('hidden'), 'Rush from title');
    click('btnEndless');
    check(onStartScreen, 'Rush returns to title');
    click('btnStartPlay');
    finishDay();
    check(el('dayModal').classList.contains('open') && shown('btnDayNextGoal'), 'day report offers next goal');
    click('btnDayNextGoal');
    check(gameMode === 'endless' && endlessState.active && !endlessFromTitle && !el('dayModal').classList.contains('open'), 'Rush from day report');
    showStartScreen();
  }

  function testReplay() {
    showStartScreen();
    profile=SaveManager.reset();
    profile.baristaXp=72801;
    profile.tutorials.u_journal=true;
    const rounds=workshop.series.week.rounds;
    profile.workshop.week.done=rounds.map(r=>r.id);
    profile.workshop.week.show=false;
    profile.workshop.pace='speed';
    click('btnStartPlay');
    openJournal('workshop');
    const book=el('journalContent');
    const replay=()=>book.querySelector('[data-workshop="week"][data-replay]');
    const before=JSON.stringify(profile.workshop.week), xp=profile.baristaXp;
    check(replay() && book.querySelectorAll('[data-replay]').length===1,'only completed week offers replay');
    check(book.scrollWidth<=book.clientWidth+1,'replay button fits');
    replay().click();
    for(const r of rounds){
      check(book.scrollWidth<=book.clientWidth+1,'replay choices fit '+r.id);
      book.querySelector('[data-round="'+r.id+'"][data-choice="'+workshop.choices(r).answer+'"]').click();
      check(privateOrder.replay && order.patience===24,'speed replay '+r.id);
      cup.snack=privateOrder.snack;
      cup.layers=order.layers.map(l=>({...l}));
      cup.iceScoops=order.ice;
      cup.shakes=order.needsShake?3:0;
      for(const top of order.toppings) cup[top]=top==='boba'?Array(16).fill({}):true;
      serveDrink();
      check(shown('practiceScore') && el('practiceScore').textContent.includes('⭐⭐') && privateOrder.settled,'replay stars '+r.id);
      check(saved().baristaXp===xp && profile.baristaXp===xp && JSON.stringify(saved().workshop.week)===before,'no replay rewards '+r.id);
      click('btnFinishPractice');
    }
    check(!!replay(),'replay available again');
    click('btnCloseJournal');
  }

  async function testWorkshop() {
    showStartScreen();
    profile=SaveManager.reset();
    profile.tutorials.u_journal = true;
    const initialXp = 72801; // One XP short of Lv.49
    profile.baristaXp=initialXp;
    click('btnStartPlay');
    const book=el('journalContent');
    profile.pendingInviteCustId='cat';
    profile.hearts.bear=50;
    tales.start(profile,'bear',0);
    cup.layers=[{liquid:'coffee',amount:consumeLiquid('coffee',.35)}];
    saveProfile(true);
    const snapshot=(earned=0)=>{
      const {workshop:ignored,updatedAt,...s}=saved();
      s.baristaXp -= earned;
      s.journey.metrics.sessionSec=0;
      return JSON.stringify(Object.entries(s).sort(([a],[b])=>a.localeCompare(b)));
    };
    const before=snapshot();
    const recipes=JSON.stringify([RECIPES,TRIPLE_LAYER_RECIPES]);
    const pick=(k,n)=>book.querySelector('[data-workshop="'+k+'"][data-choice="'+n+'"]').click();
    const garden=()=>pick('garden',workshop.choices(workshop.current(profile,'garden')).answer);
    showStartScreen();
    click('btnStartJournal');
    document.querySelector('[data-journal="workshop"]').click();
    garden();
    check(gameMode==='practice','start from title');
    click('btnEndless');
    click('btnCloseJournal');
    check(onStartScreen && snapshot()===before,'title preserved');
    click('btnStartPlay');
    startEndlessMode();
    const race=endlessState;
    openJournal('workshop');
    garden();
    check(gameMode==='endless' && !privateOrder && endlessState===race,'race cannot enter workshop');
    click('btnCloseJournal');
    enterCareer();
    openJournal('workshop');
    let earned = 0;
    for(let i=0;i<4;i++)for(const k of ['garden','night']){
      const r=workshop.current(profile,k), {answer}=workshop.choices(r);
      check(book.scrollWidth<=book.clientWidth+1,'workshop fits');
      pick(k,(answer+1)%3);
      check(gameMode==='career' && book.querySelector('.'+k+' [role=status]').textContent,'reject wrong choice');
      pick(k,answer);
      check(gameMode==='practice' && privateOrder.id===r.id,'workshop start '+r.id);
      if(i===0){
        startPouring(order.layers[0].liquid);
        for(let f=0;f<15;f++)tick(lastTs+1000/60);
        stopPouring();
        check(getTotalFill()>0,'borrowed liquid');
        resetCurrentCup();
        check(!getTotalFill(),'discard variant');
        if(k==='garden') click('btnEndless');
        else { await reload(); openJournal('workshop'); }
        check(snapshot()===before && getTotalFill()===.35,'return to paused career '+k);
        pick(k,answer);
      }
      function pour(good){
        for(const l of order.layers){
          const btn=document.querySelector('.liquid-btn[data-liquid="'+l.liquid+'"]');
          check(!!btn,'dispenser '+l.liquid);
          btn.dispatchEvent(new PointerEvent('pointerdown',{pointerId:1}));
          for(let f=0;f<12;f++)tick(lastTs+1000*l.amount/(.38*12));
          window.dispatchEvent(new PointerEvent('pointerup',{pointerId:1}));
        }
        check(getTotalFill()>.999,'poured '+r.id);
        if(k==='night')check(!cup.autoMixNotified && !cup.targetMix,'three visible layers');
        if(k==='garden'){
          const tray=el('snackTrayBar');
          check(tray.children.length===3 && tray.style.display==='flex','free snacks');
          tray.children[(SNACK_IDS.indexOf(r.snack)+(good?0:1))%3].click();
        } else if(!good){
          cup.layers[0].amount+=.06;
          cup.layers[1].amount-=.06;
        }
        for(let j=0;j<order.ice;j++)addTopping('ice');
        for(const t of order.toppings)addTopping(t);
        if(order.needsShake)for(let j=0;j<3;j++)shakeCup();
        click('btnServe');
        serveDrink();
      }
      pour(false);
      check(saved().baristaXp===initialXp+earned,'no XP on failed round '+r.id);
      check(profile.workshop[k].done.length===i && !el('btnRepeatPractice').disabled,'wrong theme condition '+r.id);
      click('btnRepeatPractice');
      pour(true);
      if(i===3){
        earned+=200;
        check(el('practiceResult').textContent.includes('+200 XP'),'series XP shown '+k);
        if(k==='garden') check(el('feedbackFloat').textContent===levelNotice(48,49) &&
          el('feedbackFloat').classList.contains('above-modal'),'series level notice above result');
      }
      check(saved().baristaXp===initialXp+earned,'series XP once '+r.id);
      check(saved().workshop[k].done.length===i+1 && el('btnRepeatPractice').disabled,'settle once '+r.id);
      click('btnFinishPractice');
      check(!privateOrder && getTotalFill()===.35 && snapshot(earned)===before,'preserved save '+r.id);
      check(JSON.stringify([RECIPES,TRIPLE_LAYER_RECIPES])===recipes,'recipes untouched');
    }
    for(const k of ['garden','night']){
      const toggle=()=>book.querySelector('[data-workshop="'+k+'"][data-display]').click();
      toggle();
      check(!saved().workshop[k].show,'unequip '+k);
      toggle();
      check(saved().workshop[k].show,'equip '+k);
    }
    click('btnCloseJournal');
    await reload();
    check(!el('gardenTray').hidden && profile.workshop.night.show,'both rewards after reload');
    check(snapshot(400)===before && profile.baristaXp===initialXp+400,'completed series grant no XP on reload');
    tick(lastTs+16);
    showStartScreen();
    profile=SaveManager.reset();
    profile.baristaXp=76199;
    click('btnStartPlay');
    finishDay();
    const report=dayState, settled=snapshot();
    click('btnDayJournal');
    document.querySelector('[data-journal="workshop"]').click();
    garden();
    click('btnEndless');
    click('btnCloseJournal');
    check(dayState===report && el('dayModal').classList.contains('open') && snapshot()===settled,'return to closed day, no repeat rent');
    // Extended 5C (barista61): #dayWorkshop button, lab/festival/week themes, pace toggle, #workshopShowcase & pendingRestockDay fix
    check(shown('dayWorkshop'),'dayWorkshop visible at Lv.25+');
    click('dayWorkshop');
    check(el('journalModal').classList.contains('open'),'dayWorkshop opens journal workshop tab');
    // Test pace switch on week theme (chill -> speed -> chill)
    book.querySelector('[data-workshop-pace="speed"]').click();
    check(saved().workshop.pace==='speed','week pace switches to speed');
    const wkStart = () => pick('week', workshop.choices(workshop.current(profile,'week')).answer);
    const xpBeforeTimeout = profile.baristaXp;
    wkStart();
    check(privateOrder.speedSec===24 && order.patience===24,'week speed mode starts 24s timer');
    check(getComputedStyle(document.querySelector('.goal-progress-wrap')).display!=='none' && el('goalText').textContent.includes('24s'),'week speed countdown bar visible');
    tick(lastTs + 25000);
    check(order.patience === 23 && !order.serving, 'week speed caps stalled frame');
    for (let i = 0; i < 23; i++) tick(lastTs + 1000);
    check(el('practiceResult').classList.contains('open') && el('practiceScore').textContent===t('practice.timeout') &&
      saved().baristaXp===xpBeforeTimeout && profile.baristaXp===xpBeforeTimeout,'week timeout allows retry without XP');
    click('btnFinishPractice');
    book.querySelector('[data-workshop-pace="chill"]').click();
    check(saved().workshop.pace==='chill','week pace switches back to chill');
    // Complete all 4 rounds of lab, festival & week and verify showcase icons
    for (const k of ['lab', 'festival', 'week']) {
      const startXp = profile.baristaXp;
      for (let i = 0; i < 4; i++) {
        const r = workshop.current(profile, k);
        pick(k, workshop.choices(r).answer);
        check(k === 'festival' ? shown('customerPartnerImg') && el('customerPartnerImg').alt === privateOrder.partnerCustomer.name : gone('customerPartnerImg'),
          'festival partner guest only in festival rounds ' + r.id);
        const req = order;
        cup.layers = req.layers.map(l => ({ ...l }));
        cup.iceScoops = req.ice;
        cup.shakes = req.needsShake ? 3 : 0;
        for (const top of req.toppings) cup[top] = top === 'boba' ? Array(16).fill({}) : true;
        if (privateOrder.snack) cup.snack = privateOrder.snack;
        serveDrink();
        check(saved().workshop[k].done.length === i + 1, 'extended 5C clear ' + r.id);
        check(saved().baristaXp === startXp + (i === 3 ? 200 : 0), 'series XP '+r.id);
        click('btnFinishPractice');
      }
    }
    if (window.sideXpOnly) return;
    check(gone('customerPartnerImg') && el('festivalBunting').style.display !== 'none', 'partner leaves after the round; festival bunting on the cafe');
    check(shown('workshopShowcase') && el('workshopShowcase').textContent.includes('📜') && el('workshopShowcase').textContent.includes('🎪') && el('workshopShowcase').textContent.includes('🎓'), 'all 3 extended 5C rewards displayed on counter');
    check(profile.workshop.metrics.clears >= 12 && profile.workshop.metrics.starts >= 13, 'workshop telemetry recorded');
    // ft-lab: recipe sheet with the player's signature after 4/4 lab rounds.
    renderJournal('workshop');
    const signIn = book.querySelector('[data-lab-sign-input]');
    check(!!signIn && book.textContent.includes('Trang công thức') && book.querySelector('.lab-sign i').textContent === 'Chủ quán Boba Paws', 'lab recipe sheet with default signature');
    check(signIn.getBoundingClientRect().width >= book.querySelector('[data-lab-sign]').getBoundingClientRect().width, 'signature field wider than its button');
    signIn.value = 'Bé <b>Na</b>';
    book.querySelector('[data-lab-sign]').click();
    check(saved().workshop.labSign.includes('Na') && !/[<>]/.test(saved().workshop.labSign) &&
      book.querySelector('.lab-sign i').textContent === saved().workshop.labSign && !book.querySelector('.lab-sign b'), 'lab signature saved as plain text');
    check(book.scrollWidth <= book.clientWidth + 1, 'recipe sheet fits');
    check(!!book.querySelector('.festival-photo') && book.querySelectorAll('.festival-photo img').length === CUSTOMERS.length, 'festival group photo of all regulars');
    // Stage 5D: Long-Term Decor Projects (2-step confirm, 15k debit, ticket tint, showcase & Full Shop isolation)
    profile.coins = 50000;
    profile.dailyMeta.tickets = 5;
    profile.journal.days = 10;
    profile.journal.excellent = 25;
    document.querySelector('[data-journal="projects"]').click();
    const buildBtn1 = book.querySelector('[data-proj-build="terrace"]');
    check(!!buildBtn1 && !buildBtn1.disabled, 'terrace step 1 available at Lv.50');
    buildBtn1.click(); // 1st tap arms confirmation
    check(profile.coins === 50000, 'first tap arms without debiting 15k');
    const confirmBtn1 = book.querySelector('[data-proj-build="terrace"]');
    confirmBtn1.click(); // 2nd tap confirms build
    check(profile.coins === 35000 && saved().projects.items.terrace.stage === 1, 'confirmed terrace step 1 debits 15k and saves');
    confirmBtn1.click(); // stale button ignored
    check(profile.coins === 35000 && profile.projects.items.terrace.stage === 1, 'stale project button cannot double debit');
    book.querySelector('[data-proj-tint="terrace"][data-tint-id="rose"]').click();
    check(saved().dailyMeta.tickets === 2 && saved().projects.items.terrace.tint === 'rose', 'ticket tint unlocked and applied');
    check(shown('projectShowcase') && el('projectShowcase').textContent.includes('🌅'), 'project showcase visible on counter');
    {
      // ft-5d-art: emblem on the back wall in the bought tint; preview is temporary and free.
      const art = () => el('projWallSvg').querySelector('[data-proj-art="terrace"]');
      check(!!art() && art().innerHTML.includes('#d96c8e') && getComputedStyle(el('projWallSvg')).filter === 'none', 'terrace emblem on the wall in rose');
      const coins0 = profile.coins, save0 = JSON.stringify(saved().projects);
      book.querySelector('[data-proj-preview="terrace"][data-preview-stage="2"]').click();
      check(art().classList.contains('is-preview') && art().dataset.stage === '2' && book.textContent.includes('Đang xem trước'), 'step preview shows on the wall and card');
      check(profile.coins === coins0 && JSON.stringify(saved().projects) === save0, 'preview costs nothing and is not saved');
      book.querySelector('[data-proj-preview="terrace"][data-preview-tint="indigo"]').click();
      check(art().innerHTML.includes('#6b5eb8'), 'tint preview recolours the emblem');
      click('btnCloseJournal');
      check(!art().classList.contains('is-preview') && art().dataset.stage === '1' && art().innerHTML.includes('#d96c8e'), 'closing the book ends the preview');
      openJournal('projects');
      updateJournalScrollHint();
      if (book.scrollHeight > book.clientHeight + 4) {
        check(book.classList.contains('more-below'), 'journal fades its bottom edge while more content is below');
        book.scrollTop = book.scrollHeight;
        book.dispatchEvent(new Event('scroll'));
        check(!book.classList.contains('more-below'), 'fade gone at the end of the list');
        book.scrollTop = 0;
      }
    }
    book.querySelector('[data-proj-toggle="terrace"]').click();
    check(gone('projectShowcase') && el('projectShowcase').textContent === '', 'project showcase hidden when toggled off');
    // Stage 5E: Lv.50 Graduation Trophy, Signature Drink, Partner & Post-50 replay links
    check(shown('gradTrophy'), 'Lv.50 graduation trophy shown on counter');
    document.querySelector('[data-journal="journey"]').click();
    check(book.textContent.includes('BẰNG TỐT NGHIỆP'), 'Lv.50 graduation diploma rendered in journey tab');
    book.querySelector('[data-grad-drink="matcha_latte"]').click();
    book.querySelector('[data-grad-partner="bear"]').click();
    check(saved().graduation.sigDrinkId === 'matcha_latte' && saved().graduation.partnerId === 'bear', 'graduation drink and partner saved');
    {
      // ft-grad-live: the honorary partner visits once per shift and orders the house drink when it can be made.
      const board = el('gradSignboard');
      check(board.style.display !== 'none' && board.textContent.includes('LV.50') && board.textContent.includes('Matcha'), 'Lv.50 signboard shows house drink');
      {
        // Tall phones crop the sides of the sliced station art; the board must stay fully visible.
        const frame = el('gameFrame'), oldH = frame.style.height;
        for (const h of ['', '960px']) {
          if (h) frame.style.height = h; // simulate a tall 20:9 phone
          placeGradSignboard();
          const area = board.ownerSVGElement.getBoundingClientRect(), r = board.getBoundingClientRect();
          check(area.width > 0 && r.left >= area.left - 1 && r.right <= area.right + 1, 'Lv.50 signboard inside the visible station ' + (h || 'now'));
          const cr = el('cupCanvas').getBoundingClientRect(), g = getCupGeom();
          check(r.right <= cr.left + (g.cx - g.topHalfW) * (cr.width / cw) + 1, 'Lv.50 signboard clear of the cup rim ' + (h || 'now'));
          const tray = el('snackTrayBar');
          if (tray.style.display !== 'none' && tray.offsetHeight) {
            const t = tray.getBoundingClientRect();
            check(r.bottom <= t.top + 1 || r.right <= t.left || r.left >= t.right, 'Lv.50 signboard clear of the snack tray ' + (h || 'now'));
          }
        }
        frame.style.height = oldH;
        placeGradSignboard();
      }
      const built = buildDayQueue(profile.day);
      const visits = built.queue.filter(o => o.isGradPartner || o.isHouseSignature);
      const makeable = canMakeRecipe(RECIPES.find(r => r.id === 'matcha_latte'));
      check(visits.length === 1 && visits[0].customer.id === 'bear' && visits[0].isHouseSignature === makeable &&
        (!makeable || visits[0].recipe.id === 'matcha_latte') && !visits[0].isVip && !visits[0].isMystery && !visits[0].isCritic,
        'one honorary visit per shift');
      check(visits[0].quote.length > 10 && built.queue.indexOf(visits[0]) > 0, 'honorary visit has its own line and never opens the day');
    }
    book.querySelector('[data-grad-trophy="1"]').click();
    check(gone('gradTrophy') && !saved().graduation.showTrophy, 'graduation trophy toggles off');
    check(el('gradSignboard').style.display === 'none', 'signboard hides with the trophy');
    book.querySelector('[data-grad-trophy="1"]').click();
    check(shown('gradTrophy') && saved().graduation.showTrophy, 'graduation trophy toggles back on');
    // ft-ledge: every late-game counter badge visible at once, none overlapping, all inside the ledge.
    {
      const keep = JSON.stringify({ tales: profile.tales, hearts: profile.hearts, projects: profile.projects, studio: profile.decorStudio, ws: profile.workshop });
      for (const c of CUSTOMERS) profile.hearts[c.id] = 50;
      profile.tales.equipped = 'bear';
      profile.tales.records.bear = { chapter: 3, style: 0, guest: 'cat', shifts: 0, progress: 0, from: 0 };
      for (const id of Object.keys(profile.projects.items)) Object.assign(profile.projects.items[id], { stage: 1, show: true });
      profile.decorStudio.equipped = { ...(profile.decorStudio.equipped || {}), mascot: 'galaxy_mascot' };
      profile.workshop.garden.show = true;
      applyBranchTheme();
      const ledge = document.querySelector('.counter-ledge').getBoundingClientRect();
      const ids = ['taleCounter','studioMascotBadge','soulmateMascotRack','gradTrophy','projectShowcase','workshopShowcase','gardenTray'];
      const boxes = ids.map(id => [id, el(id)]).filter(([, e]) => getComputedStyle(e).display !== 'none').map(([id, e]) => [id, e.getBoundingClientRect()]);
      check(boxes.length === ids.length && !el('taleCloth').hidden, 'late-game ledge shows all 7 badges and the cloth');
      for (let i = 0; i < boxes.length; i++) {
        const [a, A] = boxes[i];
        check(A.left >= ledge.left - 1 && A.right <= ledge.right + 1, 'ledge badge inside counter ' + a);
        for (let j = i + 1; j < boxes.length; j++) {
          const [b, B] = boxes[j];
          check(A.right <= B.left + 1 || B.right <= A.left + 1 || A.bottom <= B.top + 1 || B.bottom <= A.top + 1, 'ledge badges do not overlap ' + a + '/' + b);
        }
      }
      const bell = document.querySelector('.counter-bell').getBoundingClientRect();
      check(boxes.every(([, A]) => A.right <= bell.left + 1), 'ledge badges stay left of the bell');
      const k = JSON.parse(keep);
      Object.assign(profile, { tales: k.tales, hearts: k.hearts, projects: k.projects, decorStudio: k.studio, workshop: k.ws });
      applyBranchTheme();
    }
    document.querySelector('[data-journal="workshop"]').click();
    click('btnCloseJournal');
    // Edge case: entering workshop while restockModal is active must not pop restockModal on closing Settings
    click('btnStartNextDay');
    check(el('restockModal').classList.contains('open') && pendingRestockDay > 0, 'restock modal open before workshop');
    openJournal('workshop');
    garden();
    click('btnSettings');
    el('settingsModal').querySelector('[data-close-modal]').click();
    check(!el('restockModal').classList.contains('open') && gameMode === 'practice', 'closing settings during workshop does not reopen restock modal');
    click('btnEndless');
    click('btnCloseJournal');
    // ft-keys: brew a whole drink with the keyboard only (free practice, no stock involved).
    {
      const key = (type, code, target = window) => target.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true }));
      enterCareer();
      closeAllModals();
      startPractice(RECIPES.find(r => r.id === 'matcha_latte'));
      check(gameMode === 'practice' && !!order, 'keyboard practice ready');
      for (const [idx, l] of order.layers.entries()) {
        const btns = [...document.querySelectorAll('#liquidsRow .liquid-btn')];
        let b = btns.findIndex(x => x.dataset.liquid === l.liquid);
        for (let t = 0; b < 0 && t < 4; t++) { key('keydown', 'BracketRight'); b = [...document.querySelectorAll('#liquidsRow .liquid-btn')].findIndex(x => x.dataset.liquid === l.liquid); }
        check(b >= 0 && b < 5, 'keyboard finds dispenser ' + l.liquid);
        key('keydown', 'Digit' + (b + 1));
        check(pouringLiquid === l.liquid, 'key held pours ' + l.liquid);
        key('keydown', 'Digit' + (b + 1));
        for (let f = 0; f < 12; f++) tick(lastTs + 1000 * l.amount / (.38 * 12));
        key('keyup', 'Digit' + (b + 1));
        check(pouringLiquid === null, 'key release stops pouring ' + idx);
      }
      const tops = [...document.querySelectorAll('#toppingsRow .top-btn')].map(x => x.dataset.top);
      check(tops.includes('ice') && order.toppings.every(t => tops.includes(t)), 'needed toppings on the first tray');
      for (let j = 0; j < order.ice; j++) key('keydown', 'Key' + 'QWERT'[tops.indexOf('ice')]);
      for (const t of order.toppings) key('keydown', 'Key' + 'QWERT'[tops.indexOf(t)]);
      check(cup.iceScoops === order.ice && order.toppings.every(t => t === 'boba' ? cup.boba.length > 0 : !!cup[t]), 'keyboard adds ice and toppings');
      key('keydown', 'Enter');
      check(order.serving || el('practiceResult').classList.contains('open') || cup.layers.length === 0, 'Enter serves the drink');
      el('practiceResult').classList.remove('open');
      loadNextCustomer();
      const first = document.querySelector('#liquidsRow .liquid-btn');
      key('keydown', 'Digit1');
      check(pouringLiquid === first.dataset.liquid, 'pouring before blur');
      window.dispatchEvent(new Event('blur'));
      check(pouringLiquid === null, 'window blur stops a held key');
      const box = el('saveCodeBox');
      key('keydown', 'Digit1', box);
      key('keydown', 'Space', box);
      check(pouringLiquid === null && !cup.shakes, 'typing in a text field never pours or shakes');
      key('keydown', 'Digit1');
      key('keydown', 'Digit1', window);
      click('btnSettings');
      check(pouringLiquid === null, 'opening a modal stops a held key');
      closeAllModals();
      stopPouring();
    }
    showStartScreen();
    profile=SaveManager.reset();
  }

  async function testTales() {
    const book=el('journalContent');
    const view=id=>book.querySelector('[data-op="read"][data-tale="'+id+'"]').click();
    const act=(op,value)=> {
      const b=book.querySelector('[data-op="'+op+'"]'+(value==null?'':'[data-value="'+value+'"]'));
      check(!!b,'story action '+op);
      b.click();
    };
    function reset(){
      showStartScreen();
      profile=SaveManager.reset();
      profile.tutorials.u_journal = true;
      profile.baristaXp=76199;
      profile.coins=2000;
      profile.stars=200;
      click('btnStartPlay');
    }
    function finish(){
      const d=dayState;
      d.quests=[];
      const xp=profile.baristaXp;
      const id=profile.tales.active;
      const chapter=profile.tales.records[id].chapter;
      d.servedCount=6;
      d.earnedSales=120;
      d.starsSum=18;
      d.reviews=Array.from({length:6},()=>({stars:3,walkout:false}));
      finishDay();
      const eventXp=profile.journal.history.at(-1).bonus ? 80 : 0;
      const completed=profile.tales.records[id].chapter>chapter;
      check(saved().baristaXp===xp+eventXp+(completed?100:0),'only completed chapter pays at day end '+id);
      if(completed) check(el('dayTale').textContent.includes('+100 XP'),'chapter XP shown in report');
    }
    function threeDays(){
      for(let i=0;i<3;i++){
        if(!dayState?.active){
          profile.needsRestock=false;
          startDay(profile.day);
        }
        finish();
      }
    }
    function correct(){
      cup.layers=structuredClone(order.layers);
      for(let i=0;i<order.ice;i++)addTopping('ice');
      for(const t of order.toppings)addTopping(t);
      if(order.needsShake)cup.shakes=3;
      click('btnServe');
      serveDrink();
    }
    function snapshot(earned=0){
      const p=profile;
      return JSON.stringify([p.career,p.pendingInviteCustId,p.liquidBatches,p.toppingStock,p.snackStock,p.coins,p.stars,
        p.baristaXp-earned,p.hearts,p.machineDurability,p.journal,{...p.journey,metrics:{...p.journey.metrics,sessionSec:0}},p.dailyMeta,p.hotTrendDays,p.ownedLiquids,p.challenges]);
    }
    for(const [i,c] of CUSTOMERS.entries()){
      reset();
      const id=c.id, other=CUSTOMERS[(i+1)%CUSTOMERS.length].id;
      profile.hearts[id]=49;
      openJournal('tales');
      check(book.querySelectorAll('.tale-cover').length===CUSTOMERS.length,'one tale cover per customer');
      view(id);
      check(!book.querySelector('[data-op="style"]'),'locked at 49');
      click('btnCloseJournal');
      profile.hearts[id]=50;
      openRecipesModal('customers');
      el('recipesList').querySelector('.heart-row .journal-link').click();
      act('style',i%2);
      check(saved().tales.active===id && !el('journeyPin').hidden,'story pinned');
      const journeyBefore=JSON.stringify(profile.journey);
      act('pin');
      check(!saved().tales.pinned && saved().tales.active===id,'unpin keeps active story');
      act('pin');
      check(saved().tales.pinned && JSON.stringify(profile.journey)===journeyBefore,'pin preserves journey');
      click('btnCloseJournal');
      closeAllModals();
      threeDays();
      check(saved().tales.records[id].chapter===1 && el('taleCounter').dataset.stage==='1','first souvenir '+id);
      click('dayTale');
      act('follow');
      click('btnCloseJournal');
      threeDays();
      click('dayTale');
      check(book.querySelector('.tale-recipe').textContent.includes('%'),'recipe preview');
      const before=snapshot();
      act('brew');
      check(gameMode==='practice' && order.customer.id===id && order.recipe.ownerCustId===id,'private customer '+id);
      check(order.layers.every(l=>getOwnedLiquidsList().some(x=>x.id===l.liquid)),'borrowed liquids');
      const patience=order.patience;
      tick(lastTs+5000);
      check(order.patience===patience,'no timer');
      startPouring(order.layers[0].liquid);
      for(let frame=0;frame<15;frame++)tick(lastTs+1000/60);
      stopPouring();
      check(getTotalFill()>0 && snapshot()===before,'private pour leaves stock intact '+id);
      cup.layers=[{liquid:'coffee',amount:1}];
      serveDrink();
      check(profile.tales.records[id].chapter===1 && snapshot()===before,'one-star failure');
      click('btnRepeatPractice');
      correct();
      check(saved().tales.records[id].chapter===2,'retry succeeds '+id+' '+el('practiceScore').textContent);
      check(snapshot(100)===before && el('practiceResult').textContent.includes('+100 XP'),'only chapter XP after retry '+id);
      click('btnFinishPractice');
      check(el('taleCounter').dataset.stage==='2' && !privateOrder,'cup displayed');
      act('guest',other);
      click('btnCloseJournal');
      check(el('dayModal').classList.contains('open'),'return to report');
      threeDays();
      click('dayTale');
      const wallet=snapshot();
      act('brew');
      check(order.customer.id===other,'chosen guest '+other);
      correct();
      click('btnFinishPractice');
      check(saved().tales.records[id].chapter===3 && wallet===snapshot(100),'party grants only chapter XP');
      check(book.querySelectorAll('.tale-print img').length===2 && book.querySelectorAll('details').length===3,'photo and replay');
      check(book.scrollWidth<=book.clientWidth+1,'album fits');
      act('display');
      check(el('taleCounter').hidden && saved().tales.equipped===null,'remove cloth');
      act('display');
      check(!el('taleCounter').hidden && el('taleCounter').dataset.stage==='3','display cloth');
      act('list');view(id);
      check(!book.querySelector('[data-op="brew"]') && wallet===snapshot(100),'no duplicate on reread');
    }
    reset();
    profile.hearts.bear=50;
    profile.pendingInviteCustId='cat';
    profile.tales=tales.clean({active:'bear',records:{bear:{chapter:1,style:0,shifts:3,progress:16}}});
    profile.workshop.garden.done=workshop.series.garden.rounds.map(r=>r.id);
    cup.layers=[{liquid:'coffee',amount:consumeLiquid('coffee',.35)}];
    saveProfile(true);
    const paused=JSON.stringify(saved().career);
    openTale('bear');
    act('brew');
    click('btnEndless');
    check(gameMode==='career' && getTotalFill()===.35 && profile.tales.records.bear.chapter===1,'abort restores partial cup');
    act('brew');
    await reload();
    check(JSON.stringify(saved().career)===paused && saved().pendingInviteCustId==='cat','reload private order preserves queue and invite');
    check(profile.baristaXp===76199 && profile.tales.records.bear.chapter===1 &&
      !workshop.current(profile,'garden'),'no retroactive XP for old chapter and series');
    openTale('bear');
    act('brew');
    correct();
    click('btnFinishPractice');
    check(JSON.stringify(saved().career)===paused && saved().pendingInviteCustId==='cat','win restores queue patience and cup');
    check(saved().tales.records.bear.chapter===2 && saved().baristaXp===76299,'story reward survives career restore');
    click('btnCloseJournal');
    const bp=SaveManager.exportCode(profile);
    showStartScreen();
    click('btnStartSettings');
    click('btnResetSave');click('btnResetSave');
    check(!Object.keys(saved().tales.records).length,'story reset');
    click('btnSettings');el('saveCodeBox').value=bp;importSave();
    check(profile.tales.records.bear.chapter===2 && getTotalFill()===.35,'BP3 story recovery');
  }

  async function testVoice() {
    showStartScreen();
    profile = SaveManager.reset();
    click('btnStartPlay');
    for (const reduced of [false, true]) {
      profile.settings.reducedMotion = reduced ? 'auto' : false;
      applyMotionPreference();
      const key = 'voice.' + order.customer.id + '.3.';
      cup.layers = structuredClone(order.layers);
      cup.iceScoops = order.ice;
      order.toppings.forEach(id => addTopping(id));
      updateServeButton();
      click('btnServe');
      await delay(500);
      check(currentCustomerExpr === 'sip' && !el('customerVoice'), 'silent during sip');
      await delay(500);
      const bubble = el('customerVoice');
      check(currentCustomerExpr === 'star3' && bubble && [t(key + 0), t(key + 1)].includes(bubble.textContent),
        'matching customer and star reaction');
      const css = getComputedStyle(bubble);
      check(css.pointerEvents === 'none' && css.animationName === (reduced ? 'none' : 'voice-fade'),
        'speech respects motion and passes taps through');
      const r = bubble.getBoundingClientRect();
      check(r.width && r.height && +css.opacity > 0 && r.left >= 0 && r.right <= innerWidth &&
        r.top >= 0 && r.bottom <= innerHeight, 'visible speech inside viewport');
      for (const id of ['btnServe', 'btnShake', 'orderTicket']) {
        const b = el(id).getBoundingClientRect();
        check(r.bottom <= b.top || r.top >= b.bottom || r.right <= b.left || r.left >= b.right, 'speech clear of ' + id);
      }
      await delay(1400);
      check(!el('customerVoice'), 'no stale speech for next customer');
    }
    profile.day = 4;
    startPractice(RECIPES[0]);
    cup.layers = structuredClone(order.layers);
    cup.iceScoops = order.ice;
    serveDrink();
    check(el('practiceDetails').contains(el('customerVoice')), 'practice speech visible in results');
    exitPractice();
    startChallenge(1);
    cup.layers = [{ liquid: 'milk', amount: 1 }];
    serveDrink();
    const key = 'voice.' + order.customer.id + '.' + challengeState.results[0].stars + '.';
    check([t(key + 0), t(key + 1)].includes(el('customerVoice').textContent), 'challenge reaction matches grade');
    click('cupReport');
    check(!el('customerVoice'), 'challenge tap clears speech immediately');
  }

  async function testScore() {
    showStartScreen();
    profile = SaveManager.reset();
    profile.day = 4;
    let chords = 0;
    const playFlawless = BaristaAudio.playFlawless;
    BaristaAudio.playFlawless = () => { chords++; playFlawless(); };
    startChallenge(1);
    const first = order;
    profile.settings.reducedMotion = false;
    applyMotionPreference();
    cup.layers = structuredClone(order.layers);
    cup.iceScoops = order.ice;
    updateServeButton();
    click('btnServe');
    checkFlawless('challenge');
    const report = el('cupReport');
    const chips = [...report.querySelectorAll('.score-chips span')];
    check(chips.every((chip, i) => {
      const css = getComputedStyle(chip);
      return css.animationName === 'score-pop' && parseFloat(css.animationDelay) === i * .11;
    }), 'chip stagger');
    check(getComputedStyle(report.querySelector('.score-stamp')).animationName === 'score-stamp', 'stamp pop');
    await delay(1050);
    check(order === first && shown('cupReport'), 'score still visible before 1100ms');
    await delay(100);
    check(order !== first && gone('cupReport'), 'next customer after 1100ms');
    profile.settings.reducedMotion = 'auto';
    applyMotionPreference();
    cup.layers = structuredClone(order.layers);
    cup.iceScoops = order.ice;
    order.toppings.forEach(tp => addTopping(tp));
    if (order.needsShake) cup.shakes = 3;
    serveDrink();
    checkFlawless('challenge');
    check([...report.querySelectorAll('span')].every(s => getComputedStyle(s).animationName === 'none'),
      'reduced motion shows chips and stamp immediately');
    click('cupReport');
    check(el('challengeResultModal').classList.contains('open') && profile.challenges.stars[1] === 3,
      'tap finishes stage immediately with three stars');
    startChallenge(1);
    cup.layers = [{ liquid: 'milk', amount: 1 }];
    serveDrink();
    check(report.querySelector('.score-chips .partial') && !report.querySelector('.score-stamp'), 'deduction without stamp');
    click('cupReport');
    const second = order;
    await delay(1150);
    check(second === challengeState.queue[1] && order === second && challengeState.results.length === 1,
      'tap advances exactly once');
    check(chords === 2, 'one chord per flawless cup only');
    cup.layers = structuredClone(order.layers);
    serveDrink();
    click('btnSettings');
    check(el('settingsModal').classList.contains('open'), 'settings available during score');
    await delay(1150);
    check(el('challengeResultModal').classList.contains('open'), 'stage finishes over settings');
  }

  function testShakeCue() {
    showStartScreen();
    profile = SaveManager.reset();
    click('btnStartPlay');
    resizeCanvas();
    const btn = el('btnShake');
    const stroke = ctx.stroke;
    const arrows = [];
    ctx.stroke = function (...args) {
      if (this.strokeStyle === '#1265ab') arrows.push(this.getTransform().f);
      stroke.apply(this, args);
    };
    function count(cupOnly = false) {
      arrows.length = 0;
      drawCupScene(.04, { cupOnly });
      return arrows.length;
    }
    function progress(n) {
      check(btn.querySelectorAll('.shake-dots i.on').length === n &&
        btn.getAttribute('aria-label').endsWith(n + '/3'), 'shake progress ' + n);
    }
    try {
      Object.assign(order, { needsShake: true, ice: 1, layers: [{ liquid: 'milk', amount: 1 }] });
      dayState.index = 2;
      Object.assign(profile.tutorials, { custom: true, topping: true, favorite: true, shake: false });
      profile.settings.reducedMotion = false;
      applyMotionPreference();
      cup.layers = [{ liquid: 'milk', amount: .95 }];
      updateShakeButton();
      check(!count() && !btn.classList.contains('need-shake'), 'wait for ice');
      addTopping('ice');
      check(btn.classList.contains('need-shake') && count() === 2 && !count(true), 'two arrows only in live scene');
      check(!orderNewsLine() && el('tutPointer').style.display === 'block' &&
        el('tutActionTag').textContent === t('pointer.shake', { n: fmt(3) }), 'first shake uses hand without news');
      count();
      const moving = arrows.join();
      count();
      check(moving !== arrows.join(), 'arrows move with motion enabled');
      progress(0);
      cup.layers[0].amount = .949;
      check(!count(), 'wait for serve fill');
      cup.layers[0].amount = .95;
      order.needsShake = false;
      check(!count(), 'ordinary drink');
      order.needsShake = true;
      cup.lidClosed = true;
      check(!count(), 'closed lid');
      cup.lidClosed = false;
      order.isMystery = true;
      check(!count(), 'no mystery spoiler');
      order.mysteryRevealed = true;
      profile.settings.reducedMotion = true;
      applyMotionPreference();
      check(count() === 2, 'revealed drink');
      const positions = arrows.join();
      count();
      check(positions === arrows.join() && getComputedStyle(btn.querySelector('.shake-ico')).animationName === 'none'
        && getComputedStyle(btn).outlineStyle === 'solid', 'static shake cue');
      canvas.dispatchEvent(new PointerEvent('pointerdown'));
      progress(1);
      btn.click();
      progress(2);
      btn.click();
      progress(3);
      check(!count() && !btn.classList.contains('need-shake') && btn.classList.contains('done'), 'finished shaking');
    } finally {
      ctx.stroke = stroke;
      showStartScreen();
    }
  }

  function testPourCue() {
    showStartScreen();
    profile = SaveManager.reset();
    click('btnStartPlay');
    resizeCanvas();
    profile.settings.reducedMotion = false;
    applyMotionPreference();
    const strokes = [], labels = [];
    const { stroke, fillText } = ctx;
    ctx.stroke = function (...args) {
      strokes.push([this.strokeStyle, this.lineWidth, this.getLineDash().length]);
      stroke.apply(this, args);
    };
    ctx.fillText = function (text, x, y, width) {
      if (String(text).endsWith('%')) labels.push({ text, x, width, alpha: this.globalAlpha });
      fillText.apply(this, arguments);
    };
    const rings = () => ripples.filter(r => r.zoneCup === cup).length;
    try {
      order.layers = [{ liquid: 'milk', amount: 1 }];
      cup.layers = [{ liquid: 'milk', amount: .949 }];
      pouringLiquid = 'milk';
      updateTutorialPointer(null, []);
      drawCupScene(0);
      check(!strokes.some(s => s[0] === '#3be066') && !rings() &&
        !el('tutPointer').classList.contains('release-now'), 'no early green below 95%');
      cup.layers[0].amount = .95;
      updateTutorialPointer(null, []);
      drawCupScene(0);
      drawCupScene(0);
      check(rings() === 1 && strokes.some(s => s[0] === '#3be066' && s[1] === 9) &&
        el('tutPointer').classList.contains('release-now'), 'release at 95% with one ripple and flash');
      check(!Object.keys(cup).includes('zoneHitAt'), 'checkpoint skips zone times');
      strokes.length = labels.length = 0;
      drawCupScene(0, { cupOnly: true });
      check(!labels.length && !strokes.some(s => s[0] === '#3be066'), 'snapshot skips active cue');
      drawCupScene(.4);
      drawCupScene(0);
      check(!rings(), 'expired ring does not repeat');
      cup = createEmptyCup();
      pouringLiquid = null;
      cup.layers = [{ liquid: 'coffee', amount: .96 }];
      drawCupScene(0);
      check(!rings(), 'wrong flavor');
      order.isMystery = true;
      drawCupScene(0);
      check(rings() === 1, 'hidden flavor ignored');
      order.isMystery = false;
      order.layers = [{ liquid: 'milk', amount: .4 }, { liquid: 'coffee', amount: .3 }, { liquid: 'milk', amount: .3 }];
      cup = createEmptyCup();
      labels.length = 0;
      drawCupScene(0);
      const left = document.querySelector('.side-controls').getBoundingClientRect().left;
      const rect = canvas.getBoundingClientRect();
      check(labels.map(l => l.text[0]).join('') === '①②③' && labels[0].alpha === 1 &&
        labels.slice(1).every(l => Math.abs(l.alpha - .65) < .001) &&
        labels.every(l => rect.left + (l.x + l.width + 4) * rect.width / cw <= left), 'numbered labels clear controls');
      for (const layer of order.layers) {
        cup.layers.push({ ...layer });
        drawCupScene(0);
        drawCupScene(0);
        check(rings() === cup.layers.length, 'one ring per layer ' + cup.layers.length);
      }
      profile.settings.reducedMotion = true;
      applyMotionPreference();
      cup = createEmptyCup();
      cup.layers = structuredClone(order.layers);
      strokes.length = 0;
      drawCupScene(0);
      check(!rings() && strokes.some(([c,w,d]) => c === '#198342' && Math.abs(w - 3.2) < .001 && !d), 'static solid cue');
    } finally {
      ctx.stroke = stroke;
      ctx.fillText = fillText;
      pouringLiquid = null;
      showStartScreen();
    }
  }

  async function testLid() {
    showStartScreen();
    profile = SaveManager.reset();
    click('btnStartPlay');
    resizeCanvas();
    for (const reduced of [false, true]) {
      profile.settings.reducedMotion = reduced ? 'auto' : false;
      applyMotionPreference();
      const served = cup;
      cup.layers = structuredClone(order.layers);
      cup.iceScoops = order.ice;
      order.toppings.forEach(id => addTopping(id));
      serveDrink();
      check(cup.lidClosed && cup.lidAnim === Number(reduced), 'lid starts ' + reduced);
      await delay(110);
      drawCupScene(0);
      if (!reduced) check(cup.lidAnim > 0 && cup.lidAnim < 1 && !cup.hiddenOnBench, 'lid descending');
      await delay(130);
      const img = document.querySelector('.served-cup-fly');
      check(cup.hiddenOnBench && cup.lidAnim === 1 && img, 'finished lid before lift');
      // PNG decoding can advance Chrome's virtual clock. Check deadlines first.
      await delay(210);
      check(el('customerBox').classList.contains('sipping') && !el('cupReport').hidden, 'sip and score by 450ms');
      await delay(1950);
      check(cup !== served && !cup.lidClosed, 'fresh cup by 2400ms');
      await img.decode();
      const tmp = document.createElement('canvas');
      tmp.width = img.naturalWidth;
      tmp.height = img.naturalHeight;
      const pixels = tmp.getContext('2d');
      pixels.drawImage(img, 0, 0);
      const g = getCupGeom(), dpr = Math.min(devicePixelRatio, 2);
      const rim = Math.min(g.topY, g.topHalfW * 1.25);
      const unit = Math.min(g.topHalfW / 50, g.topY / 62);
      const pixel = (x, y) => pixels.getImageData(tmp.width / 2 + x * g.topHalfW / 50 * dpr,
        (rim + y * unit) * dpr, 1, 1).data;
      const [r, green,, alpha] = pixel(23, -50);
      check(r > green + 50 && alpha > 200, 'striped straw in flying PNG');
      check(pixel(-24, -14)[3] > 0 && pixel(-24, -34)[3] === 0, 'clear dome in flying PNG');
    }
  }

  function testOpening() {
    showStartScreen();
    window.paceV2 = false;
    profile = SaveManager.reset();
    check(buildDayQueue(1).queue.slice(0, 3).map(o => o.recipe.id).join(',') === 'iced_coffee,bac_xiu,matcha_cream',
      'legacy opening preserved');
    window.paceV2 = true;
    profile = SaveManager.reset();
    showStartScreen();
    const title = el('startScreen');
    const hero = title.querySelectorAll('.hero-cups img');
    check(hero.length === 3 && hero[1].src.endsWith('/cup_boba_milk.png') && hero[1].alt, 'boba title cup');
    click('btnStartPlay');
    check(dayState.queue.map(o => o.recipe.id).join(',') === 'boba_milk,iced_coffee,bac_xiu,matcha_cream'
      && order.recipe.id === 'boba_milk' && profile.toppingStock.boba === 3, 'first day menu and boba stock');
    const berry = document.querySelector('.top-btn[data-top="berry"]');
    check(berry.querySelector('.stock-tag').textContent === '🔒' && berry.title === berry.getAttribute('aria-label'),
      'unused tray lock');
    const initialMilk = profile.liquidBatches.milk;
    profile.liquidBatches.milk = [{ amount: .003, daysLeft: 1 }, { amount: 2, daysLeft: 3 }];
    profile.snackStock.mochi = 1;
    const initialBoba = profile.toppingStock.boba;
    cup.layers = [{ liquid: 'milk', amount: consumeLiquid('milk', .127) }];
    addTopping('boba');
    addSnackToCup('mochi');
    check(profile.toppingStock.boba === initialBoba - 1 && !profile.snackStock.mochi, 'day 1 debits stock');
    const midway = SaveManager.migrateAndSanitize(saved());
    const altered = structuredClone(midway);
    altered.career.cup.debits.toppings.push('boba', 'cream');
    altered.career.cup.debits.liquids[0].amount = 5;
    const clean = SaveManager.migrateAndSanitize(altered).career.cup.debits;
    check(clean.toppings.join() === 'boba' && clean.liquids.reduce((n, b) => n + b.amount, 0) <= .127,
      'import cannot refund duplicate toppings or excess liquid');
    cup = restoreCareer(midway.career).cup;
    resetCurrentCup();
    resetCurrentCup();
    check(saved().toppingStock.boba === initialBoba && profile.snackStock.mochi === 1
      && profile.liquidBatches.milk[0].amount === .003 && profile.liquidBatches.milk[0].daysLeft === 1
      && profile.liquidBatches.milk[1].amount === 2, 'day 1 discard refunds exact batches, boba and snack once');
    profile.liquidBatches.milk = initialMilk;
    profile.snackStock.mochi = 0;
    profile.toppingStock.boba = 0;
    refreshDispenserStockBadges();
    const boba = document.querySelector('.top-btn[data-top="boba"]');
    check(boba.querySelector('.stock-tag.empty')?.textContent === t('play.out'), 'required unlocked boba is sold out');
    profile.toppingStock.boba = initialBoba;
    cup.layers = structuredClone(order.layers);
    addTopping('boba');
    serveDrink();
    resetCurrentCup();
    check(order.serving && profile.toppingStock.boba === initialBoba - 1, 'served cup stays charged');
    startDay(2);
    const dayTwoBoba = profile.toppingStock.boba;
    addTopping('boba');
    resetCurrentCup();
    check(dayTwoBoba > 0 && saved().toppingStock.boba === dayTwoBoba - 1, 'day 2 discard costs boba');
    profile.toppingStock.berry = 0;
    refreshDispenserStockBadges();
    check(document.querySelector('.top-btn[data-top="berry"] .stock-tag').textContent === '🔒', 'day 2 berry still locked');
    startDay(3);
    refreshDispenserStockBadges();
    check(document.querySelector('.top-btn[data-top="berry"] .stock-tag').textContent === '🔒', 'day 3 berry still locked');
    startDay(4);
    const customBerry = document.querySelector('.top-btn[data-top="berry"]');
    order.toppings = [];
    refreshDispenserStockBadges();
    check(customBerry.querySelector('.stock-tag.idle')?.textContent === '0'
      && customBerry.getAttribute('aria-label') === TOPPINGS.berry.name, 'day 4 empty berry available for custom orders');
    order.toppings = ['berry'];
    refreshDispenserStockBadges();
    check(customBerry.querySelector('.stock-tag.empty')?.textContent === t('play.out'), 'requested berry sold out');

    const oldProfile = { ...profile, day: 31, journal: { ...profile.journal, since: 0 } };
    JournalView.render('week', oldProfile, null);
    const log = el('journalContent');
    check(log.querySelector('.log-event h3').textContent.includes(t('week.good'))
      && log.querySelector('.log-row b').textContent === t('week.excellent')
      && oldProfile.journal.since === 0, 'unstarted journal previews the second event without starting the week');
    showStartScreen();
    window.paceV2 = false;
  }

  function testShopGear() {
    window.paceV2 = true;
    hideStartScreen();
    const prevMode = gameMode;
    gameMode = 'career';
    profile = SaveManager.reset();
    profile.coins = 5000;
    profile.tutorials.c_shop_equipment = true;
    for (let d = 1; d <= 5; d++) {
      profile.day = d;
      degradeMachine(6);
    }
    check(profile.machineDurability === 100, 'v2 machine does not wear before Day 6');
    profile.day = 6;
    degradeMachine(6);
    check(profile.machineDurability === 94, 'v2 machine starts wearing on Day 6');
    profile.machineDurability = 50;
    profile.day = 3;
    check(repairMachine() && profile.machineDurability === 100, 'worn save can still repair before Day 6');
    profile.tutorials.pace = 'legacy';
    profile.day = 1;
    degradeMachine(6);
    check(profile.machineDurability === 94, 'legacy machine still wears on Day 1');
    profile.tutorials.pace = 'v2';
    profile.machineDurability = 100;
    profile.day = 3;

    const list = el('shopList');
    const nozzle = () => list.querySelector('[data-equip-id="nozzle"]');
    const buy = () => nozzle().querySelector('.shop-buy');
    profile.baristaXp = 0;
    openShopModal('equipment');
    check(nozzle().querySelectorAll('.equip-pip').length === 3 && !nozzle().querySelector('.equip-pip.master') &&
      !nozzle().querySelector('.equip-pips.locked') && nozzle().querySelector('.equip-pips').getAttribute('aria-label') === 'Lv.0/3',
      'Day 3 Lv.1 equipment hides master pips and lock');
    check(!list.textContent.includes('Lv.12'), 'Day 3 equipment has no Lv.12 lock copy');
    let xpLv9 = 0;
    for (let lv = 1; lv < 10; lv++) xpLv9 += baristaXp.xpForLevel(lv);
    profile.baristaXp = xpLv9 - 1;
    profile.equip.nozzle = 3;
    openShopModal('equipment');
    check(nozzle().querySelectorAll('.equip-pip').length === 3 && !nozzle().querySelector('.master-tag') &&
      buy().disabled && buy().textContent === 'MAX ✓' && !list.textContent.includes('Lv.12'),
      'Barista Lv.9 hides master lock even at base cap');
    profile.baristaXp = xpLv9;
    openShopModal('equipment');
    check(nozzle().querySelectorAll('.equip-pip').length === 5 && nozzle().querySelector('.equip-pips.locked') &&
      !!nozzle().querySelector('.master-tag') && buy().textContent.includes('Lv.12'),
      'Barista Lv.10 reveals master pips and lock');
    profile.equip.nozzle = 0;
    profile.baristaXp = 0;
    for (let lv = 1; lv < 12; lv++) profile.baristaXp += baristaXp.xpForLevel(lv);
    profile.baristaXp--;
    for (const durability of [100, 30, 10]) {
      profile.machineDurability = durability;
      openShopModal('equipment');
      if (innerWidth === 390) {
        const range = document.createRange();
        range.selectNodeContents(list.querySelector('.maint-card .restock-sub'));
        check(range.getClientRects().length === 1, 'single maintenance line at ' + durability);
      }
    }
    const prices = [85, 190, 340, 1200, 2600];
    for (let lv = 0; lv <= prices.length; lv++) {
      const pips = nozzle().querySelector('.equip-pips');
      check(!nozzle().querySelector('.t').textContent.includes('(Lv.') &&
        pips.getAttribute('aria-label') === 'Lv.' + lv + '/5', 'equipment level outside name ' + lv);
      check(pips.children.length === 5 && pips.querySelectorAll('.master').length === 2 &&
        pips.querySelectorAll('.lit').length === lv, '3+2 equipment pips at ' + lv);
      check(pips.classList.contains('locked') === (lv <= 3), 'master lock indicator at ' + lv);
      if (lv === 3) {
        check(buy().disabled && buy().textContent.includes('Lv.12'), 'master locked at Barista Lv.11');
        profile.baristaXp++;
        openShopModal('equipment');
        check(!nozzle().querySelector('.equip-pips.locked'), 'master pips unlock at Barista Lv.12');
      }
      if (lv === prices.length) break;
      const coins = profile.coins;
      check(!buy().disabled && buy().textContent === prices[lv] + ' 🪙', 'equipment price at ' + lv);
      buy().click();
      check(profile.coins === coins - prices[lv] && profile.equip.nozzle === lv + 1, 'equipment purchase at ' + lv);
    }
    check(buy().disabled, 'max equipment cannot be bought again');
    gameMode = prevMode;
    closeAllModals();
  }

  function testRestockLabels() {
    window.paceV2 = true;
    hideStartScreen();
    profile = SaveManager.reset();
    profile.needsRestock = true;
    const fresh = { amount: 4, daysLeft: getLiquidShelfLifeDays() };
    profile.liquidBatches = { coffee: [fresh], milk: [{ amount: 1, daysLeft: 1 }, { ...fresh }], matcha: [] };
    profile.toppingStock = { boba: 2, cream: 0, berry: 0, citrus: 0 };
    profile.nextWeather = 'sunny';
    openRestockModal(4);
    const row = id => el('restockList').querySelector(`[data-restock-id="${id}"]`).closest('.restock-item');
    const pill = id => row(id).querySelector('.restock-hsd-pill');
    check(el('restockForecast').textContent.startsWith('☀️ ' + WEATHERS.sunny.name + ' · '), 'compact day 4 weather');
    check(!pill('coffee'), 'full shelf life needs no pill');
    check(pill('milk')?.classList.contains('warn') && pill('milk').textContent === t('stock.last'),
      'oldest batch warns even alongside fresh stock');
    check(pill('matcha')?.textContent === t('stock.soldOut'), 'empty drink keeps warning');
    check(!pill('boba') && !row('boba').textContent.includes('Dùng hôm nay'), 'stocked topping needs no daily reminder');
    check(pill('cream')?.textContent === t('stock.noTop'), 'empty topping keeps warning');
    const add = id => row(id).querySelector('[data-restock-dir="1"]').click();
    add('matcha');
    add('cream');
    add('milk');
    check(!pill('matcha') && !pill('cream'), 'draft stock clears empty warnings');
    check(pill('milk')?.classList.contains('warn'), 'draft stock keeps last-day warning');
    click('btnResetRestockDraft');
    addLiquidBatch('matcha', 2, 2);
    openRestockModal(7);
    check(pill('matcha')?.textContent === t('stock.days', { n: 2 }), 'shorter shelf life shows days left');
    check(el('restockList').querySelector('[data-restock-kind="snack"]').closest('.restock-item')
      .querySelector('.restock-hsd-pill').textContent.includes('🪙'), 'snack sale price stays visible');
    closeAllModals();
  }

  // New-player onboarding: progressive unlocks, opening-week rent, special-customer pacing, step guide,
  // first-encounter notes, unlock glow, save migration and the one-tap restock.
  async function testTitleFade() {
    window.paceV2 = true;
    showStartScreen();
    profile = SaveManager.reset();
    const title = el('startScreen');
    check(getComputedStyle(title).visibility === 'visible', 'title visible before play');
    click('btnStartPlay');
    await new Promise(requestAnimationFrame);
    for (const animation of title.getAnimations()) {
      if (animation instanceof CSSTransition) animation.finish();
    }
    check(getComputedStyle(title).visibility === 'hidden' &&
      getComputedStyle(el('btnStartPlay')).animationPlayState === 'paused', 'title hidden and paused after fade');
  }

  async function testOnboarding() {
    await testTitleFade();
    for (let i = 0; i <= order.maxPatience / 0.7; i++) tick(lastTs + 1000);
    check(order.patience === order.maxPatience * 0.15 && el('patienceBar').style.width === '15%'
      && !order.serving && !dayState.walkouts, 'day 1 customer waits at 15%');
    const originalHappyTime = GameSDK.happyTime;
    let celebrations = 0;
    GameSDK.happyTime = () => celebrations++;
    profile.baristaXp = 99999999; // Exclude level-ups from the shift limit.
    for (let i = 0; i < 4; i++) {
      if (i) {
        dayState.index++;
        loadNextCustomer();
      }
      comboStreak = 0; // Isolate the perfect-shift event from FEVER.
      cup.layers = structuredClone(order.layers);
      cup.iceScoops = order.ice;
      order.toppings.forEach(t => addTopping(t));
      if (order.needsShake) cup.shakes = 3;
      serveDrink();
      await delay(1000); // Include the delayed customer reaction.
      check(dayState.starsSum === (i + 1) * 3 && celebrations === 0, 'no per-cup celebration ' + i);
    }
    finishDay();
    check(celebrations === 1, 'perfect shift without FEVER celebrates once');
    GameSDK.happyTime = originalHappyTime;
    check(!shown('btnDoubleCoinsAd'), 'day 1 report hides double coins');
    closeAllModals();
    profile.tutorials.c_quests = profile.tutorials.c_shop = true;
    startDay(2);
    order.patience = 0.1;
    tick(lastTs + 1000);
    check(order.serving && dayState.walkouts === 1, 'day 2 customer leaves at timeout');
    finishDay();
    check(shown('btnDoubleCoinsAd'), 'day 2 report offers double coins');
    const after = profile.coins;
    const originalAd = GameSDK.showRewardedAd;
    GameSDK.showRewardedAd = async () => { throw Error('offline'); };
    await el('btnDoubleCoinsAd').onclick();
    check(profile.coins === after && !adBusy && !doubleAdClaimed, 'failed ad pays nothing');
    GameSDK.showRewardedAd = async () => true;
    await Promise.all([el('btnDoubleCoinsAd').onclick(),el('btnDoubleCoinsAd').onclick()]);
    check(saved().coins === after + Math.max(35,dayState.earnedTips), 'double click day ad');
    check(!shown('btnDoubleCoinsAd'), 'claimed double coins stays hidden');
    GameSDK.showRewardedAd = originalAd;
    showStartScreen();
    profile = SaveManager.reset();
    showStartScreen();
    check(['btnStartEndless', 'btnStartChallenges', 'btnPractice', 'btnStartJournal'].every(id => el(id).hidden)
      && !el('startLocked').hidden && el('startLocked').textContent.includes('Ngày mai') && el('startLocked').textContent.includes('Cửa hàng')
      && el('startLocked').textContent.includes('Sữa Dâu') && !el('startLocked').textContent.includes('Đua Điểm'), 'day 1 title hides locked modes');
    const teaser = el('startLocked');
    check(teaser.clientHeight <= parseFloat(getComputedStyle(teaser).lineHeight) + 13, 'one line preview');
    check(reachable('btnStartPlay') && !el('startScreen').scrollTop && el('btnModes').hidden, 'play above fold');
    check(!el('btnStartMusic') && !el('btnStartHelp'), 'dead start buttons removed');
    profile.day = 2; showStartScreen();
    check(el('startLocked').textContent.includes('Luyện pha') && !el('startLocked').textContent.includes('Đua Điểm'), 'only tomorrow on title');
    check(el('btnPractice').hidden && el('btnStartJournal').hidden && el('btnStartEndless').hidden && el('btnDayJournal').hidden, 'day 2 keeps journal hidden in v2');
    profile.day = 4; showStartScreen();
    check(el('btnStartJournal').hidden && el('btnDayJournal').hidden && el('btnStartEndless').hidden, 'day 4 keeps journal hidden in v2');
    profile.day = 7; showStartScreen();
    check(!el('btnStartJournal').hidden && !el('btnDayJournal').hidden && el('btnStartChallenges').hidden, 'day 7 opens the journal');
    click('btnStartJournal');
    {
      const visTabs = [...document.querySelectorAll('#journalModal [data-journal]')].filter(b => !b.hidden).map(b => b.dataset.journal);
      check(visTabs.length === 5 && ['week', 'badges', 'cards', 'stats', 'themes'].every(k => visTabs.includes(k)), 'day 7 journal shows 5 tabs only');
      document.querySelector('[data-journal="stats"]').click();
      check(!el('journalContent').querySelector('[data-copy-metrics]'), 'copy metrics button hidden without ?debug=1');
      // Late-game tabs appear at their milestones or when data exists
      const xpAt = lv => { let s = 0; for (let i = 1; i < lv; i++) s += baristaXp.xpForLevel(i); return s; };
      profile.baristaXp = xpAt(15) - 1; renderJournal('week');
      check(document.querySelector('[data-journal="journey"]').hidden, 'Lv.14 hides journey tab');
      profile.baristaXp = xpAt(15); renderJournal('week');
      check(!document.querySelector('[data-journal="journey"]').hidden && document.querySelector('[data-journal="workshop"]').hidden, 'Lv.15 reveals journey tab');
      profile.baristaXp = xpAt(20) - 1; renderJournal('week');
      check(document.querySelector('[data-journal="workshop"]').hidden, 'workshop hidden one XP before Lv.20');
      awardBaristaXp(1);
      const announcement = el('feedbackFloat').textContent;
      check(profile.baristaXp === xpAt(20) && announcement.includes('Nghệ Nhân Trà Sữa') &&
        announcement.includes('Tiệc trà Sân Vườn'), 'Lv.20 announces title and Garden Tea Party');
      renderJournal('week');
      check(!document.querySelector('[data-journal="workshop"]').hidden && document.querySelector('[data-journal="projects"]').hidden, 'Lv.20 reveals workshop tab');
      profile.baristaXp = xpAt(25) - 1; renderJournal('week');
      check(document.querySelector('[data-journal="projects"]').hidden, 'projects hidden one XP before Lv.25');
      profile.baristaXp = xpAt(25); renderJournal('week');
      check(!document.querySelector('[data-journal="projects"]').hidden && document.querySelector('[data-journal="tales"]').hidden, 'Lv.25 reveals projects tab');
      profile.baristaXp = xpAt(30) - 1;
      awardBaristaXp(1);
      check(el('feedbackFloat').textContent.includes('Tia rót Cầu Vồng'), 'Lv.30 announces Rainbow pour');
      await delay(1650); // Let the level notice finish before testing unrelated lock messages.
      profile.hearts.cat = 50; renderJournal('week');
      check(!document.querySelector('[data-journal="tales"]').hidden, '50 hearts reveals tales tab');
      const gated = CUSTOMERS.filter(c => c.reqStars > 0);
      const album = el('journalContent');
      for (const stars of [0, ...gated.map(c => c.reqStars)]) {
        profile.stars = stars; renderJournal('tales');
        const hidden = gated.filter(c => stars < c.reqStars);
        check(album.querySelectorAll('.tale-cover.locked:disabled').length === hidden.length
          && hidden.every(c => !album.innerHTML.includes(c.name) && !album.innerHTML.includes(c.img)),
          'tales hides unmet customers at ' + stars + ' stars');
        for (const c of gated.filter(c => stars >= c.reqStars)) {
          const cover = album.querySelector('.tale-cover[data-tale="' + c.id + '"]');
          check(cover?.textContent.includes(c.name) && !cover.disabled, 'tales reveals ' + c.id + ' at ' + stars + ' stars');
        }
      }
      // Existing data keeps late-game tabs visible even at Lv.1 / 0 hearts
      profile.baristaXp = 0; profile.hearts.cat = 0; profile.stars = 0;
      profile.journey.stamps = 1;
      profile.tales.records.cat = { chapter: 1, style: 0, guest: null, shifts: 0, progress: 0, from: 1 };
      renderJournal('week');
      check(!document.querySelector('[data-journal="journey"]').hidden && !document.querySelector('[data-journal="tales"]').hidden, 'late-game tabs stay visible with saved data');
      profile.journey.stamps = 0; delete profile.tales.records.cat;
    }
    closeAllModals();
    profile.day = 6; profile.tutorials.u_rnd = false; showStartScreen();
    check(el('btnRecipes').classList.contains('just-unlocked')
      && !document.querySelector('[data-book-tab="rnd"]').hidden
      && document.querySelector('[data-book-tab="rnd"]').classList.contains('just-unlocked'), 'day 6 lights up recipes button and R&D tab');
    click('btnRecipes');
    check(el('btnRecipes').classList.contains('just-unlocked')
      && document.querySelector('[data-book-tab="rnd"]').classList.contains('just-unlocked'), 'opening recipes keeps R&D glow until tab opened');
    document.querySelector('[data-book-tab="rnd"]').click();
    check(el('recipesModal').classList.contains('open') && el('recipesList').querySelector('.rnd-box')
      && profile.tutorials.u_rnd === true
      && !el('btnRecipes').classList.contains('just-unlocked')
      && !document.querySelector('[data-book-tab="rnd"]').classList.contains('just-unlocked'), 'R&D opens on day 6 and clears glow');
    closeAllModals();
    profile.day = 3; showStartScreen();
    click('btnModes');
    check(el('modesModal').classList.contains('open') && el('btnPractice').getClientRects().length &&
      el('btnStartChallenges').hidden, 'mode sheet respects gates');
    click('btnPractice');
    el('practiceList').firstChild.click();
    check(gameMode === 'practice' && !el('btnEndless').hidden && !el('modesModal').classList.contains('open'), 'practice opens after unlock');
    click('btnEndless');
    check(onStartScreen && !profile.tutorials.u_endless, 'exiting practice preserves race glow');
    profile.day = 6; showStartScreen();
    check(!el('btnStartEndless').hidden && el('btnStartEndless').classList.contains('just-unlocked')
      && el('btnStartChallenges').hidden, 'day 6 opens the race with a glow');
    profile.day = 9; showStartScreen();
    check(!el('btnStartEndless').hidden && el('btnStartChallenges').hidden, 'day 9 keeps challenges hidden in v2');
    profile.day = 12; showStartScreen();
    check(!el('btnStartEndless').hidden && !el('btnStartChallenges').hidden, 'day 12 opens every mode');
    profile.day = 1; profile.bestEndless = 5; showStartScreen();
    check(!el('btnStartEndless').hidden, 'a mode already played stays open');
    check(!el('btnPractice').hidden, 'previously used practice stays open');
    profile = SaveManager.migrateAndSanitize({
      day: 1, equip: {nozzle: 1}, unlockedSignatures: [SIGNATURE_RECIPES[0].id], tutorials: {u_journal: true}
    });
    check(['shop', 'rnd', 'journal'].every(isFeatureOpen), 'old purchases, discoveries and journal access stay open');
    profile = SaveManager.reset();
    showStartScreen();

    check(getDailyRent(1) === 0 && getDailyRent(2) === 0 && getDailyRent(3) === getCurrentBranch().rent, 'opening week rent');

    const sample = (day, n = 60) => { profile.day = day; return Array.from({ length: n }, () => buildDayQueue(day, 'sunny', 'none', false).queue).flat(); };
    const d3 = sample(3), d4 = sample(4), d5 = sample(5), d8 = sample(8), d10 = sample(10), d11 = sample(11), d13 = sample(13), d15 = sample(15), d20 = sample(20);
    profile.tutorials.pace = 'legacy';
    const leg10 = sample(10);
    profile.tutorials.pace = 'v2';
    profile.day = 1;
    check(!d3.some(o => isCustomizedOrder(o) || o.isVip || o.isMystery || o.isCritic || o.isCustomMix), 'day 3 has no custom orders, VIP, riddle, critic or mix');
    check(d4.some(isCustomizedOrder) && !d4.some(o => o.isVip || o.isMystery || o.isCritic || o.isCustomMix), 'day 4 brings custom orders only');
    check(d5.some(o => o.isVip) && !d5.some(o => o.isMystery || o.isCritic || o.isCustomMix), 'day 5 brings VIPs only');
    check(d8.some(o => o.isCustomMix) && !d8.some(o => o.isMystery || o.isCritic), 'day 8 brings mixes');
    check(!d10.some(o => o.isMystery || o.isCritic), 'day 10 rush day has no riddles');
    check(d11.some(o => o.isMystery) && !d11.some(o => o.isCritic), 'day 11 brings riddles');
    check(d13.some(o => o.isCritic), 'day 13 brings critics');
    check(!d15.some(o => o.isMystery), 'day 15 rush day under 20 skips riddles');
    check(d20.some(o => o.isMystery), 'day 20 rush day allows riddles');
    check(leg10.some(o => o.isMystery), 'legacy day 10 keeps riddles');
    check(buildDayQueue(2, 'sunny', 'ads', false).queue.some(o => o.isVip), 'a bought VIP still arrives on day 2');

    // Step guide on the opening menu
    el('btnStartPlay').focus();
    check(keyPrevented('ArrowDown') && keyPrevented('Space') && keyPrevented('Space', 'keyup')
      && !onStartScreen, 'title blocks scrolling and Space starts the game');
    check(el('btnShop').hidden && el('btnEndless').hidden, 'day 1 HUD hides shop and race');
    const dayOneTrays = [...document.querySelectorAll('#toppingsRow .top-btn')];
    check(dayOneTrays.length === 5 && dayOneTrays.every(btn => {
      const img = btn.querySelector('img.tray-img');
      return img?.loading === 'lazy' && img.decoding === 'async'
        && img.src.includes('assets/tray_' + btn.dataset.top + '.png');
    }), 'day 1 shows five lazy, asynchronously decoded tray images');
    const emptyTrays = dayOneTrays.filter(btn => btn.classList.contains('out-of-stock'));
    check(emptyTrays.length === 2 && emptyTrays.every(btn =>
      getComputedStyle(btn).filter.includes('grayscale') && btn.querySelector('.stock-tag.idle')?.textContent === '🔒'
      && btn.title === t('tray.locked', { name: TOPPINGS[btn.dataset.top].name }) && btn.getAttribute('aria-label') === btn.title
    ), 'day 1 unused empty trays explain the lock');
    document.activeElement.blur();
    check(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].every(code => keyPrevented(code)), 'game keys prevent page scroll');
    el('btnSettings').focus();
    check(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].every(code => keyPrevented(code) && keyPrevented(code, 'keyup')),
      'focused game button blocks arrow keys on press and release');
    const patience = order.patience;
    click('btnSettings');
    tick(lastTs + 5000);
    check(!shown('tutPointer') && order.patience === patience, 'settings hide hand and pause timer');
    el('settingsModal').querySelector('[data-close-modal]').focus();
    check(keyPrevented('ArrowDown') && keyPrevented('Space') && keyPrevented('Space', 'keyup')
      && !shown('settingsModal'), 'modal blocks scrolling and Space closes settings');
    click('btnSettings');
    el('saveBackupDetails').open = true;
    el('saveCodeBox').focus();
    check(!keyPrevented('Escape') && !keyPrevented('Space') && !keyPrevented('ArrowLeft')
      && shown('settingsModal'), 'save field keeps native keys');
    el('saveCodeBox').blur();
    check(keyPrevented('Escape') && !shown('settingsModal'), 'Esc closes settings');
    tick(lastTs + 5000);
    check(shown('tutPointer') && order.patience === patience - .7, 'hand returns and first drink caps decay');
    const blocked = (attempt, name, modal = null, day = 2) => {
      el('feedbackFloat').textContent = '';
      attempt();
      check(gameMode === 'career' && (document.querySelector('.modal-overlay.open')?.id ?? null) === modal
        && el('feedbackFloat').textContent === `🔒 ${name} mở từ Ngày ${day}`, 'day 1 blocks ' + name + ' from ' + (modal || 'HUD'));
    };
    blocked(() => click('btnShop'), 'Cửa hàng');
    blocked(() => click('btnPractice'), 'Luyện pha', null, 3);
    blocked(() => runGoalAction({type:'shop'}), 'Cửa hàng');
    blocked(() => runGoalAction({type:'journal'}), 'Sổ quán', null, 7);
    blocked(() => runGoalAction({type:'recipes'}), 'R&D', null, 6);
    runGoalAction({type:'challenges'});
    check(!document.querySelector('.modal-overlay.open') && el('feedbackFloat').textContent.includes('Ngày 12'),
      'challenge goal respects unlock day');
    // Day 1 (v2): no dead-end buttons — locked features are hidden while direct requireFeature still blocks
    el('feedbackFloat').textContent = '';
    check(el('goalText').textContent.includes('Ca khai trương') && el('goalStrip').classList.contains('passive'), 'day 1 goal strip shows opening shift');
    click('goalStrip');
    check(!document.querySelector('.modal-overlay.open') && !el('feedbackFloat').textContent.includes('🔒'), 'day 1 goal strip click does not open shop or show lock');
    click('btnRecipes');
    check(!el('recipesList').querySelector('.practice-small'), 'day 1 hides practice button in recipesModal');
    check(document.querySelector('[data-book-tab="rnd"]').hidden, 'day 1 hides R&D tab in recipesModal');
    blocked(() => requireFeature('practice'), 'Luyện pha', 'recipesModal', 3);
    blocked(() => openRecipesModal('rnd'), 'R&D', 'recipesModal', 6);
    check(currentBookTab === 'recipes' && !el('recipesList').querySelector('.rnd-box'), 'locked R&D keeps recipe list');
    document.querySelector('[data-book-tab="customers"]').click();
    check(!el('recipesList').querySelector('.journal-link'), 'day 1 hides album link in customers tab');
    blocked(() => requireFeature('journal'), 'Sổ quán', 'recipesModal', 7);
    closeAllModals();
    click('btnQuests');
    check(document.querySelector('[data-quest-tab="daily"]').hidden, 'day 1 hides daily tab in questsModal');
    check(el('btnQuestJournal').hidden, 'day 1 hides journal button in questsModal');
    blocked(() => requireFeature('journal'), 'Sổ quán', 'questsModal', 7);
    closeAllModals();
    // Day 1 (v2): clicking every visible HUD/modal button never triggers a "🔒" toast
    {
      const noLock = (fn, label) => {
        el('feedbackFloat').textContent = '';
        fn();
        check(!el('feedbackFloat').textContent.includes('🔒'), 'day 1 visible button has no lock: ' + label);
      };
      noLock(() => click('goalStrip'), 'goalStrip');
      noLock(() => click('btnQuests'), 'btnQuests');
      document.querySelectorAll('#questsModal .shop-tab').forEach(tb => { if (!tb.hidden) noLock(() => tb.click(), 'quest-tab-' + tb.dataset.questTab); });
      closeAllModals();
      noLock(() => click('btnRecipes'), 'btnRecipes');
      document.querySelectorAll('#recipesModal .shop-tab').forEach(tb => { if (!tb.hidden) noLock(() => tb.click(), 'book-tab-' + tb.dataset.bookTab); });
      closeAllModals();
      noLock(() => click('btnSettings'), 'btnSettings');
      closeAllModals();
    }
    check(dayState.queue.map(o => o.recipe.id).join(',') === 'boba_milk,iced_coffee,bac_xiu,matcha_cream'
      && order.recipe.id === 'boba_milk' && profile.toppingStock.boba === 3, 'first day menu and boba stock');
    dayState.index = 1;
    profile.tutorials.favorite = true; // a random "favorite" note would stand in for the step line
    loadNextCustomer();
    const guide = () => el('pourGuide').textContent;
    cup.layers = [{ liquid: 'coffee', amount: 0.92 }];
    updateChecklistAndHints(); updateServeButton();
    check(guide().includes('Rót thêm') && el('btnServe').classList.contains('locked')
      && !el('orderChecklist').firstElementChild.classList.contains('done'), 'under 95% asks to top up, no tick');
    cup.layers = [{ liquid: 'coffee', amount: 0.97 }];
    updateChecklistAndHints();
    check(guide().includes('Đá'), 'full cup moves on to ice');
    check(el('tutPointer').style.display === 'block' && el('pourGuide').hidden, 'guide hand on: no second instruction bubble');
    for (let i = 0; i < order.ice; i++) addTopping('ice');
    updateChecklistAndHints();
    check(guide().includes('GIAO LY'), 'complete cup points to serve');

    const ice = document.querySelector('#toppingsRow .top-btn[data-top="ice"]');
    const scoops = cup.iceScoops;
    const needsShake = order.needsShake;
    order.needsShake = true;
    updateShakeButton();
    ice.focus();
    check(document.activeElement === ice && keyPrevented('Space') && keyPrevented('Space', 'keyup'),
      'focused topping blocks native Space on press and release');
    check(cup.shakes === 1 && cup.iceScoops === scoops, 'Space shakes once without adding more ice');
    order.needsShake = needsShake;
    ice.blur();

    check(window.SaveManager.migrateAndSanitize({ day: 12, toppingStock: { boba: 0 } }).toppingStock.boba === 0,
      'existing save gets no free boba');

    // Third order (two layers): after a short first layer the guide asks for the second liquid, not serve
    dayState.index = 2;
    loadNextCustomer();
    check(order.layers.length === 2 && orderNewsLine().includes('Mới!'), 'first layered order shows a new note');
    {
      updateChecklistAndHints();
      const g = getCupGeom(), sc = currentFrameScale || 1, cr = canvas.getBoundingClientRect(), gr = el('pourGuide').getBoundingClientRect();
      const touches = gr.bottom > cr.top + g.topY * sc - 4 * sc && gr.right > cr.left + (g.cx - g.topHalfW) * sc - 4 * sc;
      check(!touches, 'guide bubble with a new note stays clear of the cup rim');
      popFeedback('SHAKEN PERFECT! 🌀');
      const fr = el('feedbackFloat').getBoundingClientRect(), gb = el('pourGuide').getBoundingClientRect();
      check(fr.left >= gb.right - 1 || fr.bottom <= gb.top + 1 || fr.top >= gb.bottom - 1, 'cheer text clear of the guide bubble');
    }
    cup.layers = [{ liquid: order.layers[0].liquid, amount: order.layers[0].amount - 0.08 }];
    updateChecklistAndHints();
    check(guide().includes('Mới!') && !guide().includes('GIAO LY') && el('tutPointer').style.display === 'block'
      && document.querySelector(`.liquid-btn[data-liquid="${order.layers[1].liquid}"]`) !== null, 'second layer guided after a short first one');
    cup.layers = structuredClone(order.layers);
    for (let i = 0; i < order.ice; i++) addTopping('ice');
    order.toppings.forEach(t => addTopping(t));
    serveDrink();
    check(profile.tutorials.layer === true, 'serving marks the layered note as learned');
    dayState.index = 0;
    loadNextCustomer();
    check(order.recipe.id === 'boba_milk' && !order.isMystery && !order.isCritic && !order.isCustomMix, 'regular boba order');
    cup.layers = [{ liquid: 'milk', amount: consumeLiquid('milk', 1) }];
    addTopping('ice');
    addTopping('ice');
    updateChecklistAndHints();
    const bobaTray = document.querySelector('.top-btn[data-top="boba"]').getBoundingClientRect();
    const handX = el('gameFrame').getBoundingClientRect().left + parseFloat(el('tutPointer').style.left) * currentFrameScale;
    check(shown('tutPointer') && handX > bobaTray.left && handX < bobaTray.right, 'hand points to boba');
    addTopping('boba');
    const starsBeforeBoba = profile.stars;
    click('btnServe');
    check(saved().stars === starsBeforeBoba + 3 && saved().toppingStock.boba === 2, 'three-star boba milk');
    resetCurrentCup();
    check(profile.toppingStock.boba === 2, 'served boba cannot be refunded');
    showStartScreen();

    // Unlock glow from the opening day until first use
    profile.day = 2; profile.tutorials.u_shop = false;
    click('btnStartPlay');
    check(el('btnShop').classList.contains('just-unlocked'), 'new shop glows');
    click('btnShop');
    check(!el('btnShop').classList.contains('just-unlocked') && profile.tutorials.u_shop === true, 'glow clears after use');
    closeAllModals();
    showStartScreen();

    // Old saves skip tutorials and glows they are past; a day-2 save keeps them
    const vet = SaveManager.migrateAndSanitize({ day: 12 }).tutorials;
    const fresh = SaveManager.migrateAndSanitize({ day: 2 }).tutorials;
    check(vet.layer && vet.custom && vet.u_shop && vet.u_challenges, 'veteran save skips onboarding');
    check(!fresh.layer && !fresh.u_shop && !fresh.u_endless, 'day 2 save keeps onboarding');

    testRestockCoaches();
    testRentReport();
    testCopyPolish();
    testDailyHot();
    testFriendMoments();
    testProjectReport();
    await testLevelNotice();
    testSaveWarning();
    testComeback();
    await testCoachA();
    await testCoachB();
    await testShiftGuides();
    await testPace();
    window.paceV2 = false;
    testPourCue();
    testShakeCue();
    testOpening();
  }

  function bubbleVisible(id) {
    const bubble = el('coachBubble');
    const mark = CoachGuide.MARKS.find(m => m.id === id);
    const icon = el('coachIcon');
    const r = bubble.getBoundingClientRect();
    const frame = el('gameFrame').getBoundingClientRect();
    return !bubble.hidden && bubble.dataset.coachId === id && getComputedStyle(bubble).visibility !== 'hidden'
      && icon.textContent === mark.icon && el('coachText').textContent === t(mark.textKey)
      && icon.offsetWidth > 0 && icon.getBoundingClientRect().right <= el('coachText').getBoundingClientRect().left
      && r.left >= frame.left && r.right <= frame.right && r.top >= frame.top && r.bottom <= frame.bottom;
  }

  function testRestockCoaches() {
    check(CoachGuide.MARKS.every(m => typeof m.icon === 'string' && m.icon.trim()), 'all coach marks have icons');
    // One-tap restock, Day 4 forecast gate, coach marks, compact restock rules & 0-coin edge case (hd-core)
    profile.needsRestock = true; profile.coins = 44; profile.liquidBatches = {};
    profile.tutorials.restock = false;
    profile.tutorials.c_quick_restock = false;
    profile.tutorials.c_forecast = false;
    profile.tutorials.c_budget_slider = false;
    openRestockModal(2);
    el('restockModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
    CoachGuide.positionCoach();
    check(el('btnForecast').hidden, 'day 2 hides forecast button');
    showForecast();
    check(!el('forecastModal').classList.contains('open') && el('restockModal').classList.contains('open'), 'day 2 blocks showForecast');
    check(bubbleVisible('quick_restock') && el('coachIcon').textContent === '⚡'
      && el('btnQuickRestock').classList.contains('coach-target'), 'day 2 shows quick_restock coach');
    check(reachable('btnQuickRestock') && reachable('btnConfirmOpenDay')
      && !el('restockModal').querySelector('.modal-box').scrollTop, 'day 2 restock keeps quick restock and open button reachable without scrolling');
    check(!!el('btnQuickRestock') && !el('restockList').querySelector('.mkt-card'), 'quick restock, no marketing at 44 coins');
    const before = profile.coins;
    el('btnQuickRestock').click();
    const quickCost = getRestockDraftSummary().totalCost;
    check(quickCost > 0 && profile.coins === before && pendingRestockCost === 0, 'quick restock fills draft cart without spending yet');
    check(!el('btnResetRestockDraft').hidden && !el('btnConfirmOpenDay').disabled, 'draft enables reset and open button');
    check(profile.tutorials.c_quick_restock === true && saved().tutorials.c_quick_restock === true, 'clicking quick restock marks coach seen');
    el('restockModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
    CoachGuide.positionCoach();
    const manual = () => el('restockList').querySelector('details');
    const rules = () => el('restockTutBox').querySelector('.restock-tut-line').textContent;
    check(el('coachBubble').hidden && !profile.tutorials.c_restock_shop && reachable('btnConfirmOpenDay')
      && !el('restockModal').querySelector('.modal-box').scrollTop, 'day 2 ready to open without scrolling or shop coach');
    check(!manual().open && manual().querySelector('summary').textContent === t('stock.manual')
      && el('restockTutBox').hidden && el('btnRestockHelp').getAttribute('aria-expanded') === 'false',
      'day 2 rules stay behind ? and manual list is collapsed');
    check(!el('restockList').querySelector('.restock-draft-hint'), 'no draft hint sentence (p18)');
    click('btnRestockHelp');
    check(!el('restockTutBox').hidden && rules() === t('stock.summary') && el('btnRestockHelp').getAttribute('aria-expanded') === 'true',
      '? opens the stock rules');
    click('btnRestockHelp');
    check(el('restockTutBox').hidden, '? closes the stock rules');

    // Stepper +/- and reset tests (draft-only until confirming open day)
    el('btnResetRestockDraft').click();
    check(getRestockDraftSummary().totalCost === 0 && el('btnResetRestockDraft').hidden, 'reset clears draft cart');
    const clickStep = (kind, id, dir) => el('restockList')
      .querySelector(`[data-restock-kind="${kind}"][data-restock-id="${id}"][data-restock-dir="${dir}"]`).click();
    manual().querySelector('summary').click();
    clickStep('liquid', 'coffee', 1);
    check(manual().open, 'manual list stays open after editing');
    check(getDraftLiquidQty('coffee') === 2 && getRestockDraftSummary().totalCost === 7 && profile.coins === before,
      'liquid + adds 2 cups (7 coins) in draft only');
    clickStep('topping', 'boba', 1);
    check(getDraftToppingQty('boba') === 1 && getRestockDraftSummary().totalCost === 9 && profile.coins === before,
      'topping + adds 1 portion (2 coins) in draft only');
    clickStep('topping', 'boba', -1);
    clickStep('liquid', 'coffee', -1);
    check(getRestockDraftSummary().totalCost === 0 && getDraftLiquidQty('coffee') === 0 && getDraftToppingQty('boba') === 0,
      'stepper - removes items back to zero');

    // Over-budget after visiting upgrade shop blocks opening until trimmed
    clickStep('liquid', 'coffee', 1);
    profile.coins = 3;
    openRestockModal(2);
    check(!el('restockOverBudget').hidden && el('btnConfirmOpenDay').disabled, 'over-budget cart warns and disables open');
    el('btnResetRestockDraft').click();
    check(el('restockOverBudget').hidden, 'reset clears over-budget warning');

    profile.coins = 500;
    openRestockModal(2);
    check(el('coachBubble').hidden, 'reopening day 2 restock shows no bubble');
    check(!el('restockList').querySelector('.mkt-card') && !el('restockList').querySelector('.restock-locked-note')
      && !el('restockList').textContent.includes('Quảng bá mở từ Ngày 8')
      && !el('restockList').textContent.includes('Bánh ngọt mở bán từ Ngày 7'), 'day 2 compact restock hides locked note');

    // Days 4-5 stay compact for v2; Day 6 restores full restock without forecast; Day 8 opens forecast with coach
    for (const d of [4, 5]) {
      openRestockModal(d);
      el('restockModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
      CoachGuide.positionCoach();
      check(!!manual() && !manual().open && el('restockTutBox').hidden && el('btnForecast').hidden
        && !el('restockList').querySelector('.restock-locked-note'), `day ${d} stays compact without locked note or forecast`);
      check(reachable('btnQuickRestock') && reachable('btnConfirmOpenDay')
        && !el('restockModal').querySelector('.modal-box').scrollTop, `day ${d} compact restock keeps quick fill and open reachable without scrolling`);
      showForecast();
      check(!el('forecastModal').classList.contains('open') && el('restockModal').classList.contains('open'), `day ${d} still blocks showForecast`);
    }
    openRestockModal(6);
    el('restockModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
    CoachGuide.positionCoach();
    check(!manual() && el('restockTutBox').hidden && el('btnForecast').hidden, 'day 6 restores full restock without forecast');
    check(!el('restockList').querySelector('.mkt-card') && el('restockList').textContent.includes('Quảng bá mở từ Ngày 8')
      && el('restockList').textContent.includes('Bánh ngọt mở bán từ Ngày 7'), 'day 6 restock waits for promotions and pastries');
    showForecast();
    check(!el('forecastModal').classList.contains('open') && el('restockModal').classList.contains('open'), 'day 6 still blocks showForecast');
    const openDay = el('btnConfirmOpenDay');
    const sheet = openDay.closest('.modal-box');
    const gap = sheet.getBoundingClientRect().bottom - openDay.getBoundingClientRect().bottom;
    const scale = sheet.getBoundingClientRect().height / sheet.offsetHeight;
    check(getComputedStyle(openDay, '::after').boxShadow !== 'none'
      && gap <= (parseFloat(getComputedStyle(openDay).marginBottom) + sheet.clientTop + 1) * scale,
      'day 6 sticky backing covers the gap below Open Day: ' + gap);
    openRestockModal(8);
    el('restockModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
    CoachGuide.positionCoach();
    check(!el('btnForecast').hidden && bubbleVisible('forecast') && el('coachIcon').textContent === '📊'
      && el('btnForecast').classList.contains('coach-target'), 'day 8 shows forecast button and coach');
    check(reachable('btnConfirmOpenDay'), 'forecast coach never covers open button');
    click('btnForecast');
    check(el('forecastModal').classList.contains('open') && profile.tutorials.c_forecast === true, 'forecast opens and marks forecast coach seen');
    check(bubbleVisible('budget_slider')
      && el('stockBudget').classList.contains('coach-target'), 'forecast modal shows budget_slider coach');
    check(keyPrevented('Escape') && el('coachBubble').hidden && el('forecastModal').classList.contains('open')
      && profile.tutorials.c_budget_slider === true, 'Esc dismisses coach without closing forecast modal');
    click('btnCancelPlan');

    // Legacy save on Day 2: forecast visible, no coach bubble, journal with all 9 tabs & exchange open
    const keepV2 = profile;
    profile = SaveManager.migrateAndSanitize({ day: 2, coins: 44, needsRestock: true, liquidBatches: {} });
    openRestockModal(2);
    check(!manual() && !el('btnForecast').hidden && el('coachBubble').hidden, 'legacy day 2 sees forecast and no coach');
    closeAllModals();
    openJournal('week');
    check([...document.querySelectorAll('#journalModal [data-journal]')].every(b => !b.hidden), 'legacy journal keeps all 9 tabs');
    closeAllModals();
    openQuestsModal('daily');
    check(!document.querySelector('[data-quest-tab="daily"]').hidden && !!el('btnExchangeTicket'), 'legacy keeps daily tab and ticket exchange');
    closeAllModals();
    profile = keepV2;

    // Edge case: 0 coins and empty stock must not show "Kho đủ"
    profile.coins = 0; profile.liquidBatches = { coffee: [], milk: [], matcha: [] };
    profile.toppingStock = { boba: 0, cream: 0, berry: 0, citrus: 0 };
    openRestockModal(2);
    check(!el('restockModal').textContent.includes('Kho đủ') && !el('restockModal').textContent.includes('Ví chưa đủ'),
      'zero coins and empty stock prints no quick-restock note');
    profile.coins = 500;
    openRestockModal(8);
    check(el('restockList').querySelectorAll('.mkt-card').length === MARKETING_PACKS.length, 'marketing shown when affordable');
    profile.liquidBatches = {}; profile.toppingStock = { boba: 0, cream: 0, berry: 0, citrus: 0 }; profile.coins = 60;
    pendingRestockCost = 0;
    openRestockModal(3);
    check(!manual().open && reachable('btnQuickRestock') && reachable('btnConfirmOpenDay'), 'day 3 compact restock');
    el('btnQuickRestock').click();
    check(getRestockDraftSummary().remainingCoins >= getDailyRent(3), 'quick restock keeps the day 3 rent');
    closeAllModals();
    testRestockLabels();
    testShopGear();
    showStartScreen();
  }

  // hd-coach-a: start screen, day report, restock extras, shop tabs/items & quests coaches
  async function testCoachA() {
    const settleCoach = (modalId) => {
      if (modalId) el(modalId)?.querySelector('.modal-box')?.getAnimations().forEach(a => a.finish());
      CoachGuide.positionCoach();
    };

    // 1. Start screen: Day 1 has no coach; Day 2 shows checkin without settings coach, keeping Play reachable
    profile = SaveManager.reset();
    showStartScreen();
    check(el('coachBubble').hidden && !profile.tutorials.c_settings, 'day 1 start screen shows no coach');
    profile.day = 2;
    showStartScreen();
    settleCoach();
    check(el('coachBubble').hidden && el('startToday').hidden && reachable('btnStartPlay'), 'day 2 start screen hides daily card and coach');
    profile.day = 5;
    showStartScreen();
    settleCoach();
    // p18: the check-in button explains itself, so Day 5 opens with no coach at all.
    check(el('coachBubble').hidden && reachable('btnStartPlay'), 'day 5 start screen shows no checkin coach');
    el('btnStartCheckin').click();
    settleCoach();
    check(el('coachBubble').hidden && !profile.tutorials.c_settings && reachable('btnStartPlay'), 'checkin ends without settings coach');
    click('btnStartSettings');
    settleCoach('settingsModal');
    check(el('settingsModal').classList.contains('open')
      && bubbleVisible('backup') && el('btnExportSave').classList.contains('coach-target'),
      'opening settings still shows backup coach');
    closeAllModals();

    // 2. End of Day 1 report: shop coach on #btnDayOpenShop, next-day button reachable compact & expanded
    profile = SaveManager.reset();
    showStartScreen();
    click('btnStartPlay');
    dayState.servedCount = 4;
    dayState.earnedSales = 90;
    dayState.starsSum = 12;
    dayState.reviews = Array.from({ length: 4 }, () => ({ stars: 3, walkout: false }));
    finishDay();
    settleCoach('dayModal');
    check(el('coachBubble').hidden && reachable('btnStartNextDay'), 'day 1 report shows no shop coach (p18)');
    el('dayDetails').querySelector('summary').click();
    settleCoach('dayModal');
    check(reachable('btnStartNextDay'), 'expanded day 1 report still keeps next-day button reachable');
    click('btnDayOpenShop');
    check(el('shopModal').classList.contains('open') && el('coachBubble').hidden, 'report shop button opens flavors tab');

    // 3. Shop tabs (equipment, decors, branches) each show their coach on first visit and dismiss on tap
    const equipTab = document.querySelector('.shop-tab[data-shop-tab="equipment"]');
    const decorTab = document.querySelector('.shop-tab[data-shop-tab="decors"]');
    const branchTab = document.querySelector('.shop-tab[data-shop-tab="branches"]');
    const visibleTabs = () => [...document.querySelectorAll('[data-shop-tab]')]
      .filter(tab => tab.getClientRects().length).map(tab => tab.dataset.shopTab).join(',');
    check(visibleTabs() === 'ingredients', 'day 2 shows flavors only');
    profile.day = 3;
    openShopModal('ingredients');
    check(visibleTabs() === 'ingredients,equipment', 'day 3 adds gear');
    equipTab.click();
    settleCoach('shopModal');
    check(bubbleVisible('shop_equipment') && equipTab.classList.contains('coach-target'), 'first equipment tab visit shows coach');
    equipTab.click();
    check(profile.tutorials.c_shop_equipment === true && el('coachBubble').hidden, 'clicking equipment tab dismisses coach');
    profile.day = 4;
    openShopModal('ingredients');
    check(visibleTabs() === 'ingredients,equipment,decors', 'day 4 adds decor');
    decorTab.click();
    settleCoach('shopModal');
    check(el('coachBubble').hidden, 'decors tab needs no coach (p18)');
    profile.day = 5;
    openShopModal('ingredients');
    check(visibleTabs() === 'ingredients,equipment,decors,branches', 'day 5 shows all shop tabs');
    branchTab.click();
    settleCoach('shopModal');
    check(el('coachBubble').hidden, 'branches tab needs no coach (p18)');

    // 4. Shop unlock items: helper (Day 10), skins (Day 12), studio (Day 14)
    profile.day = 10; profile.coins = 1000;
    openShopModal('equipment');
    settleCoach('shopModal');
    const helperRow = el('shopList').querySelector('[data-equip-id="helper"]');
    check(!!helperRow && bubbleVisible('helper') && helperRow.classList.contains('coach-target'), 'day 10 equipment shows helper coach');
    helperRow.click();
    check(profile.tutorials.c_helper === true && el('coachBubble').hidden, 'clicking helper dismisses coach');

    profile.day = 12;
    openShopModal('decors');
    settleCoach('shopModal');
    const skinsHdr = el('shopList').querySelector('.shop-skins-hdr');
    check(!!skinsHdr && bubbleVisible('skins') && skinsHdr.classList.contains('coach-target'), 'day 12 decors shows skins coach');
    click('btnCoachOk');
    check(profile.tutorials.c_skins === true && el('coachBubble').hidden, 'dismissing skins coach');

    profile.day = 14;
    openShopModal('decors');
    settleCoach('shopModal');
    const studioTabs = el('shopList').querySelector('.studio-slot-tabs');
    check(!!studioTabs && bubbleVisible('studio') && studioTabs.classList.contains('coach-target'), 'day 14 decors shows studio coach');
    studioTabs.querySelector('.studio-slot-btn').click();
    check(profile.tutorials.c_studio === true && el('coachBubble').hidden, 'clicking studio slot dismisses studio coach');
    closeAllModals();

    // 5. Restock extras: repair (<70%), snacks (Day 7), marketing (Day 8 when affordable)
    profile.tutorials.c_quick_restock = true;
    profile.tutorials.c_forecast = true;
    profile.tutorials.c_restock_shop = true;
    profile.needsRestock = true;
    profile.machineDurability = 50;
    profile.coins = 200;
    openRestockModal(6);
    settleCoach('restockModal');
    const repairBtn = document.querySelector('#restockMaintBox .shop-buy');
    check(!!repairBtn && bubbleVisible('repair') && repairBtn.classList.contains('coach-target')
      && reachable('btnConfirmOpenDay'), 'worn machine shows repair coach');
    repairBtn.click();
    check(profile.tutorials.c_repair === true && profile.machineDurability === 100 && el('coachBubble').hidden,
      'clicking repair fixes machine and dismisses repair coach');

    openRestockModal(7);
    settleCoach('restockModal');
    const snackHdr = el('restockList').querySelector('.restock-snacks-hdr');
    check(!!snackHdr && bubbleVisible('snacks') && snackHdr.classList.contains('coach-target')
      && reachable('btnConfirmOpenDay'), 'day 7 restock shows snacks coach without covering open button');
    click('btnCoachOk');
    check(profile.tutorials.c_snacks === true && el('coachBubble').hidden, 'dismissing snacks coach');

    profile.coins = 20;
    openRestockModal(8);
    check(!el('restockList').querySelector('.mkt-card') && el('coachBubble').hidden, 'day 8 hides marketing coach when coins < 45');
    profile.coins = 200;
    openRestockModal(8);
    settleCoach('restockModal');
    const mktCard = el('restockList').querySelector('.marketing-grid .mkt-card:nth-child(2)');
    check(!!mktCard && bubbleVisible('marketing') && mktCard.classList.contains('coach-target')
      && reachable('btnConfirmOpenDay'), 'day 8 shows marketing coach when affordable');
    mktCard.click();
    check(profile.tutorials.c_marketing === true && el('coachBubble').hidden, 'clicking marketing card dismisses coach');
    closeAllModals();

    // 6. Quests: daily_tab (Day 2) and exchange (Day 14 Studio open + affordable)
    profile.day = 2; profile.dailyMeta = dailyMeta.clean();
    openQuestsModal('shift');
    settleCoach('questsModal');
    check(el('coachBubble').hidden, 'day 2 quests shows no daily_tab coach (p18)');

    profile.day = 14; profile.coins = 1000;
    openQuestsModal('daily');
    settleCoach('questsModal');
    const exBtn = el('btnExchangeTicket');
    check(!!exBtn && bubbleVisible('exchange') && exBtn.classList.contains('coach-target'), 'studio unlock shows exchange coach');
    exBtn.click();
    settleCoach('questsModal');
    check(profile.tutorials.c_exchange === true && bubbleVisible('daily_challenge')
      && el('btnDailyChallenge').classList.contains('coach-target'), 'clicking exchange dismisses coach and queues daily_challenge');
    closeAllModals();
    showStartScreen();
  }

  // hd-coach-b: recipes, journal, modes, settings & mid-shift HUD coaches + patience pause + sandbox isolation
  async function testCoachB() {
    const settleCoach = (modalId) => {
      if (modalId) el(modalId)?.querySelector('.modal-box')?.getAnimations().forEach(a => a.finish());
      CoachGuide.positionCoach();
    };
    const seenMechanics = () => {
      MECHANIC_TUTORIAL_KEYS.forEach(k => { profile.tutorials[k] = true; });
      profile.tutorials.outOfStock = true;
    };
    const xpAt = lv => { let s = 0; for (let i = 1; i < lv; i++) s += baristaXp.xpForLevel(i); return s; };

    // 1. Mid-shift HUD coaches: never on Day 1; Day 2 shows quests & pauses patience without accumulated deduction
    profile = SaveManager.reset();
    showStartScreen();
    click('btnStartPlay');
    check(dayState.day === 1 && el('coachBubble').hidden, 'day 1 shift never shows HUD coach');
    showStartScreen();

    profile = SaveManager.reset();
    profile.day = 2; profile.needsRestock = true;
    profile.coins = 60;
    profile.liquidBatches = {};
    seenMechanics();
    showStartScreen();
    click('btnStartPlay');
    settleCoach('restockModal');
    check(reachable('btnQuickRestock'), 'day 2 suggested cart is ready');
    click('btnQuickRestock');
    const cost = getRestockDraftSummary().totalCost;
    check(cost > 0 && profile.coins === 60 && reachable('btnConfirmOpenDay'), 'day 2 first tap only fills cart');
    click('btnConfirmOpenDay');
    check(dayState.active && dayState.day === 2 && profile.coins === 60 - cost, 'second tap pays and starts day 2');
    settleCoach();
    check(el('coachBubble').hidden && reachable('btnServe'), 'day 2 shift starts with no HUD coach (p18)');

    // Only on the first customer of the shift
    profile = SaveManager.reset();
    profile.day = 2; profile.needsRestock = false;
    seenMechanics();
    profile.tutorials.c_quests = true;
    profile.tutorials.c_shop = false;
    guidedTutorialActive = true; // Hand active on customer 0 suppresses HUD coach
    startDay(2);
    check(shown('tutPointer') && el('coachBubble').hidden, 'HUD coach never appears alongside tutPointer hand');
    guidedTutorialActive = false;
    dayState.index = 1;
    loadNextCustomer();
    check(!shown('tutPointer') && el('coachBubble').hidden, 'HUD coach does not appear on 2nd customer');

    // Day 3 shows recipes HUD coach; Day 4 shows shop HUD coach if still unseen
    profile = SaveManager.reset();
    profile.day = 3; profile.needsRestock = false;
    seenMechanics();
    profile.tutorials.c_quests = true;
    startDay(3);
    settleCoach();
    check(el('coachBubble').hidden && reachable('btnServe'), 'day 3 shift starts with no recipes coach (p18)');

    // Lv.15 swap_goal HUD coach when a journey goal is pinned
    profile = SaveManager.reset();
    profile.day = 4; profile.needsRestock = false;
    profile.baristaXp = xpAt(15);
    journey.choose(profile, 'good', false);
    seenMechanics();
    profile.tutorials.c_quests = true;
    profile.tutorials.c_recipes = true;
    profile.tutorials.c_shop = true;
    startDay(4);
    settleCoach();
    check(bubbleVisible('swap_goal') && el('btnSwapGoal').classList.contains('coach-target')
      && !shown('tutPointer') && reachable('btnServe'), 'Lv.15 pinned goal shows swap_goal HUD coach');
    const pat0 = order.patience;
    tick(lastTs + 5000);
    check(order.patience === pat0, 'customer patience pauses while HUD coach bubble is open');
    document.body.click();
    check(profile.tutorials.c_swap_goal === true && el('coachBubble').hidden, 'any click dismisses HUD coach');
    tick(lastTs + 100);
    check(Math.abs(order.patience - (pat0 - 0.1)) < 1e-6, 'dismissing HUD coach resets lastTs without accumulated decay');
    click('btnSettings');
    closeAllModals();
    restoreUnderlyingModal();
    check(el('coachBubble').hidden, 'at most one HUD coach per shift');
    profile.tutorials.c_swap_goal = false;
    startDay(4);
    settleCoach();
    check(bubbleVisible('swap_goal'), 'swap_goal coach shows again while unseen');
    await delay(5100);
    check(profile.tutorials.c_swap_goal === true && el('coachBubble').hidden, 'HUD coach expires after five seconds');
    profile.tutorials.c_swap_goal = false;
    startDay(4);
    settleCoach();
    click('btnSwapGoal');
    check(profile.tutorials.c_swap_goal === true && el('coachBubble').hidden, 'clicking swap_goal dismisses coach');

    // 2. Modes & Start coaches: Day 3 modes + practice, Day 6 endless, Day 9 challenges + daily_challenge
    profile = SaveManager.reset();
    profile.day = 3;
    profile.tutorials.c_checkin = true;
    showStartScreen();
    settleCoach();
    check(el('coachBubble').hidden && reachable('btnStartPlay'), 'day 3 start screen shows no modes coach (p18)');
    click('btnModes');
    settleCoach('modesModal');
    check(el('coachBubble').hidden, 'modes modal shows no practice coach (p18)');
    closeAllModals();

    profile.day = 6;
    showStartScreen();
    click('btnModes');
    settleCoach('modesModal');
    check(el('coachBubble').hidden, 'day 6 modes modal shows no endless coach (p18)');
    closeAllModals();

    profile.day = 12;
    profile.tutorials.c_journal = true;
    showStartScreen();
    settleCoach();
    check(bubbleVisible('daily_challenge') && el('btnStartDailyChallenge').classList.contains('coach-target')
      && reachable('btnStartPlay'), 'day 12 start screen shows daily_challenge coach');
    click('btnCoachOk');
    check(profile.tutorials.c_daily_challenge === true && el('coachBubble').hidden, 'dismissing daily_challenge coach');
    click('btnModes');
    settleCoach('modesModal');
    check(bubbleVisible('challenges') && el('btnStartChallenges').classList.contains('coach-target'), 'day 12 modes modal shows challenges coach');
    click('btnCoachOk');
    check(profile.tutorials.c_challenges === true && el('coachBubble').hidden, 'dismissing challenges coach');
    closeAllModals();

    // 3. Recipe book coaches: practice_book (Day 3), rnd (Day 6), gift (10 hearts)
    profile = SaveManager.reset();
    profile.day = 3; profile.needsRestock = false;
    seenMechanics();
    profile.tutorials.c_quests = true; profile.tutorials.c_recipes = true; profile.tutorials.c_shop = true;
    startDay(3);
    openRecipesModal('recipes');
    settleCoach('recipesModal');
    check(bubbleVisible('practice_book') && document.querySelector('.practice-small').classList.contains('coach-target'),
      'day 3 recipe book shows practice_book coach');
    click('btnCoachOk');
    check(profile.tutorials.c_practice_book === true && el('coachBubble').hidden, 'dismissing practice_book coach');

    profile.day = 6;
    openRecipesModal('recipes');
    settleCoach('recipesModal');
    const rndTab = document.querySelector('.shop-tab[data-book-tab="rnd"]');
    check(bubbleVisible('rnd') && rndTab.classList.contains('coach-target'), 'day 6 recipe book shows rnd coach');
    rndTab.click();
    check(profile.tutorials.c_rnd === true && el('coachBubble').hidden, 'clicking R&D tab dismisses rnd coach');

    profile.hearts.cat = 10; profile.coins = 200;
    openRecipesModal('customers');
    settleCoach('recipesModal');
    const giftBtn = el('recipesList').querySelector('[data-gift-cust="cat"]');
    check(!!giftBtn && bubbleVisible('gift') && giftBtn.classList.contains('coach-target'), '10 hearts shows gift coach in customers tab');
    giftBtn.click();
    check(profile.tutorials.c_gift === true && el('coachBubble').hidden, 'clicking gift dismisses gift coach');
    closeAllModals();

    // 4. Journal coaches: journal (start), themes, invite, journey_tab (Lv.15), workshop_tab (Lv.20), projects_tab (Lv.25), tales_tab (50 hearts)
    profile = SaveManager.reset();
    profile.day = 7; profile.coins = 200;
    profile.tutorials.c_checkin = true; profile.tutorials.c_modes = true;
    showStartScreen();
    settleCoach();
    check(el('coachBubble').hidden && reachable('btnStartPlay'), 'day 7 start screen shows no journal coach (p18)');
    click('btnStartJournal');
    settleCoach('journalModal');
    check(el('coachBubble').hidden, 'journal opens with no themes coach (p18)');
    document.querySelector('[data-journal="themes"]').click();

    document.querySelector('[data-journal="cards"]').click();
    settleCoach('journalModal');
    const invBtn = el('journalContent').querySelector('[data-invite]');
    check(!!invBtn && bubbleVisible('invite') && invBtn.classList.contains('coach-target'), 'affordable invite shows invite coach');
    invBtn.click();
    check(profile.tutorials.c_invite === true && el('coachBubble').hidden, 'clicking invite dismisses invite coach');

    profile.baristaXp = xpAt(15);
    renderJournal('week');
    settleCoach('journalModal');
    check(bubbleVisible('journey_tab') && document.querySelector('[data-journal="journey"]').classList.contains('coach-target'),
      'Lv.15 journal shows journey_tab coach');
    document.querySelector('[data-journal="journey"]').click();
    check(profile.tutorials.c_journey_tab === true && el('coachBubble').hidden, 'clicking journey tab dismisses coach');

    profile.baristaXp = xpAt(20);
    renderJournal('week');
    settleCoach('journalModal');
    check(bubbleVisible('workshop_tab') && document.querySelector('[data-journal="workshop"]').classList.contains('coach-target'),
      'Lv.20 journal shows workshop_tab coach');
    document.querySelector('[data-journal="workshop"]').click();
    check(profile.tutorials.c_workshop_tab === true && el('coachBubble').hidden, 'clicking workshop tab dismisses coach');

    profile.baristaXp = xpAt(25);
    renderJournal('week');
    settleCoach('journalModal');
    check(bubbleVisible('projects_tab') && document.querySelector('[data-journal="projects"]').classList.contains('coach-target'),
      'Lv.25 journal shows projects_tab coach');
    document.querySelector('[data-journal="projects"]').click();
    check(profile.tutorials.c_projects_tab === true && el('coachBubble').hidden, 'clicking projects tab dismisses coach');

    profile.hearts.cat = 50;
    renderJournal('week');
    settleCoach('journalModal');
    check(bubbleVisible('tales_tab') && document.querySelector('[data-journal="tales"]').classList.contains('coach-target'),
      '50 hearts journal shows tales_tab coach');
    document.querySelector('[data-journal="tales"]').click();
    check(profile.tutorials.c_tales_tab === true && el('coachBubble').hidden, 'clicking tales tab dismisses coach');
    closeAllModals();

    // 5. Settings backup coach: hidden on Day 1, shown on Day 2+
    profile = SaveManager.reset();
    profile.day = 1;
    openSettingsModal();
    settleCoach('settingsModal');
    const settingsClose = el('settingsModal').querySelector('[data-close-modal]');
    const closeRect = settingsClose.getBoundingClientRect();
    check(reachable('btnBackToTitle') && closeRect.bottom <= innerHeight
      && document.elementFromPoint(closeRect.x + closeRect.width / 2, closeRect.bottom - 4) === settingsClose,
      'settings footer reachable immediately');
    check(!el('saveBackupDetails').open, 'day 1 settings collapses backup details');
    check(!el('settingsModal').textContent.includes('v9') && !el('settingsModal').textContent.includes('Storage'),
      'settings hides technical save info');
    check(el('coachBubble').hidden, 'day 1 settings shows no backup coach');
    closeAllModals();
    profile.day = 2;
    openSettingsModal();
    settleCoach('settingsModal');
    check(el('saveBackupDetails').open, 'backup coach auto-opens backup details');
    const exportLabel = document.createRange();
    exportLabel.selectNodeContents(el('btnExportSave'));
    const labelRects = [...exportLabel.getClientRects()];
    check(labelRects.length > 0 && Math.max(...labelRects.map(r => r.top)) < Math.min(...labelRects.map(r => r.bottom)),
      'export label fits one line');
    check(bubbleVisible('backup') && el('btnExportSave').classList.contains('coach-target'), 'day 2 settings shows backup coach');
    click('btnCoachOk');
    check(profile.tutorials.c_backup === true && el('coachBubble').hidden, 'dismissing backup coach');
    closeAllModals();
    openSettingsModal();
    check(!el('saveBackupDetails').open, 'settings keeps backup collapsed after coach dismissed');
    closeAllModals();

    // 6. Sandbox isolation: no non-modes coach in Practice/Endless/Challenge/Workshop; dismissing in Practice never writes save
    const storageKey = 'boba_paws_barista_save_v3';
    profile = SaveManager.reset();
    profile.day = 12; profile.baristaXp = xpAt(25);
    saveProfile(true);
    const saveBeforePractice = localStorage.getItem(storageKey);
    startPractice(RECIPES[0]);
    check(gameMode === 'practice' && el('coachBubble').hidden, 'practice shows no HUD coach');
    openSettingsModal();
    check(el('coachBubble').hidden, 'practice suppresses settings backup coach');
    closeAllModals();
    // Modes scope is the only scope allowed in sandbox, and clicking OK in Practice must not touch localStorage
    el('modesModal').classList.add('open');
    CoachGuide.syncCoach('modes', { day: profile.day });
    settleCoach('modesModal');
    check(bubbleVisible('challenges'), 'modes coach allowed when modes modal opened');
    click('btnCoachOk');
    check(profile.tutorials.c_challenges === true && localStorage.getItem(storageKey) === saveBeforePractice,
      'dismissing coach in practice never writes save');
    closeAllModals();

    startEndlessMode();
    check(gameMode === 'endless' && el('coachBubble').hidden, 'endless shows no HUD coach');
    openSettingsModal();
    check(el('coachBubble').hidden, 'endless suppresses settings coach');
    closeAllModals();

    startChallenge(1);
    check(gameMode === 'challenge' && el('coachBubble').hidden, 'challenge shows no HUD coach');
    openSettingsModal();
    check(el('coachBubble').hidden, 'challenge suppresses settings coach');
    closeAllModals();

    showStartScreen();
  }

  // First encounters during a shift.
  function checkSidePointer(targetId) {
    const hand = el('tutPointer').getBoundingClientRect();
    const serve = el('btnServe').getBoundingClientRect();
    const frame = el('gameFrame').getBoundingClientRect();
    check(hand.width > 0 && hand.height > 0 && el('tutPointer').classList.contains('point-right')
      && hand.left >= frame.left && hand.right <= frame.right
      && hand.top >= frame.top && hand.bottom <= frame.bottom
      && (hand.right <= serve.left || hand.left >= serve.right || hand.bottom <= serve.top || hand.top >= serve.bottom),
      targetId + ' hand stays inside frame and clear of serve');
  }

  async function testShiftGuides() {
    const guideEl = () => el('pourGuide');
    const guideNews = () => guideEl().querySelector('.guide-news')?.textContent || '';
    const handOff = () => el('tutPointer').style.display === 'none';
    const pointsAt = (target, key) => {
      const rect = target.getBoundingClientRect(), frame = el('gameFrame').getBoundingClientRect();
      const hand = el('tutPointer'), sc = currentFrameScale || 1;
      const x = frame.left + parseFloat(hand.style.left) * sc;
      const y = frame.top + parseFloat(hand.style.top) * sc;
      return !handOff() && el('tutActionTag').textContent === t(key)
        && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
        && !guideNews() && guideEl().hidden && el('coachBubble').hidden;
    };
    const trashGlow = () => el('btnTrash').classList.contains('need-trash');
    const wrongChip = () => el('orderChecklist').querySelector('.chip-short');
    const prepCareerDay = (day, opts = {}) => {
      showStartScreen();
      profile = SaveManager.reset();
      profile.day = day;
      profile.needsRestock = false;
      profile.coins = 500;
      MECHANIC_TUTORIAL_KEYS.forEach(k => { profile.tutorials[k] = true; });
      profile.tutorials.outOfStock = true;
      ['quests', 'recipes', 'shop', 'swap_goal'].forEach(id => { profile.tutorials['c_' + id] = true; });
      if (opts.liquids) {
        profile.ownedLiquids = [...opts.liquids];
        opts.liquids.forEach(id => { profile.liquidBatches[id] = [{ amount: 8, daysLeft: 3 }]; });
      } else {
        ['coffee', 'milk', 'matcha'].forEach(id => { profile.liquidBatches[id] = [{ amount: 8, daysLeft: 3 }]; });
      }
      profile.toppingStock = { boba: 4, cream: 4, berry: 4, citrus: 4 };
      profile.snackStock = { croissant: 3, mochi: 2, macaron: 2 };
      profile.tutorials.pace = opts.legacy ? 'legacy' : 'v2';
      hideStartScreen();
      startDay(day);
    };

    // 1. Wait for the pastry step.
    prepCareerDay(7);
    order = makeSingleOrder(RECIPES[0], CUSTOMERS[0], false, false, 7, -1, { basic: true });
    order.snack = 'croissant';
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    renderOrderTicket();
    renderSnackTrayBar();
    updateChecklistAndHints();
    updateServeButton();
    check(handOff() && !guideNews(), 'pastry hand waits for liquid');
    const patSnack = order.patience;
    tick(lastTs + 200);
    check(order.patience < patSnack, 'in-shift guide never pauses customer patience');
    // Pour coffee + add ice (cup full & iced, missing snack) -> reminds snack before GIAO LY, no ready-pulse
    cup.layers = structuredClone(order.layers);
    updateChecklistAndHints();
    check(order.ice > 0 && handOff(), 'pastry hand waits for ice');
    for (let i = 0; i < order.ice; i++) addTopping('ice');
    updateChecklistAndHints();
    updateServeButton();
    order.needsShake = true;
    order.toppings = ['boba'];
    updateChecklistAndHints();
    check(handOff(), 'pastry hand waits for shake');
    cup.shakes = 3;
    updateChecklistAndHints();
    check(handOff(), 'pastry hand waits for topping');
    addTopping('boba');
    check(pointsAt(el('snackTrayBar').querySelector('.snack-btn.needed-hint'), 'pointer.snack')
      && !el('btnServe').classList.contains('ready-pulse'), 'hand points to pastry before serve');
    el('snackTrayBar').querySelector('.snack-btn.needed-hint').click();
    check(profile.tutorials.c_snack_tray === true && saved().tutorials.c_snack_tray === true
      && handOff() && !guideNews() && el('btnServe').classList.contains('ready-pulse'),
      'tapping pastry dismisses c_snack_tray and marks cup ready');
    // Second snack order -> no "✨ Mới!", and with guide hand active it still reminds pastry before serve
    cup = createEmptyCup();
    order = makeSingleOrder(RECIPES[0], CUSTOMERS[0], false, false, 7, -1, { basic: true });
    order.snack = 'mochi';
    dayState.queue[dayState.index] = order;
    renderSnackTrayBar();
    updateChecklistAndHints();
    check(!guideNews() && guideEl().hidden, 'second snack order does not repeat c_snack_tray');
    cup.layers = structuredClone(order.layers);
    for (let i = 0; i < order.ice; i++) addTopping('ice');
    updateChecklistAndHints();
    check(handOff(), 'second pastry does not trigger hand');
    guidedTutorialActive = true;
    updateChecklistAndHints();
    // p18: the hand points at the pastry, so the step text is kept but the bubble stays hidden.
    check(guideEl().textContent.includes('Mochi') && !guideEl().textContent.includes('GIAO LY')
      && !guideNews() && el('tutPointer').style.display === 'block' && guideEl().hidden, 'snack step reminder still works after c_snack_tray seen');
    guidedTutorialActive = false;

    // 2. Point at the needed tray tab.
    prepCareerDay(9, { liquids: ['coffee', 'milk', 'matcha', 'strawberry', 'mango', 'taro'] });
    liquidTrayPage = 0;
    renderDispensers();
    const taroRec = RECIPES.find(r => r.id === 'taro_boba');
    order = makeSingleOrder(taroRec, CUSTOMERS[0], false, false, 9, -1, { basic: true });
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    renderOrderTicket();
    updateChecklistAndHints();
    check(pointsAt(document.querySelector('#liquidTrayPager .tray-tab[data-tray-page="1"]'), 'pointer.switch'),
      'first Tray 2 liquid points at tab');
    document.querySelector('#liquidTrayPager .tray-tab[data-tray-page="1"]').click();
    check(liquidTrayPage === 1 && profile.tutorials.c_tray_pager === true
      && saved().tutorials.c_tray_pager === true && handOff() && !guideNews(),
      'switching to Tray 2 dismisses c_tray_pager and saves');
    document.querySelector('#liquidTrayPager .tray-tab[data-tray-page="0"]').click();
    check(handOff() && !guideNews(), 'returning to Tray 1 does not repeat c_tray_pager');

    // 3. Mystery rewards and hints share one row, including on the first visit.
    prepCareerDay(10);
    order = makeSingleOrder(RECIPES[0], CUSTOMERS[0], false, true, 10, -1, { basic: true });
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    renderOrderTicket();
    updateChecklistAndHints();
    const bar = () => el('orderChecklist').querySelector('.mystery-bar');
    const hint = () => bar().querySelector('.hint-reveal-btn');
    const fits = () => el('orderChecklist').scrollWidth <= el('orderChecklist').clientWidth + 1
      && el('orderChecklist').scrollHeight <= el('orderChecklist').clientHeight + 1;
    check(el('orderTitle').textContent === t('order.mystery') && guideEl().hidden && !guideNews()
      && el('coachBubble').hidden, 'mystery badge alone, no guide');
    check(el('orderQuote').textContent === order.recipe.riddle && el('orderQuote').clientHeight > 0
      && el('orderQuote').scrollHeight <= el('orderQuote').clientHeight + 1, 'full riddle visible');
    check(bar().firstElementChild.textContent === '🕵️ +15🪙' && hint().textContent.startsWith('💡 −5🪙')
      && fits(), 'career reward and paid hint fit');
    gameMode = 'endless';
    updateChecklistAndHints();
    check(bar().firstElementChild.textContent === '🕵️ +≈10🪙' && fits(), 'endless reward fits');
    gameMode = 'challenge';
    renderOrderTicket();
    updateChecklistAndHints();
    check(hint().disabled && hint().getAttribute('aria-label') === t('order.noHint')
      && !el('orderTicket').textContent.includes('🪙') && guideEl().hidden, 'challenge locks hints and hides coins');
    gameMode = 'career';
    renderOrderTicket();
    const liquid = order.layers[0].liquid;
    const batches = profile.liquidBatches[liquid];
    profile.liquidBatches[liquid] = [];
    updateChecklistAndHints();
    check(hint().disabled && hint().textContent === t('order.short') && !guideEl().hidden && fits(),
      'shortage keeps warning and disables hint');
    profile.liquidBatches[liquid] = batches;
    profile.coins = 4;
    updateChecklistAndHints();
    check(!hint().disabled && hint().textContent.startsWith('💡 Miễn phí') && guideEl().hidden && fits(), 'free hint fits');
    profile.coins = 5;
    updateChecklistAndHints();
    hint().click();
    check(!bar() && profile.coins === 0, 'paid hint removes bar and charges five coins');
    check(order.mysteryRevealed === true && profile.tutorials.c_mystery_hint === true
      && saved().tutorials.c_mystery_hint === true && !guideNews(),
      'clicking hint saves c_mystery_hint');
    // Second mystery order does not repeat
    order = makeSingleOrder(RECIPES[0], CUSTOMERS[0], false, true, 10, -1, { basic: true });
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    renderOrderTicket();
    updateChecklistAndHints();
    check(!guideNews(), 'second mystery order does not repeat c_mystery_hint');
    // Serving a mystery order without clicking Hint also marks c_mystery_hint seen
    profile.tutorials.c_mystery_hint = false;
    updateChecklistAndHints();
    check(guideEl().hidden && bar(), 'mystery bar alone before direct serve');
    cup.layers = structuredClone(order.layers);
    for (let i = 0; i < order.ice; i++) addTopping('ice');
    serveDrink();
    check(profile.tutorials.c_mystery_hint === true && saved().tutorials.c_mystery_hint === true,
      'serving mystery drink directly marks c_mystery_hint seen');

    // 4. Trash / Restart: never on Day 1; shows on wrong flavor or over-pour from Day 2, dismissed on #btnTrash
    prepCareerDay(1);
    order = makeSingleOrder(RECIPES[0], CUSTOMERS[0], false, false, 1, -1, { basic: true });
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    cup.layers = [{ liquid: 'milk', amount: 0.3 }];
    updateChecklistAndHints();
    check(!wrongChip() && !trashGlow() && !guideNews(), 'day 1 never shows c_trash');
    click('btnTrash');
    check(profile.tutorials.c_trash === false, 'day 1 discard does not consume c_trash');

    prepCareerDay(2);
    order = makeSingleOrder(RECIPES[0], CUSTOMERS[0], false, false, 2, -1, { basic: true });
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    cup.layers = [{ liquid: 'milk', amount: 0.25 }];
    updateChecklistAndHints();
    check(wrongChip() && trashGlow() && pointsAt(el('btnTrash'), 'pointer.trash'), 'day 2 wrong flavor points to remake');
    checkSidePointer('btnTrash');
    click('btnTrash');
    check(profile.tutorials.c_trash === true && saved().tutorials.c_trash === true && handOff() && !trashGlow() && !wrongChip() && !guideNews(),
      'clicking Pha lại dismisses c_trash and saves');
    cup.layers = [{ liquid: 'milk', amount: 0.25 }];
    updateChecklistAndHints();
    check(handOff() && wrongChip() && trashGlow() && !guideNews(), 'subsequent wrong liquid does not repeat c_trash');
    // Over-poured layer also triggers c_trash when unseen
    profile.tutorials.c_trash = false;
    const bacXiu = RECIPES.find(r => r.id === 'bac_xiu');
    order = makeSingleOrder(bacXiu, CUSTOMERS[0], false, false, 2, -1, { basic: true });
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    cup.layers = [{ liquid: 'milk', amount: 0.80 }];
    updateChecklistAndHints();
    check(pointsAt(el('btnTrash'), 'pointer.trash') && wrongChip() === el('orderChecklist').firstElementChild
      && !el('orderChecklist').children[1].classList.contains('chip-short'), 'over-poured layer triggers c_trash');
    click('btnTrash');
    check(profile.tutorials.c_trash === true && !guideNews(), 'discarding over-poured cup dismisses c_trash');

    // 5. Legacy saves skip in-shift guidance.
    prepCareerDay(10, { liquids: ['coffee', 'milk', 'matcha', 'strawberry', 'mango', 'taro'], legacy: true });
    ['snack_tray', 'tray_pager', 'mystery_hint', 'trash'].forEach(id => { profile.tutorials['c_' + id] = false; });
    liquidTrayPage = 0; renderDispensers();
    order = makeSingleOrder(taroRec, CUSTOMERS[0], false, false, 10, -1, { basic: true });
    order.snack = 'croissant';
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    renderSnackTrayBar();
    updateChecklistAndHints();
    check(handOff() && !guideNews(), 'legacy save never shows tray_pager guide');
    cup.layers = structuredClone(order.layers);
    cup.iceScoops = order.ice;
    cup.shakes = 3;
    order.toppings = [];
    updateChecklistAndHints();
    check(handOff() && !guideNews(), 'legacy save never shows snack_tray guide');
    cup.layers = [{ liquid: 'coffee', amount: 0.3 }];
    updateChecklistAndHints();
    check(handOff() && !wrongChip() && !trashGlow() && !guideNews(), 'legacy save never shows trash guide');
    order = makeSingleOrder(RECIPES[0], CUSTOMERS[0], false, true, 10, -1, { basic: true });
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    updateChecklistAndHints();
    check(!guideNews(), 'legacy save never shows mystery_hint guide');

    // 6. Practice mode never shows shift guides or writes save
    prepCareerDay(10, { liquids: ['coffee', 'milk', 'matcha', 'strawberry', 'mango', 'taro'] });
    ['snack_tray', 'tray_pager', 'mystery_hint', 'trash'].forEach(id => { profile.tutorials['c_' + id] = false; });
    saveProfile(true);
    const saveKey = 'boba_paws_barista_save_v3';
    const snapBefore = localStorage.getItem(saveKey);
    startPractice(taroRec);
    liquidTrayPage = 0; renderDispensers();
    order.snack = 'croissant';
    renderSnackTrayBar();
    cup.layers = [{ liquid: 'coffee', amount: 0.3 }];
    updateChecklistAndHints();
    check(!wrongChip() && !trashGlow() && !guideNews(), 'practice mode shows no shift_guide news');
    document.querySelector('#liquidTrayPager .tray-tab[data-tray-page="1"]').click();
    click('btnTrash');
    check(profile.tutorials.c_tray_pager === false && profile.tutorials.c_trash === false
      && localStorage.getItem(saveKey) === snapBefore, 'practice mode never mutates shift_guide flags or save');

    showStartScreen();
  }

  // New-player schedule: items go on sale by day (or earlier with stars); old saves keep the old pace.
  async function testPace() {
    profile = SaveManager.reset();
    profile.day = 2; profile.coins = 5000;
    gameMode = 'career';
    updateTopResources();
    updateQuestBadgeUI();
    check(BaristaGoals.getNextGoal(profile, BARISTA_DATA).id === 'liquid' && !el('btnQuests').classList.contains('has-claim'),
      'day 2 skips daily_meta goal and quest badge before day 5');
    const hud = el('goalText').textContent;
    check(hud.includes('Sữa Dâu') && !hud.includes('Chi nhánh') && !hud.includes('🎟️') && el('goalFill').style.width === '100%',
      'day 2 HUD points to strawberry without tickets');
    click('goalStrip');
    check(el('shopModal').classList.contains('open') && currentShopTab === 'ingredients', 'day 2 goal opens flavors');
    openShopModal('branches');
    check(currentShopTab === 'ingredients' && el('coachBubble').hidden, 'closed tab falls back to flavors without coach');
    check(tomorrowLabel(2).includes('Thiết bị') && tomorrowLabel(3).includes('Trang trí')
      && tomorrowLabel(4).includes('Chi nhánh'), 'upcoming shop tabs announced on the previous day');
    profile.ownedLiquids.push('strawberry');
    check(window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA).id === 'rank', 'rank follows strawberry on day 2');
    profile.ownedLiquids.pop();
    const rows = [...el('shopList').querySelectorAll('.shop-item')];
    check(rows.length === 4 && rows.filter(r => r.classList.contains('pace-locked')).length === 3
      && rows[1].textContent.includes('Ngày 4') && rows[1].textContent.includes('12 ⭐'), 'day 2 sells strawberry only');
    profile.stars = 12; openShopModal('ingredients');
    check(el('shopList').querySelectorAll('.pace-locked').length === 2, 'stars bring a flavor forward');
    profile.equip[EQUIPMENT[0].id] = 1;
    openShopModal('equipment');
    check(currentShopTab === 'equipment' && !tomorrowLabel(2).includes('Thiết bị'), 'owned gear keeps its tab open');
    check(el('shopList').querySelector('.pace-locked')?.textContent.includes('Ngày 10'), 'helper cat waits for day 10');
    profile.equip[EQUIPMENT[0].id] = 0;
    profile.decors.push(DECORS[0].id);
    openShopModal('decors');
    check(el('shopList').querySelectorAll('.pace-locked').length === 2, 'studio and paid cups wait');
    check(!el('shopList').querySelector('.journal-link'), 'day 2 decor hides themes journal link before day 7');
    profile.decors.pop();
    profile.branch = 1;
    openShopModal('branches');
    check(currentShopTab === 'branches', 'owned branch keeps its tab open');
    profile.branch = 0;
    closeAllModals();
    // Daily tab stays hidden on Days 2-4 with 0 stamps; existing stamps > 0 or Day 5+ opens it without exchange before Studio.
    profile.dailyMeta = dailyMeta.clean();
    openQuestsModal('daily');
    check(document.querySelector('[data-quest-tab="daily"]').hidden && !document.querySelector('.ticket-wallet-bar')
      && !el('questsModal').innerText.includes('🎟️'), 'day 2 hides daily tab and tickets');
    profile.dailyMeta.tickets = 1;
    openQuestsModal('daily');
    const walletHint = () => document.querySelector('.ticket-wallet-bar small');
    check(!document.querySelector('[data-quest-tab="daily"]').hidden && !el('btnExchangeTicket')
      && walletHint()?.innerText.includes('Studio') && walletHint().innerText.includes('14'),
      'day 2 with a stamp opens daily tab and explains Studio without offering exchange');
    profile.dailyMeta.exchangeCount = 1;
    openQuestsModal('daily');
    check(!!el('btnExchangeTicket'), 'prior exchange keeps ticket exchange open before Studio');
    profile.dailyMeta.exchangeCount = 0;
    profile.dailyMeta.tickets = 0;
    profile.day = 5;
    updateQuestBadgeUI();
    check(BaristaGoals.getNextGoal(profile, BARISTA_DATA).id === 'daily_meta' && el('btnQuests').classList.contains('has-claim'),
      'day 5 enables daily_meta goal and quest badge');
    openQuestsModal('daily');
    check(!document.querySelector('[data-quest-tab="daily"]').hidden && !el('btnExchangeTicket'), 'day 5 opens daily tab without ticket exchange before studio');
    profile.decorStudio.owned.push('sakura_wall');
    openQuestsModal('daily');
    check(!!el('btnExchangeTicket') && !walletHint(), 'owned Studio decor keeps exchange open');
    profile.decorStudio.owned.pop();
    profile.day = 14;
    openQuestsModal('daily');
    check(!!el('btnExchangeTicket') && !walletHint(), 'day 14 studio unlocks ticket exchange');
    closeAllModals();
    profile.day = 2;
    check(!['skin', 'studio', 'challenges'].includes(window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA).id),
      'goal never points at a locked item');
    {
      const keep = profile;
      profile = SaveManager.reset();
      profile.day = 4;
      profile.branch = 2;
      profile.stars = 300;
      check(!isFeatureOpen('journal'), 'day 4 without journal-only content keeps journal locked');
      check(!['card', 'badge', 'tale_start', 'tale_ready', 'tale_active', 'workshop', 'project'].includes(window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA).id),
        'goal skips locked journal items before day 7');
      profile.hearts.cat = 50;
      check(isFeatureOpen('journal'), 'day 4 with 50 hearts opens journal');
      openTale('cat');
      check(el('journalModal').classList.contains('open') && el('journalContent').textContent.includes(tales.catalog.cat.title),
        'day 4 with 50 hearts lets openTale open journal');
      closeAllModals();
      profile = keep;
    }
    profile.day = 3; showStartScreen();
    check(!el('startLocked').textContent.includes('Trà Đào Cam'), 'a flavor already on sale by stars is not announced');
    profile.day = 4; profile.stars = 0; showStartScreen();
    check(el('startLocked').textContent.includes('Khách VIP') && el('startLocked').textContent.includes('Ngày cao điểm'),
      'tomorrow lists VIPs and the rush day');
    // finishDay moves profile.day on before the report: "tomorrow" must still be judged from today
    profile.day = 2; profile.stars = 0;
    check(tomorrowLabel(1).includes('Cửa hàng') && tomorrowLabel(1).includes('Sữa Dâu'), 'day report lists tomorrow as of today');
    profile.day = 6;
    check(tomorrowLabel(5).includes('Đua Điểm') && tomorrowLabel(5).includes('R&D'), 'day 5 report announces the race and R&D');
    const legacy = SaveManager.migrateAndSanitize({ day: 3 });
    check(legacy.tutorials.pace === 'legacy', 'saves past day 1 keep the old pace');
    profile = legacy; profile.day = 2; profile.coins = 5000;
    openShopModal('branches');
    check(currentShopTab === 'branches' && !document.querySelector('[data-shop-tab][hidden]'), 'legacy day 2 keeps all tabs');
    openShopModal('ingredients');
    check(!el('shopList').querySelector('.pace-locked'), 'old pace keeps every flavor on sale');
    closeAllModals();

    // rt-welcome: today's gift on the title from Day 5 (v2), claimed once with the same path as the quests tab
    profile = SaveManager.reset();
    showStartScreen();
    check(el('startToday').hidden, 'no daily card on day 1');
    for (const d of [2, 3, 4]) {
      profile.day = d; showStartScreen();
      const visBtns = [...el('startScreen').querySelectorAll('button')].filter(b => b.checkVisibility()).length;
      check(el('startToday').hidden && !el('startScreen').innerText.includes('🎟️') && visBtns <= 3,
        'no daily card, tickets or >3 buttons on day ' + d);
    }
    profile.day = 2; profile.dailyMeta.tickets = 1; showStartScreen();
    check(shown('startToday') && !!el('btnStartCheckin'), 'existing tickets keep daily card visible');
    profile.dailyMeta.tickets = 0;
    profile.day = 5; showStartScreen();
    check(shown('startToday') && !!el('btnStartCheckin') && reachable('btnStartPlay') && !el('startScreen').scrollTop,
      'daily card on day 5 keeps play above the fold');
    const coinsBefore = profile.coins;
    el('btnStartCheckin').click();
    check(profile.coins === coinsBefore + 40 && !el('btnStartCheckin') && el('startToday').textContent.includes('Ngày mai')
      && saved().dailyMeta.checkinStep === 1, 'title gift claimed once and saved');
    openQuestsModal('daily');
    check(el('btnDailyCheckin').disabled, 'quests tab agrees the gift is claimed');
    closeAllModals();
    showStartScreen();
    el('btnStartDailyQuests').click();
    check(el('questsModal').classList.contains('open'), 'daily line opens today quests');
    closeAllModals();

    // rt-friend: a regular who reached a new tier this shift speaks up in the day report
    const keepDay = dayState;
    profile.hearts = { cat: 2, bear: 9, fox: 4 };
    dayState = { day: profile.day };
    shiftHearts = { day: profile.day, hearts: { ...profile.hearts } };
    profile.hearts = { cat: 3, bear: 10, fox: 5 };
    renderFriendMoments();
    const moments = [...el('dayFriends').querySelectorAll('.friend-moment')];
    check(!el('dayFriends').hidden && moments.length === 2 && moments[0].textContent.includes('Gấu Bơ giờ là Bạn bè')
      && moments[1].textContent.includes('Mèo Mochi giờ là Khách quen') && moments[1].textContent.includes('“'),
      'tier-ups speak up in the day report');
    shiftHearts = { day: profile.day, hearts: { ...profile.hearts } };
    renderFriendMoments();
    check(el('dayFriends').hidden && !el('dayFriends').children.length, 'no tier-up, no card');
    dayState = keepDay;

    // rt-bp3: the first tap only previews the code, the second replaces the save
    profile = SaveManager.reset();
    profile.day = 7; profile.coins = 321; saveProfile(true);
    const otherCode = SaveManager.exportCode({ ...profile, day: 12, coins: 999 });
    showStartScreen();
    click('btnStartSettings');
    el('saveCodeBox').value = otherCode;
    click('btnImportSave');
    check(saved().day === 7 && el('saveMsg').textContent.includes('Ngày 7') && el('saveMsg').textContent.includes('Ngày 12')
      && el('btnImportSave').textContent.includes('lần nữa'), 'first tap previews without replacing');
    el('saveCodeBox').value = otherCode + ' ';
    el('saveCodeBox').dispatchEvent(new Event('input'));
    check(el('btnImportSave').textContent === t('save.import'), 'editing the code disarms the confirm');
    el('saveCodeBox').value = 'BP3.bad';
    click('btnImportSave'); click('btnImportSave');
    check(saved().day === 7 && el('saveMsg').textContent.startsWith('❌'), 'a bad code never replaces the save');
    el('saveCodeBox').value = otherCode;
    click('btnImportSave');
    click('btnToggleLang'); click('btnToggleLang');
    check(el('btnImportSave').textContent === t('save.import'), 'switching language disarms the confirm');
    el('saveCodeBox').value = otherCode;
    importSave();
    check(profile.day === 12 && saved().day === 12, 'second tap restores the code');
    closeAllModals();

    // rt-daily: the daily special opens with challenges, pays once per date and keeps the paused shift
    profile = SaveManager.reset();
    profile.day = 11; showStartScreen();
    check(!el('btnStartDailyChallenge'), 'no daily special before challenges open');
    profile = SaveManager.reset();
    profile.day = 12; profile.needsRestock = false;
    click('btnStartPlay');
    cup.layers = [{ liquid: order.layers[0].liquid, amount: 0.2 }];
    saveProfile(true);
    const paused = JSON.stringify(saved().career.cup.layers);
    openQuestsModal('daily');
    const playDaily = async () => {
      check(gameMode === 'challenge' && challengeState.stage.daily && el('dayText').textContent.includes('Hôm nay'), 'daily special starts');
      for (let i = 0; i < challengeState.queue.length; i++) {
        cup.layers = structuredClone(order.layers);
        cup.iceScoops = order.ice;
        order.toppings.forEach(tp => addTopping(tp));
        if (order.needsShake) cup.shakes = 3;
        serveDrink();
        click('cupReport');
      }
    };
    const tickets0 = profile.dailyMeta.tickets, xp0 = profile.baristaXp;
    el('btnDailyChallenge').click();
    await playDaily();
    check(el('challengeResultModal').classList.contains('open') && el('btnNextChallenge').style.display === 'none'
      && profile.dailyMeta.tickets === tickets0 + 1 && profile.baristaXp >= xp0 + 40
      && saved().dailyMeta.dailyChallenge.claimed === true && !Object.keys(profile.challenges.stars).length,
      'daily special pays a ticket and XP, not stage stars');
    el('btnRetryChallenge').click();
    await delay(50);
    await playDaily();
    check(profile.dailyMeta.tickets === tickets0 + 1 && el('challengeResultBody').textContent.includes('Đã nhận quà hôm nay'),
      'replaying the daily special pays nothing more');
    click('btnExitChallengeResult');
    check(gameMode === 'career' && JSON.stringify(cup.layers) === paused, 'daily special returns to the paused drink');
    showStartScreen();
    check(el('btnStartDailyChallenge')?.textContent.includes('✓'), 'title shows the daily special as done');
    profile = SaveManager.reset();
    showStartScreen();
  }

  function testSteps() {
    showStartScreen();
    profile = SaveManager.reset();
    click('btnStartPlay');
    dayState.day = profile.day = 2;
    profile.tutorials.favorite = true;
    profile.tutorials.c_tray_pager = true;
    MECHANIC_TUTORIALS.forEach(m => profile.tutorials[m.key] = true);
    const list = el('orderChecklist');
    function step(label) {
      updateChecklistAndHints();
      const active = list.querySelectorAll('.active-step');
      check(label ? active.length === 1 && active[0].textContent.includes(label) : !active.length,
        'ticket step ' + (label || 'complete'));
    }
    step(LIQUIDS[order.layers[0].liquid].short);
    check(!el('pourGuide').hidden, 'day 2 shows basic steps');
    dayState.day = profile.day = 3;
    updateChecklistAndHints();
    check(el('pourGuide').hidden, 'day 3 hides basic steps');
    profile.tutorials.layer = false;
    Object.assign(order, {
      layers: [{ liquid: 'coffee', amount: .5 }, { liquid: 'milk', amount: .5 }],
      ice: 2, needsShake: true, toppings: ['boba', 'cream'], snack: 'croissant'
    });
    step('①');
    check(!el('pourGuide').hidden && el('pourGuide').querySelector('.guide-news'),
      'day 3 still shows news');
    profile.tutorials.layer = true;
    cup.layers = [{ ...order.layers[0] }];
    step('②');
    updateServeButton();
    check(Math.abs(parseFloat(el('btnServe').style.getPropertyValue('--serve-fill')) - 50 / .95) < .01,
      'locked serve fill tracks the minimum');
    cup.layers.push({ ...order.layers[1] });
    for (let n = 0; n <= 3; n++) {
      cup.iceScoops = n;
      step(n < 2 ? '🧊' : '🌀');
      const dots = list.querySelector('.ice-dots');
      check(dots.children.length === Math.max(n, 2) && dots.querySelectorAll('i.on').length === n &&
        dots.querySelectorAll('i.over').length === Math.max(0, n - 2) &&
        dots.parentElement.getAttribute('aria-label').includes(n + '/2') &&
        !dots.parentElement.textContent.includes('/'), 'ice dots and label ' + n);
    }
    cup.iceScoops = 2;
    cup.shakes = 3;
    step(TOPPINGS.boba.name);
    cup.boba.push({});
    step(TOPPINGS.cream.name);
    cup.cream = true;
    step(SNACKS.croissant.short);
    cup.snack = order.snack;
    step(null);
    showStartScreen();
  }

  function testTicketLayout() {
    showStartScreen();
    profile = SaveManager.reset();
    click('btnStartPlay');
    Object.assign(order, {
      layers: [{ liquid: 'coffee', amount: .4 }, { liquid: 'milk', amount: .3 },
        { liquid: 'matcha', amount: .3 }],
      ice: 3, toppings: ['boba', 'cream'], snack: 'croissant', needsShake: true,
      hasToppingMod: true // a special request keeps the customer line on the ticket (p18)
    });
    cup.layers = [{ ...order.layers[0] }];
    renderOrderTicket();
    updateChecklistAndHints();
    updateShakeButton();
    fitOrderTicket();

    const shake = el('btnShake').getBoundingClientRect();
    const controls = document.querySelector('.side-controls').getBoundingClientRect();
    check(shake.width > 0 && shake.left >= controls.left && shake.right <= controls.right,
      'shake fits side controls');
    const ticket = el('orderTicket'), list = el('orderChecklist'), quote = el('orderQuote');
    check(ticket.classList.contains('compact') &&
      quote.clientHeight <= 2 * parseFloat(getComputedStyle(quote).lineHeight), 'compact quote');
    const chips = list.querySelectorAll('.check-chip');
    check(chips.length === 8 && getComputedStyle(list).overflowY === 'auto', 'scrollable checklist');
    const frame = ticket.getBoundingClientRect(), area = list.getBoundingClientRect();
    for (const chip of chips) {
      list.scrollTop += chip.getBoundingClientRect().top - area.top;
      const r = chip.getBoundingClientRect();
      check(r.height > 0 && r.top >= Math.max(frame.top, area.top) - 1 &&
        r.bottom <= Math.min(frame.bottom, area.bottom) + 1 &&
        r.left >= Math.max(frame.left, area.left) - 1 && r.right <= Math.min(frame.right, area.right) + 1,
        'reachable chip ' + chip.textContent);
    }
    order.isMystery = true;
    ticket.classList.add('mystery-order');
    renderOrderTicket();
    updateChecklistAndHints();
    quote.append(document.createElement('br'), order.recipe.riddle, document.createElement('br'), order.recipe.riddle);
    fitOrderTicket();
    check(quote.clientHeight >= 3 * parseFloat(getComputedStyle(quote).lineHeight) &&
      getComputedStyle(quote).overflowY === 'visible', 'mystery clue remains complete');
    ticket.classList.remove('mystery-order');
  }

  // p18-chips: special requests and layer order are taught by the chips, not by a sentence.
  function testRequestChips() {
    showStartScreen();
    profile = SaveManager.reset();
    profile.day = 6; profile.needsRestock = false; profile.coins = 500;
    click('btnStartPlay');
    const base = RECIPES.find(r => r.id === 'boba_milk');
    order = makeSingleOrder(base, CUSTOMERS[0], false, false, 6, -1, { basic: true });
    Object.assign(order, { ice: 4, toppings: ['cream'], hasToppingMod: true });
    order.quote = orderQuote(base, order.ice, order.toppings, null);
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    renderOrderTicket(); updateChecklistAndHints(); fitOrderTicket();
    const chips = [...el('orderChecklist').querySelectorAll('.check-chip')];
    const byText = s => chips.find(c => c.textContent.includes(s));
    check(el('orderQuote').hidden, 'special request hides the sentence');
    check(byText(TOPPINGS.cream.name)?.classList.contains('chip-mod') && byText(TOPPINGS.cream.name).textContent.startsWith('+'),
      'added topping chip is marked +');
    check(byText(TOPPINGS.boba.name)?.classList.contains('chip-removed')
      && getComputedStyle(byText(TOPPINGS.boba.name)).textDecorationLine.includes('line-through'), 'removed topping chip is struck through');
    check(byText('🧊')?.classList.contains('chip-mod') && byText('🧊').textContent.includes('▲'), 'extra ice chip shows ▲');
    check(el('orderChecklist').getAttribute('aria-label') === order.quote, 'request still read as a sentence by screen readers');
    const tk = el('orderTicket');
    check(tk.scrollHeight <= tk.clientHeight + 1, 'request chips fit the ticket');
    order.ice = 1;
    updateChecklistAndHints();
    check(el('orderChecklist').querySelector('.ice-dots').parentElement.textContent.includes('▼'),
      'less ice chip shows ▼');
    // Layered drink: liquid chips numbered bottom to top
    const layeredRec = [...RECIPES, ...SIGNATURE_RECIPES].find(r => r.layers.length >= 2);
    order = makeSingleOrder(layeredRec, CUSTOMERS[0], false, false, 6, -1, { basic: true });
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    renderOrderTicket(); updateChecklistAndHints();
    const liq = [...el('orderChecklist').querySelectorAll('.check-chip')].slice(0, 2).map(c => c.textContent);
    check(liq[0].startsWith('①') && liq[1].startsWith('②'), 'layer chips numbered ①②');
    // Out of a topping: chip turns amber
    profile.toppingStock.boba = 0;
    order = makeSingleOrder(base, CUSTOMERS[0], false, false, 6, -1, { basic: true });
    dayState.queue[dayState.index] = order;
    cup = createEmptyCup();
    updateChecklistAndHints();
    const bobaChip = [...el('orderChecklist').querySelectorAll('.check-chip')].find(c => c.textContent.includes(TOPPINGS.boba.name));
    check(!isInventoryActive() || (bobaChip.classList.contains('chip-warn') && bobaChip.textContent.startsWith('⚠️')), 'missing topping chip warns');
    showStartScreen();
  }

  function testOutOfStock() {
    showStartScreen();
    profile = SaveManager.reset();
    showStartScreen();
    click('btnStartPlay');
    const guide = () => el('pourGuide').textContent;
    profile.liquidBatches.coffee = [];
    updateServeButton(); updateChecklistAndHints();
    check(guide().includes('Hết hàng') && guide().includes('Cà phê') && el('tutActionTag').textContent.includes('HẾT HÀNG')
      && el('btnTrash').offsetParent === null, 'missing stock names it and points to Hết hàng');
    checkSidePointer('btnOutOfStock');
    order.isMystery = true; order.mysteryRevealed = false;
    updateServeButton(); updateChecklistAndHints();
    check(!guide().includes('Cà phê') && el('orderChecklist').querySelector('.hint-reveal-btn').disabled,
      'riddle hides missing names and locks the paid hint');

    order.toppings = ['cream'];
    profile.toppingStock.cream = 0;
    profile.liquidBatches.coffee = [{amount: .94, daysLeft: 1}];
    updateServeButton(); updateChecklistAndHints();
    check(!shown('btnTrash') && !guide().includes('vẫn giao được'), '94% and no cream still requires refusal');
    profile.liquidBatches.coffee = [{amount: .95, daysLeft: 1}];
    updateServeButton(); updateChecklistAndHints();
    check(guide().includes('vẫn giao được') && !guide().includes(TOPPINGS.cream.name)
      && el('orderChecklist').querySelector('.hint-reveal-btn').disabled, 'riddle hides missing cream');
    order.isMystery = false;
    updateChecklistAndHints();
    check(guide().includes(t('guide.short', { items: TOPPINGS.cream.name })) && !el('pourGuide').hidden
      && shown('btnTrash') && shown('btnOutOfStock') && el('tutActionTag').textContent.includes('NHẤN GIỮ'),
      'missing cream allows pouring, restarting or refusing');
    cup.layers = [{liquid: 'coffee', amount: .95}];
    profile.liquidBatches.coffee = [];
    for (let i = 0; i < order.ice; i++) addTopping('ice');
    updateServeButton(); updateChecklistAndHints();
    check(el('tutActionTag').textContent.includes('GIAO LY'), 'hand skips unavailable cream');
    click('btnServe');
    const review = dayState.reviews.at(-1);
    check(review?.stars >= 2 && review.toppingScore < 25, 'served without cream for at least two stars');
  }

  async function testJourney() {
    showStartScreen();
    profile=SaveManager.reset();
    Object.assign(profile.tutorials, {u_journal:true, u_practice:true});
    click('btnStartPlay');
    const pin=el('journeyPin');
    const tab=()=>document.querySelector('[data-journal="journey"]').click();
    const choose=id=>el('journalContent').querySelector('[data-trip="'+id+'"]').click();
    check(pin.hidden,'journey initially locked');
    profile.baristaXp=5435;
    updateTopResources();
    check(pin.hidden,'journey locked until 15');
    profile.hearts.cat=50;
    updateTopResources();
    check(!pin.hidden,'one soulmate unlocks pin');
    profile.hearts.cat=0;
    awardBaristaXp(1);
    check(el('feedbackFloat').textContent === t('rank.milestone.15') &&
      /Hành trình|Journey/.test(el('feedbackFloat').textContent), 'Lv.15 announces Journey');
    updateTopResources();
    check(!pin.hidden,'level 15 unlocks without hearts');
    const viewTime=profile.journey.metrics.sessionSec;
    const playTime=profile.journal.metrics.playSec;
    const initial=order.patience;
    pin.click();
    tick(lastTs+2100);
    check(profile.journey.metrics.sessionSec===viewTime+1, 'session time caps a long frame at one second');
    tick(lastTs+1000);
    check(profile.journey.metrics.sessionSec>=viewTime+2 && profile.journal.metrics.playSec===playTime &&
      initial===order.patience,'visible session time excludes modal from pours');
    check(el('journalContent').querySelectorAll('[data-trip]').length===3,'three journey offers');
    check(el('journalContent').scrollWidth<=el('journalContent').clientWidth+1,'album fits');
    {
      const rulesBtn = el('journalContent').querySelector('.help-q[aria-controls="helpTrip"]');
      check(!!rulesBtn && el('helpTrip').hidden && el('helpTrip').textContent === t('trip.rules'), 'journey rules hidden behind ❔ (p18)');
      rulesBtn.click();
      check(!el('helpTrip').hidden && rulesBtn.getAttribute('aria-expanded') === 'true', '❔ reveals journey rules');
      rulesBtn.click();
    }
    choose('perfect');
    click('btnCloseJournal');
    check(saved().journey.active==='perfect' && pin.textContent.includes('0/12'),'pinned in career');
    check(el('btnEndless').hidden && !el('goalText').getClientRects().length && !el('btnSwapGoal').hidden, 'pin replaces goal');
    click('btnSwapGoal');
    updateTopResources();
    check(pin.hidden && el('goalText').getClientRects().length, 'goal toggle survives refresh');
    click('btnSwapGoal');
    check(!pin.hidden && !el('goalText').getClientRects().length, 'back to pin');
    cup.layers=structuredClone(order.layers);
    pouringLiquid='coffee';
    stopPouring();
    check(saved().journey.slots[1].progress===1 && pin.textContent.includes('1/12'),'one perfect layer');
    await reload();
    pouringLiquid='coffee';
    stopPouring();
    check(profile.journey.slots[1].progress===1,'reloaded perfect layer cannot count twice');
    pin.click();
    choose('good');
    click('btnCloseJournal');
    check(profile.journey.slots[1].progress===1,'stashed perfect after switching');
    const j=profile.journey;
    j.stamps=j.metrics.completed=3;
    j.slots[0].progress=15;
    for(let i=0;i<order.ice;i++) addTopping('ice');
    serveDrink();
    serveDrink();
    check(saved().journey.slots[0].progress===16 && saved().journey.stamps===3,'wait for report before settlement');
    await reload();
    pin.click();
    check(el('journalContent').querySelectorAll('[data-trip]:disabled').length===3,'ready goal cannot be discarded');
    click('btnCloseJournal');
    const earned=profile.baristaXp;
    const balance=profile.coins;
    for (const q of dayState.quests) q.claimed=true;
    const rent=getDailyRent(dayState.day);
    finishDay();
    check(profile.baristaXp===earned+60 && profile.coins===balance-rent,'one stamp pays base XP without coins');
    check(saved().journey.stamps===4 && saved().journey.active===null &&
      saved().journey.slots[0].id==='served','stamp four and new goal persisted');
    finishDay();
    check(profile.baristaXp===earned+60 && saved().journey.stamps===4,'no duplicate on repeated finish');
    check(!el('dayJourney').hidden && el('dayJourney').querySelectorAll('[data-trip]').length===3,'day report offers three choices');
    check(el('dayJourney').scrollWidth<=el('dayJourney').clientWidth+1,'day panel fits');
    const oldBtn=el('dayJourney').querySelector('[data-trip="profit"]');
    oldBtn.click(); oldBtn.click();
    check(saved().journey.active==='profit' && profile.journey.metrics.picks===3,'stale button ignored');
    el('dayJourney').querySelector('[data-album]').click();
    const skin=profile.equippedSkin;
    el('journalContent').querySelector('[data-label="1"]').click();
    check(saved().journey.label===1 && profile.equippedSkin===skin,'equip label without changing skin');
    document.querySelector('[data-journal="stats"]').click();
    check(el('journalContent').textContent.includes('4 dấu'),'journey stats');
    tab();
    click('btnCloseJournal');
    check(el('dayModal').classList.contains('open'),'album returns to report');
    await el('btnStartNextDay').onclick();
    click('btnConfirmOpenDay');
    check(profile.journey.metrics.afterReward===1 && profile.journey.metrics.nextShifts===1,'starts next shift once');
    await reload();
    check(profile.journey.metrics.afterReward===1 && profile.journey.label===1 && profile.journey.active==='profit','resume preserves badge and continuation');
    const wallet=profile.coins;
    pin.click();
    choose('perfect');
    click('btnCloseJournal');
    const before=JSON.stringify(profile.journey);
    startChallenge(1);
    check(pin.hidden,'no pin in challenge');
    cup.layers=structuredClone(order.layers);
    pouringLiquid=order.layers.at(-1).liquid;
    stopPouring();
    check(JSON.stringify(profile.journey)===before,'challenge does not advance journey');
    exitChallenge();
    enterCareer();
    pin.click();
    el('journalContent').querySelector('[data-label="0"]').click();
    check(saved().journey.label===0 && profile.coins===wallet,'remove label for free');
    click('btnCloseJournal');
    const initialPerfect=journey.current(profile.journey).progress;
    const outside=()=>{
      cup.layers=structuredClone(order.layers);
      pouringLiquid=order.layers.at(-1).liquid;
      stopPouring();
      check(pin.hidden && journey.current(profile.journey).progress===initialPerfect,'no perfect credit in '+gameMode);
    };
    startEndlessMode();
    outside();
    enterCareer();
    practicePicker();
    el('practiceList').firstChild.click();
    outside();
    exitPractice();
    enterCareer();
    profile.decorStudio.owned=['sakura_wall','sakura_counter','sakura_shelf','sakura_window'];
    for(const id of profile.decorStudio.owned)profile.decorStudio.equipped[id.split('_')[1]]=id;
    journey.current(profile.journey).progress=12;
    for(const q of dayState.quests)q.claimed=true;
    const baseXP=profile.baristaXp;
    finishDay();
    check(profile.baristaXp===baseXP+65 && profile.journey.stamps===5,'Studio 8 percent applies to reward once');
    check(el('dayJourney').textContent.includes('+65 XP'),'Studio reward shown');
    const backup=SaveManager.exportCode(profile);
    showStartScreen();
    click('btnStartSettings');
    click('btnResetSave');
    click('btnResetSave');
    check(!saved().journey.stamps && !profile.journey.active && pin.hidden,'reset journey');
    click('btnSettings');
    el('saveCodeBox').value=backup;
    importSave();
    check(profile.journey.stamps===5 && profile.journey.rewardDay===2 && profile.baristaXp===baseXP+65,'BP3 restores settlement without replay');
  }

  async function phaseThree() {
    const tab = name => document.querySelector('[data-journal="'+name+'"]').click();
    const active = id => el(id).classList.contains('open');
    const select = id => document.querySelector('[data-theme="'+id+'"]').click();
    showStartScreen();
    profile = SaveManager.reset();
    profile.tutorials.u_journal = true;
    click('btnStartJournal');
    check(active('journalModal') && el('journalContent').textContent.includes('Hẹn nhau'), 'week one');
    tab('stats');
    check(!el('journalContent').querySelector('details'), 'empty history');
    tab('badges');
    check(el('journalContent').querySelectorAll('.log-row').length===12,'12 badges');
    tab('themes');
    select('night');
    check(profile.journal.theme==='classic','locked theme');
    click('btnCloseJournal');
    check(onStartScreen && !active('journalModal'),'journal returns title');
    click('btnStartPlay');
    click('btnQuests');
    click('btnQuestJournal');
    const patience=order.patience;
    tick(lastTs+2000);
    check(order.patience===patience && active('journalModal'),'journal pauses shift');
    click('btnCloseJournal');
    check(active('questsModal'),'return quests');
    closeAllModals();

    // Wave A: Postcard invite persists across reload, guarantees invited customer in next shift, Next Goal & Telemetry
    if (window.probeRetention) {
      const issues = [];
      const today = todayIsoDate();
      dailyMeta.syncDate(profile.dailyMeta, today);
      const special = { ...dailyMeta.QUEST_POOL.find(q => q.id === 'real_special'), progress:0, claimed:false };
      profile.dailyMeta.quests[0] = special;
      const shiftSpecial = { id:'serve_special', progress:0, target:2, claimed:false };
      dayState.quests = [shiftSpecial];
      for (const recipe of SIGNATURE_RECIPES) {
        const item = makeSingleOrder(recipe, CUSTOMERS[0], false, false, 8, -1, {basic:true});
        special.progress = shiftSpecial.progress = 0;
        progressSpecialOrders(item, 1);
        check(!special.progress, 'no 1-star Signature credit');
        progressSpecialOrders(item, 2);
        check(special.progress === 1 && !shiftSpecial.progress, 'plain Signature only advances daily quest');
        progressSpecialOrders({...item,hasToppingMod:true},3);
        check(special.progress === 2 && shiftSpecial.progress === 1, 'modified Signature counted once per quest');
        progressSpecialOrders({...item,isCustomMix:true},3);
        check(special.progress === 3 && shiftSpecial.progress === 2, 'mix completes both quests');
      }
      openQuestsModal('daily');
      const claim = el('questsList').querySelector('[data-claim-real-quest="real_special"]');
      const oldTickets = profile.dailyMeta.tickets;
      claim.click();
      claim.click();
      check(saved().dailyMeta.tickets === oldTickets + special.rewardTickets && special.claimed,'claim Signature once');
      closeAllModals();
      special.claimed = false;
      special.progress = 0;
      shiftSpecial.progress = 0;
      order = makeSingleOrder(SIGNATURE_RECIPES[0], CUSTOMERS[0], false, false, 8, -1, {basic:true});
      dayState.queue[dayState.index] = order;
      cup = createEmptyCup();
      cup.layers = order.layers.map(layer=>({...layer}));
      cup.iceScoops = order.ice;
      cup.cream = true;
      serveDrink();
      serveDrink();
      check(special.progress === 1 && shiftSpecial.progress === 0 && order.serving,
        'actual Signature delivery settles once');
      ++serveSeqId;
      const missed = SIGNATURE_RECIPES.filter(recipe =>
        !isSpecialOrder(makeSingleOrder(recipe, CUSTOMERS[0], false, false, 8, -1, {basic:true})));
      if (missed.length) issues.push('real_special ignores ' + missed.length + ' plain Signature recipes');
      profile.coins = 200;
      profile.journal.cards = [];
      openJournal('cards');
      const staleCat = el('journalContent').querySelector('[data-invite="cat"]');
      el('journalContent').querySelector('[data-invite="bear"]').click();
      check(!journal.canInvite(profile,'cat',getUnlockedRecipes(),CUSTOMERS).ok,'block second invite in model');
      staleCat.click();
      el('journalContent').querySelector('[data-invite="cat"]')?.click();
      const pending = saved();
      if (pending.coins !== 130 || pending.pendingInviteCustId !== 'bear')
        issues.push('two invites: balance=' + pending.coins + ', pending=' + pending.pendingInviteCustId);
      closeAllModals();
      const originalDate = todayIsoDate;
      todayIsoDate = () => '2026-12-31';
      profile.coins = 3000;
      profile.dailyMeta = dailyMeta.clean();
      openQuestsModal('daily');
      click('btnExchangeTicket');
      todayIsoDate = () => '2027-01-01';
      click('btnExchangeTicket');
      if (profile.coins !== 1800 || profile.dailyMeta.exchangeCount !== 1)
        issues.push('midnight exchange: balance=' + profile.coins + ', used=' + profile.dailyMeta.exchangeCount);
      check(saved().dailyMeta.exchangeDate === '2027-01-01' && saved().dailyMeta.tickets === 2,'new year transaction saved');
      const second = el('btnExchangeTicket');
      second.click();
      second.click();
      check(profile.coins === 600 && profile.dailyMeta.exchangeCount === 2 && el('btnExchangeTicket').disabled,'cap at two and ignore stale button');
      todayIsoDate = () => '2027-01-02';
      tick(lastTs + 2000);
      check(!el('btnExchangeTicket').disabled && profile.dailyMeta.exchangeCount === 0,'midnight refresh exhausted exchange');
      profile.coins = 599;
      click('btnExchangeTicket');
      check(profile.coins === 599 && !profile.dailyMeta.exchangeCount,'insufficient funds on tap');
      const oldQuest = profile.dailyMeta.quests[0];
      oldQuest.progress = oldQuest.target;
      openQuestsModal('daily');
      todayIsoDate = () => '2027-01-03';
      el('questsList').querySelector('[data-claim-real-quest]').click();
      check(!oldQuest.claimed && profile.dailyMeta.tickets === 3,'expired quest cannot be claimed');
      todayIsoDate = () => '2027-01-04';
      click('btnDailyCheckin');
      check(saved().dailyMeta.lastCheckinDate === '2027-01-04' && el('btnDailyCheckin').disabled,'check-in uses actual date');
      todayIsoDate = originalDate;
      closeAllModals();
      profile = SaveManager.createDefaultState();
      profile.branch = 2;
      profile.ownedLiquids = Object.keys(LIQUIDS);
      profile.ownedSkins = CUP_SKINS.map(s => s.id);
      profile.decors = DECORS.map(d => d.id);
      for (const e of EQUIPMENT) profile.equip[e.id] = 3;
      journal.recordMilestones(profile, BARISTA_DATA);
      const ms = profile.journal.metrics.milestones;
      check(ms.allShopDay === 1 && !ms.studioDay && !ms.masterShopDay,'basic shop only');
      if (ms.fullShopDay)
        issues.push('Full Shop with Lv.3 equipment and empty studio');
      profile.stars = 300;
      profile.baristaXp = 10000;
      profile.bestEndless = 10;
      profile.unlockedSignatures = SIGNATURE_RECIPES.map(s => s.id);
      profile.dailyMeta.lastCheckinDate = todayIsoDate();
      Object.assign(profile.journal, {days:35, served:200, excellent:110, clean:9, wins:4, cards:CUSTOMERS.map(c=>c.id)});
      for (const e of EQUIPMENT) profile.equip[e.id] = 5;
      profile.day = 2;
      journal.recordMilestones(profile, BARISTA_DATA);
      check(ms.masterShopDay === 2 && !ms.fullShopDay,'Master without Studio');
      for (const s of challenges.STAGES) profile.challenges.stars[s.id] = 3;
      profile.decorStudio.owned = decorStudio.ITEMS.map(i => i.id);
      const finalItem = decorStudio.ITEMS.at(-1);
      profile.decorStudio.owned.pop();
      profile.dailyMeta.tickets = 100;
      profile.coins = 10000;
      profile.day = 3;
      openShopModal('decors');
      el('shopList').querySelector('[data-studio-slot="'+finalItem.slotId+'"]').click();
      el('shopList').querySelector('[data-studio-item="'+finalItem.id+'"]').click();
      closeAllModals();
      check(ms.studioDay === 3 && saved().journal.metrics.milestones.fullShopDay === 3 && ms.allShopDay === 1,'last purchase records full Shop');
      for (const c of CUSTOMERS) profile.hearts[c.id] = 20;
      const goal = BaristaGoals.getNextGoal(profile, BARISTA_DATA);
      if (goal.id === 'complete') issues.push('complete at Lv.' + baristaXp.getLevelInfo(profile.baristaXp).level + ' and 20 hearts');
      check(goal.id === 'friendship' && goal.text.includes('/25'), 'recommend character drink');
      runGoalAction(goal.action);
      check(currentBookTab === 'customers','friendship navigation');
      closeAllModals();
      for (const c of CUSTOMERS) profile.hearts[c.id] = 25;
      const next = () => BaristaGoals.getNextGoal(profile, BARISTA_DATA);
      check(next().text.includes('/50'), 'recommend soulmate');
      for (const c of CUSTOMERS) profile.hearts[c.id] = 50;
      // ft-goals: a playable soulmate story outranks grinding XP.
      const g5 = next();
      check(g5.id === 'tale_start' && g5.ready && !!tales.catalog[g5.action.custId], 'stage 5 goal offers a soulmate story');
      runGoalAction(g5.action);
      check(active('journalModal') && el('journalContent').textContent.includes(tales.catalog[g5.action.custId].title), 'story goal opens that story');
      closeAllModals();
      for (const id of Object.keys(tales.catalog)) profile.tales.records[id] = { chapter: 3, style: 0, guest: id === 'cat' ? 'bear' : 'cat', shifts: 0, progress: 0, from: 0 };
      profile.tales.active = null;
      for (const k of Object.keys(workshop.series)) profile.workshop[k].done = workshop.series[k].rounds.map(r => r.id);
      const projBackup = JSON.stringify(profile.projects);
      for (const it of Object.values(profile.projects.items)) it.stage = 3;
      check(next().id === 'barista_lv','recommend XP');
      runGoalAction(next().action);
      check(active('questsModal') && el('baristaXpCard').style.display !== 'none','goal opens XP panel');
      closeAllModals();
      for (let level = 12; level < 50; level++) {
        profile.baristaXp = Array.from({length:level-1}, (_,i)=>baristaXp.xpForLevel(i+1)).reduce((a,b)=>a+b,0);
        const g = next();
        const prev = baristaXp.MILESTONES.findLast(m => m.level <= level)?.level ?? 0;
        check(g.id === 'barista_lv' && g.shortLabel === baristaXp.nextMilestoneReward(level) && g.pct < 100 &&
          g.pct === Math.round((level - prev) / (baristaXp.nextMilestone(level).level - prev) * 100),
          'XP milestone ' + level);
      }
      // rt-goals: from Lv.40 graduation comes before the long challenge and studio collections
      const chBackup = JSON.stringify(profile.challenges);
      profile.challenges = challenges.clean();
      profile.baristaXp = Array.from({length:46}, (_,i)=>baristaXp.xpForLevel(i+1)).reduce((a,b)=>a+b,0);
      check(next().id === 'barista_lv' && next().action.tab === 'journey', 'Lv.47 points at graduation before challenges');
      profile.challenges = JSON.parse(chBackup);
      profile.baristaXp = 76199;
      check(next().id === 'complete','only complete after level 50 with stage 5 finished');
      profile.tales.active = 'cat'; profile.tales.pinned = true;
      check(next().id === 'tale_active' && next().action.custId === 'cat', 'a followed story is not 100% complete');
      profile.tales.active = null; profile.tales.pinned = false;
      profile.projects = JSON.parse(projBackup);
      for (const it of Object.values(profile.projects.items)) it.stage = 0;
      check(next().id === 'project' && next().action.tab === 'projects', 'after level 50 the goal keeps guiding to 5D projects');
      profile.workshop.garden.done = [];
      check(next().id === 'workshop' && next().ready, 'unfinished theme shift is offered as a ready goal');
      profile.baristaXp = Array.from({length:19}, (_,i)=>baristaXp.xpForLevel(i+1)).reduce((a,b)=>a+b,0);
      updateTopResources();
      const gardenGoal = el('goalText').textContent;
      check(gardenGoal.includes(workshop.series.garden.title) && gardenGoal.includes(workshop.series.garden.reward) &&
        !gardenGoal.includes('unlock.shift.') && !gardenGoal.includes('goal.reward.'), 'Lv.20 goal shows translated garden title and reward');
      el('result').textContent = issues.length ? 'FAIL ' + issues.join(' | ') : 'PASS retention boundaries ' + checks.length;
      return;
    }
    profile.coins = 200;
    profile.stars = 160;
    profile.branch = 2;
    profile.unlockedSignatures = ['sig_royal_matcha'];
    const previousCheckinDate = profile.dailyMeta.lastCheckinDate;
    profile.dailyMeta.lastCheckinDate = todayIsoDate();
    profile.journal.cards = CUSTOMERS.map(c => c.id).filter(id => id !== 'bear');
    updateTopResources();
    check(el('goalText').textContent.includes('Gấu Bơ'), 'next goal points to missing bear postcard');
    profile.dailyMeta.lastCheckinDate = previousCheckinDate;
    openJournal('cards');
    const invBtn = el('journalContent').querySelector('[data-invite="bear"]');
    check(!!invBtn && !invBtn.disabled, 'bear invite button available');
    invBtn.click();
    check(profile.pendingInviteCustId === 'bear' && profile.coins === 130, 'invite debits 70 and sets pendingInviteCustId');
    check(saved().pendingInviteCustId === 'bear', 'pendingInviteCustId saved');
    tab('stats');
    check(!el('journalContent').textContent.includes('Mốc tiến độ'), 'telemetry section hidden without ?debug=1');
    click('btnCloseJournal');
    // Start next day and verify Bear is guaranteed with non-mystery favorite and invite cleared
    finishDay();
    check(el('btnDayNextGoal').style.display === 'block', 'day summary shows next goal button');
    click('btnStartNextDay');
    check(profile.pendingInviteCustId === 'bear', 'invite persists into restock phase');
    click('btnConfirmOpenDay');
    check(profile.pendingInviteCustId === null, 'invite consumed on opening shift');
    check(dayState.queue.some(o => o.customer.id === 'bear' && !o.isMystery && BaristaJournal.likes(o, null)), 'invited bear guaranteed in shift queue');

    // Wave B: Friendship 5 tiers, gifting once/day, Character recipes, Barista XP & Master Lv.4 upgrade
    profile.coins = 2000;
    profile.hearts.cat = 10;
    profile.hearts.bear = 25;
    openRecipesModal('customers');
    const giftBtn = el('recipesList').querySelector('[data-gift-cust="cat"]');
    check(!!giftBtn && !giftBtn.disabled, 'gift button enabled at 10 hearts');
    giftBtn.click();
    check(profile.hearts.cat === 12 && profile.coins === 1920, 'gift adds 2 hearts and debits 80');
    check(el('recipesList').querySelector('[data-gift-cust="cat"]').disabled, 'gift limited once per day');
    openRecipesModal('recipes');
    check(el('recipesList').textContent.includes('Matcha Mây Kem Gấu Bơ'), 'character recipe unlocked at 25 hearts');
    closeAllModals();
    const prevPaceForXp = profile.tutorials.pace;
    const prevDayForXp = profile.day;
    const prevXpForCard = profile.baristaXp;
    profile.tutorials.pace = 'v2';
    profile.day = 2;
    profile.baristaXp = 0;
    openQuestsModal('shift');
    check(el('baristaXpCard').style.display === 'none', 'barista xp card hidden on day 2 below Lv.3');
    closeAllModals();
    profile.tutorials.pace = prevPaceForXp;
    profile.day = prevDayForXp;
    profile.baristaXp = prevXpForCard;
    openQuestsModal('shift');
    const xpLevel = baristaXp.getLevelInfo(profile.baristaXp || 0).level;
    check(isBaristaXpVisible()
      ? (el('baristaXpCard').style.display !== 'none' && el('baristaXpCard').textContent.includes(t('rank.levelLabel', { level: xpLevel })))
      : el('baristaXpCard').style.display === 'none',
      'barista xp card matches isBaristaXpVisible in quests modal');
    closeAllModals();
    profile.equip.nozzle = 3;
    profile.baristaXp = 0;
    openShopModal('equipment');
    check(el('shopList').textContent.includes('🔒 Lv.12'), 'master upgrade locked before Lv.12');
    profile.baristaXp = 10000; // >= Lv.12
    openShopModal('equipment');
    const buyNoz = el('shopList').querySelectorAll('.shop-item .shop-buy')[0];
    check(!buyNoz.disabled && buyNoz.textContent.includes('1200'), 'master Lv.4 unlocked at Barista Lv.12+');
    buyNoz.click();
    check(profile.equip.nozzle === 4 && profile.coins === 720, 'master Lv.4 nozzle purchased');
    closeAllModals();

    // Wave C: Real-Day Check-in, Coin->Ticket Exchange & Decor Studio mix-and-match
    profile.coins = 2500;
    openQuestsModal('daily');
    const ciBtn = el('btnDailyCheckin');
    check(!!ciBtn && !ciBtn.disabled, 'daily check-in available');
    ciBtn.click();
    check(profile.coins === 2540 && el('btnDailyCheckin').disabled, 'day 1 check-in grants 40 coins once');
    const exBtn = el('btnExchangeTicket');
    check(!!exBtn && !exBtn.disabled, 'coin->ticket exchange available');
    exBtn.click();
    check(profile.coins === 1940 && profile.dailyMeta.tickets === 1, 'exchange 600 coins -> 1 ticket');
    profile.dailyMeta.tickets = 5;
    closeAllModals();
    openShopModal('decors');
    el('shopList').querySelector('[data-studio-item="sakura_wall"]').click();
    check(profile.decorStudio.equipped.wall === 'sakura_wall' && el('gameFrame').dataset.studio_wall === 'sakura', 'sakura wall purchased & applied');
    el('shopList').querySelector('[data-studio-slot="mascot"]').click();
    el('shopList').querySelector('[data-studio-item="ocean_mascot"]').click();
    check(profile.decorStudio.equipped.mascot === 'ocean_mascot' && profile.dailyMeta.tickets === 1, 'ocean mascot purchased with 4 tickets');
    check(el('studioMascotBadge').textContent === '🐚', 'studio mascot displayed on counter');
    // Polish checks: window/lights/shelf SVG slots, Set Bonus aura, snack gifting, and soulmate mascot rack
    check(!!el('studioWindowGroup') && !!el('studioPendantLamps') && !!el('studioCafeShelf') && !!el('studioBarShelf'), 'all studio SVG groups present');
    profile.decorStudio.owned.push('sakura_window', 'sakura_counter', 'sakura_shelf', 'sakura_lights');
    profile.decorStudio.equipped.window = 'sakura_window';
    profile.decorStudio.equipped.counter = 'sakura_counter';
    profile.decorStudio.equipped.shelf = 'sakura_shelf';
    profile.decorStudio.equipped.lights = 'sakura_lights';
    applyBranchTheme();
    check(el('gameFrame').dataset.studio_window === 'sakura' && el('gameFrame').dataset.studio_lights === 'sakura' && el('gameFrame').dataset.studio_shelf === 'sakura', 'window/lights/shelf datasets applied');
    check(el('gameFrame').dataset.studioSet === 'sakura', '4/6 set bonus aura activated');
    profile.snackStock.croissant = 2;
    profile.hearts.fox = 12;
    profile.hearts.corgi = 50;
    applyBranchTheme();
    check(el('soulmateMascotRack').textContent.includes('🏆'), 'soulmate mascot rendered on counter');
    openRecipesModal('customers');
    const snackGiftBtn = el('recipesList').querySelector('[data-gift-snack-cust="fox"]');
    check(!!snackGiftBtn, 'snack gift button appears when snack in stock');
    snackGiftBtn.click();
    check(profile.hearts.fox === 14 && profile.snackStock.croissant === 1, 'snack gift consumes 1 snack and adds 2 hearts');
    closeAllModals();

    // Wave D: 30 Challenge Stages (one-time reward, career preserved) & Rooftop Triple-Layer + Golden Hour
    profile.branch = 2;
    profile.ownedLiquids = Object.keys(LIQUIDS);
    const rooftopQueue = buildDayQueue(10, 'sunny', 'none', false).queue;
    check(rooftopQueue.slice(-2).every(o => o.isGoldenHour), 'rooftop last 2 orders have golden hour');
    check(getUnlockedRecipes().some(r => r.isTripleLayer), 'rooftop unlocks triple-layer recipes');
    const careerCoinsBefore = profile.coins;
    const careerStockBefore = getLiquidStock('coffee');
    openChallengesModal();
    check(el('challengesList').querySelectorAll('.challenge-row').length === 30, '30 challenge stages rendered');
    el('challengesList').querySelector('[data-challenge-stage="1"]').click();
    check(gameMode === 'challenge' && challengeState.stage.id === 1, 'challenge stage 1 started');
    // Complete all orders in stage 1 perfectly
    while (challengeState.index < challengeState.queue.length) {
      const req = order;
      cup.layers = req.layers.map(l => ({ ...l }));
      cup.iceScoops = req.ice;
      if (req.needsShake) cup.shakes = 3;
      if (req.toppings.includes('cream')) cup.cream = true;
      if (req.toppings.includes('boba')) cup.boba = Array(16).fill({});
      if (req.toppings.includes('berry')) cup.berry = true;
      if (req.toppings.includes('citrus')) cup.citrus = true;
      serveDrink();
      click('cupReport');
    }
    check(active('challengeResultModal'), 'challenge result modal opened');
    check(profile.challenges.stars['1'] === 3 && profile.coins > careerCoinsBefore, 'stage 1 cleared 3 stars with first-clear coins');
    check(getLiquidStock('coffee') === careerStockBefore, 'challenge did not consume career stock');
    check(BaristaChallenges.isUnlocked(profile.challenges, 2), 'stage 2 unlocked after clearing stage 1');
    const coinsAfterClear1 = profile.coins;
    // Replay stage 1 -> no duplicate coin reward
    startChallenge(1);
    while (challengeState.index < challengeState.queue.length) {
      const req = order;
      cup.layers = req.layers.map(l => ({ ...l }));
      cup.iceScoops = req.ice;
      if (req.needsShake) cup.shakes = 3;
      if (req.toppings.includes('cream')) cup.cream = true;
      serveDrink();
      click('cupReport');
    }
    check(profile.coins === coinsAfterClear1, 'replaying challenge grants no duplicate rewards');
    const pausedCareer = JSON.stringify(profile.career);
    const beforeTickets = profile.dailyMeta.tickets;
    for (const stage of challenges.STAGES.slice(1)) {
      check(challenges.isUnlocked(profile.challenges, stage.id), 'unlock ' + stage.id);
      startChallenge(stage.id);
      for (let i = 0; i < stage.count; i++) {
        const req = order;
        const available = getOwnedLiquidsList().map(x => x.id);
        if (req.layers.some(l => !available.includes(l.liquid)) ||
            req.recipe.id !== stage.recipeIds[i] || !!req.isMystery !== stage.allMystery ||
            !!req.isVip !== stage.allVip) throw Error('challenge queue ' + stage.id);
        cup.layers = req.layers.map(l => ({...l}));
        cup.iceScoops = req.ice;
        cup.shakes = req.needsShake ? 3 : 0;
        for (const top of req.toppings) cup[top] = top === 'boba' ? Array(16).fill({}) : true;
        serveDrink();
        click('cupReport');
      }
      check(active('challengeResultModal') && profile.challenges.stars[stage.id] === 3, 'clear ' + stage.id);
    }
    check(challenges.totalStars(saved().challenges) === 90 &&
      profile.dailyMeta.tickets - beforeTickets === challenges.STAGES.slice(1).reduce((n,s) => n+s.rewardTickets3Star,0),
      '90 stars saved and tickets awarded');
    check(JSON.stringify(profile.career) === pausedCareer && getLiquidStock('coffee') === careerStockBefore,
      'career preserved through challenge series');
    // Regression checks for challenge modal restore, mystery coin protection, no_helper badge, zeroWaste berry trash & stale shop click
    click('btnBackChallenges');
    check(active('challengesModal'), 'back to challenges list');
    click('btnCloseChallenges');
    check(active('challengeResultModal'), 'closing challenges restores challenge result modal');
    profile.equip.helper = 3;
    startChallenge(3); // no_helper stage
    check(!el('helperBadge').classList.contains('show'), 'no_helper challenge hides helper badge');
    startChallenge(4); // mystery stage
    const coinsBeforeMystery = profile.coins;
    revealMysteryHint();
    check(profile.coins === coinsBeforeMystery && !order.mysteryRevealed, 'challenge mystery protects career coins');
    startChallenge(6); // zero_waste stage
    cup.berry = true;
    resetCurrentCup();
    check(challengeState.trashes === 1, 'zeroWaste counts berry-only cup trash');
    exitChallenge();
    // Stale studio purchase button cannot double-debit coins
    profile.coins = 5000;
    openShopModal('decors');
    el('shopList').querySelector('[data-studio-slot="wall"]').click();
    const staleStudioBtn = el('shopList').querySelector('[data-studio-item="ocean_wall"]');
    staleStudioBtn.click();
    const afterFirstBuy = profile.coins;
    staleStudioBtn.click();
    check(profile.coins === afterFirstBuy, 'stale shop button cannot double debit');
    closeAllModals();

    profile = SaveManager.reset();
    showStartScreen();
    click('btnStartPlay');

    // Import a v9 envelope in the format shipped before the journal was added.
    cup.layers=[{liquid:'coffee',amount:consumeLiquid('coffee',.35)}];
    saveProfile();
    const old=saved();
    old.tutorials.u_journal = true;
    delete old.journal;
    delete old.journey;
    delete old.tales;
    const raw=JSON.stringify(old);
    let hash=0x811c9dc5;
    for(let i=0;i<raw.length;i++) hash=Math.imul(hash^raw.charCodeAt(i),0x01000193);
    const legacy=JSON.stringify({v:9,h:(hash>>>0).toString(16).padStart(8,'0'),d:old});
    click('btnSettings');
    el('saveCodeBox').value='BP3.'+btoa(String.fromCharCode(...new TextEncoder().encode(legacy)));
    importSave();
    check(getTotalFill()===.35 && getLiquidStock('coffee')===3.65 && !profile.journal.days,'v9 paused cup');
    check(JSON.stringify(saved().career.queue)===JSON.stringify(old.career.queue),'v9 customer queue');
    order.customer=CUSTOMERS.find(c=>c.id==='cat');
    cup.layers[0].amount+=consumeLiquid('coffee',.65);
    for(let i=0;i<order.ice;i++) addTopping('ice');
    const base=order.price+Math.round(15*getTipMultiplier());
    const wallet=profile.coins;
    check(profile.journal.metrics.flawless === 0, 'legacy flawless default');
    click('btnServe');
    serveDrink();
    check(saved().coins===wallet+base+4 && saved().journal.cards.join(',')==='cat','favorite once');
    await delay(550);
    checkFlawless('career');
    await reload();
    check(profile.journal.metrics.flawless === 1, 'career flawless persisted once');
    check(dayState.index===1 && dayState.reviews[0].favoriteBonus===4 && profile.journal.cards.length===1,'favorite restored');
    click('btnRecipes');
    document.querySelector('[data-book-tab="customers"]').click();
    el('recipesList').querySelector('.journal-link').click();
    check(active('journalModal') && el('journalContent').querySelectorAll('blockquote').length===1,'postcard letter');
    click('btnCloseJournal');
    check(active('recipesModal'),'return customer album');
    closeAllModals();
    while(dayState.active) {
      handleCareerWalkout();
      await reload();
    }
    check(profile.journal.days===1 && profile.journal.history[0].lost===3,'day summary once');
    checkReport();
    const first=profile.journal.history[0];
    check(el('dayBreakdown').textContent.includes(journal.profit(first)+' 🪙'),'history matches day profit');
    click('btnDayJournal');
    check(el('journalContent').querySelectorAll('details').length===1,'day history');
    tab('themes');
    const money=profile.coins;
    select('bloom');
    check(saved().journal.theme==='bloom' && money===profile.coins &&
      getComputedStyle(document.querySelector('.mural-bloom')).display!=='none','free theme applied');
    click('btnCloseJournal');
    check(active('dayModal'),'back to day report');
    click('btnStartNextDay');
    click('btnConfirmOpenDay');
    await reload();
    check(el('gameFrame').dataset.scenery==='bloom' && profile.day===2,'theme and day restored');
    // Drive two full shifts to reach the weekly threshold on a real settlement.
    for(let i=0;i<2;i++) {
      const d=dayState;
      d.queue=Array.from({length:6},()=>makeSingleOrder(RECIPES[0],CUSTOMERS[0],false,false,d.day,-1,{basic:true}));
      loadNextCustomer();
      for(let k=0;k<6;k++) {
        cup.layers=structuredClone(order.layers);
        for(let n=0;n<order.ice;n++) addTopping('ice');
        serveDrink();
        await reload();
      }
      if(i===0) {
        check(saved().journal.wins===0 && profile.journal.cards.length===1,'no duplicate card or early win');
        await el('btnStartNextDay').onclick();
        if(el('btnConfirmOpenDay').disabled) {
          profile.coins=500;
          openRestockModal(profile.day);
          el('restockList').querySelector('.restock-item .shop-buy').click();
        }
        click('btnConfirmOpenDay');
      }
    }
    check(saved().journal.wins===1 && saved().journal.history.at(-1).bonus===40,'one weekly win');
    const balance=profile.coins;
    finishDay();
    check(profile.coins===balance && saved().journal.history.length===3,'no repeat settlement');
    click('btnDayJournal');
    document.querySelector('[data-range="30"]').click();
    check(el('journalContent').querySelectorAll('details').length===3,'30-day filter');
    tab('themes');
    select('night');
    const code=SaveManager.exportCode(profile);
    click('btnCloseJournal');
    showStartScreen();
    click('btnStartSettings');
    click('btnResetSave');
    click('btnResetSave');
    check(saved().journal.days===0 && saved().journal.theme==='classic','reset clears journal');
    click('btnSettings');
    el('saveCodeBox').value=code;
    importSave();
    check(profile.needsRestock && saved().journal.theme==='night' && saved().journal.wins===1 &&
        saved().coins===balance && saved().journal.history.length===3,'BP3 restores full journal');
  }

  async function phaseTwo() {
    const storageKey = 'boba_paws_barista_save_v3';
    profile.tutorials.u_practice = true;
    showStartScreen();
    const initial = localStorage.getItem(storageKey);
    click('btnPractice');
    check(el('practiceList').children.length === getUnlockedRecipes().length, 'practice menu');
    el('practiceList').firstChild.click();
    check(gameMode === 'practice' && isSessionActive() && !isInventoryActive(), 'practice opens');
    const time = order.patience;
    const rebuild = updateChecklistAndHints;
    let rebuilds = 0;
    updateChecklistAndHints = () => { rebuilds++; rebuild(); };
    for (const fps of [10,30,60,120]) {
      resetCurrentCup();
      startPouring('coffee');
      rebuilds = 0;
      for (let frame=0;frame<fps*3;frame++) {
        tick(lastTs+1000/fps);
        if (frame === fps-1) check(Math.abs(getTotalFill()-.38)<.00001, fps+'fps timing');
      }
      check(rebuilds <= 8 && getTotalFill() >= .9999, fps+'fps UI '+rebuilds);
    }
    updateChecklistAndHints = rebuild;
    check(order.patience===time,'practice unlimited time');
    click('btnServe');
    check(el('practiceDetails').textContent.includes('Thiếu 3 muỗng đá'), 'practice ice feedback');
    click('btnRepeatPractice');
    check(getTotalFill() === 0 && !order.serving, 'repeat practice');
    cup.layers = structuredClone(order.layers);
    for (let i=0;i<order.ice;i++) addTopping('ice');
    click('btnServe');
    check(el('practiceScore').textContent.includes('100/100'), 'practice perfect');
    click('btnChangePractice');
    el('practiceList').children[2].click();
    cup.layers = structuredClone(order.layers);
    addTopping('cream');
    click('btnServe');
    check(el('practiceDetails').textContent.includes('lắc thêm'), 'practice shake feedback');
    click('btnFinishPractice');
    check(onStartScreen && !el('gameFrame').classList.contains('practicing'), 'practice returns title');
    check(localStorage.getItem(storageKey) === initial, 'practice leaves save untouched');
    click('btnStartPlay');
    const active = JSON.stringify(saved().career);
    click('btnRecipes');
    document.querySelector('.practice-small').click();
    check(gameMode === 'practice', 'practice from book');
    click('btnEndless');
    check(gameMode==='career' && JSON.stringify(saved().career) === active,'book restores shift');

    profile.coins=90;
    profile.day=5;
    profile.needsRestock=true;
    profile.career=null;
    profile.liquidBatches={coffee:[],milk:[],matcha:[]};
    profile.toppingStock={boba:0,cream:0,berry:0,citrus:0};
    enterCareer();
    saveProfile();
    const before = localStorage.getItem(storageKey);
    click('btnForecast');
    const demand = JSON.stringify(forecastPreview);
    check(forecastPreview.min===forecastPreview.max && el('planItems').children.length===7,'rush forecast');
    check(el('planItems').scrollWidth <= el('planItems').clientWidth+1, 'forecast width');
    click('btnCancelPlan');
    check(before===localStorage.getItem(storageKey),'cancel without spending');
    click('btnForecast');
    check(demand===JSON.stringify(forecastPreview),'forecast stable');
    el('stockBudget').value=6;
    el('stockBudget').oninput();
    check(el('btnBuyPlan').disabled, 'reserve basic drink');
    el('stockBudget').value=7;
    el('stockBudget').oninput();
    click('btnBuyPlan');
    buyPlan();
    check(profile.coins===90 && getLiquidStock('coffee')===0 && getDraftLiquidQty('coffee')===2
      && getRestockDraftSummary().totalCost===7,'quick buy drafts once');
    click('btnForecast');
    const preview = planStock(forecastPreview, Number(el('stockBudget').value));
    check(preview.spent>0 && preview.spent<=83,'budget');
    click('btnBuyPlan');
    check(preview.rows.every(r=>Math.abs((r.liquid?getEffectiveLiquidStock(r.id):getEffectiveToppingStock(r.id))-r.stock-r.buy)<.001)
      && profile.coins===90 && getRestockDraftSummary().totalCost===7+preview.spent,'preview matches draft');
    click('btnConfirmOpenDay');
    check(dayState.restockCost===7+preview.spent && saved().coins===90-7-preview.spent,'bulk cost committed once');

    const activeDay = JSON.stringify(saved().career);
    click('btnEndless');
    const previousCoins = profile.coins;
    const previousStars = profile.stars;
    const previousStock = JSON.stringify(profile.liquidBatches);
    const flawlessBefore = profile.journal.metrics.flawless;
    order = makeSingleOrder(RECIPES[0],CUSTOMERS[0],false,false,1,-1,{basic:true});
    cup.layers=[{liquid:'milk',amount:1}];
    click('btnServe');
    check(profile.coins===previousCoins && profile.stars===previousStars,'race failed no award');
    await delay(1700);
    check(endlessState.lives===2 && el('cupReport').textContent.includes('Tầng 1'), 'race loss and feedback');
    check(el('cupReport').querySelector('.score-chips .partial')?.textContent === '💧 0/50'
      && !el('cupReport').textContent.includes('💎') && profile.journal.metrics.flawless === flawlessBefore,
      'race deduction and no flawless credit');
    await delay(1200);
    endlessState.score=4;
    order = makeSingleOrder(RECIPES[0],CUSTOMERS[0],false,false,1,-1,{basic:true});
    cup.layers=structuredClone(order.layers);
    for (let i=0;i<order.ice;i++) addTopping('ice');
    const expected = Math.round((order.price+Math.round(15*getTipMultiplier())+
      (profile.hearts[order.customer.id]>=2?10:0))*.65)+15;
    click('btnServe');
    serveDrink();
    check(profile.coins===previousCoins+expected && profile.stars===previousStars+1 && endlessState.bonus===15,
      'race milestone once');
    check(saved().bestEndless===5 && JSON.stringify(profile.liquidBatches)===previousStock, 'record and free stock');
    await delay(550);
    check(!el('cupReport').hidden && el('cupReport').textContent.includes('100/100'), 'inline score');
    checkFlawless('race');
    check(saved().journal.metrics.flawless === flawlessBefore + 1, 'race flawless once');
    click('btnEndless');
    check(JSON.stringify(saved().career)===activeDay && dayState.day===5,'return from race');
    const prior = order.patience;
    click('btnSettings');
    tick(lastTs+5000);
    check(order.patience===prior,'modal pauses timing');
    closeAllModals();
    tick(lastTs+100);
    check(Math.abs(prior-order.patience-.1)<1e-6,'low fps patience');
    profile.liquidBatches.coffee=[{amount:1,daysLeft:3},{amount:.1,daysLeft:1}];
    consumeLiquid('coffee',.2);
    check(profile.liquidBatches.coffee.length===1 && getLiquidStock('coffee')===.9, 'FIFO after optimization');

    showStartScreen();
    profile.ownedLiquids = Object.keys(LIQUIDS);
    profile.unlockedSignatures = SIGNATURE_RECIPES.map(r=>r.id);
    profile.equip.helper = 3;
    profile.bestEndless = 88;
    saveProfile();
    const rich = localStorage.getItem(storageKey);
    click('btnPractice');
    const practiceCount = el('practiceList').children.length;
    check(practiceCount === 19, 'all regular and signature recipes');
    for (let i=0; i<practiceCount; i++) {
      el('practiceList').children[i].click();
      cup.layers=structuredClone(order.layers);
      maybeTriggerHelperCat();
      if (cup.helperTriggered) throw Error('helper in practice');
      for (let n=0; n<order.ice; n++) addTopping('ice');
      order.toppings.forEach(t=>addTopping(t));
      if (order.needsShake) for(let n=0;n<3;n++) shakeCup();
      click('btnServe');
      if (!el('practiceScore').textContent.includes('100/100')) throw Error(order.recipe.id);
      if (i+1<practiceCount) click('btnChangePractice');
    }
    click('btnFinishPractice');
    check(localStorage.getItem(storageKey)===rich, 'all perfect practices without save changes');
    click('btnStartEndless');
    handleEndlessStrike('test');
    handleEndlessStrike('test');
    handleEndlessStrike('test');
    check(el('endlessModal').classList.contains('open') && saved().bestEndless===88, 'higher existing record retained');
  }

  async function testRewardAds() {
    profile = SaveManager.reset();
    showStartScreen();
    const original = GameSDK.showRewardedAd;
    let calls = 0;
    GameSDK.showRewardedAd = async () => { calls++; return true; };
    const sponsor = el('btnSponsorAd');
    const revive = el('btnReviveAd');
    startEndlessMode(true);
    endlessState.lives = 1;
    handleEndlessStrike('test');
    await sponsor.onclick();
    await revive.onclick();
    check(!shown(sponsor.id) && !shown(revive.id) && !calls, 'no day 1 ads');
    click('btnExitEndless');
    for (const [day, branch, reward] of [[2,0,45],[6,0,55],[30,1,120],[90,2,205]]) {
      Object.assign(profile, { day, branch });
      openShopModal();
      check(shown(sponsor.id) && sponsor.textContent.includes('+' + reward + ' 🪙'), 'shop label ' + day);
      const before = profile.coins;
      await Promise.all([sponsor.onclick(), sponsor.onclick()]);
      check(saved().coins === before + reward && !shown(sponsor.id), 'shop pays once ' + day);
      closeAllModals();
    }
    startEndlessMode(true);
    Object.assign(endlessState, { lives: 1, score: 9, bonus: 15, coinsEarned: 200 });
    profile.bestEndless = 9;
    const before = profile.coins;
    handleEndlessStrike('test');
    check(shown(revive.id) && revive.getBoundingClientRect().width > 0, 'revive offered');
    await Promise.all([revive.onclick(), revive.onclick()]);
    check(calls === 5 && endlessState.active && endlessState.lives === 1 && !order.serving
      && !el('endlessModal').classList.contains('open'), 'resume once with one life');
    order = makeSingleOrder(RECIPES[0],CUSTOMERS[0],false,false,1,-1,{basic:true});
    cup.layers = structuredClone(order.layers);
    cup.iceScoops = order.ice;
    serveDrink();
    check(saved().bestEndless === 10 && endlessState.bonus === 45 && profile.coins > before
      && endlessState.coinsEarned === 200 + profile.coins - before, 'record and rewards continue');
    handleEndlessStrike('test');
    await revive.onclick();
    check(!shown(revive.id) && !endlessState.active && calls === 5, 'no second revive');
    for (const failure of ['skip', 'offline']) {
      startEndlessMode();
      endlessState.lives = 1;
      handleEndlessStrike('test');
      check(shown(revive.id), 'fresh run offers revive ' + failure);
      GameSDK.showRewardedAd = async () => {
        if (failure === 'offline') throw Error(failure);
        return false;
      };
      await revive.onclick();
      check(!adBusy && !endlessState.active && !shown(revive.id)
        && el('endlessModal').classList.contains('open'), 'race ends on ' + failure);
    }
    GameSDK.showRewardedAd = original;
    click('btnExitEndless');
  }

  try {
    if (window.layoutOnly) {
      testLocalizedLayout();
      el('result').textContent = 'PASS localized layout ' + checks.length;
      return;
    }
    if (window.dockOnly) {
      click('btnStartPlay');
      await delay(500);
      check(dayState.active && order, 'active shift');
      profile.ownedLiquids = Object.keys(LIQUIDS);
      const initial = window.I18N.lang;
      for (let page = 0; page < Math.ceil(profile.ownedLiquids.length / LIQUIDS_PER_TRAY); page++) {
        liquidTrayPage = page;
        renderDispensers();
        updateChecklistAndHints();
        for (const lang of [initial, initial === 'vi' ? 'en' : 'vi']) {
          check(window.I18N.lang === lang, lang);
          checkDockLabels();
          click('btnSettings');
          click('btnToggleLang');
          el('settingsModal').querySelector('[data-close-modal]').click();
        }
      }
      el('result').textContent = 'PASS dock labels ' + checks.length;
      return;
    }
    if (window.copyOnly) {
      testHotTitle();
      testCopyPolish();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.titleOnly) {
      await testTitleFade();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.gearOnly) {
      testShopGear();
      el('result').textContent = 'PASS gear ' + checks.length;
      return;
    }
    if (window.restockOnly) {
      testRestockLabels();
      el('result').textContent = 'PASS restock ' + checks.length;
      return;
    }
    if (window.cliffOnly) {
      hideStartScreen();
      testComeback();
      testProjectReport();
      await testLevelNotice();
      el('result').textContent = 'PASS cliff ' + checks.length;
      return;
    }
    if (window.voiceOnly) {
      await testVoice();
      el('result').textContent = 'PASS voice ' + checks.length;
      return;
    }
    if (window.scoreOnly) {
      await testScore();
      el('result').textContent = 'PASS score ' + checks.length;
      return;
    }
    if (window.lidOnly) {
      await testLid();
      el('result').textContent = 'PASS lid ' + checks.length;
      return;
    }
    if (window.handOnly) {
      await testShiftGuides();
      el('result').textContent = 'PASS hand ' + checks.length;
      return;
    }
    if (window.stepsOnly) {
      testSteps();
      testTicketLayout();
      testRequestChips();
      el('result').textContent = 'PASS steps ' + checks.length;
      return;
    }
    if (window.shakeCueOnly) {
      testShakeCue();
      testTicketLayout();
      el('result').textContent = 'PASS shake cue ' + checks.length;
      return;
    }
    if (window.pourCueOnly) {
      testPourCue();
      el('result').textContent = 'PASS pour cue ' + checks.length;
      return;
    }
    if (window.openOnly) {
      testOpening();
      el('result').textContent = 'PASS opening ' + checks.length;
      return;
    }
    if (window.desktopOnly) {
      testDesktopPanels();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.cozyOnly) {
      testCozy();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.fix15Only) {
      check(innerWidth === 320 && innerHeight === 568, '320x568');
      profile.tutorials.pace = 'v2';
      click('btnStartPlay');
      await delay(500);
      for (let i = 0; i <= order.maxPatience / 0.7; i++) tick(lastTs + 1000);
      check(order.patience === order.maxPatience * 0.15 && !patienceWrap.classList.contains('urgent')
        && currentCustomerExpr !== 'impatient', 'calm day 1 at 15%');
      profile.day = 10;
      applyFeatureGates();
      await delay(500);
      const hud = ['btnQuests', 'btnShop', 'btnRecipes', 'btnSettings'];
      hud.forEach(checkTap);
      startEndlessMode();
      await delay(500);
      ['btnEndless', ...hud].forEach(checkTap);
      window.rotationProbe = () => {
        const before = order.patience;
        tick(lastTs + 1000);
        return before - order.patience;
      };
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.cssOnly) {
      testTicketLayout();
      testRequestChips();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.adsOnly) {
      await testRewardAds();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.touchOnly) {
      check(!shown('rotatePrompt') && el('rotatePrompt').textContent === t('hud.rotate'), 'portrait');
      profile.day = 10;
      click('btnStartPlay');
      await delay(500);
      const hud = ['btnQuests', 'btnShop', 'btnRecipes', 'btnSettings'];
      hud.forEach(checkTap);
      profile.tutorials.pace = 'v2';
      profile.tutorials.restock = profile.tutorials.c_quick_restock = false;
      profile.day = 2;
      openRestockModal(2);
      await delay(500);
      el('restockModal').querySelector('.modal-box').getAnimations().forEach(a => a.finish());
      CoachGuide.positionCoach();
      checkTap('btnCoachOk');
      click('btnCoachOk');
      if (!el('coachBubble').hidden) click('btnCoachOk');
      click('btnRestockHelp');
      el('btnDismissRestockTut').scrollIntoView({ block: 'center' });
      checkTap('btnDismissRestockTut');
      closeAllModals();
      profile.day = 10;
      startEndlessMode();
      await delay(500);
      checkTap('btnEndless');
      hud.forEach(checkTap);
      click('btnEndless');
      showStartScreen();
      profile.baristaXp = 76199;
      profile.graduation = graduation.clean({ graduated: true, celebrated: true, sigDrinkId: 'matcha_latte' });
      const round = workshop.current(profile, 'festival');
      privateOrder = workshop.ticket(profile, 'festival', round.id, workshop.choices(round).answer);
      startPractice(privateOrder.recipe);
      await delay(500);
      const board = el('gradSignboard'), frame = board.querySelector('rect').getBoundingClientRect();
      const tray = el('snackTrayBar').getBoundingClientRect();
      check(frame.width && tray.height && frame.bottom < tray.top, 'board above tray');
      for (const line of board.querySelectorAll('text')) {
        const r = line.getBoundingClientRect();
        check(r.width && r.left >= frame.left && r.right <= frame.right, 'board fits ' + line.textContent);
      }
      showStartScreen();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.replayOnly) {
      testReplay();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.gradFixesOnly) {
      testGradFixes();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.gradPeekOnly) {
      profile.day = 200;
      profile.baristaXp = 0;
      for (let i = 1; i < 40; i++) profile.baristaXp += baristaXp.xpForLevel(i);
      hideStartScreen();
      closeAllModals();
      openJournal('journey');
      const book = el('journalContent');
      const card = book.querySelector('.grad-card');
      check(card?.checkVisibility() && card.querySelector('h3').textContent === t('grad.peek'),
        'Lv.40 preview ' + document.documentElement.lang);
      check(card.querySelectorAll('.grad-steps span').length === 5 && !card.querySelector('.done'),
        'five locked steps');
      check([book, card, ...card.children].every(e => e.scrollWidth <= e.clientWidth + 1)
        && card.getBoundingClientRect().height <= innerHeight, 'journey preview fits');
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.saveWarnOnly) {
      testSaveWarning();
      testComeback();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.iconOnly) {
      window.paceV2 = true;
      profile = SaveManager.reset();
      profile.day = 2;
      showStartScreen();
      testRestockCoaches();
      await testCoachA();
      await testCoachB();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.sideXpOnly) {
      await testTales();
      await testWorkshop();
      el('result').textContent = 'PASS ' + checks.length;
      return;
    }
    if (window.projectOnly) {
      testProjectReport();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.noticeOnly) {
      await testLevelNotice();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.momentOnly) {
      testFriendMoments();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.hotOnly) testDailyHot();
    if (window.comebackOnly || window.hotOnly) {
      testComeback();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (window.rentOnly) {
      testRentReport();
      el('result').textContent = 'PASS ' + checks.join(', ');
      return;
    }
    if (location.search === '?lang=en') {
      check(document.documentElement.lang === 'en', 'English boot');
      const report = [];
      function scan(root, screen) {
        const vietnamese = /[àáâãèéêìíòóôõùúýăđĩũơưạ-ỹ]/iu;
        const leftover = new Set(), overflow = new Set();
        // Modal entry starts at zero opacity. Finish it before measuring text.
        if (root.classList.contains('modal-overlay')) {
          check(root.classList.contains('open'), screen + ' modal open');
          root.querySelector('.modal-box').getAnimations().forEach(animation => animation.finish());
        }
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const node = walker.currentNode, elem = node.parentElement;
          const value = node.textContent.trim();
          if (!value || !elem.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
          const rect = elem.getBoundingClientRect();
          if (!root.classList.contains('modal-overlay') && (rect.bottom <= 0 || rect.top >= innerHeight || rect.right <= 0 || rect.left >= innerWidth)) continue;
          const copy = value.normalize('NFC').replace(/(?<!\p{L})cafés?(?!\p{L})/giu, '');
          if (vietnamese.test(copy)) leftover.add(value);
          // SVG text never clips, so scroll metrics do not apply; boards are measured separately.
          if (!(elem instanceof SVGElement) && elem.clientWidth && elem.scrollWidth > elem.clientWidth + 1) {
            // Transparent tap targets can widen scrollWidth even when the button label fits.
            if (elem instanceof HTMLButtonElement) {
              const range = document.createRange();
              range.selectNodeContents(node);
              const bounds = range.getBoundingClientRect();
              if (bounds.left >= rect.left - 1 && bounds.right <= rect.right + 1) continue;
            }
            overflow.add(elem.id || value);
          }
        }
        report.push({ screen, vietnamese: [...leftover], overflow: [...overflow] });
      }
      check(reachable('btnStartPlay'), 'English play above fold');
      scan(el('startScreen'), 'start');
      check(!report[0].vietnamese.length && !report[0].overflow.length, JSON.stringify(report[0]));
      check(el('btnSettings').title === t('hud.settings') &&
        el('gardenTray').getAttribute('aria-label') === t('counter.tray'), 'English attributes');
      click('btnStartSettings');
      check(!el('settingsModal').textContent.includes('v9') && !el('settingsModal').textContent.includes('Storage'), 'English settings hides technical info');
      el('saveBackupDetails').open = true;
      el('saveCodeBox').value = 'BP3-test';
      importSave();
      check(el('saveMsg').textContent.includes('BP3.'), 'English backup error');
      scan(el('settingsModal'), 'settings and backup');
      click('btnToggleLang');
      check(saved().settings.lang === 'vi' && el('btnStartPlay').textContent.includes('MỞ QUÁN'), 'switch to vi');
      click('btnToggleLang');
      check(saved().settings.lang === 'en' && el('saveCodeBox').value === 'BP3-test', 'switch back without losing input');
      el('settingsModal').querySelector('[data-close-modal]').click();
      click('btnStartPlay');
      check(dayState.day === 1 && !!order, 'day 1 started');
      await delay(500);
      scan(el('gameFrame'), 'day 1');
      const activeCup = cup, activeOrder = order;
      click('btnSettings');
      click('btnToggleLang');
      const firstLiquid = LIQUIDS[order.layers[0].liquid];
      check(window.I18N.lang === 'vi' && el('btnSettings').title === t('hud.settings') &&
        el('btnServe').textContent.includes(t('cup.serve')) &&
        el('pourGuide').innerHTML.includes(t('guide.pour', { icon: firstLiquid.icon, name: firstLiquid.short })) &&
        el('orderQuote').textContent === order.recipe.quote, 'Vietnamese HUD after switch');
      click('btnToggleLang');
      check(window.I18N.lang === 'en' && cup === activeCup && order === activeOrder && el('btnServe').textContent.includes(t('cup.serve')),
        'language switch preserves the current drink');
      el('settingsModal').querySelector('[data-close-modal]').click();
      const close = id => el(id).querySelector('[data-close-modal]').click();
      for (let day = 1; day <= 5; day++) {
        if (day > 1) {
          click('btnStartNextDay');
          await delay(1100);
          check(el('restockModal').classList.contains('open'), 'morning ' + day);
          scan(el('restockModal'), 'stock ' + day);
          click('btnForecast');
          scan(el('forecastModal'), 'forecast ' + day);
          click('btnCancelPlan');
          if (day === 2) {
            click('btnRestockOpenShop');
            for (const tab of document.querySelectorAll('[data-shop-tab]')) {
              tab.click();
              scan(el('shopModal'), tab.dataset.shopTab);
              if (tab.dataset.shopTab === 'ingredients') {
                const buy = el('shopList').querySelector('.shop-buy:enabled');
                check(!!buy, 'first flavor affordable');
                buy.click();
                check(el('feedbackFloat').textContent.includes('Bought'), 'purchase confirmation');
                const locked = el('shopList').querySelector('.shop-buy:disabled');
                if (locked) check(locked.title.startsWith('Need '), 'coin shortfall');
                scan(el('shopModal'), 'purchased');
              }
            }
            close('shopModal');
          }
          el('btnQuickRestock')?.click();
          scan(el('restockModal'), 'stocked ' + day);
          click('btnConfirmOpenDay');
        }
        check(dayState.day === day && dayState.active, 'open day ' + day);
        openQuestsModal('shift');
        scan(el('questsModal'), 'shift ' + day);
        close('questsModal');
        if (day === 3) {
          click('btnRecipes');
          for (const tab of document.querySelectorAll('[data-book-tab]')) {
            tab.click();
            scan(el('recipesModal'), tab.dataset.bookTab);
            if (tab.dataset.bookTab === 'rnd') {
              document.querySelectorAll('.rnd-liq-btn')[0].click();
              document.querySelectorAll('.rnd-liq-btn')[1].click();
              document.querySelector('.rnd-box .btn-main').click();
              check(!!document.querySelector('.rnd-result'), 'experiment completed');
              scan(el('recipesModal'), 'experiment');
            }
          }
          close('recipesModal');
        }
        for (let i = 0; i < dayState.queue.length; i++) {
          await delay(500);
          check(dayState.index === i && !order.serving, 'next guest ' + i);
          const label = 'day ' + day + ' guest ' + (i + 1);
          scan(el('gameFrame'), label);
          cup.layers = order.layers.map(l => ({ ...l }));
          updateChecklistAndHints();
          scan(el('gameFrame'), label + ' poured');
          for (let j = 0; j < order.ice; j++) addTopping('ice');
          if (order.needsShake) scan(el('gameFrame'), label + ' shake');
          for (const id of order.toppings) addTopping(id);
          if (order.snack) addSnackToCup(order.snack);
          if (order.needsShake) for (let j = 0; j < 3; j++) shakeCup();
          updateChecklistAndHints();
          scan(el('gameFrame'), label + ' ready');
          click('btnServe');
          await delay(650);
          check(!el('cupReport').hidden, label + ' scored');
          scan(el('gameFrame'), label + ' score');
          await delay(2300);
        }
        check(el('dayModal').classList.contains('open'), 'report ' + day);
        scan(el('dayModal'), 'report ' + day);
        checkReport();
        scan(el('dayModal'), 'details ' + day);
        click('btnDayReviews');
        scan(el('dayReviewsModal'), 'reviews ' + day);
        close('dayReviewsModal');
      }
      closeAllModals();
      click('btnModes');
      scan(el('modesModal'), 'modes');
      closeAllModals();
      openQuestsModal('daily');
      scan(el('questsModal'), 'daily quests');
      click('btnDailyCheckin');
      scan(el('questsModal'), 'checked in');
      for (const tab of ['week', 'badges', 'cards', 'stats', 'themes']) {
        openJournal(tab);
        if (tab === 'stats') el('journalContent').querySelectorAll('details').forEach(d => d.open = true);
        scan(el('journalModal'), 'journal ' + tab);
      }
      profile.stars = 999;
      profile.journal.cards = CUSTOMERS.map(c => c.id);
      openJournal('cards');
      scan(el('journalModal'), 'all postcards');
      for (const hearts of [10, 25, 50]) {
        for (const c of CUSTOMERS) profile.hearts[c.id] = hearts;
        openRecipesModal('customers');
        scan(el('recipesModal'), 'regulars ' + hearts);
      }
      openShopModal('decors');
      for (const slot of decorStudio.SLOTS) {
        el('shopList').querySelector('[data-studio-slot="' + slot.id + '"]').click();
        scan(el('shopModal'), 'studio ' + slot.id);
      }
      openChallengesModal();
      scan(el('challengesModal'), 'stages');
      startChallenge(1);
      click('btnSettings');
      click('btnToggleLang');
      check(el('dayText').textContent.includes('Màn 1'), 'Vietnamese stage after switch');
      click('btnToggleLang');
      close('settingsModal');
      check(el('dayText').textContent.includes('Stage 1'), 'English stage after switch');
      scan(el('gameFrame'), 'challenge');
      challengeState.results = challengeState.queue.map(() => ({ stars: 3 }));
      finishChallenge();
      scan(el('challengeResultModal'), 'stage result');
      startEndlessMode();
      scan(el('gameFrame'), 'rush');
      finishEndlessMode();
      scan(el('endlessModal'), 'rush result');
      // Late game: Journey, Soulmate Stories, themed shifts, projects and graduation.
      closeAllModals();
      const book = el('journalContent');
      const xpAt = lv => { let sum = 0; for (let i = 1; i < lv; i++) sum += baristaXp.xpForLevel(i); return sum; };
      for (const c of CUSTOMERS) profile.hearts[c.id] = 50;
      Object.assign(profile, { coins: 50000, stars: 999 });
      profile.dailyMeta.tickets = 5;
      profile.journal.excellent = 25;
      profile.baristaXp = xpAt(5);
      for (const tab of ['journey', 'projects']) {
        openJournal(tab);
        scan(el('journalModal'), 'locked ' + tab);
      }
      profile.baristaXp = xpAt(30);
      openJournal('workshop');
      scan(el('journalModal'), 'workshop Lv.30');
      for (const lv of [40, 47]) {
        profile.baristaXp = xpAt(lv);
        openJournal('journey');
        scan(el('journalModal'), 'graduation Lv.' + lv);
      }
      profile.baristaXp = 76199;
      profile.journey.stamps = 9;
      openJournal('journey');
      book.querySelector('[data-trip]:enabled').click();
      scan(el('journalModal'), 'journey and diploma');
      openJournal('stats');
      el('journalContent').querySelectorAll('details').forEach(d => d.open = true);
      scan(el('journalModal'), 'late stats');
      profile.tales = tales.clean({ active: 'bear', equipped: 'cat', records: {
        bear: { chapter: 1, style: 0, shifts: 3, progress: 16 },
        cat: { chapter: 3, style: 1, guest: 'fox' },
        corgi: { chapter: 2, style: 1 },
        fox: { chapter: 0, style: 0, shifts: 1, progress: 2 } } });
      openJournal('tales');
      scan(el('journalModal'), 'story shelf');
      for (const id of CUSTOMERS.map(c => c.id)) {
        openTale(id);
        scan(el('journalModal'), 'story ' + id);
      }
      profile.workshop = workshop.clean({ lab: { done: workshop.series.lab.rounds.map(r => r.id) },
        festival: { done: workshop.series.festival.rounds.map(r => r.id) }, pace: 'speed' });
      openJournal('workshop');
      scan(el('journalModal'), 'themed shifts');
      const wrong = book.querySelector('[data-workshop="garden"][data-choice]:not([data-choice="' +
        workshop.choices(workshop.current(profile, 'garden')).answer + '"])');
      wrong.click();
      scan(el('journalModal'), 'themed shift wrong pick');
      book.querySelector('[data-lab-sign-input]').value = 'Na';
      book.querySelector('[data-lab-sign]').click();
      check(!/[àáâãèéêìíòóôõùúýăđĩũơưạ-ỹ]/iu.test(el('feedbackFloat').textContent), 'English signature toast');
      openJournal('projects');
      scan(el('journalModal'), 'projects');
      book.querySelector('[data-proj-build="terrace"]').click();
      scan(el('journalModal'), 'project confirm');
      book.querySelector('[data-proj-build="terrace"]').click();
      check(profile.projects.items.terrace.stage === 1 &&
        !/[àáâãèéêìíòóôõùúýăđĩũơưạ-ỹ]/iu.test(el('feedbackFloat').textContent), 'English project toast');
      book.querySelector('[data-proj-preview="terrace"][data-preview-stage="2"]').click();
      scan(el('journalModal'), 'project preview');
      closeAllModals();
      profile.needsRestock = false;
      startDay(profile.day);
      await delay(500);
      scan(el('gameFrame'), 'late shift');
      const boardText = [...el('gradSignboard').querySelectorAll('text')].map(x => Math.round(x.getComputedTextLength()));
      check(getComputedStyle(el('gradSignboard')).display !== 'none' && boardText.every(w => w <= 92),
        'Lv.50 board text fits ' + boardText.join('/'));
      Object.assign(dayState, { servedCount: 6, earnedSales: 120, starsSum: 18,
        reviews: Array.from({ length: 6 }, () => ({ stars: 3, walkout: false })) });
      finishDay();
      check(el('dayModal').classList.contains('open') && !el('dayTale').hidden &&
        !el('dayWorkshop').hidden, 'late report links');
      scan(el('dayModal'), 'late report');
      openTale('bear');
      book.querySelector('[data-op="brew"]').click();
      check(gameMode === 'practice', 'story order started');
      await delay(500);
      scan(el('gameFrame'), 'story order');
      click('btnFinishPractice');
      openJournal('workshop');
      book.querySelector('[data-workshop="garden"][data-choice="' +
        workshop.choices(workshop.current(profile, 'garden')).answer + '"]').click();
      check(gameMode === 'practice', 'themed shift started');
      await delay(500);
      scan(el('gameFrame'), 'themed shift order');
      click('btnFinishPractice');
      const issues = report.filter(r => r.vietnamese.length || r.overflow.length);
      check(!issues.length, JSON.stringify(issues));
      el('result').textContent = 'PASS English scan ' + report.length + ' screens';
      return;
    }
    if (window.oosOnly || window.toastOnly) {
      if (window.oosOnly) testOutOfStock();
      else await testToast();
      el('result').textContent = 'PASS '+checks.length+' '+checks.join(', ');
      return;
    }
    click('btnStartPlay');
    if (sessionStorage.phase) {
      checks.push(...JSON.parse(sessionStorage.phase));
      check(dayState.index === 1 && profile.coins === Number(sessionStorage.balance) && comboStreak === 1,
        'page reload during animation');
      check(!order.serving && cup.layers.length === 0, 'next customer ready');
      cup.layers = structuredClone(order.layers);
      order.toppings.forEach(t => addTopping(t));
      for (let i = 0; i < order.ice; i++) addTopping('ice');
      serveDrink();
      const balance = profile.coins;
      await delay(2650);
      check(dayState.index === 2 && profile.coins === balance, 'normal animation');
      check(comboStreak === 2, 'combo progression');
      const invalid = SaveManager.exportCode({ ...profile, career: { day: 1, queue: [] } });
      click('btnSettings');
      el('saveCodeBox').value = invalid;
      importSave();
      check(saved().coins === balance && dayState.index === 2 && el('saveMsg').textContent.includes('❌'), 'reject invalid resume');
      closeAllModals();
      profile.coins = 0;
      profile.liquidBatches = { coffee: [{amount:.8,daysLeft:1}], milk: [], matcha: [] };
      profile.needsRestock = true;
      profile.career = null;
      enterCareer();
      check(el('btnConfirmOpenDay').disabled && !!el('btnClaimBailout'), 'prevent empty day');
      click('btnClaimBailout');
      check(!el('btnConfirmOpenDay').disabled && getLiquidStock('coffee') === 3.8, 'free supplies');
      click('btnConfirmOpenDay');
      check(dayState.queue.some(canMakeRecipe), 'viable order');
      profile.liquidBatches.coffee = [{amount:.95,daysLeft:1}];
      startPouring('coffee');
      for (let i=0; i<55; i++) {
        lastTs = performance.now() - 50;
        tick(performance.now());
      }
      check(getTotalFill() >= .95 - 1e-8 && !getMissingIngredientsForOrder().length, '95 percent boundary');
      click('btnServe');
      check(saved().career.index === 1, '95 percent accepted');
      await phaseTwo();
      await phaseThree();
      if (!window.probeRetention) { await testJourney(); await testTales(); testGradFixes(); testReplay(); await testWorkshop(); await testOnboarding(); await testResultExit(); await testRewardAds(); await testToast(); testSteps(); testTicketLayout(); testRequestChips(); testOutOfStock(); testCozy(); }
      if (el('result').textContent === 'WAIT') el('result').textContent = 'PASS '+checks.length+' '+checks.join(', ');
      return;
    }
    {
      const [ew, eh] = window.expectedViewport.split(/[,x]/).map(Number);
      const phoneView = ew < 500;
      check(innerWidth === ew && innerHeight === eh && matchMedia('(hover: hover) and (pointer: fine)').matches === !phoneView,
        'viewport ' + ew + 'x' + eh + (phoneView ? ' touch' : ' mouse'));
      // The 430px design frame must fit the screen width exactly on phones (no side overflow).
      if (phoneView) check(Math.abs(el('gameFrame').getBoundingClientRect().width - ew) < 1.5 && document.documentElement.scrollWidth <= ew, 'frame fills phone width');
    }
    check(dayState.queue.length === 4 && order.recipe.id === 'iced_coffee'
      && dayState.queue.slice(0, 3).map(o => o.recipe.id).join(',') === 'iced_coffee,bac_xiu,matcha_cream', 'legacy first day');
    check(['gradTrophy','projectShowcase','workshopShowcase','dayWorkshop','dayGraduation'].every(gone), 'Lv.1 hides late-game counter items');
    {
      // ft-motion: auto -> reduced -> full -> auto; reduced mode spawns no particles.
      const html = document.documentElement, fx = particles.length;
      click('btnToggleMotion');
      check(profile.settings.reducedMotion === true && html.classList.contains('reduced-motion') && el('btnToggleMotion').textContent.includes('Giảm'), 'reduced motion on');
      spawnSparkles(100, 100, '#fff', 12);
      check(particles.length === fx, 'reduced motion spawns no particles');
      click('btnToggleMotion');
      check(profile.settings.reducedMotion === false && !html.classList.contains('reduced-motion'), 'full motion');
      spawnSparkles(100, 100, '#fff', 4);
      check(particles.length === fx + 4, 'full motion spawns particles');
      particles.length = fx;
      click('btnToggleMotion');
      check(profile.settings.reducedMotion === 'auto' && el('btnToggleMotion').textContent.includes('Tự động'), 'motion back to auto');
    }
    const original = JSON.stringify(saved().career.queue.map(o => [o.recipe.id, o.customerId, o.price, o.layers]));
    const dispenser = document.querySelector('.liquid-btn[data-liquid="coffee"]');
    dispenser.dispatchEvent(new PointerEvent('pointerdown',{pointerId:1}));
    window.dispatchEvent(new PointerEvent('pointerup',{pointerId:2}));
    check(pouringLiquid === 'coffee', 'second pointer ignored');
    click('btnRecipes');
    check(pouringLiquid === null, 'modal stops pouring');
    closeAllModals();
    startPouring('coffee');
    for (let i = 0; i < 25; i++) {
      lastTs = performance.now() - 50;
      tick(performance.now());
    }
    stopPouring();
    addTopping('ice');
    shakeCup();
    const fill = getTotalFill();
    const patience = order.patience;
    check(fill > .47 && fill < .49, 'pour');
    await reload();
    check(order.patience === patience, 'patience preserved');
    check(getTotalFill() === fill && cup.iceScoops === 1 && cup.shakes === 1, 'cup reload');
    check(original === JSON.stringify(saved().career.queue.map(o => [o.recipe.id, o.customerId, o.price, o.layers])), 'same queue');
    click('btnEndless');
    click('btnEndless');
    check(getTotalFill() === fill && getLiquidStock('coffee') === saved().liquidBatches.coffee[0].amount, 'endless return');
    cup.layers[0].amount += consumeLiquid('coffee', 1 - fill);
    addTopping('ice');
    addTopping('ice');
    const before = profile.coins;
    click('btnServe');
    const paid = saved().coins;
    check(paid > before && saved().stars === 3 && saved().career.index === 1, 'immediate settlement');
    serveDrink();
    await reload();
    check(profile.coins === paid && dayState.index === 1 && getTotalFill() === 0 && comboStreak === 1, 'settle once');
    const q = dayState.quests[0];
    q.progress = q.target;
    check(claimQuest(q.id) && !claimQuest(q.id), 'single claim');
    await reload();
    check(!claimQuest(q.id) && dayState.quests[0].claimed, 'claim persists');
    profile.equip.helper = 1;
    cup.layers = structuredClone(order.layers);
    maybeTriggerHelperCat();
    resetCurrentCup();
    await delay(800);
    check(!cup.iceScoops, 'cancel helper');
    order.patience = 0.1;
    tick(lastTs + 1000);
    await reload();
    check(dayState.index === 2 && dayState.walkouts === 1, 'legacy day 1 walkout');
    profile.toppingStock.cream = 0;
    refuseOutOfStockOrder();
    await reload();
    check(dayState.index === 3 && dayState.walkouts === 2, 'refusal');
    handleCareerWalkout();
    await reload();
    check(profile.day === 2 && saved().needsRestock && !saved().career, 'close once');
    const after = profile.coins;
    finishDay();
    check(profile.coins === after, 'no second rent');
    check(!shown('btnDoubleCoinsAd'), 'legacy day 1 report hides double coins');
    profile.coins = 500;
    profile.liquidBatches.coffee = [{amount:11,daysLeft:2}];
    saveProfile();
    click('btnStartNextDay');
    const plusCoffee = () => el('restockList').querySelector('[data-restock-kind="liquid"][data-restock-id="coffee"][data-restock-dir="1"]');
    plusCoffee().click();
    check(getLiquidStock('coffee') === 11 && getEffectiveLiquidStock('coffee') === 12
      && getRestockDraftSummary().totalCost === 4 && profile.coins === 500, 'partial step drafted without debiting');
    document.querySelectorAll('.mkt-card')[1].click();
    check(getRestockDraftSummary().totalCost === 49 && profile.coins === 500, 'marketing drafted without debiting');
    await reload();
    check(profile.coins === 500 && getLiquidStock('coffee') === 11 && pendingMarketingId === 'none',
      'reload before confirming leaves coins and stock untouched');
    plusCoffee().click();
    document.querySelectorAll('.mkt-card')[1].click();
    click('btnConfirmOpenDay');
    check(getLiquidStock('coffee') === 12 && profile.coins === 451
      && dayState.marketingId === 'flyer' && dayState.restockCost === 49, 'confirm open commits cart and marketing');
    await reload();
    check(dayState.marketingId === 'flyer' && dayState.restockCost === 49, 'resume with marketing');
    profile.toppingStock.boba = 2;
    profile.snackStock.mochi = 2;
    addTopping('boba');
    addSnackToCup('mochi');
    await reload();
    check(cup.boba.length === 16 && cup.snack === 'mochi' && profile.toppingStock.boba === 1 &&
      profile.snackStock.mochi === 1, 'topping and snack debited once');
    const code = SaveManager.exportCode(profile);
    click('btnSettings');
    el('saveCodeBox').value = code;
    importSave();
    check(dayState.day === 2 && profile.coins === 451, 'import');
    click('btnShop');
    const ad = el('btnSponsorAd');
    ad.click();
    ad.click();
    await delay(1100);
    ad.click();
    check(saved().coins === 496 && saved().sponsorUsedDay === 2, 'ad once');
    click('btnSettings');
    click('btnResetSave');
    click('btnResetSave');
    await delay(3000);
    check(profile.coins === 30 && saved().day === 1 && saved().career.index === 0, 'reset without stale payment');
    if (el('result').textContent !== 'WAIT') return;
    cup.layers = [{liquid:'coffee',amount:1}];
    for (let i=0;i<3;i++) addTopping('ice');
    click('btnServe');
    sessionStorage.phase = JSON.stringify(checks);
    sessionStorage.balance = profile.coins;
    location.reload();
  } catch (err) {
    el('result').textContent += ' FAIL ' + err.stack + ' after ' + checks.join(', ');
  }
}
