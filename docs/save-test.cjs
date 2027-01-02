'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('js/save-manager.js', 'utf8');
const key = 'boba_paws_barista_save_v3';
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function manager(store = {}, data) {
  const env = {
    TextEncoder, TextDecoder, btoa, atob, setTimeout, clearTimeout,
    localStorage: {
      getItem: k => store[k] ?? null,
      setItem: (k,v) => { if (store.__quotaKeys?.includes(k)) throw Error('QuotaExceededError'); store[k] = v; },
      removeItem: k => { delete store[k]; }
    },
    CrazyGames: data && { SDK: { data } }
  };
  env.window = env;
  require('./vi-context.cjs')(env);
  for (const file of ['recipes','journal','journey','workshop','projects','graduation','tales','friendship','barista-xp','daily-meta','decor-studio','challenges','coach']) {
    vm.runInNewContext(fs.readFileSync('js/'+file+'.js','utf8'), env);
  }
  vm.runInNewContext(source, env);
  return env.SaveManager;
}

test('legacy backups move byte-for-byte without replacing newer copies or losing quota failures', async () => {
  const store = {};
  const suffixes = ['_pre_v9', '_pre_journal', '_before_import', '_offline_backup'];
  for (const suffix of suffixes) store[key + suffix] = 'original ' + suffix;
  const prefix = 'poki_ignore_' + key;
  store[prefix + '_before_import'] = 'newer';
  store.__quotaKeys = [prefix + '_offline_backup'];
  await manager(store).init();
  assert.equal(store[key + '_offline_backup'], 'original _offline_backup');
  store.__quotaKeys = [];
  await manager(store).init();
  for (const suffix of suffixes) {
    if (suffix === '_before_import') {
      assert.equal(store[prefix + suffix], 'newer');
      assert.equal(store[key + suffix], 'original ' + suffix);
    } else {
      assert.equal(store[prefix + suffix], 'original ' + suffix);
      assert.equal(store[key + suffix], undefined);
    }
  }
});

test('storage probe writes and removes the Poki-ignored key', async () => {
  const operations = [];
  const store = new Proxy({}, {
    set(target, k, v) { operations.push(['set', k]); return Reflect.set(target, k, v); },
    deleteProperty(target, k) { operations.push(['remove', k]); return Reflect.deleteProperty(target, k); }
  });
  await manager(store).init();
  assert.deepEqual(operations.slice(0, 2), [['set', 'poki_ignore_bp_test'], ['remove', 'poki_ignore_bp_test']]);
  assert.equal('poki_ignore_bp_test' in store, false);
});

test('barista60 loads v9 before workshop without rewriting career, stories or legacy fields',async()=>{
  const old=manager().createDefaultState();
  delete old.workshop;
  old.tales={active:'bear',pinned:true,equipped:null,lastDay:4,records:{
    bear:{chapter:0,style:1,shifts:1,progress:4,from:4,guest:null}
  },metrics:{starts:0,clears:0,retries:0,aborts:0}};
  old.hearts.bear=50;
  old.day=5;
  old.baristaXp=76199;
  old.pendingInviteCustId='cat';
  const raw=legacy(old,9),store={[key]:raw},state=await manager(store).init();
  assert.equal(store[key],raw);
  assert.equal(state.workshop.night.done.length+state.workshop.garden.done.length,0);
  delete state.workshop;
  assert.deepEqual(JSON.parse(JSON.stringify(state)),JSON.parse(JSON.stringify(old)));
});

test('barista59 reads the original v9 bytes and retains journey progress and old hearts',async()=>{
  const old=manager().createDefaultState();
  delete old.tales;
  delete old.workshop;
  old.journey.stamps=old.journey.metrics.completed=12;
  old.journey.metrics.first.lv20={day:29,sec:900,date:'2026-12-30',existing:false,continued:true};
  old.journey.label=3;
  old.journey.active='perfect';
  old.journey.slots[1].progress=7;
  old.hearts.corgi=50;
  old.pendingInviteCustId='fox';
  old.coins=1345;
  old.day=70;
  old.baristaXp=25300;
  const raw=legacy(old,9);
  const store={[key]:raw}, db=manager(store), migrated=await db.init();
  assert.equal(store[key],raw);
  assert.equal(migrated.tales.active,null);
  assert.equal(Object.keys(migrated.tales.records).length,0);
  for(const k of Object.keys(old))assert.deepEqual(JSON.parse(JSON.stringify(migrated[k])),JSON.parse(JSON.stringify(old[k])),k);
});

