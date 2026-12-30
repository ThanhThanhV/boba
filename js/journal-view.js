// Only static catalogue text and validated numeric summaries are rendered here.
window.JournalView = (() => {
  const book = window.BaristaJournal;
  const customers = window.BARISTA_DATA.CUSTOMERS;
  const fmt = n => n.toLocaleString('vi-VN');
  const progress = (n,total) => `<div class="log-track"><i style="width:${Math.min(100,100*n/total)}%"></i></div>`;
  const signed = n => (n>0?'+':'') + fmt(n);

  function week(profile, active) {
    const j = profile.journal;
    const e = book.week(j,profile.day);
    const next = book.week(j,e.last+1);
    const pending = active && e.metric !== 'clean' ? book.measures(active)[e.metric] : 0;
    const steps = Array.from({length:7},(_,i) => {
      const day = e.first+i;
      return `<span class="${day===profile.day?'today':day<profile.day?'past':''}">${day}</span>`;
    }).join('');
    return `<article class="log-event">
      <small>TUẦN ${e.index+1} · NGÀY ${e.first}–${e.last}</small>
      <h3>${e.icon} ${e.title}</h3>
      <div class="week-days">${steps}</div>
      <b>${e.task}</b>
      ${progress(e.progress,e.target)}
      <strong>${e.won?'✓ Đã nhận 40 xu':Math.min(e.progress,e.target)+'/'+e.target+' · Thưởng 40 xu'}</strong>
      ${pending && !e.won ? `<div>Ca hiện tại thêm ${pending} ly khi đóng quán.</div>` : ''}
    </article>
    <p>Mỗi tuần dài 7 ngày bán hàng. Quán tự nhận thưởng một lần khi chốt ca đủ mục tiêu. Nghỉ chơi không mất ngày.</p>
    <div class="log-row"><span class="log-icon">${next.icon}</span><div><small>Tuần kế tiếp</small><b>${next.title}</b>${next.task}</div></div>
    <div class="log-row"><span class="log-icon">🌙</span><div><b>Đêm sao băng</b>${j.wins?'Đã mở trong Trang trí':'Thắng một sự kiện để mở chủ đề này.'}</div></div>`;
  }

  function badges(profile) {
    const items = book.badges(profile);
    const earned = items.filter(([,,,n,t]) => n>=t).length;
    return `<p><b>${earned}/${items.length} huy hiệu</b> · Tự mở khi đạt mốc. Số liệu kinh doanh được chốt cuối ca.</p>` +
      items.map(([icon,name,unit,n,t]) => `<div class="log-row ${n>=t?'earned':''}">
        <span class="log-icon">${icon}</span><div><b>${name}</b>${t} ${unit}
        ${n<t ? progress(n,t):''}</div><strong>${n>=t?'✓':n+'/'+t}</strong></div>`).join('');
  }

  function cards(profile, unlockedRecipes = []) {
    const inviteCost = book.INVITE_COST || 70;
    const missing = customers.filter(c => !profile.journal.cards.includes(c.id));
    const dry = profile.journal.cardDryStreak || 0;
    const pityNote = missing.length > 0 && dry >= (book.PITY_STREAK || 3)
      ? '<p style="color:#2b6b3a;">✨ Bảo hiểm bưu thiếp đang bật: ca mới sẽ ưu tiên khách còn thiếu thư!</p>'
      : '';
    return `<p>💌 ${profile.journal.cards.length}/6 bưu thiếp. Giao đúng món yêu thích đạt 3⭐ trong quán để nhận thêm 4 xu mỗi lần và thư ở lần đầu. Bạn có thể gửi <b>Thiệp mời (${inviteCost} 🪙)</b> để mời khách ghé ca tiếp theo!</p>${pityNote}` +
      customers.map(c => {
        const found = profile.journal.cards.includes(c.id);
        const locked = !found && profile.stars < (c.reqStars || 0);
        const invited = profile.pendingInviteCustId === c.id;
        let actionHtml = '';
        if (!found && !locked) {
          const check = book.canInvite(profile, c.id, unlockedRecipes, customers);
          if (invited) {
            actionHtml = `<button class="invite-btn invited" disabled>💌 Đã mời ✓</button>`;
          } else if (check.ok) {
            actionHtml = `<button class="invite-btn" data-invite="${c.id}">💌 Mời (${inviteCost}🪙)</button>`;
          } else {
            actionHtml = `<button class="invite-btn" disabled title="${check.reason}">${check.reason}</button>`;
          }
        }
        return `<article class="log-row postcard ${found?'earned':''}">
          <img src="${c.img}" alt=""><div><b>${c.name} ${found?'💌':''}</b>
          ${locked ? 'Mở khi có '+c.reqStars+'⭐' : c.fav}
          ${found ? `<blockquote>“${book.letters[c.id]}”</blockquote>` : ''}</div>${actionHtml}</article>`;
      }).join('');
  }

  function stats(profile, range) {
    const j = profile.journal;
    if (!j.history.length) return '<div class="log-event"><h3>📊 Chưa có ca đã chốt</h3>Hoàn thành một ngày bán hàng để xem doanh thu, chi phí và lãi ròng. Sổ bắt đầu ghi từ bản cập nhật này.</div>' + renderTelemetrySummary(j);
    const rows = j.history.slice(-range);
    const sum = field => rows.reduce((n,r) => n+r[field],0);
    const sold = sum('served');
    const total = rows.reduce((n,r)=>n+book.profit(r),0);
    const best = rows.reduce((a,b)=>book.profit(a)>=book.profit(b)?a:b);
    const peak = Math.max(1,...rows.map(r=>Math.abs(book.profit(r))));
    return `<div class="log-ranges">${[7,14,30].map(n =>
      `<button data-range="${n}" aria-pressed="${range===n}">${n} ca</button>`).join('')}</div>
      <p>Ngày ${rows[0].day}–${rows.at(-1).day} · ${rows.length} ca đã chốt</p>
      <section class="log-metrics">
        <div>Doanh thu + boa<b>${fmt(sum('sales')+sum('tips'))} xu</b></div>
        <div>Thưởng khác<b>${fmt(sum('other')+sum('bonus'))} xu</b></div>
        <div>Chi phí ca<b>${fmt(sum('cost'))} xu</b></div>
        <div${total < 0 ? ' class="loss"' : ''}>Lãi ròng<b>${signed(total)} xu</b></div>
        <div>Đã bán / Bỏ đi<b>${sold} ly / ${sum('lost')} khách</b></div>
        <div>Điểm trung bình<b>${sold?(sum('stars')/sold).toFixed(2)+' ⭐':'—'}</b></div>
      </section>
      <p>Ca lãi cao nhất · Ngày ${best.day} (${signed(book.profit(best))} xu)</p>
      <b>Lãi theo ngày · Chạm để xem chi tiết</b>
      ${rows.reverse().map(r => {
        const net = book.profit(r);
        return `<details class="log-day"><summary>Ngày ${r.day}
          <span class="log-track"><i style="width:${100*Math.abs(net)/peak}%;background:${net<0?'#b3483d':'#468655'}"></i></span>
          <b${net < 0 ? ' class="neg"' : ''}>${signed(net)} xu</b></summary>
          Bán ${r.served} ly · ${r.excellent} ly 3⭐ · ${r.lost} khách bỏ đi<br>
          Bán hàng ${r.sales} · Boa ${r.tips} · Thưởng ${r.other+r.bonus} · Chi ${r.cost} xu</details>`;
      }).join('')}
      <p>Chi phí ca gồm nhập hàng, quảng bá, thuê quán và lương. Không tính mua nâng cấp, sửa máy, Đua hay quảng cáo nhận xu.</p>
      ${renderTelemetrySummary(j)}`;
  }

  function renderTelemetrySummary(j) {
    const m = j.metrics || {};
    const ms = m.milestones || {};
    const playMin = Math.round((m.playSec || 0) / 60);
    const activeDays = (m.activeDates || []).length;
    const fmtMs = (d, min) => d ? `Ngày ${d} (~${min}p)` : 'Chưa đạt';
    return `<div class="log-event" style="margin-top:8px;text-align:left;font-size:11.5px;">
      <b>📈 Mốc tiến độ & Thời gian pha (${playMin} phút)</b><br>
      Ngày thực hoạt động: <b>${activeDays} ngày</b> · Ca đứng 5/6 thư: <b>${m.stuckAt5CardsDays || 0}</b><br>
      Sân Vườn: <b>${fmtMs(ms.branch1Day, ms.branch1Min)}</b> · Rooftop: <b>${fmtMs(ms.branch2Day, ms.branch2Min)}</b><br>
      Hạng S: <b>${fmtMs(ms.rankSDay, ms.rankSMin)}</b> · Đủ 6 thư: <b>${fmtMs(ms.allCardsDay, ms.allCardsMin)}</b><br>
      Shop cơ bản: <b>${fmtMs(ms.allShopDay, ms.allShopMin)}</b> · Thiết bị Bậc Thầy: <b>${fmtMs(ms.masterShopDay, ms.masterShopMin)}</b><br>
      Đủ bộ Studio: <b>${fmtMs(ms.studioDay, ms.studioMin)}</b> · Toàn bộ Shop: <b>${fmtMs(ms.fullShopDay, ms.fullShopMin)}</b><br>
      <button data-copy-metrics="1" style="margin-top:6px;">📋 Sao chép chỉ số (JSON)</button>
    </div>`;
  }

  function themes(profile) {
    const j = profile.journal;
    return '<p>Đổi màu tường và họa tiết quầy pha miễn phí. Giữ nguyên chi nhánh, đồ đã mua và tiền boa.</p>' +
      book.themes.map(([id,icon,name,hint,available]) => {
        const selected = j.theme === id;
        return `<div class="log-row"><span class="log-icon sample-${id}">${icon}</span>
          <div><b>${name}</b>${hint}</div>
          <button data-theme="${id}" ${selected || !available(j)?'disabled':''}>
          ${selected?'Đang dùng':available(j)?'Chọn':'🔒'}</button></div>`;
      }).join('');
  }

  function renderStage5Metrics(profile) {
    const tm = profile.tales?.metrics || {};
    const wm = profile.workshop?.metrics || {};
    const tDone = Object.values(profile.tales?.records || {}).filter(r => r.chapter >= 3).length;
    const wDone = Object.keys(window.BaristaWorkshop?.series || {}).reduce((n, k) => n + (profile.workshop?.[k]?.done?.length || 0), 0);
    const wTotal = Object.values(window.BaristaWorkshop?.series || {}).reduce((n, s) => n + s.rounds.length, 0);
    return `<section class="trip-book"><b>Tri kỷ &amp; Chủ đề</b>
      <div>Chuyện Tri kỷ · Hoàn thành ${tDone}/6 · Đơn riêng mở ${tm.starts || 0} · Đạt ${tm.clears || 0} · Thử lại ${tm.retries || 0} · Bỏ dở ${tm.aborts || 0}</div>
      <div>Ca chủ đề 5C · Hoàn thành ${wDone}/${wTotal} ca · Mở ${wm.starts || 0} · Đạt ${wm.clears || 0} · Thử lại ${wm.retries || 0} · Bỏ dở ${wm.aborts || 0}</div></section>`;
  }

  function render(tab, profile, shift, range, unlockedRecipes = [], extra = {}) {
    document.querySelectorAll('[data-journal]').forEach(b =>
      b.setAttribute('aria-pressed',String(b.dataset.journal===tab)));
    const content = document.getElementById('journalContent');
    content.innerHTML = tab==='week' ? week(profile,shift) : tab==='stats' ? stats(profile,range)+window.JourneyView.stats(profile.journey)+renderStage5Metrics(profile)
      : tab==='workshop' ? window.BaristaWorkshop.render(profile)
      : tab==='projects' ? (window.BaristaProjects ? window.BaristaProjects.render(profile, extra.armedProject || '', extra.projectPreview || null) : '')
      : tab==='tales' ? window.TalesView.list(profile)
      : tab==='journey' ? (window.BaristaGraduation ? window.BaristaGraduation.render(profile, unlockedRecipes) : '') + window.JourneyView.album(profile)
      : tab==='badges' ? badges(profile) : tab==='cards' ? cards(profile, unlockedRecipes) : themes(profile);
    content.scrollTop = 0;
  }
  return { render };
})();
