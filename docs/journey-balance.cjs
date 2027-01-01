// Paired career simulation. Uses the real reward paths with synthetic drink grades.
// Each VM has in-memory state only. No player data or device storage is opened.
const fs = require('node:fs');
const vm = require('node:vm');
const simDate = process.env.SIM_DATE ?? '2027-01-01';
const noon = new Date(simDate + 'T12:00:00').getTime();
class SimDate extends Date {
  constructor(...args) { super(...(args.length ? args : [noon])); }
  static now() { return noon; }
}
const assert = require('node:assert/strict');
let seed;
const noop = () => {};
const env = {
  console, performance, assert, Date: SimDate, simDate, Math:Object.create(Math), resetSeed:n=>{seed=n;},
  URLSearchParams, location: { search: '?lang=vi' },
  document: require('./game-document.cjs')(),
  BaristaAudio:new Proxy({},{get:()=>noop}),GameSDK:{gameplayStop:noop, happyTime: () => {}}
};
env.window = env;
env.Math.random = () => (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
for (const file of ['i18n','recipes','liquid-physics','journal','friendship','barista-xp','daily-meta',
                    'decor-studio','challenges','goals','journey','workshop','tales','save-manager','game']) {
  let src = fs.readFileSync('js/'+file+'.js','utf8');
  if (file==='game') {
    function stripUI(from,to) {
      const start=src.indexOf(from),end=src.indexOf(to);
      assert.ok(start>=0 && end>start,from);
      src=src.slice(0,start)+'  }\n'+src.slice(end);
    }
    stripUI('    // STEP 1: Lift','  function goalLabel');
    stripUI("document.getElementById('btnDayJournal').textContent",'  const DESIGN_W');
    const scoring='const stars = totalScore >= 85 ? 3 : totalScore >= 60 ? 2 : 1;';
    const boot="document.addEventListener('contextmenu'";
    assert.ok(src.includes(scoring) && src.includes(boot));
    src=src.split(boot)[0].replace(scoring,'const stars = window.simStars;')+
      '('+simulate.toString()+')();})();';
  }
  vm.runInNewContext(src,env);
}

function simulate(){
  assert.equal(todayIsoDate(), simDate, 'SIM_DATE must be a valid local date (YYYY-MM-DD)');
  renderDayJourney=applyBranchTheme=updateQuestBadgeUI=updateComboUI=updateTopResources=
    showLevelFeedback=popFeedback=updateServeButton=saveProfile=setCustomerExpression=closeAllModals=stopPouring=()=>{};
  gameMode='career';
  function purchases(){
    const plan=[];
    const add=(cost,apply,stars=0,master=false)=>plan.push({cost,apply,stars,master});
    const liquid=id=>add(LIQUIDS[id].price,()=>profile.ownedLiquids.push(id));
    const branch=i=>add(BRANCHES[i].price,()=>profile.branch=i,BRANCHES[i].reqStars);
    const decor=d=>add(d.price,()=>profile.decors.push(d.id));
    liquid('strawberry');
    liquid('mango');
    add(EQUIPMENT.find(e=>e.id==='espresso_lvl').prices[0],()=>profile.equip.espresso_lvl=1);
    branch(1);
    liquid('taro');
    liquid('soda');
    for(const r of SIGNATURE_RECIPES) add(RND_COST,()=>profile.unlockedSignatures.push(r.id));
    DECORS.slice(0,2).forEach(decor);
    branch(2);
    DECORS.slice(2).forEach(decor);
    for(const e of EQUIPMENT) e.prices.forEach((price,i)=>{
      if(e.id!=='espresso_lvl'||i>0) add(price,()=>profile.equip[e.id]=i+1);
    });
    for(const s of CUP_SKINS.slice(1)) add(s.price,()=>profile.ownedSkins.push(s.id));
    for(const e of EQUIPMENT) e.masterPrices.forEach((price,i)=>
      add(price,()=>profile.equip[e.id]=i+4,0,true));
    for(const it of decorStudio.ITEMS) if(it.currency==='coins')
      add(it.price,()=>profile.decorStudio.owned.push(it.id));
    return plan;
  }
  function career(seed,participate){
    window.resetSeed(seed);
    profile=SaveManager.createDefaultState();
    const plan=purchases(),j=profile.journey;
    let sec=0,minutesTo50;
    for(let day=1;day<=330;day++){
      journey.start(j,day);
      if(participate && journey.unlocked(profile) && !j.active)
        journey.choose(profile,j.slots[j.stamps%3].id,false);
      const {queue}=buildDayQueue(day,profile.nextWeather,'none',profile.hotTrendDays>0);
      dayState={day,active:true,weather:profile.nextWeather,marketingId:'none',queue,
        quests:buildDailyQuests(day,queue),earnedSales:0,earnedTips:0,walkouts:0,
        servedCount:0,starsSum:0,reviews:[],hotTrendActive:profile.hotTrendDays>0,
        restockCost:0,wasteCost:0,index:0};
      comboStreak=0;
      sec+=30;
      for(const o of queue){
        order=o;
        const x=Math.random();
        if(x<.1){dayState.walkouts++;comboStreak=0;sec+=o.maxPatience+1.05;continue;}
        window.simStars=x<.75?3:x<.95?2:1;
        cup=createEmptyCup();
        cup.layers=o.layers;
        cup.iceScoops=o.ice;
        cup.shakes=3;
        for(const a of o.toppings) cup[a]=a==='boba'?[{}]:true;
        sec+=Math.min(10,o.maxPatience)+2.345;
        o.patience=Math.max(0,o.maxPatience-10);
        if(window.simStars===3){
          journey.advance(j,'perfect',day);
          updateQuestProgress('perfect_pours',1);
          awardBaristaXp(4);
        }
        serveDrink();
        assert.ok(o.serving);
      }
      if(day>1) addCoins(-10*queue.length);
      finishDay();
      repairMachine();
      const lv=baristaXp.getLevelInfo(profile.baristaXp);
      while(plan.length){
        const b=plan[0];
        if((b.master&&!lv.masterUnlocked)||profile.coins<b.cost+100||profile.stars<b.stars)break;
        plan.shift();
        addCoins(-b.cost);
        b.apply();
      }
      if(!minutesTo50&&lv.level===50)minutesTo50=sec/60;
    }
    assert.ok(minutesTo50);
    return {minutesTo50,coins:profile.coins,stars:profile.stars,served:profile.journal.served,
      xp:profile.baristaXp,stamps:j.stamps};
  }
  const pairs=20;
  let base=0,withTasks=0,stamps=0,xpGain=0;
  for(let i=0;i<pairs;i++){
    const a=career(42+i,false),b=career(42+i,true);
    for(const key of ['coins','stars','served']) assert.equal(a[key],b[key],key+' pair '+i);
    assert.equal(a.stamps,0);
    assert.ok(b.stamps>0);
    assert.equal(b.xp-a.xp,b.stamps*60);
    base+=a.minutesTo50;
    withTasks+=b.minutesTo50;
    stamps+=b.stamps;
    xpGain+=100*(b.xp/a.xp-1);
  }
  console.log('PASS paired runs',{pairs,base:base/pairs,withTasks:withTasks/pairs,
    stamps:stamps/pairs,xpPercent:xpGain/pairs});
}