test('all story states coexist with pending restock and 5A across local, cloud and BP3',async()=>{
  let cloud;
  const data={getItem:()=>cloud,setItem:(k,v)=>{cloud=v;}};
  const store={}, db=manager(store,data), p=await db.init();
  Object.assign(p,{day:52,needsRestock:true,pendingRestockCost:325,pendingInviteCustId:'fox',baristaXp:35000});
  Object.assign(p.hearts,{bear:59,cat:62,corgi:50,capybara:50});
  p.journey.active='good';
  p.journey.slots[0].progress=12;
  Object.assign(p.workshop,{
    garden:{done:['leaf','dawn','pink','citrus'],show:true},
    night:{done:['moon','sky'],show:false},
    lab:{done:['velvet','ruby'],show:false},
    pace:'speed',
    labSign:'Bé Na',
    metrics:{starts:4,clears:3,retries:1,aborts:0}
  });
  Object.assign(p.tales,{active:'bear',pinned:true,lastDay:51,equipped:'cat',records:{
    bear:{chapter:1,style:1,guest:null,shifts:3,progress:16,from:49},
    cat:{chapter:3,style:0,guest:'bear',shifts:0,progress:0,from:31},
    corgi:{chapter:2,style:1,guest:'cat',shifts:2,progress:5,from:46},
    capybara:{chapter:0,style:0,guest:null,shifts:1,progress:2,from:41}
  },metrics:{starts:2,clears:1,retries:0,aborts:1}});
  db.save(p,true);
  for(const r of [await manager(store).init(),await manager({},data).init(),manager().importCode(db.exportCode(p)).state]){
    for(const k of ['workshop','tales','journey','hearts','coins','pendingRestockCost','pendingInviteCustId','baristaXp'])
      assert.deepEqual(JSON.parse(JSON.stringify(r[k])),JSON.parse(JSON.stringify(p[k])),k);
  }
});

test('barista58 imports pre-journey v9 without re-awarding completed shifts',async()=>{
  const p=manager().createDefaultState();
  delete p.journey;
  p.baristaXp=76199;
  p.day=218;
  p.coins=855000;
  p.hearts.bear=50;
  p.journal.served=1712;
  p.journal.metrics.milestones.allShopDay=16;
  p.career={day:218,index:2,active:true,queue:[{perfectLayersHit:[0]}]};
  const original=legacy(p,9), store={[key]:original};
  const db=manager(store);
  for(const restored of [await db.init(),manager().importCode('BP3.'+Buffer.from(original).toString('base64')).state]){
    assert.equal(restored.journey.stamps,0);
    assert.equal(restored.journey.active,null);
    assert.equal(restored.journey.slots.reduce((a,b)=>a+b.progress,0),0);
    assert.ok(restored.updatedAt>=p.updatedAt); // importing BP3 commits a new save timestamp
    for(const field of Object.keys(p).filter(k=>k!=='updatedAt')) {
      assert.deepEqual(JSON.parse(JSON.stringify(restored[field])),JSON.parse(JSON.stringify(p[field])),field);
    }
  }
  assert.equal(store[key],original);
});

