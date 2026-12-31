const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const env = require('./vi-context.cjs')();
for(const file of ['recipes','barista-xp','workshop'])
  vm.runInNewContext(fs.readFileSync('js/'+file+'.js','utf8'),env);
const {BaristaXP:XP,BaristaWorkshop:W,BARISTA_DATA:data}=env.window;
const player=()=>({baristaXp:76199,workshop:W.clean()});
const menu=JSON.stringify(data);
test('Garden opens the first themed shift at Lv.20',()=>{
  assert.equal(W.series.garden.level,20);
  assert.equal(W.FIRST_LEVEL,20);
});
for(const [key,s] of Object.entries(W.series)){
  test(key+' opens at exact level, even with no coins, stock or hearts',()=>{
    const p=player();
    const xp=Array.from({length:s.level-1},(_,i)=>XP.xpForLevel(i+1)).reduce((a,b)=>a+b,0);
    for(const delta of [-1,0,1,XP.xpForLevel(s.level)]){
      p.baristaXp=xp+delta;
      assert.equal(!!W.current(p,key),delta>=0);
    }
  });
  test(key+' all choices, failures, retries, reload, stale and duplicate settlement',()=>{
    const p=player();
    const replayButton='data-workshop="'+key+'" data-replay';
    const replayCups=[];
    for(const [i,r] of s.rounds.entries()){
      assert.equal(W.render(p).includes(replayButton),false);
      assert.equal(W.startReplay(p,key),false);
      const {options,answer}=W.choices(r);
      assert.equal(new Set(options).size,3);
      assert.ok(options.every(x=>!x.includes('undefined')));
      assert.equal(W.ticket(p,key,'stale',answer),null);
      for(const n of [-1,0,1,2,3])assert.equal(!!W.ticket(p,key,r.id,n),n===answer);
      const t=W.ticket(p,key,r.id,answer);
      const cup={
        layers:structuredClone(t.recipe.layers),
        snack:t.snack,
        cream:t.reqTop==='cream',
        berry:t.reqTop==='berry',
        citrus:t.reqTop==='citrus',
        boba:t.reqTop==='boba'?Array(16).fill({}):[],
        shakes:t.reqShake?3:0,
        iceScoops:t.recipe.ice
      };
      const no=c=>assert.equal(W.finish(p,t,3,c).ok,false);
      if(r.snack){
        assert.ok(options[answer].includes(data.SNACKS[r.snack].short));
        no({...cup,snack:null});
        no({...cup,snack:r.wrong});
      }
      if(r.mode==='lab'){
        no({...cup,cream:false,berry:false,citrus:false,boba:[]});
        if(r.reqShake) no({...cup,shakes:0});
        if(Number.isInteger(r.reqIce)) no({...cup,iceScoops:r.reqIce+1});
      }
      if(r.seq){
        assert.ok(options[answer].includes(cup.layers.map(l=>data.LIQUIDS[l.liquid].short).join(' → ')));
        no({...cup,layers:[...cup.layers].reverse()});
        no({...cup,layers:cup.layers.slice(0,2)});
        no({...cup,layers:cup.layers.concat(cup.layers[0])});
        const badAmt=structuredClone(cup);
        badAmt.layers[0].amount+=.051;
        no(badAmt);
        cup.layers[0].amount+=.05;
        cup.layers[1].amount-=.05;
      }
      assert.equal(W.finish(p,t,1,cup).ok,false);
      replayCups.push(cup);
      assert.equal(p.workshop[key].done.length,i);
      assert.equal(W.finish(p,t,2,cup).ok,true);
      p.workshop=W.clean(JSON.parse(JSON.stringify(p.workshop)));
      no(cup);
      assert.equal(p.workshop[key].done.length,i+1);
      assert.equal(p.workshop[key].show,i===3);
      assert.equal(JSON.stringify(data),menu);
    }
    assert.equal(W.current(p,key),null);
    p.workshop[key].show=false;
    assert.equal(W.clean(p.workshop)[key].show,false);
    assert.ok(W.render(p).includes(replayButton));
    const before=JSON.stringify(p.workshop[key]), xp=p.baristaXp;
    assert.ok(W.startReplay(p,key));
    assert.equal(W.current(p,key),null);
    for(const [i,r] of s.rounds.entries()){
      const t=W.ticket(p,key,r.id,W.choices(r).answer);
      assert.ok(t.replay);
      assert.equal(W.finish(p,t,1,replayCups[i]).ok,false);
      const result=W.finish(p,t,3,replayCups[i]);
      assert.ok(result.ok && !result.unlocked);
      assert.equal(W.finish(p,t,3,replayCups[i]).ok,false);
      assert.equal(JSON.stringify(p.workshop[key]),before);
      assert.equal(p.baristaXp,xp);
    }
    assert.ok(W.render(p).includes(replayButton));
  });
}
test('week pace switch (chill vs speed) sets timer only in speed mode & preserves metrics',()=>{
  const p=player();
  assert.equal(W.ticket(p,'week','grand_1',0).speedSec,0);
  p.workshop.pace='speed';
  assert.equal(W.ticket(p,'week','grand_1',0).speedSec,24);
  const cleaned=W.clean({pace:'speed',metrics:{starts:3,clears:2,retries:1,aborts:1}});
  assert.equal(cleaned.pace,'speed');
  assert.deepEqual(JSON.parse(JSON.stringify(cleaned.metrics)),{starts:3,clears:2,retries:1,aborts:1});
});
test('invalid, duplicate and unordered variant ids never grant a prize',()=>{
  for(const raw of [null,{},5,{done:'leaf'},{done:['leaf','leaf','pink','citrus']},{done:['__proto__']},{done:['dawn']}]){
    const state=W.clean({garden:raw,night:{show:true},lab:{show:true},festival:{show:true},week:{show:true},other:1});
    assert.ok(state.garden.done.length<=1);
    assert.equal(state.garden.show,false);
    assert.equal(state.night.show,false);
    assert.equal(state.lab.show,false);
    assert.equal(state.festival.show,false);
    assert.equal(state.week.show,false);
    assert.equal(state.other,undefined);
  }
  assert.equal(W.current(player(),'__proto__'),null);
});

