const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const env={window:{}};
for(const file of ['recipes','barista-xp','workshop'])
  vm.runInNewContext(fs.readFileSync('js/'+file+'.js','utf8'),env);
const {BaristaXP:XP,BaristaWorkshop:W,BARISTA_DATA:data}=env.window;
const player=()=>({baristaXp:76199,workshop:W.clean()});
const menu=JSON.stringify(data);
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
    for(const [i,r] of s.rounds.entries()){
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
        shakes:t.reqShake?3:0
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