test('journey stamps, paused goals, first observations and reward guards round trip',async()=>{
  let cloud;
  const data={getItem:()=>cloud,setItem:(k,v)=>{cloud=v;}};
  const store={},db=manager(store,data),p=await db.init();
  const j=p.journey;
  p.day=63;
  p.baristaXp=16500;
  Object.assign(j,{active:'good',stamps:8,label:2,lastDay:62,rewardDay:62,startDay:63,wholeFrom:63,seenDay:62});
  j.slots[0].progress=9;
  j.slots[1].progress=7;
  Object.assign(j.metrics,{picks:13,switches:4,completed:8,sessionSec:1024,sessions:3});
  j.metrics.first.lv15={day:18,sec:540,date:'2026-12-29',existing:false,continued:true};
  j.metrics.first.lv20={day:29,sec:900,date:'2026-12-30',existing:false,continued:true};
  db.save(p,true);
  const code=db.exportCode(p);
  for(const restored of [await manager(store).init(),await manager({},data).init(),manager().importCode(code).state]){
    assert.deepEqual(JSON.parse(JSON.stringify(restored.journey)),JSON.parse(JSON.stringify(j)));
  }
  assert.equal(db.reset().journey.stamps,0);
});

test('barista56 round trip of progression, currency and first-clear flags on all storage paths', async () => {
  let cloud;
  const data={getItem:()=>cloud,setItem:(k,v)=>{cloud=v;}};
  const store={}, db=manager(store,data), p=await db.init();
  Object.assign(p,{day:45,coins:9001,baristaXp:76200,pendingInviteCustId:'bear',
    giftedCustIds:['cat'],giftedCustDay:45});
  p.hearts.cat=51;
  for(const id in p.equip) p.equip[id]=5;
  p.journal.cardDryStreak=3;
  p.journal.metrics.activeDates=['2026-12-31'];
  p.journal.metrics.playSec=7999;
  Object.assign(p.journal.metrics.milestones,{allShopDay:14,allShopMin:31,masterShopDay:27,masterShopMin:62});
  const ids=Array.from({length:30},(_,i)=>i+1);
  p.challenges={claimed1:ids,claimed3:ids,stars:Object.fromEntries(ids.map(i=>[i,3]))};
  p.decorStudio.owned=['sakura_wall','ocean_mascot'];
  Object.assign(p.decorStudio.equipped,{wall:'sakura_wall',mascot:'ocean_mascot'});
  Object.assign(p.dailyMeta,{tickets:54,lastCheckinDate:'2026-12-31',checkinStep:6,
    exchangeDate:'2026-12-31',exchangeCount:2,questDate:'2026-12-31'});
  const env = require('./vi-context.cjs')();
  vm.runInNewContext(fs.readFileSync('js/daily-meta.js','utf8'),env);
  env.window.BaristaDailyMeta.syncDate(p.dailyMeta,'2026-12-31');
  const q=p.dailyMeta.quests[0];
  q.progress=q.target;
  q.claimed=true;
  db.save(p,true);
  const code=db.exportCode(p);
  for(const restored of [await manager(store).init(),await manager({},data).init(),manager().importCode(code).state]){
    for(const field of ['coins','baristaXp','pendingInviteCustId','giftedCustIds','giftedCustDay','equip',
        'journal','dailyMeta','decorStudio','challenges','hearts']){
      assert.deepEqual(JSON.parse(JSON.stringify(restored[field])),JSON.parse(JSON.stringify(p[field])),field);
    }
  }
});

test('pre-XP v9 profile receives retroactive XP once and retains hearts and cards',async()=>{
  const p=manager().createDefaultState();
  for(const k of ['baristaXp','dailyMeta','decorStudio','challenges']) delete p[k];
  Object.assign(p.journal,{served:100,excellent:70,wins:2,cards:['bear']});
  p.hearts.bear=48;
  const store={[key]:legacy(p,9)},db=manager(store),updated=await db.init();
  assert.equal(updated.baristaXp,1980);
  updated.journal.served++;
  db.save(updated,true);
  const again=await manager(store).init();
  assert.equal(again.baristaXp,1980);
  assert.equal(again.hearts.bear,48);
  assert.equal(again.journal.cards.join(),'bear');
});

