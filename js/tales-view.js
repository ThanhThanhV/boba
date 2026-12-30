// Artwork uses the game's existing customer portraits and cup art.
window.TalesView = (() => {
  const T=window.BaristaTales;
  const guest=id=>window.BARISTA_DATA.CUSTOMERS.find(c=>c.id===id);
  function task(r,id) {
    const [name,target]=T.tasks[T.catalog[id].tasks[r.chapter]];
    return `${name} ${r.progress}/${target} · ${r.shifts}/3 ca`;
  }
  function pin(p) {
    const id=p.tales.active, r=p.tales.records[id];
    return `${T.catalog[id].symbol} ${guest(id).name} · ${T.ready(r,id)?'Đơn riêng đã sẵn sàng':task(r,id)}`;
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
  function list(p) {
    const cards=window.BARISTA_DATA.CUSTOMERS.map(c=>{
      const id=c.id, t=T.catalog[id], r=p.tales.records[id];
      const status=!T.eligible(p,id)?`🔒 ${p.hearts[id]||0}/50 tim`:
        r?.chapter===3?'📷 Xem kỷ niệm':p.tales.active===id?'📌 '+(T.ready(r,id)?'Đơn riêng':task(r,id)):
        `${r?.chapter||0}/3 chương · ${r?'Tiếp tục':'Đọc truyện'}`;
      return `<button data-tale="${id}" data-op="read" class="tale-cover">
        <img src="${c.img}" alt=""/><span>${c.name}<b>${t.title}</b><small>${status}</small></span></button>`;
    });
    return `<h3>Chuyện Tri kỷ</h3><p>Đạt 50 tim để mở truyện. Theo một khách mỗi lần, đổi truyện vẫn giữ tiến độ.</p>
      <div class="tale-grid">${cards.join('')}</div>`;
  }
  function detail(p,id) {
    const t=T.catalog[id], c=guest(id), r=p.tales.records[id], ch=r?.chapter||0;
    const active=p.tales.active===id;
    const dye=t.colors[r?.style||0];
    let html=button(id,'list','← Tủ truyện')+`<article class="tale-page" style="--dye:${dye}">
      <header><img src="${c.img}" alt=""/><div>${c.name} · ${ch}/3 chương<h3>${t.title}</h3></div></header>`;
    if(!T.eligible(p,id))return html+`<p>Cần 50 tim với ${c.name}. Hiện có ${p.hearts[id]||0} tim.</p></article>`;
    if(ch===3) html+=picture(id,r)+`<blockquote>“${t.letter}”</blockquote>`;
    if(ch){
      const shown=p.tales.equipped===id;
      html+=button(id,'display',shown?'Gỡ khỏi quầy':'Trưng trên quầy')+
        `<p>${t.symbol} ${t.styles[r.style]} · ${['','Huy hiệu','Huy hiệu và ly mẫu','Ảnh và khăn trải quầy'][ch]}</p>`;
      for(let n=0;n<ch;n++) {
        const [title,line]=t.chapters[n];
        html+=`<details><summary>✓ ${n+1}. ${title}</summary><p>${line}</p></details>`;
      }
    }
    if(ch===3)return html+'</article>';
    const [title,line]=t.chapters[ch];
    html+=`<h3>Chương ${ch+1} · ${title}</h3>`;
    if(!T.available(p,id))return html+`<p>🔒 Mở khi đạt Barista Lv.${T.levels[ch]}.</p></article>`;
    html+=`<blockquote>“${line}”</blockquote>`;
    const [name,target]=T.tasks[t.tasks[ch]];
    html+=`<p>${name} · ${r?.progress||0}/${target}<br>Ca có bán nước · ${r?.shifts||0}/3</p>`;
    if(!active) {
      if(p.tales.active)html+='<small>Chọn truyện này sẽ tạm dừng truyện đang theo.</small>';
      if(!r)html+='<div class="tale-choices">'+t.styles.map((s,i)=>button(id,'style',
        `<i style="background:${t.colors[i]}">${t.symbol}</i>${s}`,i)).join('')+'</div>';
      else if(ch===2&&!r.guest)html+='<p>Chọn bạn dự tiệc</p><div class="tale-choices">'+
        window.BARISTA_DATA.CUSTOMERS.filter(g=>g.id!==id && p.stars>=(g.reqStars||0))
          .map(g=>button(id,'guest',g.name,g.id)).join('')+'</div>';
      else html+=button(id,'follow','Theo chương này');
    } else {
      if(r.guest)html+=`<p>Khách dự tiệc · ${guest(r.guest).name}</p>`;
      const req=T.ticket(p,id);
      if(req){
        const {LIQUIDS,TOPPINGS}=window.BARISTA_DATA, rec=req.recipe;
        const steps=rec.layers.map(l=>LIQUIDS[l.liquid].name+' '+Math.round(l.amount*100)+'%');
        html+=`<section class="tale-recipe"><b>${rec.name}</b>
          <p>${steps.join(' → ')} · ${rec.ice} muỗng đá · ${rec.toppings.map(x=>TOPPINGS[x].name).join(', ')}${rec.needsShake?' · Lắc 3 lần':''}</p>
          <p>Đạt từ 2 sao. Thử lại miễn phí, dùng nguyên liệu riêng và không tính giờ.</p>
          ${button(id,'brew','Pha cho '+req.customer.name)}</section>`;
      } else html+=`<p>📌 ${p.day<r.from?'Tính từ ca sau.':'Tiếp tục bán hàng trong Sự nghiệp.'}</p>`;
      html+=button(id,'pin',p.tales.pinned?'Hiện mục tiêu Hành trình':'Ghim truyện lên quầy');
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
      t.symbol+(r.chapter===2?`<img src="${rec.img}" alt="Ly kỷ niệm"/>`:'');
  }
  return {list,detail,counter,pin};
})();
