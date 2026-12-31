// Artwork uses the game's existing customer portraits and cup art.
window.TalesView = (() => {
  const T=window.BaristaTales;
  const guest=id=>window.BARISTA_DATA.CUSTOMERS.find(c=>c.id===id);
  const tr=(key,vars)=>window.I18N.t(key,vars);
  function task(r,id) {
    const [name,target]=T.tasks[T.catalog[id].tasks[r.chapter]];
    return tr('tale.progress',{name,n:r.progress,target,shifts:r.shifts});
  }
  function pin(p) {
    const id=p.tales.active, r=p.tales.records[id];
    return `${T.catalog[id].symbol} ${guest(id).name} · ${T.ready(r,id)?tr('tale.ready'):task(r,id)}`;
  }
  function button(id,action,text,value='') {
    return `<button type="button" data-tale="${id}" data-op="${action}" data-value="${value}">${text}</button>`;
  }
  function picture(id,r,small=false) {
    const c=guest(id), t=T.catalog[id];
    return `<div class="tale-print ${small?'mini':''}" style="--dye:${t.colors[r.style]}">
      <span>${t.symbol}</span><img src="${c.img}" alt="${c.name}"/>
      <img src="${guest(r.guest).img}" alt="${guest(r.guest).name}"/>
      ${small?'':`<b>${c.name} &amp; ${guest(r.guest).name}</b>`}</div>`;
  }
  const isMet = (p, c) => !c?.reqStars || (p?.stars || 0) >= c.reqStars || !!p?.tales?.records?.[c.id];
  function list(p) {
    const cards=window.BARISTA_DATA.CUSTOMERS.map(c=>{
      const id=c.id, t=T.catalog[id], r=p.tales.records[id];
      if(!isMet(p,c)) {
        return `<button type="button" class="tale-cover locked" disabled>
          <span class="tale-mystery" aria-hidden="true">❓</span><span>❓ ???<b>???</b><small>🔒 ${tr('friend.stars',{n:c.reqStars})}</small></span></button>`;
      }
      const status=!T.eligible(p,id)?tr('tale.hearts',{n:p.hearts[id]||0}):
        r?.chapter===3?tr('tale.keepsake'):p.tales.active===id?'📌 '+(T.ready(r,id)?tr('tale.private'):task(r,id)):
        `${tr('tale.chapters',{n:r?.chapter||0})} · ${r?tr('tale.continue'):tr('tale.read')}`;
      return `<button data-tale="${id}" data-op="read" class="tale-cover">
        <img src="${c.img}" alt=""/><span>${c.name}<b>${t.title}</b><small>${status}</small></span></button>`;
    });
    return `<h3>${tr('tale.title')}</h3><p>${tr('tale.intro')}</p>
      <div class="tale-grid">${cards.join('')}</div>`;
  }
  function detail(p,id) {
    const t=T.catalog[id], c=guest(id), r=p.tales.records[id], ch=r?.chapter||0;
    if(!isMet(p,c)) {
      return button(id,'list',tr('tale.back'))+`<article class="tale-page locked">
        <header><span class="tale-mystery" aria-hidden="true">❓</span><div>❓ ???<h3>???</h3></div></header>
        <p>🔒 ${tr('friend.stars',{n:c.reqStars})}</p></article>`;
    }
    const active=p.tales.active===id;
    const dye=t.colors[r?.style||0];
    let html=button(id,'list',tr('tale.back'))+`<article class="tale-page" style="--dye:${dye}">
      <header><img src="${c.img}" alt=""/><div>${c.name} · ${tr('tale.chapters',{n:ch})}<h3>${t.title}</h3></div></header>`;
    if(!T.eligible(p,id))return html+`<p>${tr('tale.need',{name:c.name,n:p.hearts[id]||0})}</p></article>`;
    if(ch===3) html+=picture(id,r)+`<blockquote>“${t.letter}”</blockquote>`;
    if(ch){
      const shown=p.tales.equipped===id;
      html+=button(id,'display',shown?tr('tale.hide'):tr('late.show'))+
        `<p>${t.symbol} ${t.styles[r.style]} · ${tr('tale.reward.'+ch)}</p>`;
      for(let n=0;n<ch;n++) {
        const [title,line]=t.chapters[n];
        html+=`<details><summary>✓ ${n+1}. ${title}</summary><p>${line}</p></details>`;
      }
    }
    if(ch===3)return html+'</article>';
    const [title,line]=t.chapters[ch];
    html+=`<h3>${tr('tale.chapter',{n:ch+1,title})}</h3>`;
    if(!T.available(p,id))return html+`<p>${tr('tale.lock',{n:T.levels[ch]})}</p></article>`;
    html+=`<blockquote>“${line}”</blockquote>`;
    const [name,target]=T.tasks[t.tasks[ch]];
    html+=`<p>${tr('tale.goal',{name,n:r?.progress||0,target,shifts:r?.shifts||0})}</p>`;
    if(!active) {
      if(p.tales.active)html+='<small>'+tr('tale.pause')+'</small>';
      if(!r)html+='<div class="tale-choices">'+t.styles.map((s,i)=>button(id,'style',
        `<i style="background:${t.colors[i]}">${t.symbol}</i>${s}`,i)).join('')+'</div>';
      else if(ch===2&&!r.guest)html+='<p>'+tr('tale.pickGuest')+'</p><div class="tale-choices">'+
        window.BARISTA_DATA.CUSTOMERS.filter(g=>g.id!==id && p.stars>=(g.reqStars||0))
          .map(g=>button(id,'guest',g.name,g.id)).join('')+'</div>';
      else html+=button(id,'follow',tr('tale.follow'));
    } else {
      if(r.guest)html+=`<p>${tr('tale.guest',{name:guest(r.guest).name})}</p>`;
      const req=T.ticket(p,id);
      if(req){
        const {LIQUIDS,TOPPINGS}=window.BARISTA_DATA, rec=req.recipe;
        const steps=rec.layers.map(l=>LIQUIDS[l.liquid].name+' '+Math.round(l.amount*100)+'%');
        html+=`<section class="tale-recipe"><b>${rec.name}</b>
          <p>${steps.join(' → ')} · ${tr(rec.ice===1?'score.scoop':'score.scoops',{n:rec.ice})} · ${rec.toppings.map(x=>TOPPINGS[x].name).join(', ')}${rec.needsShake?tr('tale.shake'):''}</p>
          <p>${tr('tale.rules')}</p>
          ${button(id,'brew',tr('tale.brew',{name:req.customer.name}))}</section>`;
      } else html+=`<p>📌 ${p.day<r.from?tr('tale.nextShift'):tr('tale.keep')}</p>`;
      html+=button(id,'pin',p.tales.pinned?tr('tale.showJourney'):tr('tale.pin'));
    }
    return html+'</article>';
  }
  function counter(p,el) {
    const id=p.tales.equipped, r=p.tales.records[id];
    // Chapter 3 cloth is a separate background layer so it never pushes the counter badges around.
    const cloth=document.getElementById('taleCloth');
    el.hidden=!r?.chapter;
    if(cloth) cloth.hidden=el.hidden||r.chapter!==3;
    if(el.hidden){el.replaceChildren();return;}
    const t=T.catalog[id];
    el.style.setProperty('--dye',t.colors[r.style]);
    if(cloth) cloth.style.setProperty('--dye',t.colors[r.style]);
    el.dataset.stage=r.chapter;
    el.title=t.title+' · '+t.styles[r.style];
    const rec=window.BARISTA_DATA.CHARACTER_RECIPES.find(x=>x.ownerCustId===id);
    el.innerHTML=r.chapter===3?picture(id,r,true):
      t.symbol+(r.chapter===2?`<img src="${rec.img}" alt="${tr('tale.cupAlt')}"/>`:'');
  }
  return {list,detail,counter,pin};
})();