test('barista56 basic milestone remains intact when Master and Studio finish in either order', async()=>{
  const env = require('./vi-context.cjs')();
  for(const file of ['recipes','journal','decor-studio']){
    vm.runInNewContext(fs.readFileSync('js/'+file+'.js','utf8'),env);
  }
  const {BARISTA_DATA:d,BaristaDecorStudio:studio,BaristaJournal:book}=env.window;
  for(const first of ['studio','master']){
    const old=manager().createDefaultState();
    Object.assign(old,{day:21,branch:2,coins:8888,ownedLiquids:Object.keys(d.LIQUIDS),
      decors:d.DECORS.map(x=>x.id),ownedSkins:d.CUP_SKINS.map(x=>x.id)});
    for(const e of d.EQUIPMENT) old.equip[e.id]=3;
    old.journal.metrics.milestones={allShopDay:14,allShopMin:31};
    const store={[key]:legacy(old,9)},db=manager(store),p=await db.init();
    const ms=p.journal.metrics.milestones;
    book.recordMilestones(p,d);
    assert.equal(ms.fullShopDay,0);
    const unlock = kind=>{
      if(kind==='studio') p.decorStudio.owned=studio.ITEMS.map(it=>it.id);
      else for(const e of d.EQUIPMENT) p.equip[e.id]=5;
      book.recordMilestones(p,d);
    };
    unlock(first);
    assert.equal(ms.fullShopDay,0);
    p.day=22;
    p.journal.metrics.playSec=3600;
    unlock(first==='studio'?'master':'studio');
    p.day=23;
    book.recordMilestones(p,d);
    assert.deepEqual([ms.allShopDay,ms.allShopMin,ms.masterShopDay,ms.studioDay,ms.fullShopDay,ms.fullShopMin],
      [14,31,first==='master'?21:22,first==='studio'?21:22,22,60]);
    db.save(p,true);
    for(const restored of [await manager(store).init(),manager().importCode(db.exportCode(p)).state]){
      assert.equal(restored.coins,8888);
      assert.equal(JSON.stringify(restored.journal.metrics.milestones),JSON.stringify(ms));
    }
  }
});

// Fixture in the original v8 envelope format.
function legacy(state, version=8) {
  const json = JSON.stringify(state);
  let hash = 0x811c9dc5;
  for (let i=0; i<json.length; i++) hash = Math.imul(hash ^ json.charCodeAt(i), 0x01000193);
  return JSON.stringify({v:version, h:(hash >>> 0).toString(16).padStart(8,'0'), d:state});
}

test('v8 migration preserves every populated legacy field and original bytes', async () => {
  const sm = manager();
  const old = {
    ...sm.createDefaultState(), schemaVersion:8, day:17, coins:1840, stars:352,
    ownedLiquids:['coffee','milk','matcha','taro'],
    liquidBatches:{coffee:[{amount:1.25,daysLeft:2}],milk:[],matcha:[],taro:[{amount:4,daysLeft:6}]},
    toppingStock:{boba:3,cream:2,berry:1,citrus:4}, snackStock:{mochi:2,croissant:1,macaron:4},
    nextWeather:'rainy', needsRestock:true, hotTrendDays:1, branch:2,
    equip:{nozzle:2,espresso_lvl:2,fridge:3,helper:1,speaker:1}, machineDurability:45,
    decors:['plant','pastry'], ownedSkins:['classic','cat_ears'], equippedSkin:'cat_ears',
    unlockedSignatures:['sig_taro_espresso'], bestEndless:51, sponsorUsedDay:16,
    settings:{sound:false,music:false}
  };
  old.hearts.cat = 15;
  for (const field of ['career','pendingMarketingId','pendingRestockCost','journal','journey']) delete old[field];
  const raw = legacy(old);
  const store = {[key]:raw};
  const db = manager(store);
  const p = await db.init();
  assert.equal(store[key], raw);
  assert.equal(p.schemaVersion, 9);
  assert.equal(p.career, null);
  for (const [field,val] of Object.entries(old)) {
    // Settings added later get their defaults.
    const expected = field === 'settings' ? {...val, reducedMotion:'auto', cozyMode:false, cozyHintShown:false} : val;
    if (field !== 'schemaVersion') assert.deepEqual(JSON.parse(JSON.stringify(p[field])), JSON.parse(JSON.stringify(expected)));
  }
  db.save(p);
  assert.equal(store['poki_ignore_'+key+'_pre_v9'], raw);
  assert.equal(db.importCode('BP3.'+Buffer.from(raw).toString('base64')).state.coins, 1840);
});

