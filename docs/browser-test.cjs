// Run with Node 22 and CHROME_PATH set to Chrome/Edge. Only a fresh temporary
// browser profile and a temporary game copy are used. No player data is opened.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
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
  <pre id="result">WAIT</pre><script>
  window.probeRetention = ${process.env.PROBE_RETENTION === '1'};
  window.onerror = (m,f,l) => document.getElementById('result').textContent='ERROR '+m+' '+l;
  </script>`));
let dom;
try {
  dom = execFileSync(browser, [
  '--headless', '--disable-gpu', '--disable-background-networking', '--no-first-run',
  '--user-data-dir=' + path.join(dir, 'profile'), '--virtual-time-budget=95000',
  '--window-size=' + (process.env.VIEWPORT || '390,844'), '--dump-dom',
  require('node:url').pathToFileURL(page).href
], { windowsHide:true, encoding:'utf8', maxBuffer: 3000000, timeout: 45000 });
 } finally {
  const tmp = path.resolve(require('node:os').tmpdir());
  const target = fs.realpathSync(dir);
  if (path.dirname(target) === fs.realpathSync(tmp) && /^barista-test-[a-zA-Z0-9]+$/.test(path.basename(target))) {
    fs.rmSync(target, { recursive: true, force: true, maxRetries: 3 });
  }
}
const result = dom.match(/<pre id="result">([\s\S]*?)<\/pre>/)?.[1];
console.log(result);
if (!result?.startsWith('PASS')) process.exitCode = 1;

async function browserTests() {
  const el = id => document.getElementById(id);
  const click = id => el(id).click();
  const shown = id => !el(id).hidden && getComputedStyle(el(id)).display !== 'none';
  const gone = id => el(id).hidden && getComputedStyle(el(id)).display === 'none';
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const saved = () => JSON.parse(localStorage.getItem('boba_paws_barista_save_v3')).d;
  const checks = [];
  function check(ok, name) {
    if (!ok) throw Error(name);
    checks.push(name);
  }
  async function reload() {
    window.dispatchEvent(new Event('pagehide'));
    showStartScreen();
    profile = await SaveManager.init();
    click('btnStartPlay');
  }
  async function testWorkshop() {
    showStartScreen();
    profile=SaveManager.reset();
    profile.baristaXp=76199;
    click('btnStartPlay');
    const book=el('journalContent');
    profile.pendingInviteCustId='cat';
    profile.hearts.bear=50;
    tales.start(profile,'bear',0);
    cup.layers=[{liquid:'coffee',amount:consumeLiquid('coffee',.35)}];
    saveProfile(true);
    const snapshot=()=>{
      const {workshop:ignored,updatedAt,...s}=saved();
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
      check(profile.workshop[k].done.length===i && !el('btnRepeatPractice').disabled,'wrong theme condition '+r.id);
      click('btnRepeatPractice');
      pour(true);
      check(saved().workshop[k].done.length===i+1 && el('btnRepeatPractice').disabled,'settle once '+r.id);
      click('btnFinishPractice');
      check(!privateOrder && getTotalFill()===.35 && snapshot()===before,'preserved save '+r.id+' '+JSON.parse(before).filter(([k,v])=>JSON.stringify(v)!==JSON.stringify(Object.fromEntries(JSON.parse(snapshot()))[k])).map(([k])=>k));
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
    check(snapshot()===before,'save after reload '+JSON.parse(before).filter(([k,v])=>JSON.stringify(v)!==JSON.stringify(Object.fromEntries(JSON.parse(snapshot()))[k])).map(([k])=>k));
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
    wkStart();
    check(privateOrder.speedSec===24 && order.patience===24,'week speed mode starts 24s timer');
    check(getComputedStyle(document.querySelector('.goal-progress-wrap')).display!=='none' && el('goalText').textContent.includes('24s'),'week speed countdown bar visible');
    tick(lastTs + 25000);
    check(el('practiceResult').classList.contains('open') && el('practiceScore').textContent.includes('Hết giờ'),'week speed timeout opens free retry modal');
    click('btnFinishPractice');
    book.querySelector('[data-workshop-pace="chill"]').click();
    check(saved().workshop.pace==='chill','week pace switches back to chill');
    // Complete all 4 rounds of lab, festival & week and verify showcase icons
    for (const k of ['lab', 'festival', 'week']) {
      for (let i = 0; i < 4; i++) {
        const r = workshop.current(profile, k);
        pick(k, workshop.choices(r).answer);
        const req = order;
        cup.layers = req.layers.map(l => ({ ...l }));
        cup.iceScoops = req.ice;
        cup.shakes = req.needsShake ? 3 : 0;
        for (const top of req.toppings) cup[top] = top === 'boba' ? Array(16).fill({}) : true;
        if (privateOrder.snack) cup.snack = privateOrder.snack;
        serveDrink();
        check(saved().workshop[k].done.length === i + 1, 'extended 5C clear ' + r.id);
        click('btnFinishPractice');
      }
    }
    check(shown('workshopShowcase') && el('workshopShowcase').textContent.includes('📜') && el('workshopShowcase').textContent.includes('🎪') && el('workshopShowcase').textContent.includes('🎓'), 'all 3 extended 5C rewards displayed on counter');
    check(profile.workshop.metrics.clears >= 12 && profile.workshop.metrics.starts >= 13, 'workshop telemetry recorded');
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
    book.querySelector('[data-proj-toggle="terrace"]').click();
    check(gone('projectShowcase') && el('projectShowcase').textContent === '', 'project showcase hidden when toggled off');
    // Stage 5E: Lv.50 Graduation Trophy, Signature Drink, Partner & Post-50 replay links
    check(shown('gradTrophy'), 'Lv.50 graduation trophy shown on counter');
    document.querySelector('[data-journal="journey"]').click();
    check(book.textContent.includes('BẰNG TỐT NGHIỆP'), 'Lv.50 graduation diploma rendered in journey tab');
    book.querySelector('[data-grad-drink="matcha_latte"]').click();
    book.querySelector('[data-grad-partner="bear"]').click();
    check(saved().graduation.sigDrinkId === 'matcha_latte' && saved().graduation.partnerId === 'bear', 'graduation drink and partner saved');
    book.querySelector('[data-grad-trophy="1"]').click();
    check(gone('gradTrophy') && !saved().graduation.showTrophy, 'graduation trophy toggles off');
    book.querySelector('[data-grad-trophy="1"]').click();
    check(shown('gradTrophy') && saved().graduation.showTrophy, 'graduation trophy toggles back on');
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
      profile.baristaXp=76199;
      profile.coins=2000;
      profile.stars=200;
      click('btnStartPlay');
    }
    function finish(){
      const d=dayState;
      d.servedCount=6;
      d.earnedSales=120;
      d.starsSum=18;
      d.reviews=Array.from({length:6},()=>({stars:3,walkout:false}));
      finishDay();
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
    function snapshot(){
      const p=profile;
      return JSON.stringify([p.career,p.pendingInviteCustId,p.liquidBatches,p.toppingStock,p.snackStock,p.coins,p.stars,
        p.baristaXp,p.hearts,p.machineDurability,p.journal,{...p.journey,metrics:{...p.journey.metrics,sessionSec:0}},p.dailyMeta,p.hotTrendDays,p.ownedLiquids,p.challenges]);
    }
    for(const [i,c] of CUSTOMERS.entries()){
      reset();
      const id=c.id, other=CUSTOMERS[(i+1)%CUSTOMERS.length].id;
      profile.hearts[id]=49;
      openJournal('tales');
      check(book.querySelectorAll('.tale-cover').length===6,'six covers');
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
      check(profile.tales.records[id].chapter===1,'one-star failure');
      click('btnRepeatPractice');
      correct();
      check(saved().tales.records[id].chapter===2,'retry succeeds '+id+' '+el('practiceScore').textContent);
      check(snapshot()===before,'unchanged after retry '+id+' fields '+JSON.parse(before).map((v,n)=>JSON.stringify(v)===JSON.stringify(JSON.parse(snapshot())[n])?'':n).join(','));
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
      check(saved().tales.records[id].chapter===3 && wallet===snapshot(),'party no payout');
      check(book.querySelectorAll('.tale-print img').length===2 && book.querySelectorAll('details').length===3,'photo and replay');
      check(book.scrollWidth<=book.clientWidth+1,'album fits');
      act('display');
      check(el('taleCounter').hidden && saved().tales.equipped===null,'remove cloth');
      act('display');
      check(!el('taleCounter').hidden && el('taleCounter').dataset.stage==='3','display cloth');
      act('list');view(id);
      check(!book.querySelector('[data-op="brew"]') && wallet===snapshot(),'no duplicate on reread');
    }
    reset();
    profile.hearts.bear=50;
    profile.pendingInviteCustId='cat';
    profile.tales=tales.clean({active:'bear',records:{bear:{chapter:1,style:0,shifts:3,progress:16}}});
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
    openTale('bear');
    act('brew');
    correct();
    click('btnFinishPractice');
    check(JSON.stringify(saved().career)===paused && saved().pendingInviteCustId==='cat','win restores queue patience and cup');
    check(saved().tales.records.bear.chapter===2,'story reward survives career restore');
    click('btnCloseJournal');
    const bp=SaveManager.exportCode(profile);
    showStartScreen();
    click('btnStartSettings');
    click('btnResetSave');click('btnResetSave');
    check(!Object.keys(saved().tales.records).length,'story reset');
    click('btnSettings');el('saveCodeBox').value=bp;click('btnImportSave');
    check(profile.tales.records.bear.chapter===2 && getTotalFill()===.35,'BP3 story recovery');
  }

  async function testJourney() {
    showStartScreen();
    profile=SaveManager.reset();
    click('btnStartPlay');
    const pin=el('journeyPin');
    const tab=()=>document.querySelector('[data-journal="journey"]').click();
    const choose=id=>el('journalContent').querySelector('[data-trip="'+id+'"]').click();
    check(pin.hidden,'journey initially locked');
    profile.baristaXp=10045;
    updateTopResources();
    check(pin.hidden,'journey locked until 20');
    profile.hearts.cat=50;
    updateTopResources();
    check(!pin.hidden,'one soulmate unlocks pin');
    profile.hearts.cat=0;
    profile.baristaXp=10046;
    updateTopResources();
    check(!pin.hidden,'level 20 unlocks without hearts');
    const viewTime=profile.journey.metrics.sessionSec;
    const playTime=profile.journal.metrics.playSec;
    const initial=order.patience;
    pin.click();
    tick(lastTs+2100);
    check(profile.journey.metrics.sessionSec>=viewTime+2 && profile.journal.metrics.playSec===playTime &&
      initial===order.patience,'visible session time excludes modal from pours');
    check(el('journalContent').querySelectorAll('[data-trip]').length===3,'three journey offers');
    check(el('journalContent').scrollWidth<=el('journalContent').clientWidth+1,'album fits');
    choose('perfect');
    click('btnCloseJournal');
    check(saved().journey.active==='perfect' && pin.textContent.includes('0/12'),'pinned in career');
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
    const rent=getCurrentBranch().rent;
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
    click('btnImportSave');
    check(profile.journey.stamps===5 && profile.journey.rewardDay===2 && profile.baristaXp===baseXP+65,'BP3 restores settlement without replay');
  }

  async function phaseThree() {
    const tab = name => document.querySelector('[data-journal="'+name+'"]').click();
    const active = id => el(id).classList.contains('open');
    const select = id => document.querySelector('[data-theme="'+id+'"]').click();
    showStartScreen();
    profile = SaveManager.reset();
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
      check(next().id === 'barista_lv','recommend XP');
      runGoalAction(next().action);
      check(active('questsModal') && el('baristaXpCard').style.display !== 'none','goal opens XP panel');
      closeAllModals();
      for (let level = 12; level < 50; level++) {
        profile.baristaXp = Array.from({length:level-1}, (_,i)=>baristaXp.xpForLevel(i+1)).reduce((a,b)=>a+b,0);
        const g = next();
        check(g.id === 'barista_lv' && g.shortLabel === baristaXp.nextMilestoneReward(level) && g.pct < 100 &&
          g.pct === Math.round(level / baristaXp.nextMilestone(level).level * 100),
          'XP milestone ' + level);
      }
      profile.baristaXp = 76199;
      check(next().id === 'complete','only complete after level 50');
      el('result').textContent = issues.length ? 'FAIL ' + issues.join(' | ') : 'PASS retention boundaries ' + checks.length;
      return;
    }
    profile.coins = 200;
    profile.stars = 160;
    profile.branch = 2;
    profile.unlockedSignatures = ['sig_royal_matcha'];
    profile.journal.cards = ['cat','fox','bunny','corgi','capybara'];
    updateTopResources();
    check(el('goalText').textContent.includes('Gấu Bơ'), 'next goal points to missing bear postcard');
    openJournal('cards');
    const invBtn = el('journalContent').querySelector('[data-invite="bear"]');
    check(!!invBtn && !invBtn.disabled, 'bear invite button available');
    invBtn.click();
    check(profile.pendingInviteCustId === 'bear' && profile.coins === 130, 'invite debits 70 and sets pendingInviteCustId');
    check(saved().pendingInviteCustId === 'bear', 'pendingInviteCustId saved');
    tab('stats');
    check(el('journalContent').textContent.includes('Mốc tiến độ'), 'telemetry section visible in stats');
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
    openQuestsModal();
    check(el('baristaXpCard').textContent.includes('Barista Lv.'), 'barista xp card visible in quests modal');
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
      await delay(500);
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
      await delay(500);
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
        await delay(500);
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
    delete old.journal;
    delete old.journey;
    delete old.tales;
    const raw=JSON.stringify(old);
    let hash=0x811c9dc5;
    for(let i=0;i<raw.length;i++) hash=Math.imul(hash^raw.charCodeAt(i),0x01000193);
    const legacy=JSON.stringify({v:9,h:(hash>>>0).toString(16).padStart(8,'0'),d:old});
    click('btnSettings');
    el('saveCodeBox').value='BP3.'+btoa(String.fromCharCode(...new TextEncoder().encode(legacy)));
    click('btnImportSave');
    check(getTotalFill()===.35 && getLiquidStock('coffee')===3.65 && !profile.journal.days,'v9 paused cup');
    check(JSON.stringify(saved().career.queue)===JSON.stringify(old.career.queue),'v9 customer queue');
    order.customer=CUSTOMERS.find(c=>c.id==='cat');
    cup.layers[0].amount+=consumeLiquid('coffee',.65);
    for(let i=0;i<order.ice;i++) addTopping('ice');
    const base=order.price+Math.round(15*getTipMultiplier());
    const wallet=profile.coins;
    click('btnServe');
    serveDrink();
    check(saved().coins===wallet+base+4 && saved().journal.cards.join(',')==='cat','favorite once');
    await reload();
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
    click('btnImportSave');
    check(profile.needsRestock && saved().journal.theme==='night' && saved().journal.wins===1 &&
        saved().coins===balance && saved().journal.history.length===3,'BP3 restores full journal');
  }

  async function phaseTwo() {
    const storageKey = 'boba_paws_barista_save_v3';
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
    el('stockBudget').value=13;
    el('stockBudget').oninput();
    check(el('btnBuyPlan').disabled, 'reserve basic drink');
    el('stockBudget').value=14;
    el('stockBudget').oninput();
    click('btnBuyPlan');
    buyPlan();
    check(profile.coins===76 && getLiquidStock('coffee')===4 && pendingRestockCost===14,'quick buy once');
    await reload();
    check(pendingRestockCost===14 && getLiquidStock('coffee')===4,'quick buy persists');
    click('btnForecast');
    const preview = planStock(forecastPreview, Number(el('stockBudget').value));
    check(preview.spent>0 && preview.spent<=76,'budget');
    click('btnBuyPlan');
    check(preview.rows.every(r=>Math.abs((r.liquid?getLiquidStock(r.id):getToppingStock(r.id))-r.stock-r.buy)<.001)
      && saved().coins===76-preview.spent,'preview matches actual');
    click('btnConfirmOpenDay');
    check(dayState.restockCost===14+preview.spent,'bulk cost counted once');

    const activeDay = JSON.stringify(saved().career);
    click('btnEndless');
    const previousCoins = profile.coins;
    const previousStars = profile.stars;
    const previousStock = JSON.stringify(profile.liquidBatches);
    order = makeSingleOrder(RECIPES[0],CUSTOMERS[0],false,false,1,-1,{basic:true});
    cup.layers=[{liquid:'milk',amount:1}];
    click('btnServe');
    check(profile.coins===previousCoins && profile.stars===previousStars,'race failed no award');
    await delay(1700);
    check(endlessState.lives===2 && el('cupReport').textContent.includes('Tầng 1'), 'race loss and feedback');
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
    check(el('practiceList').children.length === 18, 'all regular and signature recipes');
    for (let i=0; i<18; i++) {
      el('practiceList').children[i].click();
      cup.layers=structuredClone(order.layers);
      maybeTriggerHelperCat();
      if (cup.helperTriggered) throw Error('helper in practice');
      for (let n=0; n<order.ice; n++) addTopping('ice');
      order.toppings.forEach(t=>addTopping(t));
      if (order.needsShake) for(let n=0;n<3;n++) shakeCup();
      click('btnServe');
      if (!el('practiceScore').textContent.includes('100/100')) throw Error(order.recipe.id);
      if (i<17) click('btnChangePractice');
    }
    click('btnFinishPractice');
    check(localStorage.getItem(storageKey)===rich, '18 perfect practices without save changes');
    click('btnStartEndless');
    handleEndlessStrike('test');
    handleEndlessStrike('test');
    handleEndlessStrike('test');
    check(el('endlessModal').classList.contains('open') && saved().bestEndless===88, 'higher existing record retained');
  }

  try {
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
      click('btnImportSave');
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
      if (!window.probeRetention) { await testJourney(); await testTales(); await testWorkshop(); }
      if (el('result').textContent === 'WAIT') el('result').textContent = 'PASS '+checks.length+' '+checks.join(', ');
      return;
    }
    check(dayState.queue.length === 4 && order.recipe.id === 'iced_coffee', 'first day');
    check(['gradTrophy','projectShowcase','workshopShowcase','dayWorkshop','dayGraduation'].every(gone), 'Lv.1 hides late-game counter items');
    const original = JSON.stringify(saved().career.queue.map(o => [o.recipe.id, o.customerId, o.price, o.layers]));
    const dispenser = document.querySelector('.liquid-btn[data-liquid="coffee"]');
    dispenser.dispatchEvent(new PointerEvent('pointerdown',{pointerId:1}));
    window.dispatchEvent(new PointerEvent('pointerup',{pointerId:2}));
    check(pouringLiquid === 'coffee', 'second pointer ignored');
    click('btnShop');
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
    handleCareerWalkout();
    await reload();
    check(dayState.index === 2 && dayState.walkouts === 1, 'walkout');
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
    const originalAd = GameSDK.showRewardedAd;
    GameSDK.showRewardedAd = async () => { throw Error('offline'); };
    await el('btnDoubleCoinsAd').onclick();
    check(profile.coins === after && !adBusy && !doubleAdClaimed, 'failed ad pays nothing');
    GameSDK.showRewardedAd = async () => true;
    await Promise.all([el('btnDoubleCoinsAd').onclick(),el('btnDoubleCoinsAd').onclick()]);
    check(saved().coins === after + Math.max(35,dayState.earnedTips), 'double click day ad');
    GameSDK.showRewardedAd = originalAd;
    profile.coins = 500;
    profile.liquidBatches.coffee = [{amount:11,daysLeft:2}];
    click('btnStartNextDay');
    const stock = () => Array.from(el('restockList').querySelectorAll('.restock-item .shop-buy'));
    stock()[0].click();
    check(getLiquidStock('coffee') === 12 && profile.coins === 496, 'partial pack');
    document.querySelectorAll('.mkt-card')[1].click();
    await reload();
    check(pendingMarketingId === 'flyer' && pendingRestockCost === 49 && profile.coins === 451, 'marketing reload');
    click('btnConfirmOpenDay');
    check(dayState.marketingId === 'flyer' && dayState.restockCost === 49, 'open with marketing');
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
    click('btnImportSave');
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