test('lab variants: exactly two real criteria, each wrong choice breaks one of them',()=>{
  const all=[...data.RECIPES,...data.TRIPLE_LAYER_RECIPES];
  for(const r of W.series.lab.rounds){
    const base=all.find(x=>x.id===r.base);
    assert.ok(!base.toppings.includes(r.reqTop),r.id+' topping is new');
    const change=r.reqShake ? !base.needsShake : Number.isInteger(r.reqIce) && r.reqIce!==base.ice;
    assert.ok(change,r.id+' second criterion changes the base');
    assert.ok(!(r.reqShake && Number.isInteger(r.reqIce)),r.id+' only two criteria');
    const {options,answer}=W.choices(r);
    const wrong=options.filter((_,i)=>i!==answer);
    assert.equal(wrong.filter(o=>!o.includes(data.TOPPINGS[r.reqTop].name)).length,1,r.id+' one wrong topping option');
  }
});

test('lab signature is sanitised, capped and only available after 4/4',()=>{
  const p={baristaXp:76199,workshop:W.clean()};
  assert.equal(W.setLabSign(p,'Bé Na'),false,'locked before 4/4');
  p.workshop.lab.done=W.series.lab.rounds.map(r=>r.id);
  assert.equal(W.setLabSign(p,'<script>alert(1)</script> Na'),true);
  assert.ok(!/[<>"&]/.test(p.workshop.labSign));
  assert.ok(Array.from(p.workshop.labSign).length<=W.SIGN_MAX);
  W.setLabSign(p,'Một cái tên rất rất dài vượt quá hai mươi ký tự');
  const len=Array.from(p.workshop.labSign).length;
  assert.ok(len<=W.SIGN_MAX && len>=W.SIGN_MAX-1,'capped (a trailing space may be trimmed)');
  W.setLabSign(p,'  Chủ   quán  Mèo ');
  assert.equal(p.workshop.labSign,'Chủ quán Mèo');
  const again=W.clean(JSON.parse(JSON.stringify(p.workshop)));
  assert.equal(again.labSign,'Chủ quán Mèo');
  assert.equal(W.clean({}).labSign,'','old saves default to empty');
  const html=W.render(p);
  assert.ok(html.includes('Trang công thức') && html.includes('Chủ quán Mèo'));
});

test('festival: both friends matter — drink picker and snack picker are different regulars',()=>{
  const p={baristaXp:76199,workshop:W.clean()};
  for(const r of W.series.festival.rounds){
    const {answer}=W.choices(r);
    const t=W.ticket(p,'festival',r.id,answer);
    assert.ok(t.customer && t.partnerCustomer && t.customer.id!==t.partnerCustomer.id, r.id+' two guests');
    for(const c of [t.customer,t.partnerCustomer]) assert.ok(r.hint.includes(c.name.split(' ')[0]), r.id+' hint names '+c.name);
    p.workshop.festival.done.push(r.id);
  }
  p.workshop=W.clean(JSON.parse(JSON.stringify(p.workshop)));
  assert.ok(W.render(p).includes('festival-photo'),'group photo after 4/4');
});