test('v1 key and upgrades survive migration', async () => {
  const store = {boba_paws_barista_save_v1:JSON.stringify({day:4,coins:156,upgrades:['plant']})};
  const p = await manager(store).init();
  assert.equal(p.day,4);
  assert.equal(p.decors[0],'plant');
  assert.equal(p.liquidBatches.coffee[0].amount,4);
});

test('invalid import and future or damaged local save never overwrite the original', async () => {
  for (const raw of ['{','null','{}','{"v":12,"day":10}',legacy({day:7}).replace('"day":7','"day":9')]) {
    const store = {[key]:raw};
    const db = manager(store);
    db.save(await db.init());
    assert.equal(db.importCode('BP3.'+Buffer.from(raw).toString('base64')).ok, false);
    assert.equal(store[key],raw);
  }
});

test('reset and import cancel queued writes', async () => {
  let cloud;
  const db = manager({}, {getItem:()=>cloud, setItem:(k,v)=>{cloud=v;}});
  const p = await db.init();
  db.save({...p,coins:80});
  db.reset();
  await wait(400);
  assert.equal(JSON.parse(cloud).d.coins,30);
  db.save({...p,coins:70});
  db.importCode(db.exportCode({...p,coins:125}));
  await wait(400);
  assert.equal(JSON.parse(cloud).d.coins,125);
});

test('in-flight cloud writes cannot finish out of order', async () => {
  const writes = [];
  let release;
  const db = manager({}, {getItem:()=>null, setItem:async (k,v)=>{
    if (!writes.length) await new Promise(resolve=>{release=resolve;});
    writes.push(JSON.parse(v).d.coins);
  }});
  db.save({...await db.init(),coins:120},true);
  db.reset();
  release();
  await wait(10);
  assert.deepEqual(writes,[120,30]);
});

test('failed cloud read protects remote progress on first launch and reconnect', async () => {
  const store = {};
  const data = {getItem:()=>{throw Error('offline');},setItem:()=>{data.writes++;},writes:0};
  const db = manager(store,data);
  db.save(await db.init(),true);
  assert.equal(data.writes,0);
  assert.ok(db.getStatus().cloudError);
  data.getItem = ()=>legacy({updatedAt:100,day:32,coins:1000});
  const remote = await manager(store,data).init();
  assert.equal(remote.day,32);
  assert.equal(JSON.parse(store['poki_ignore_'+key+'_offline_backup']).d.day,1);
});

test('quota failure is reported and does not mark data saved', async () => {
  const db = manager(Object.freeze({}));
  const p = await db.init();
  db.save(p);
  assert.ok(db.getStatus().localError);
  assert.equal(db.getStatus().lastSavedAt,0);
});

test('v9 without journal preserves paused shift, exact source and BP3 import', async () => {
  const old = manager().createDefaultState();
  delete old.journal;
  old.day=24;
  old.coins=1357;
  old.career={day:24,index:1,cup:{layers:[{liquid:'milk',amount:.314}]},comboStreak:3};
  const raw=legacy(old,9);
  const store={[key]:raw};
  const db=manager(store);
  const p=await db.init();
  assert.equal(store[key],raw);
  assert.equal(store['poki_ignore_'+key+'_pre_journal'],raw);
  assert.equal(p.journal.history.length,0);
  assert.equal(JSON.stringify(p.career),JSON.stringify(old.career));
  db.save(p);
  const back=db.importCode('BP3.'+Buffer.from(raw).toString('base64'));
  assert.equal(back.state.coins,1357);
  assert.equal(back.state.career.cup.layers[0].amount,.314);
  assert.equal(store['poki_ignore_'+key+'_pre_journal'],raw);
});

