// A story progresses only through new, settled career days and its own private orders.
window.BaristaTales = (() => {
  // Story copy follows the live language; saves keep only ids, chapter numbers and choices.
  const tr=key=>window.I18N.t(key);
  const story=(id,symbol,colors,tasks)=>({
    get title(){return tr('goal.story.'+id);},symbol,colors,
    get styles(){return [0,1].map(i=>tr('tale.'+id+'.style.'+i));},
    tasks,
    get chapters(){return [0,1,2].map(n=>[tr('tale.'+id+'.ch'+n+'.title'),tr('tale.'+id+'.ch'+n+'.text')]);},
    get letter(){return tr('tale.'+id+'.letter');}
  });
  const catalog = {
    cat: story('cat','🔔',['#84483c','#315784'],['excellent','good','served']),
    fox: story('fox','🚲',['#b44d38','#655398'],['served','good','excellent']),
    bunny: story('bunny','🎨',['#b34973','#674a8e'],['good','excellent','served']),
    capybara: story('capybara','📚',['#277170','#935934'],['excellent','served','good']),
    bear: story('bear','🍵',['#387c62','#b76e46'],['good','served','excellent']),
    corgi: story('corgi','⚽',['#bf592e','#3562a3'],['served','excellent','good']),
    platypus: story('platypus','👑',['#d49b24','#3b82a6'],['good','excellent','served'])
  };
  const levels=[1,25,32];
  // [name, target]; the name is a live getter so destructuring follows the language.
  const task=(key,target)=>{
    const row=[undefined,target];
    Object.defineProperty(row,0,{get:()=>tr('tale.task.'+key),enumerable:true});
    return row;
  };
  const tasks={good:task('good',8),served:task('served',16),excellent:task('excellent',8)};
  const valid=id=>typeof id==='string' && Object.hasOwn(catalog,id);
  const count=(n,max)=>Number.isSafeInteger(n)?Math.min(max,Math.max(0,n)):0;
  const eligible=(p,id)=>valid(id) && (p.hearts?.[id]||0)>=50;
  function clean(raw) {
    const records={};
    for(const id of Object.keys(catalog)){
      const r=raw?.records?.[id];
      if(!r || ![0,1].includes(r.style)) continue;
      const chapter=count(r.chapter,3);
      const guest=valid(r.guest)&&r.guest!==id?r.guest:null;
      const target=chapter<3 ? tasks[catalog[id].tasks[chapter]][1] : 0;
      records[id]={chapter:chapter===3&&!guest?2:chapter,style:r.style,guest:chapter>=2?guest:null,
        shifts:count(r.shifts,3),progress:count(r.progress,target),from:count(r.from,99999999)};
    }
    const selected=valid(raw?.active)?records[raw.active]:null;
    const active=selected && selected.chapter<3 && (selected.chapter!==2||selected.guest)?raw.active:null;
    const equipped=valid(raw?.equipped)&&records[raw.equipped]?.chapter>0?raw.equipped:null;
    const m=raw?.metrics && typeof raw.metrics==='object' ? raw.metrics : {};
    const metrics={
      starts:count(m.starts,99999999),
      clears:count(m.clears,99999999),
      retries:count(m.retries,99999999),
      aborts:count(m.aborts,99999999)
    };
    return {active,equipped,pinned:!!active && raw?.pinned!==false,records,lastDay:count(raw?.lastDay,99999999),metrics};
  }
  function available(p,id) {
    const r=p.tales.records[id];
    const ch=r?.chapter||0;
    return eligible(p,id) && ch<3 && window.BaristaXP.getLevelInfo(p.baristaXp).level>=levels[ch];
  }
  function start(p,id,choice,started=false) {
    if(!available(p,id))return false;
    const t=p.tales;
    let r=t.records[id];
    if(!r) {
      if(![0,1].includes(choice)) return false;
      r=t.records[id]={chapter:0,style:choice,progress:0,shifts:0,guest:null,from:0};
    }
    if(r.chapter===2&&!r.guest){
      const c=window.BARISTA_DATA.CUSTOMERS.find(c=>c.id===choice);
      if(!valid(choice)||choice===id||!c||p.stars<(c.reqStars||0))return false;
      r.guest=choice;
    }
    if(t.active!==id) r.from=p.day+(started?1:0);
    t.active=id;
    t.pinned=true;
    return true;
  }
  function ready(r,id) {
    return r && r.chapter<3 && r.shifts>=3 &&
      r.progress>=tasks[catalog[id].tasks[r.chapter]][1];
  }
  function complete(t,id) {
    const r=t.records[id];
    r.chapter++;
    r.progress=r.shifts=0;
    t.active=null;
    t.pinned=false;
    t.equipped=id;
    return r.chapter;
  }
  function close(p,row) {
    const t=p.tales,id=t.active;
    if(!id || !row || row.day!==p.day || row.day<=t.lastDay || !available(p,id))return null;
    t.lastDay=row.day;
    const r=t.records[id];
    if(!row.served || row.day<r.from || ready(r,id))return null;
    const key=catalog[id].tasks[r.chapter];
    r.progress=Math.min(tasks[key][1],r.progress+count(row[key],10));
    r.shifts=Math.min(3,r.shifts+1);
    if(!ready(r,id))return null;
    return {id,chapter:r.chapter===0?complete(t,id):0};
  }
  function ticket(p,id) {
    if(!available(p,id)||p.tales.active!==id)return null;
    const r=p.tales.records[id];
    if(!r.chapter || !ready(r,id))return null;
    const owner=r.chapter===1?id:r.guest;
    const customer=window.BARISTA_DATA.CUSTOMERS.find(c=>c.id===owner);
    const recipe=window.BARISTA_DATA.CHARACTER_RECIPES.find(x=>x.ownerCustId===owner);
    return recipe&&customer?{id,chapter:r.chapter,customer,recipe}:null;
  }
  function deliver(p,order,stars) {
    const req=order && ticket(p,order.id);
    if(!req || ![2,3].includes(stars) || req.chapter!==order.chapter ||
        req.recipe.id!==order.recipe?.id || req.customer.id!==order.customer?.id)return false;
    if(p.tales.metrics) p.tales.metrics.clears++;
    return complete(p.tales,order.id);
  }
  return {catalog,levels,tasks,clean,eligible,available,start,ready,close,ticket,deliver};
})();
