// All strings and icons below come from the local catalog. Saved ids are validated first.
window.JourneyView = (() => {
  const J = window.BaristaJourney;
  const motifs = ['🌸','🐾','🌙','🍓','🍀','⭐','🦋','🍊','🐚','🌷','🍒','💎'];
  const colors = ['#b34d61','#277360','#7854a4','#b55721','#276c98'];
  const tr = (key, vars) => window.I18N.t(key, vars);
  function label(n) {
    const color = n<=60 ? colors[(n-1)%colors.length] : 'hsl('+((n*137.508)%360)+' 55% 38%)';
    return {icon:motifs[(n-1)%motifs.length],color};
  }
  function draw(ctx,g,n) {
    if(!n) return;
    const {icon,color}=label(n);
    ctx.save();
    ctx.translate(g.cx,g.bottomY-g.cupH*.38);
    ctx.beginPath();
    ctx.arc(0,0,13,0,Math.PI*2);
    ctx.fillStyle='#fffaea';
    ctx.fill();
    ctx.strokeStyle=color;
    ctx.lineWidth=2;
    ctx.stroke();
    ctx.font='15px "Segoe UI Emoji", sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(icon,0,0);
    ctx.restore();
  }
  function pin(p) {
    const s=J.current(p.journey);
    if(!s) return tr('trip.pin.choose');
    const t=J.byId.get(s.id);
    if(J.done(s)) return tr('trip.pin.done');
    const wait=t.whole && p.day<p.journey.wholeFrom ? tr('trip.wait') : '';
    return `${t.icon} ${t.name} · ${s.progress}/${t.target}${wait}`;
  }
  function choices(p,summary=false) {
    const j=p.journey;
    const locked=J.done(J.current(j));
    const rows=j.slots.map(s=>{
      const t=J.byId.get(s.id), active=s.id===j.active;
      return `<button class="trip-task" data-trip="${s.id}" aria-pressed="${active}" ${locked||active?'disabled':''}>
        <span>${t.icon} ${t.name}</span><strong>${active?'📌 ':''}${s.progress}/${t.target}</strong>
        <i style="width:${100*s.progress/t.target}%"></i></button>`;
    }).join('');
    const hint=locked?tr('trip.hint.locked'):j.active?tr('trip.hint.active'):tr('trip.hint.pick');
    return `<section class="trip-board">
      <div class="trip-head"><b>${tr('journal.journey')}</b> <span>${tr('trip.xp', { xp: Math.round(J.XP*(1+(window.BaristaDecorStudio?.getActiveSetBonus(p.decorStudio)?.xpBonus||0))) })}</span></div>
      ${rows}<small>${hint}</small>
      ${summary?'<button class="trip-album-link" data-album>'+tr('trip.albumLink', { n: j.stamps })+'</button>':''}
    </section>`;
  }
  function album(p,page) {
    if(!J.unlocked(p)) return '<div class="log-event">'+tr('trip.locked')+'</div>';
    const j=p.journey, total=Math.floor(j.stamps/4);
    const last=Math.max(0,Math.ceil(total/8)-1);
    page=Math.max(0,Math.min(last,page??last));
    let labels='';
    for(let n=page*8+1;n<=Math.min(total,page*8+8);n++) {
      const {icon,color}=label(n);
      labels+=`<button data-label="${n}" aria-pressed="${j.label===n}" aria-label="${tr('trip.labelAria', { n })}">
        <span style="border-color:${color}">${icon}</span> #${n}</button>`;
    }
    const circles=Array.from({length:4},(_,i)=>`<i class="${i<j.stamps%4?'ink':''}">${i<j.stamps%4?'🐾':i+1}</i>`).join('');
    return choices(p)+`${window.I18N.helpBlock(tr('trip.rules'), 'helpTrip')}
      <div class="trip-book"><b>${tr('trip.album', { n: j.stamps })}</b>
      <div class="trip-stamps">${circles}</div>
      ${tr('trip.more', { n: 4-j.stamps%4, next: total+1 })}</div>
      ${total?`<p>${tr('trip.labelHint')}</p>
      <div class="trip-labels">${labels}</div>
      <div class="trip-pages">
        ${page>0?`<button data-trip-page="${page-1}">${tr('trip.prev')}</button>`:''}
        <button data-label="0" ${j.label?'':'disabled'}>${tr('trip.remove')}</button>
        ${page<last?`<button data-trip-page="${page+1}">${tr('trip.next')}</button>`:''}
      </div>`:''}`;
  }
  function stats(j) {
    const { t } = window.I18N;
    const m=j.metrics;
    const marks=Object.entries(m.first).map(([id,v])=>{
      const name=id==='friends'?t('stats.friends'):id==='shop'?t('stats.shopDone'):id.replace('lv','Lv.');
      return `<div>${name} · ${t('start.day', { n: v.day })} · ${v.existing?t('stats.existing'):Math.floor(v.sec/60)+t('stats.min')}${v.continued?t('stats.continued'):''}</div>`;
    }).join('');
    return `<section class="trip-book"><b>${t('stats.journey', { n: m.completed })}</b>
      <div>${t('stats.session', { min: Math.floor(m.sessionSec/60), n: m.sessions })}</div>
      <div>${t('stats.views', { views: m.views, picks: m.picks, switches: m.switches })}</div>
      <div>${t('stats.next', { n: m.nextShifts, rewards: m.afterReward })}</div>${marks}</section>`;
  }
  return {draw,pin,choices,album,stats};
})();