test('new journal, cosmetics and pending restock survive local, cloud and BP3', async () => {
  let cloud;
  const data={getItem:()=>cloud,setItem:(k,v)=>{cloud=v;}};
  const store={};
  const db=manager(store,data);
  const p=await db.init();
  p.day=18;
  p.needsRestock=true;
  p.pendingRestockCost=95;
  p.pendingMarketingId='ads';
  Object.assign(p.journal,{since:15,days:3,wins:1,cards:['cat','fox'],theme:'night',history:[{day:17,bonus:40,good:4}]});
  db.save(p,true);
  const code=db.exportCode(p);
  for (const restored of [await manager(store).init(), await manager({},data).init(), manager().importCode(code).state]) {
    assert.equal(restored.journal.theme,'night');
    assert.equal(restored.journal.cards.join(','),'cat,fox');
    assert.equal(restored.journal.history[0].bonus,40);
    assert.equal(restored.pendingRestockCost,95);
    assert.equal(restored.pendingMarketingId,'ads');
  }
  assert.equal(db.reset().journal.wins,0);
});

test('5D projects and 5E graduation round trip through local, cloud and BP3', async () => {
  let cloud;
  const data = {getItem:()=>cloud, setItem:(k,v)=>{cloud=v;}};
  const store = {}, db = manager(store, data), p = await db.init();
  p.day = 320;
  p.baristaXp = 76199;
  p.projects.items.terrace = {stage:3, tints:['warm','rose'], tint:'rose', show:true, builtAtDays:301};
  p.projects.items.photo_corner = {stage:1, tints:['cream'], tint:'cream', show:false, builtAtDays:0};
  Object.assign(p.graduation, {graduated:true, graduatedDay:300, celebrated:true, showTrophy:false,
    sigDrinkId:'matcha_latte', partnerId:'bear', drinkPicked:true, partnerPicked:false, postShifts:19, lastPostDay:319});
  db.save(p, true);
  for (const r of [await manager(store).init(), await manager({}, data).init(), manager().importCode(db.exportCode(p)).state]) {
    assert.deepEqual(JSON.parse(JSON.stringify(r.projects)), JSON.parse(JSON.stringify(p.projects)));
    assert.deepEqual(JSON.parse(JSON.stringify(r.graduation)), JSON.parse(JSON.stringify(p.graduation)));
  }
});

test('Only legacy graduates default to both graduation picks completed', async () => {
  for (const graduated of [false, true]) {
    const old = manager().createDefaultState();
    delete old.tutorials.c_grad_card;
    old.graduation = { graduated, sigDrinkId: 'matcha_latte', partnerId: 'bear' };
    const state = await manager({[key]: legacy(old, 9)}).init();
    assert.equal(state.graduation.drinkPicked, graduated);
    assert.equal(state.graduation.partnerPicked, graduated);
    assert.equal(state.graduation.sigDrinkId, 'matcha_latte');
    assert.equal(state.tutorials.c_grad_card, graduated);
  }
});

test('v9 save from before 5D/5E loads with default projects and graduation, other fields intact', async () => {
  const old = manager().createDefaultState();
  delete old.projects;
  delete old.graduation;
  old.day = 140;
  old.coins = 9000;
  old.baristaXp = 30000;
  const raw = legacy(old, 9), store = {[key]:raw}, state = await manager(store).init();
  assert.equal(store[key], raw);
  assert.ok(Object.values(state.projects.items).every(it => it.stage === 0));
  assert.equal(state.graduation.graduated, false);
  assert.equal(state.graduation.postShifts, 0);
  for (const k of ['day','coins','baristaXp','journal','hearts'])
    assert.deepEqual(JSON.parse(JSON.stringify(state[k])), JSON.parse(JSON.stringify(old[k])), k);
});

