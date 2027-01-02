const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const env = require('./vi-context.cjs')();
for (const file of ['journal','goals','recipes']) vm.runInNewContext(fs.readFileSync('js/'+file+'.js','utf8'),env);
const book = env.window.BaristaJournal;
const goals = env.window.BaristaGoals;
const data = env.window.BARISTA_DATA;
function shift(day,stars=[3,3,3,3],lost=0) {
  return {day,servedCount:stars.length,starsSum:stars.reduce((a,b)=>a+b,0),
    earnedSales:100,earnedTips:28,walkouts:lost,
    reviews:stars.map((n,i)=>({stars:n,isVip:i===0})).concat(Array(lost).fill({walkout:true,stars:0}))};
}

test('all preferences match real recipes and reject other choices',()=>{
  const samples = [
    ['cat','bac_xiu','matcha_cream'],['bear','matcha_cream','iced_coffee'],
    ['fox','ocean_soda','bac_xiu'],['bunny','taro_latte','mango_tea'],
    ['corgi','sig_emerald_tropics','iced_coffee'],['capybara','dirty_matcha','ocean_soda'],
    ['platypus','boba_milk','iced_coffee'],['platypus','ocean_soda','matcha_cream']
  ];
  const make = (id,recipeId) => {
    const recipe = [...data.RECIPES,...data.SIGNATURE_RECIPES].find(r=>r.id===recipeId);
    return {...recipe,recipe,customer:{id}};
  };
  for (const [id,yes,no] of samples) {
    assert.equal(book.likes(make(id,yes)),true,id);
    assert.equal(book.likes(make(id,no)),false,id);
  }
  assert.equal(book.likes({...make('bear','matcha_cream'),toppings:[]}),false);
  const snack = {...make('capybara','iced_coffee'),snack:'mochi'};
  assert.equal(book.likes(snack,'croissant'),false);
  assert.equal(book.likes(snack,'mochi'),true);
});

test('first week starts at upgraded day, one payout even with repeated closes',()=>{
  const j = book.clean();
  for(let day=31;day<=37;day++) {
    assert.equal(book.closeDay(j,shift(day),20,50),day===33?40:0);
    assert.equal(book.closeDay(j,shift(day),20,50),0);
  }
  assert.equal(j.days,7);
  assert.equal(j.served,28);
  assert.equal(j.wins,1);
  assert.equal(book.week(j,37).won,true);
  assert.equal(book.week(j,38).progress,0);
  assert.equal(book.week(j,38).metric,'excellent');
  assert.equal(book.profit(j.history[2]),138);
  assert.equal(book.profit(j.history[3]),98);
});

test('last-day win, missed weeks and resumed progress cannot duplicate payouts',()=>{
  let j = book.clean();
  for(let day=1;day<=6;day++) book.closeDay(j,shift(day,[2,1],1),0,0);
  assert.equal(book.week(j,7).progress,6);
  assert.equal(book.closeDay(j,shift(7,[2,2,2,2,2,2]),0,0),40);
  j = book.clean(JSON.parse(JSON.stringify(j)));
  assert.equal(book.closeDay(j,shift(7),0,0),0);
  for(let day=8;day<=14;day++) book.closeDay(j,shift(day,[2,2]),0,0);
  assert.equal(book.week(j,14).won,false);
  assert.equal(book.week(j,15).metric,'clean');
  assert.equal(book.week(j,15).progress,0);
  assert.equal(j.wins,1);
});

test('36 in-game weeks with a reload each day keep only 30 reports',()=>{
  let j = book.clean();
  let coins = 0;
  for(let day=1;day<=252;day++) {
    coins += book.closeDay(j,shift(day),0,22);
    j = book.clean(JSON.parse(JSON.stringify(j)));
    assert.ok(j.history.length<=30);
  }
  assert.equal(j.history.length,30);
  assert.equal(j.history[0].day,223);
  assert.equal(j.wins,36);
  assert.equal(coins,36*40);
  assert.equal(j.days,252);
  assert.equal(j.excellent,1008);
  assert.equal(j.clean,252);
  assert.equal(book.week(j,253).metric,'good');
});

test('losses, empty shifts and rejected VIP orders',()=>{
  const j = book.clean();
  book.closeDay(j,{...shift(1,[],4),earnedSales:0,earnedTips:0},0,107);
  assert.equal(book.profit(j.history[0]),-107);
  assert.equal(j.clean,0);
  assert.equal(book.measures(shift(2,[1,2,2])).vip,0);
  assert.equal(book.measures(shift(2,[2,1],2)).vip,1);
  assert.equal(book.measures(shift(2,[3,3],1)).clean,0);
});

test('badges and scenery unlock from recorded facts with no money changes',()=>{
  const j = book.clean();
  const profile = {journal:j,coins:75,bestEndless:11,branch:2,unlockedSignatures:['a','b','c']};
  const earned = () => book.badges(profile).filter(([,,,n,t])=>n>=t).length;
  assert.equal(earned(),3);
  assert.equal(book.themes.filter(t=>t[4](j)).length,1);
  for (let day=1;day<=28;day++) book.closeDay(j,shift(day),0,0);
  j.cards = Object.keys(book.letters);
  assert.equal(earned(),12);
  assert.equal(book.themes.filter(t=>t[4](j)).length,5);
  assert.equal(profile.coins,75);
});

