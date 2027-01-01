// Approved 5C themed workshop variants (5 series, Lv.20..45).
// Saves contain only the completed prefix of each series, display flags, pace preference and local metrics.
window.BaristaWorkshop = (() => {
  // Display copy is resolved on read so it follows the live language; saves hold only ids.
  const tr = (key, vars) => window.I18N.t(key, vars);
  const series = {
    garden: {
      get title(){return tr('unlock.shift.25');},level:20,get reward(){return tr('goal.reward.25');},
      rounds:[
        {id:'leaf',slot:1,base:'matcha_latte',snack:'mochi',get hint(){return tr('ws.hint.leaf');},other:'bac_xiu',wrong:'macaron'},
        {id:'dawn',slot:0,base:'bac_xiu',snack:'croissant',get hint(){return tr('ws.hint.dawn');},other:'iced_coffee',wrong:'mochi'},
        {id:'pink',slot:2,base:'strawberry_boba',snack:'macaron',get hint(){return tr('ws.hint.pink');},other:'mango_tea',wrong:'croissant'},
        {id:'citrus',slot:1,base:'mango_tea',snack:'mochi',get hint(){return tr('ws.hint.citrus');},other:'matcha_latte',wrong:'macaron'}
      ]
    },
    night: {
      get title(){return tr('unlock.shift.30');},level:30,get reward(){return tr('goal.reward.30');},
      rounds:[
        {id:'moon',slot:2,base:'triple_matcha_mocha',seq:'012',ratio:[40,30,30],get hint(){return tr('ws.hint.moon');}},
        {id:'sky',slot:1,base:'triple_sunset_berry',seq:'021',ratio:[35,30,35],get hint(){return tr('ws.hint.sky');}},
        {id:'stars',slot:0,base:'triple_midnight_galaxy',seq:'102',ratio:[30,40,30],get hint(){return tr('ws.hint.stars');}},
        {id:'eclipse',slot:2,base:'triple_matcha_mocha',seq:'210',ratio:[30,25,45],get hint(){return tr('ws.hint.eclipse');}}
      ]
    },
    lab: {
      get title(){return tr('unlock.shift.35');},level:35,get reward(){return tr('goal.reward.35');},
      rounds:[
        {id:'velvet',mode:'lab',slot:0,base:'matcha_latte',reqTop:'boba',reqShake:true,wrongTop:'berry',get hint(){return tr('ws.hint.velvet');}},
        {id:'ruby',mode:'lab',slot:1,base:'strawberry_boba',reqTop:'citrus',reqIce:4,wrongTop:'cream',get hint(){return tr('ws.hint.ruby');}},
        {id:'amber',mode:'lab',slot:2,base:'taro_latte',reqTop:'berry',reqShake:true,wrongTop:'citrus',get hint(){return tr('ws.hint.amber');}},
        {id:'spark',mode:'lab',slot:1,base:'ocean_soda',reqTop:'cream',reqIce:2,wrongTop:'berry',get hint(){return tr('ws.hint.spark');}}
      ]
    },
    festival: {
      get title(){return tr('unlock.shift.40');},level:40,get reward(){return tr('goal.reward.40');},
      rounds:[
        {id:'duo_cb',mode:'festival',slot:1,base:'dirty_matcha',snack:'croissant',wrong:'mochi',other:'ocean_soda',pair:['cat','bear'],get hint(){return tr('ws.hint.duo_cb');}},
        {id:'duo_fb',mode:'festival',slot:0,base:'sunset_tea',snack:'macaron',wrong:'croissant',other:'iced_coffee',pair:['fox','bunny'],get hint(){return tr('ws.hint.duo_fb');}},
        {id:'duo_cc',mode:'festival',slot:2,base:'taro_boba',snack:'mochi',wrong:'macaron',other:'bac_xiu',pair:['corgi','capybara'],get hint(){return tr('ws.hint.duo_cc');}},
        {id:'duo_bf',mode:'festival',slot:1,base:'mango_tea',snack:'croissant',wrong:'mochi',other:'taro_latte',pair:['fox','bear'],get hint(){return tr('ws.hint.duo_bf');}}
      ]
    },
    week: {
      get title(){return tr('unlock.shift.45');},level:45,get reward(){return tr('goal.reward.45');},
      rounds:[
        {id:'grand_1',mode:'week',slot:0,base:'triple_matcha_mocha',seq:'012',ratio:[40,30,30],snack:'mochi',wrong:'macaron',get hint(){return tr('ws.hint.grand_1');}},
        {id:'grand_2',mode:'week',slot:2,base:'triple_sunset_berry',seq:'021',ratio:[35,30,35],snack:'croissant',wrong:'mochi',get hint(){return tr('ws.hint.grand_2');}},
        {id:'grand_3',mode:'week',slot:1,base:'triple_midnight_galaxy',seq:'102',ratio:[30,40,30],snack:'macaron',wrong:'croissant',get hint(){return tr('ws.hint.grand_3');}},
        {id:'grand_4',mode:'week',slot:2,base:'triple_matcha_mocha',seq:'210',ratio:[30,25,45],snack:'mochi',wrong:'croissant',get hint(){return tr('ws.hint.grand_4');}}
      ]
    }
  };
  const FIRST_LEVEL = Math.min(...Object.values(series).map(s => s.level));
  const valid = key => typeof key==='string' && Object.hasOwn(series,key);
  const count = n => Number.isSafeInteger(n) && n>0 ? Math.min(n,99999999) : 0;
  // Player signature on the 5C recipe sheet: plain text, max 20 chars, no markup or control chars.
  const SIGN_MAX = 20;
  const defaultSign = () => tr('ws.sign.default');
  function cleanSign(v) {
    if (typeof v !== 'string') return '';
    return Array.from(v.replace(/[\u0000-\u001f\u007f<>"&]/g, '').replace(/\s+/g, ' ').trim()).slice(0, SIGN_MAX).join('').trim();
  }
  function setLabSign(p, name) {
    if (!p?.workshop || p.workshop.lab?.done.length !== series.lab.rounds.length) return false;
    p.workshop.labSign = cleanSign(name);
    return true;
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Lab variant: base recipe + the required topping, plus a shake or a different ice amount.
  function labVariantLabel(r, recipe, {top = r.reqTop, rightChange = true} = {}) {
    const {TOPPINGS}=window.BARISTA_DATA;
    const topName = id => TOPPINGS[id]?.icon+' '+TOPPINGS[id]?.name;
    const change = r.reqShake
      ? (rightChange ? tr('ws.shake') : tr('ws.noShake'))
      : tr('ws.ice', { n: rightChange ? r.reqIce : recipe.ice });
    return recipe.name+' + '+topName(top)+' · '+change;
  }
  function clean(raw) {
    const state={};
    for(const [key,s] of Object.entries(series)){
      const input=raw?.[key], done=[];
      for(const r of s.rounds){
        if(!Array.isArray(input?.done) || input.done[done.length]!==r.id) break;
        done.push(r.id);
      }
      state[key]={done,show:done.length===s.rounds.length && input.show!==false};
    }
    state.pace = raw?.pace==='speed' ? 'speed' : 'chill';
    state.labSign = cleanSign(raw?.labSign);
    const m = raw?.metrics && typeof raw.metrics==='object' ? raw.metrics : {};
    state.metrics = {
      starts: count(m.starts),
      clears: count(m.clears),
      retries: count(m.retries),
      aborts: count(m.aborts)
    };
    return state;
  }
  function current(p,key) {
    if(!valid(key) || window.BaristaXP.getLevelInfo(p.baristaXp).level<series[key].level) return null;
    return series[key].rounds[p.workshop[key].done.length] || null;
  }
  // Replay is session-only. Goals and reports still use current() for first clears.
  const replays = new WeakMap();
  function startReplay(p,key) {
    if(!valid(key) || window.BaristaXP.getLevelInfo(p.baristaXp).level<series[key].level ||
      p.workshop[key].done.length!==series[key].rounds.length) return false;
    replays.set(p,{key,index:0});
    return true;
  }
  function replayFor(p,key) {
    const run=replays.get(p);
    return run && run.key===key && p.workshop[key].done.length===series[key].rounds.length ? run : null;
  }
  function nextOpen(p) {
    for(const [key,s] of Object.entries(series)){
      const r=current(p,key);
      if(r) return {key,series:s,round:r,done:p.workshop[key].done.length,total:s.rounds.length};
    }
    return null;
  }
  function choices(r) {
    const {RECIPES,TRIPLE_LAYER_RECIPES,LIQUIDS,SNACKS,TOPPINGS}=window.BARISTA_DATA;
    const recipe=[...RECIPES,...TRIPLE_LAYER_RECIPES].find(x=>x.id===r.base);
    let options;
    if(r.mode==='lab'){
      options=[
        labVariantLabel(r, recipe),
        labVariantLabel(r, recipe, {top:r.wrongTop}),
        labVariantLabel(r, recipe, {rightChange:false})
      ];
    } else if(r.seq && r.snack){
      const [a,b,c]=r.seq;
      const seqLabel=s=>Array.from(s,i=>LIQUIDS[recipe.layers[i].liquid].short).join(' → ');
      options=[
        seqLabel(r.seq)+' · '+SNACKS[r.snack].icon+' '+SNACKS[r.snack].short,
        seqLabel(b+a+c)+' · '+SNACKS[r.snack].icon+' '+SNACKS[r.snack].short,
        seqLabel(r.seq)+' · '+SNACKS[r.wrong].icon+' '+SNACKS[r.wrong].short
      ];
    } else if(r.snack){
      options=[[recipe,r.snack],[recipe,r.wrong],[RECIPES.find(x=>x.id===r.other),r.snack]]
        .map(([drink,snack])=>drink.name+' · '+SNACKS[snack].icon+' '+SNACKS[snack].short);
    } else {
      const [a,b,c]=r.seq;
      options=[r.seq,b+a+c,a+c+b].map(seq=>Array.from(seq,i=>LIQUIDS[recipe.layers[i].liquid].short).join(' → '));
    }
    const answer=r.slot;
    options.unshift(...options.splice(3-answer));
    return {options,answer,recipe};
  }
  function ticket(p,key,id,choice) {
    const replay=replayFor(p,key);
    const r=replay ? series[key].rounds[replay.index] : current(p,key);
    if(!r || r.id!==id) return null;
    const {answer,recipe}=choices(r);
    if(answer!==choice) return null;
    const variant={...recipe,quote:r.hint};
    if(r.mode==='lab'){
      variant.toppings=[...new Set([...(recipe.toppings||[]),r.reqTop])];
      variant.needsShake=!!r.reqShake || !!recipe.needsShake;
      if(Number.isInteger(r.reqIce)) variant.ice=r.reqIce;
    }
    if(r.seq){
      variant.layers=Array.from(r.seq,(v,i)=>({liquid:recipe.layers[v].liquid,amount:r.ratio[i]/100}));
      variant.reqLiquids=variant.layers.map(x=>x.liquid);
    }
    const custList=window.BARISTA_DATA.CUSTOMERS||[];
    const customer=r.pair ? custList.find(c=>c.id===r.pair[0]) : null;
    const partnerCustomer=r.pair ? custList.find(c=>c.id===r.pair[1]) || null : null;
    const speedSec=r.mode==='week' && p.workshop.pace==='speed' ? 24 : 0;
    return {
      key,id,choice,replay:!!replay,recipe:variant,snack:r.snack||null,
      reqTop:r.reqTop||null,reqShake:!!r.reqShake,reqIce:Number.isInteger(r.reqIce)?r.reqIce:null,
      keepLayers:!!r.seq,customer,partnerCustomer,speedSec
    };
  }
  // Use the normal practice score once, then verify only the theme's extra constraint.
  function finish(p,t,stars,cup) {
    const req=t && ticket(p,t.key,t.id,t.choice);
    if(!req || req.replay!==t.replay) return {ok:false,text:tr('ws.closed')};
    if(req.snack && cup.snack!==req.snack) return {ok:false,text:tr('ws.needSnack',{item:window.BARISTA_DATA.SNACKS[req.snack].short})};
    if(req.reqTop){
      const hasTop=req.reqTop==='boba' ? (Array.isArray(cup.boba)&&cup.boba.length>0) : !!cup[req.reqTop];
      if(!hasTop) return {ok:false,text:tr('ws.needTop',{item:window.BARISTA_DATA.TOPPINGS[req.reqTop].name})};
    }
    if(req.reqShake && (cup.shakes||0)<3) return {ok:false,text:tr('ws.needShake')};
    if(req.reqIce!==null && (cup.iceScoops||0)!==req.reqIce) return {ok:false,text:tr('ws.needIce',{n:req.reqIce})};
    if(req.keepLayers && (cup.layers.length!==3 || req.recipe.layers.some((x,i)=>
      x.liquid!==cup.layers[i]?.liquid || !(Math.abs(x.amount-cup.layers[i].amount)<=0.050001))))
      return {ok:false,text:tr('ws.needOrder')};
    if(![2,3].includes(stars)) return {ok:false,text:tr('ws.needStars')};
    const s=series[t.key], progress=p.workshop[t.key];
    if(p.workshop.metrics) p.workshop.metrics.clears++;
    if(req.replay){
      const n=++replays.get(p).index;
      if(n===s.rounds.length) replays.delete(p);
      return {ok:true,unlocked:false,text:tr('ws.cleared',{n,total:s.rounds.length})};
    }
    progress.done.push(t.id);
    progress.show=progress.done.length===s.rounds.length;
    return {ok:true,unlocked:progress.show,text:progress.show?tr('ws.unlocked',{reward:s.reward}):tr('ws.cleared',{n:progress.done.length,total:s.rounds.length})};
  }
  function render(p) {
    const lv=window.BaristaXP.getLevelInfo(p.baristaXp).level;
    const pace=p.workshop.pace==='speed'?'speed':'chill';
    const cards=Object.entries(series).map(([key,s])=>{
      const {done,show}=p.workshop[key], replay=replayFor(p,key);
      const n=replay ? replay.index : done.length;
      const r=replay ? s.rounds[n] : current(p,key);
      const heading='<h3>'+(replay?'🔁 ':'')+s.title+' · '+n+'/'+s.rounds.length+'</h3>';
      let body;
      if(lv<s.level) body=tr('ws.lock',{n:s.level});
      else if(!r) body=(key==='lab'?labSheet(p):key==='festival'?festivalPhoto():'')+
        '<button data-workshop="'+key+'" data-display>'+tr(show?'ws.hide':'ws.show',{reward:s.reward})+'</button>'+
        '<button data-workshop="'+key+'" data-replay>'+tr('ws.replay')+'</button>';
      else {
        const prompt=r.mode==='week'
          ? tr('ws.prompt.week',{ratio:r.ratio.join('% / ')})+(pace==='speed'?tr('ws.pace.speed24'):tr('ws.pace.relax'))
          : r.mode==='lab'
          ? tr('ws.prompt.lab')
          : r.mode==='festival'
          ? tr('ws.prompt.festival')
          : r.seq
          ? tr('ws.prompt.night',{ratio:r.ratio.join('% / ')})
          : tr('ws.prompt.garden');
        const paceSwitch=r.mode==='week'
          ? '<div class="workshop-pace"><button data-workshop-pace="chill" aria-pressed="'+(pace==='chill')+'">'+tr('ws.pace.chill')+'</button><button data-workshop-pace="speed" aria-pressed="'+(pace==='speed')+'">'+tr('ws.pace.speed')+'</button></div>'
          : '';
        body=paceSwitch+'<b>'+tr('ws.round',{n:n+1,hint:r.hint})+'</b><p>'+prompt+'</p>'+
          choices(r).options.map((label,i)=>'<button data-workshop="'+key+'" data-round="'+r.id+'" data-choice="'+i+'">'+label+'</button>').join('')+
          '<div role="status"></div>'+(replay
            ? '<button data-workshop="'+key+'" data-stop-replay>'+tr('ws.stopReplay')+'</button>'
            : '<small>🎁 '+s.reward+'</small>');
      }
      return {replay:!!replay,complete:done.length===s.rounds.length,locked:lv<s.level,html:'<section class="workshop '+key+'">'+heading+body+'</section>'};
    });
    return '<h3>'+tr('ws.title')+'</h3>'+window.I18N.helpBlock(tr('ws.intro'), 'helpWorkshop')+
      cards.sort((a,b)=>Number(b.replay)-Number(a.replay)||Number(a.complete)-Number(b.complete)||Number(a.locked)-Number(b.locked)).map(c=>c.html).join('');
  }
  // 5C festival reward: a group photo of all six regulars (existing art only).
  function festivalPhoto() {
    const custs=window.BARISTA_DATA.CUSTOMERS||[];
    return '<figure class="festival-photo"><div>'+custs.map(c=>'<img src="'+esc(c.img)+'" alt="'+esc(c.name)+'">').join('')+
      '</div><figcaption>'+tr('ws.photo')+'</figcaption></figure>';
  }
  function labSheet(p) {
    const {RECIPES}=window.BARISTA_DATA;
    const rows=series.lab.rounds.map(r=>'<li>'+esc(labVariantLabel(r, RECIPES.find(x=>x.id===r.base)))+'</li>').join('');
    const sign=p.workshop.labSign||defaultSign();
    return '<div class="lab-sheet"><b>'+tr('ws.sheet')+'</b><ol>'+rows+'</ol>'+
      '<div class="lab-sign">'+tr('ws.creator')+' <i>'+esc(sign)+'</i></div>'+
      '<div class="lab-sign-edit"><input data-lab-sign-input maxlength="'+SIGN_MAX+'" placeholder="'+esc(defaultSign())+'" value="'+esc(p.workshop.labSign||'')+'" aria-label="'+esc(tr('ws.signAria'))+'">'+
      '<button data-lab-sign>'+tr('ws.sign')+'</button></div></div>';
  }
  return {series,FIRST_LEVEL,clean,current,nextOpen,startReplay,stopReplay:p=>replays.delete(p),choices,ticket,finish,render,setLabSign,cleanSign,SIGN_MAX,get DEFAULT_SIGN(){return defaultSign();}};
})();