test('quota error while writing _offline_backup still prefers the cloud career', async () => {
  const store = {};
  const data = {getItem:()=>{throw Error('offline');}, setItem:()=>{}};
  const db = manager(store, data);
  db.save(await db.init(), true); // offline new game on day 1, newer updatedAt than the cloud copy
  assert.ok(store[key+'_offline']);
  store.__quotaKeys = ['poki_ignore_'+key+'_offline_backup'];
  data.getItem = () => legacy({updatedAt:100, day:32, coins:1000});
  const db2 = manager(store, data), remote = await db2.init();
  assert.equal(remote.day, 32);
  assert.equal(store[key+'_offline'], undefined);
  assert.equal(store['poki_ignore_'+key+'_offline_backup'], undefined);
  assert.equal(db2.getStatus().cloudError, false);
});

test('BP3 import keeps the previous local save in _before_import', async () => {
  const store = {}, db = manager(store), p = await db.init();
  db.save({...p, coins:777}, true);
  const before = store[key];
  const res = db.importCode(db.exportCode({...p, coins:4242}));
  assert.equal(res.ok, true);
  assert.equal(store['poki_ignore_'+key+'_before_import'], before);
  assert.equal(JSON.parse(store['poki_ignore_'+key+'_before_import']).d.coins, 777);
});

test('equipped skin must be owned, otherwise falls back to classic', () => {
  const db = manager();
  const base = db.createDefaultState();
  assert.equal(db.migrateAndSanitize({...base, ownedSkins:['classic','cat_ears'], equippedSkin:'cat_ears'}).equippedSkin, 'cat_ears');
  assert.equal(db.migrateAndSanitize({...base, ownedSkins:['classic'], equippedSkin:'royal_crown'}).equippedSkin, 'classic');
  assert.equal(db.migrateAndSanitize({...base, ownedSkins:['classic'], equippedSkin:'__nope__'}).equippedSkin, 'classic');
});

test('Cozy Mode and its one-time hint default to false and accept only booleans', () => {
  const db = manager();
  const base = db.createDefaultState();
  for (const key of ['cozyMode', 'cozyHintShown']) {
    assert.equal(base.settings[key], false);
    for (const input of [true, false, undefined, null, 'true', 1]) {
      const clean = db.migrateAndSanitize({...base, settings:{[key]:input}});
      assert.equal(clean.settings[key], input === true);
    }
  }
});

test('reducedMotion setting: auto by default, keeps true/false, repairs anything else', () => {
  const db = manager();
  const base = db.createDefaultState();
  assert.equal(base.settings.reducedMotion, 'auto');
  for (const [input, out] of [[true,true],[false,false],['auto','auto'],['yes','auto'],[1,'auto'],[undefined,'auto']]) {
    assert.equal(db.migrateAndSanitize({...base, settings:{sound:true, music:true, reducedMotion:input}}).settings.reducedMotion, out, String(input));
  }
});

test('rt-bp3 previewCode summarises a code without writing anything', () => {
  const store = {};
  const sm = manager(store);
  const s = sm.createDefaultState();
  s.day = 9; s.coins = 444; s.stars = 31; s.baristaXp = 1200;
  const code = sm.exportCode(s);
  const before = JSON.stringify(store);
  const pre = sm.previewCode(code);
  assert.equal(pre.ok, true);
  assert.equal(JSON.stringify(pre.summary), JSON.stringify({ day: 9, coins: 444, stars: 31, baristaXp: 1200 }));
  assert.equal(JSON.stringify(store), before, 'preview writes nothing');
  assert.equal(sm.previewCode('BP3.nope').ok, false);
  assert.equal(sm.previewCode(code, () => false).ok, false, 'validation still applies');
});