test('invalid extension data is isolated and cannot select a locked theme',()=>{
  const j = book.clean({theme:'night',wins:-42,served:'oops',cards:['cat','cat','unknown'],
    history:[null,4,{day:5,cost:'bad'},{day:5},{day:3}]});
  assert.equal(j.theme,'classic');
  assert.equal(j.served,0);
  assert.equal(j.cards.join(','),'cat');
  assert.equal(j.history.length,1);
  assert.equal(book.profit(j.history[0]),0);
});

test('Wave A: bear likes matcha_latte with cream, invite rules, pity streak & telemetry',()=>{
  const make = (id,recipeId) => {
    const recipe = [...data.RECIPES,...data.SIGNATURE_RECIPES].find(r=>r.id===recipeId);
    return {...recipe,recipe,customer:{id}};
  };
  assert.equal(book.likes(make('bear','matcha_latte')),true);
  assert.equal(book.likes({...make('bear','matcha_latte'),toppings:[]}),false);

  const unlocked = data.RECIPES.filter(r => r.reqLiquids.every(l => ['coffee','milk','matcha'].includes(l)));
  const p = {
    day: 5, coins: 100, stars: 20, branch: 1, ownedLiquids: ['coffee','milk','matcha'],
    equip: { nozzle:0, espresso_lvl:0, speaker:0, fridge:0, helper:0 },
    decors: [], ownedSkins: ['classic'], unlockedSignatures: [],
    pendingInviteCustId: null, bestEndless: 0, journal: book.clean()
  };
  assert.equal(book.canInvite(p,'bear',unlocked,data.CUSTOMERS).ok, true);
  assert.equal(book.canInvite(p,'fox',unlocked,data.CUSTOMERS).ok, false); // needs mango/soda
  assert.equal(book.canInvite({...p, coins: 50},'bear',unlocked,data.CUSTOMERS).ok, false);
  assert.equal(book.canInvite({...p, pendingInviteCustId:'bear'},'bear',unlocked,data.CUSTOMERS).ok, false);

  book.recordDate(p.journal, '2026-12-30');
  book.recordDate(p.journal, '2026-12-30');
  book.recordDate(p.journal, '2026-12-31');
  const pending = {...p, pendingInviteCustId:'cat'};
  assert.equal(book.canInvite(pending,'bear',unlocked,data.CUSTOMERS).ok, false);
  assert.equal(book.canInvite({...pending,pendingInviteCustId:null,coins:70},'bear',unlocked,data.CUSTOMERS).ok, true);
  assert.equal(book.canInvite({...p,coins:69},'bear',unlocked,data.CUSTOMERS).ok, false);
  assert.equal(p.journal.metrics.activeDates.join(','), '2026-12-30,2026-12-31');

  p.journal.metrics.playSec = 420;
  book.recordMilestones(p, data);
  assert.equal(p.journal.metrics.milestones.branch1Day, 5);
  assert.equal(p.journal.metrics.milestones.branch1Min, 7);

  book.updateCardStreak(p.journal, false, true);
  book.updateCardStreak(p.journal, false, true);
  book.updateCardStreak(p.journal, false, true);
  assert.equal(p.journal.cardDryStreak, 3);
  book.updateCardStreak(p.journal, true, true);
  assert.equal(p.journal.cardDryStreak, 0);

  // Next Goal Director progression order
  assert.equal(goals.getNextGoal(p, data).id, 'branch');
  p.branch = 2;
  assert.equal(goals.getNextGoal(p, data).id, 'rank');
  p.stars = 160;
  assert.equal(goals.getNextGoal(p, data).id, 'rnd');
  p.unlockedSignatures = ['sig_royal_matcha'];
  assert.equal(goals.getNextGoal(p, data).id, 'card');
});

test('JournalView stats telemetry only renders with ?debug=1', () => {
  function renderStats(search) {
    const content = { innerHTML: '', scrollTop: 0 };
    const ctx = require('./vi-context.cjs')();
    ctx.URLSearchParams = URLSearchParams;
    ctx.window.location = { search };
    ctx.document = {
      querySelectorAll: () => [],
      querySelector: () => null,
      getElementById: (id) => id === 'journalContent' ? content : null
    };
    ctx.window.JourneyView = { stats: () => '' };
    for (const file of ['journal', 'recipes', 'journal-view']) {
      vm.runInNewContext(fs.readFileSync('js/' + file + '.js', 'utf8'), ctx);
    }
    const profile = { day: 7, tutorials: { pace: 'v2' }, journal: ctx.window.BaristaJournal.clean() };
    ctx.window.JournalView.render('stats', profile, null, 7);
    return content.innerHTML;
  }
  const normal = renderStats('?lang=vi');
  assert.ok(!normal.includes('Mốc tiến độ') && !normal.includes('data-copy-metrics'));
  const debug = renderStats('?lang=vi&debug=1');
  assert.ok(debug.includes('Mốc tiến độ') && debug.includes('data-copy-metrics'));
});
