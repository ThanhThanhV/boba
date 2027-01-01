const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm');
const env = require('./vi-context.cjs')();
for(const name of ['barista-xp','recipes','tales']) vm.runInNewContext(fs.readFileSync('js/'+name+'.js','utf8'),env);
const T=env.window.BaristaTales, data=env.window.BARISTA_DATA;
const ids=Object.keys(T.catalog);
const player=()=>({day:1,coins:500,stars:100,baristaXp:76199,hearts:Object.fromEntries(ids.map(id=>[id,50])),tales:T.clean()});
const row=p=>({day:p.day,served:7,excellent:5,good:6});
function advance(p){
  const result=T.close(p,row(p));
  assert.equal(T.close(p,row(p)),null);
  p.tales=T.clean(JSON.parse(JSON.stringify(p.tales)));
  p.day++;
  return result;
}
for(const id of ids)test(id+' · three chapters, both styles, all party guests',()=>{
  for(const style of [0,1])for(const guest of ids.filter(g=>g!==id)){
    const p=player();
    assert.ok(T.start(p,id,style));
    assert.equal(advance(p),null);
    assert.equal(advance(p),null);
    assert.equal(advance(p).chapter,1);
    assert.equal(p.tales.equipped,id);
    for(const ch of [1,2]){
      assert.ok(T.start(p,id,guest));
      assert.equal(T.ticket(p,id),null);
      advance(p);advance(p);advance(p);
      const req=T.ticket(p,id);
      assert.equal(req.customer.id,ch===1?id:guest);
      assert.equal(req.recipe.ownerCustId,req.customer.id);
      assert.equal(T.deliver(p,req,1),false);
      assert.equal(T.deliver(p,{...req,chapter:0},3),false);
      assert.equal(T.deliver(p,req,2),ch+1);
      assert.equal(T.deliver(p,req,3),false);
      assert.equal(p.tales.active,null);
    }
    const r=T.clean(p.tales).records[id];
    assert.deepEqual([r.chapter,r.style,r.guest],[3,style,guest]);
    assert.equal(T.start(p,id,style),false);
    assert.deepEqual([p.coins,p.stars,p.baristaXp,p.hearts[id]],[500,100,76199,50]);
  }
});
test('unlock on 50 hearts, gate chapters, ignore earlier shifts and resume a paused route',()=>{
  const p=player();
  p.hearts.bear=49;p.baristaXp=0;
  assert.equal(T.start(p,'bear',0),false);
  p.hearts.bear++;
  assert.ok(T.start(p,'bear',1,true));
  advance(p);
  assert.equal(p.tales.records.bear.shifts,0);
  advance(p);
  assert.ok(T.start(p,'corgi',0));
  advance(p);
  assert.ok(T.start(p,'bear',0));
  assert.equal(p.tales.records.bear.style,1);
  advance(p);advance(p);
  assert.equal(p.tales.records.corgi.shifts,1);
  p.baristaXp=16305;
  assert.equal(T.start(p,'bear'),false);
  p.baristaXp++;
  assert.ok(T.start(p,'bear'));
  advance(p);advance(p);advance(p);
  T.deliver(p,T.ticket(p,'bear'),3);
  p.baristaXp=28072;
  assert.equal(T.start(p,'bear','corgi'),false);
  p.baristaXp++;
  assert.equal(T.start(p,'bear','bear'),false);
  p.stars=0;
  assert.equal(T.start(p,'bear','corgi'),false);
  p.stars=100;
  assert.ok(T.start(p,'bear','corgi'));
});
test('malformed and incomplete state cannot select an unknown story',()=>{
  const p=player();
  for(const id of ['__proto__','x','<img>',null]){
    assert.equal(T.start(p,id,0),false);
    assert.equal(T.clean({active:id,equipped:id}).active,null);
  }
  assert.equal(T.clean({active:'bear',records:{bear:{style:4}}}).active,null);
  assert.equal(T.start(p,'bear',4),false);
  for(const guest of [null,'bear','__proto__']){
    p.tales=T.clean({active:'bear',records:{bear:{style:1,chapter:2,guest,progress:1}}});
    assert.equal(p.tales.active,null);
    assert.ok(T.start(p,'bear','corgi'));
    assert.equal(p.tales.records.bear.progress,1);
  }
  assert.ok(data.CUSTOMERS.every(c=>data.CHARACTER_RECIPES.some(r=>r.ownerCustId===c.id)));
});
test('TalesView hides unmet customers (Corgi/Capybara/Platypus) until required stars or record exist',()=>{
  vm.runInNewContext(fs.readFileSync('js/tales-view.js','utf8'),env);
  const V=env.window.TalesView;
  const visibleText=html=>html.replace(/<[^>]*>/g,' ');
  const imgSrcs=html=>[...html.matchAll(/<img\b[^>]*\bsrc=["']([^"']*)["']/gi)].map(m=>m[1]).join(' ');
  const p={day:4,coins:100,stars:0,baristaXp:0,hearts:{cat:0,bear:0,fox:0,bunny:0,corgi:0,capybara:0,platypus:0},tales:T.clean()};
  const lockedHtml=V.list(p);
  assert.doesNotMatch(visibleText(lockedHtml),/Corgi|Capybara|Mỏ Vịt/i);
  assert.doesNotMatch(imgSrcs(lockedHtml),/cust_corgi|cust_capybara|cust_platypus|corgi|capybara|platypus/i);
  assert.match(lockedHtml,/class="tale-cover locked" disabled/);
  const detailLocked=V.detail(p,'corgi');
  assert.doesNotMatch(visibleText(detailLocked),/Corgi/i);
  assert.doesNotMatch(imgSrcs(detailLocked),/cust_corgi|corgi/i);
  assert.doesNotMatch(detailLocked,/<img\b|cust_corgi/i);
  p.stars=15;
  const list15=V.list(p);
  assert.match(visibleText(list15),/Corgi/);
  assert.match(imgSrcs(list15),/cust_corgi/i);
  assert.doesNotMatch(visibleText(list15),/Capybara|Mỏ Vịt/i);
  assert.doesNotMatch(imgSrcs(list15),/cust_capybara|cust_platypus|capybara|platypus/i);
  p.stars=35;
  const list35=V.list(p);
  assert.match(visibleText(list35),/Capybara/);
  assert.match(imgSrcs(list35),/cust_capybara/i);
  assert.doesNotMatch(visibleText(list35),/Mỏ Vịt/i);
  assert.doesNotMatch(imgSrcs(list35),/cust_platypus|platypus/i);
  p.stars=65;
  const list65=V.list(p);
  assert.match(visibleText(list65),/Mỏ Vịt/);
  assert.match(imgSrcs(list65),/cust_platypus/i);
});
