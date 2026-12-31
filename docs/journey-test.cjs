'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const env = require('./vi-context.cjs')();
for (const file of ['recipes','journal','barista-xp','journey','journey-view']) {
  vm.runInNewContext(fs.readFileSync('js/'+file+'.js','utf8'),env);
}
const {BaristaJourney:J,BaristaXP:XP,BaristaJournal:book,BARISTA_DATA:D,JourneyView:V}=env.window;
const player = () => ({day:5,baristaXp:5436,hearts:{},journal:book.clean(),journey:J.clean()});
const row = (p,extra={}) => ({day:p.day,served:6,sales:100,tips:10,other:4,bonus:40,cost:153,...extra});
const reload = p => {p.journey=J.clean(JSON.parse(JSON.stringify(p.journey)));return p.journey;};

test('unlock strictly at level 15 or first soulmate, no retroactive progress',()=>{
  const p=player();
  p.baristaXp--;
  p.hearts.cat=49;
  assert.equal(J.choose(p,'good',false),false);
  assert.equal(J.settle(p,row(p)),null);
  assert.equal(p.journey.metrics.views,0);
  p.hearts.cat=50;
  assert.ok(J.unlocked(p));
  assert.ok(J.choose(p,'profit',true));
  J.settle(p,row(p));
  assert.equal(J.current(p.journey).progress,0);
  assert.ok(J.unlocked(player()));
  assert.equal(J.choose(p,'__proto__'),false);
});

test('only selected goal progresses, free swap and save preserve work, lock only at target',()=>{
  const p=player(), j=p.journey;
  J.choose(p,'good',false);
  for(let stars of [0,1,2,3]) J.served(j,stars,p.day);
  assert.equal(J.current(j).progress,2);
  J.choose(p,'perfect',true);
  J.served(j,3,p.day);
  for(let i=0;i<11;i++) J.advance(j,'perfect',p.day);
  J.choose(p,'good',true);
  assert.equal(J.current(reload(p)).progress,2);
  assert.equal(p.journey.stamps,0);
  assert.equal(J.choose(p,'good',false),false);
  J.choose(p,'perfect',true);
  assert.equal(J.current(p.journey).progress,11);
  assert.ok(J.advance(p.journey,'perfect',p.day));
  assert.equal(J.advance(p.journey,'perfect',p.day),false);
  assert.equal(J.choose(p,'good',true),false);
  assert.equal(J.settle(p,row(p)).xp,60);
  assert.equal(J.settle(p,row(p)),null);
  assert.equal(reload(p).stamps,1);
  assert.equal(p.journey.metrics.switches,3);
  assert.equal(p.journey.slots[0].progress,2);
  assert.equal(p.journey.slots[1].id,'excellent');
  J.choose(p,'excellent',false);
  J.served(p.journey,3,p.day);
  assert.equal(J.current(p.journey).progress,0);
});

test('profit uses journal net including costs and bonuses, rejects zero and negative results',()=>{
  const p=player();J.choose(p,'profit',false);
  for(const extra of [{cost:155},{cost:154},{served:0,sales:0,tips:0},{},{},{}]){
    J.settle(p,row(p,extra));reload(p);p.day++;
  }
  assert.equal(p.journey.stamps,1);
  assert.ok(J.choose(p,'busy',false));
  J.settle(p,row(p,{served:3}));p.day++;
  for(let i=0;i<4;i++) {J.settle(p,row(p,{served:4}));p.day++;}
  assert.equal(p.journey.stamps,2);
  assert.ok(J.choose(p,'profit',false));
});

test('all six goals rotate for 120 stamps, exactly once per shift across reloads',()=>{
  const p=player(),seen=new Set();
  for(let round=0;round<120;round++){
    const id=p.journey.slots[round%3].id;
    seen.add(id);
    assert.ok(J.choose(p,id,false));
    let reward;
    for(let i=0;i<6&&!reward;i++){
      const j=p.journey;
      J.start(j,p.day);
      for(let cup=0;cup<6;cup++) {J.served(j,3,p.day);J.advance(j,'perfect',p.day);}
      reward=J.settle(p,row(p));
      reload(p);
      assert.equal(J.settle(p,row(p)),null);
      p.day++;
    }
    assert.equal(reward.id,id);
    assert.equal(p.journey.stamps,round+1);
  }
  assert.equal(seen.size,6);
  assert.equal(p.journey.metrics.afterReward,119);
  assert.match(V.album(p),/data-label="30"/);
  assert.match(V.album(p,0),/data-label="1"/);
  assert.doesNotMatch(V.album(p,0),/data-label="9"/);
});

test('invalid extension data is isolated, no invented goals, labels or markup',()=>{
  const p=player();
  p.journey=J.clean({active:'<script>',label:999,stamps:-1,slots:[{id:'busy',progress:999}],
    metrics:{first:{shop:{day:2,date:'<img>'}},sessions:Infinity}});
  assert.equal(p.journey.label,0);
  assert.equal(p.journey.active,null);
  assert.equal(p.journey.slots[0].progress,0);
  assert.doesNotMatch(V.album(p)+V.stats(p.journey),/<script>|<img>/);
  assert.equal(J.clean({label:1,stamps:3}).label,0);
});

test('milestones reflect first observation; no extra view, session or shift on reentry',()=>{
  const p=player(),j=p.journey;
  J.observe(p,'2026-12-31',true);
  assert.equal(j.metrics.first.lv20,undefined);
  p.baristaXp=10046;
  J.observe(p,'2026-12-31',true);
  j.metrics.sessionSec=150;
  for(const c of D.CUSTOMERS)p.hearts[c.id]=50;
  p.baristaXp=76199;
  p.journal.metrics.milestones.fullShopDay=p.day;
  J.observe(p,'2027-01-01');
  J.viewed(j,p.day);J.viewed(j,p.day);
  J.settle(p,row(p));
  J.start(j,6);J.start(j,6);
  const m=reload(p).metrics;
  assert.equal(m.views,1);
  assert.equal(m.nextShifts,1);
  assert.equal(m.first.lv15.existing,true);
  assert.equal(m.first.lv15.date,'2026-12-31');
  assert.equal(m.first.lv20.existing,true);
  assert.equal(m.first.lv20.date,'2026-12-31');
  for(const key of ['lv25','lv30','lv32','lv35','lv40','lv45','lv50','shop','friends']){
    assert.equal(m.first[key].sec,150);
    assert.equal(m.first[key].continued,true);
  }
  assert.equal(XP.getLevelInfo(p.baristaXp).level,50);
});