test('pk-pace: saves past day 1 keep the legacy pace, new saves keep v2 across reloads', () => {
  const sm = manager();
  assert.equal(sm.createDefaultState().tutorials.pace, 'v2');
  assert.equal(sm.migrateAndSanitize({ day: 3, ownedLiquids: ['coffee', 'milk', 'matcha', 'taro'], unlockedSignatures: [] }).tutorials.pace, 'legacy');
  assert.equal(sm.migrateAndSanitize({ day: 1 }).tutorials.pace, 'v2');
  const fresh = sm.createDefaultState();
  fresh.day = 5;
  const reloaded = sm.migrateAndSanitize(JSON.parse(JSON.stringify(fresh)));
  assert.equal(reloaded.tutorials.pace, 'v2', 'a v2 save stays v2 after day 1');
  assert.ok(reloaded.tutorials.u_rnd === false);
  const old = sm.migrateAndSanitize({ day: 3, ownedLiquids: ['coffee', 'milk', 'matcha', 'taro'] });
  assert.ok(old.ownedLiquids.includes('taro'), 'owned flavors are kept');
  assert.equal(old.tutorials.u_rnd, true, 'old saves past day 2 see R&D as already open');
  assert.equal(old.tutorials.u_journal, true, 'old saves past day 2 treat u_journal as seen');
  assert.equal(sm.migrateAndSanitize({ day: 6, tutorials: { pace: 'v2' } }).tutorials.u_journal, false, 'v2 day 6 keeps u_journal unseen');
  assert.equal(sm.migrateAndSanitize({ day: 8, tutorials: { pace: 'v2' } }).tutorials.u_journal, true, 'v2 past day 7 marks u_journal seen');
  assert.equal(sm.migrateAndSanitize({ day: 11, tutorials: { pace: 'v2' } }).tutorials.u_challenges, false, 'v2 day 11 keeps u_challenges unseen');
  assert.equal(sm.migrateAndSanitize({ day: 13, tutorials: { pace: 'v2' } }).tutorials.u_challenges, true, 'v2 past day 12 marks u_challenges seen');
});

test('hd-core: coach flags default false, migrate cleanly, and save-manager works without CoachGuide', () => {
  const sm = manager();
  const coachEnv = require('./vi-context.cjs')();
  vm.runInNewContext(fs.readFileSync('js/coach.js', 'utf8'), coachEnv);
  const marks = coachEnv.window.CoachGuide.MARKS;
  assert.ok(marks.length >= 37, 'all roadmap coach marks registered');

  const fresh = sm.createDefaultState();
  for (const m of marks) {
    assert.equal(fresh.tutorials['c_' + m.id], false, 'default false: ' + m.id);
  }

  const vet = sm.migrateAndSanitize({ day: 12 });
  for (const m of marks) {
    assert.equal(vet.tutorials['c_' + m.id], true, 'legacy day 12 marks seen: ' + m.id);
  }

  const day1 = sm.migrateAndSanitize({ day: 1, tutorials: { pace: 'v2' } });
  assert.equal(day1.tutorials.c_quick_restock, false);
  assert.equal(day1.tutorials.c_forecast, false);

  const day5v2 = sm.migrateAndSanitize({ day: 5, tutorials: { pace: 'v2' }, hearts: { cat: 12 } });
  assert.equal(day5v2.tutorials.c_quick_restock, true, 'v2 past day 2 skips quick_restock');
  assert.equal(day5v2.tutorials.c_forecast, true, 'v2 past day 4 skips forecast');
  assert.equal(day5v2.tutorials.c_snacks, false, 'v2 before day 7 keeps snacks');
  assert.equal(day5v2.tutorials.c_gift, true, 'v2 past 10 hearts skips gift');
  assert.equal(day5v2.tutorials.c_tales_tab, false, 'v2 below 50 hearts keeps tales_tab');

  // Without window.CoachGuide loaded (e.g. minimal Node tests), SaveManager must not throw.
  const minimal = { TextEncoder, TextDecoder, btoa, atob, setTimeout, clearTimeout };
  minimal.window = minimal;
  require('./vi-context.cjs')(minimal);
  for (const file of ['recipes', 'journal', 'journey', 'workshop', 'projects', 'graduation', 'tales']) {
    vm.runInNewContext(fs.readFileSync('js/' + file + '.js', 'utf8'), minimal);
  }
  vm.runInNewContext(source, minimal);
  const noCoach = minimal.SaveManager.migrateAndSanitize({ day: 2, tutorials: { pace: 'v2', c_quick_restock: true } });
  assert.equal(noCoach.tutorials.c_quick_restock, true, 'preserves existing boolean coach flags without CoachGuide');
});
