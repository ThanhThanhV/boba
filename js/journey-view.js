// All strings and icons below come from the local catalog. Saved ids are validated first.
window.JourneyView = (() => {
  const J = window.BaristaJourney;
  const motifs = ['🌸','🐾','🌙','🍓','🍀','⭐','🦋','🍊','🐚','🌷','🍒','💎'];
  const colors = ['#b34d61','#277360','#7854a4','#b55721','#276c98'];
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
    if(!s) return '📌 Chọn mục tiêu nhiều ca';
    const t=J.byId.get(s.id);
    if(J.done(s)) return '✓ Đã xong · Nhận dấu khi chốt ca';
    const wait=t.whole && p.day<p.journey.wholeFrom ? ' · từ ca sau' : '';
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
    const hint=locked?'Đã xong · Nhận thưởng khi chốt ca':j.active?'Đã ghim · Đổi miễn phí, giữ tiến độ':'Chọn 1 việc · Tích lũy qua nhiều ca';
    return `<section class="trip-board">
      <div class="trip-head"><b>Hành trình</b> <span>+${Math.round(J.XP*(1+(window.BaristaDecorStudio?.getActiveSetBonus(p.decorStudio)?.xpBonus||0)))} XP · 1 dấu</span></div>
      ${rows}<small>${hint}</small>
      ${summary?'<button class="trip-album-link" data-album>Album kỷ niệm · '+j.stamps+' dấu →</button>':''}
    </section>`;
  }
  function album(p,page) {
    if(!J.unlocked(p)) return '<div class="log-event">🔒 Đạt Barista Lv.20 hoặc có một Tri kỷ để mở Hành trình.</div>';
    const j=p.journey, total=Math.floor(j.stamps/4);
    const last=Math.max(0,Math.ceil(total/8)-1);
    page=Math.max(0,Math.min(last,page??last));
    let labels='';
    for(let n=page*8+1;n<=Math.min(total,page*8+8);n++) {
      const {icon,color}=label(n);
      labels+=`<button data-label="${n}" aria-pressed="${j.label===n}" aria-label="Nhãn ly ${n}">
        <span style="border-color:${color}">${icon}</span> #${n}</button>`;
    }
    const circles=Array.from({length:4},(_,i)=>`<i class="${i<j.stamps%4?'ink':''}">${i<j.stamps%4?'🐾':i+1}</i>`).join('');
    return choices(p)+`<p>Chỉ tính trong Sự nghiệp. Ghim mục tiêu theo ca trước đơn đầu tiên. Chốt ca để nhận tối đa một dấu.</p>
      <div class="trip-book"><b>Album kỷ niệm · ${j.stamps} dấu</b>
      <div class="trip-stamps">${circles}</div>
      Còn ${4-j.stamps%4} dấu để mở nhãn ly #${total+1}</div>
      ${total?`<p>Chạm để dán nhãn lên ly. Giữ nguyên skin và tiền boa.</p>
      <div class="trip-labels">${labels}</div>
      <div class="trip-pages">
        ${page>0?`<button data-trip-page="${page-1}">← Trước</button>`:''}
        <button data-label="0" ${j.label?'':'disabled'}>Gỡ nhãn</button>
        ${page<last?`<button data-trip-page="${page+1}">Sau →</button>`:''}
      </div>`:''}`;
  }
  function stats(j) {
    const m=j.metrics;
    const marks=Object.entries(m.first).map(([id,v])=>{
      const name=id==='friends'?'6 Tri kỷ':id==='shop'?'Đủ Shop':id.replace('lv','Lv.');
      return `<div>${name} · Ngày ${v.day} · ${v.existing?'Đã có khi cập nhật':Math.floor(v.sec/60)+' phút'}${v.continued?' · Đã chơi tiếp':''}</div>`;
    }).join('');
    return `<section class="trip-book"><b>Hành trình · ${m.completed} dấu</b>
      <div>Tổng thời gian mở game từ bản 58 · ${Math.floor(m.sessionSec/60)} phút trong ${m.sessions} phiên</div>
      <div>Ca thấy mục tiêu ${m.views} · Ghim ${m.picks} · Đổi ${m.switches}</div>
      <div>Chơi ca tiếp ${m.nextShifts} · Sau khi nhận dấu ${m.afterReward}</div>${marks}</section>`;
  }
  return {draw,pin,choices,album,stats};
})();
