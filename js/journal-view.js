// Only static catalogue text and validated numeric summaries are rendered here.
window.JournalView = (() => {
  const { t, fmt } = window.I18N;
  const book = window.BaristaJournal;
  const customers = window.BARISTA_DATA.CUSTOMERS;
  const progress = (n,total) => `<div class="log-track"><i style="width:${Math.min(100,100*n/total)}%"></i></div>`;
  const signed = n => (n>0?'+':'') + fmt(n);

  function week(profile, active) {
    const j = profile.journal;
    const e = book.week(j,profile.day);
    const next = book.week({ ...j, since: j.since || e.first }, e.last+1);
    const pending = active && e.metric !== 'clean' ? book.measures(active)[e.metric] : 0;
    const steps = Array.from({length:7},(_,i) => {
      const day = e.first+i;
      return `<span class="${day===profile.day?'today':day<profile.day?'past':''}">${day}</span>`;
    }).join('');
    return `<article class="log-event">
      <small>${t('week.range', { week: e.index+1, first: e.first, last: e.last })}</small>
      <h3>${e.icon} ${e.title}</h3>
      <div class="week-days">${steps}</div>
      <b>${e.task}</b>
      ${progress(e.progress,e.target)}
      <strong>${e.won?t('week.claimed'):Math.min(e.progress,e.target)+'/'+e.target+t('week.reward')}</strong>
      ${pending && !e.won ? `<div>${t('week.pending', { n: pending })}</div>` : ''}
    </article>
    ${window.I18N.helpBlock(t('week.rules'), 'helpWeek')}
    <div class="log-row"><span class="log-icon">${next.icon}</span><div><small>${t('week.next')}</small><b>${next.title}</b>${next.task}</div></div>
    <div class="log-row"><span class="log-icon">🌙</span><div><b>${t('theme.night')}</b>${j.wins?t('week.open'):t('week.lock')}</div></div>`;
  }

  function badges(profile) {
    const items = book.badges(profile);
    const earned = items.filter(([,,,n,t]) => n>=t).length;
    return `<p><b>${earned}/${items.length} ${t('badge.count')}</b> · ${t('badge.rules')}</p>` +
      items.map(([icon,name,unit,n,t]) => `<div class="log-row ${n>=t?'earned':''}">
        <span class="log-icon">${icon}</span><div><b>${name}</b>${t} ${unit}
        ${n<t ? progress(n,t):''}</div><strong>${n>=t?'✓':n+'/'+t}</strong></div>`).join('');
  }

  function cards(profile, unlockedRecipes = []) {
    const inviteCost = book.INVITE_COST || 70;
    const missing = customers.filter(c => !profile.journal.cards.includes(c.id));
    const dry = profile.journal.cardDryStreak || 0;
    const pityNote = missing.length > 0 && dry >= (book.PITY_STREAK || 3)
      ? `<p style="color:#2b6b3a;">${t('invite.pity')}</p>`
      : '';
    return `<p>${t('invite.rules', { n: profile.journal.cards.length, total: customers.length })} · <b>${t('invite.cost', { cost: inviteCost })}</b></p>${window.I18N.helpBlock(t('invite.next'), 'helpInvite')}${pityNote}` +
      customers.map(c => {
        const found = profile.journal.cards.includes(c.id);
        const locked = !found && profile.stars < (c.reqStars || 0);
        const invited = profile.pendingInviteCustId === c.id;
        let actionHtml = '';
        if (!found && !locked) {
          const check = book.canInvite(profile, c.id, unlockedRecipes, customers);
          if (invited) {
            actionHtml = `<button class="invite-btn invited" disabled>${t('invite.invited')}</button>`;
          } else if (check.ok) {
            actionHtml = `<button class="invite-btn" data-invite="${c.id}">${t('invite.action', { cost: inviteCost })}</button>`;
          } else {
            actionHtml = `<button class="invite-btn" disabled title="${check.reason}">${check.reason}</button>`;
          }
        }
        return `<article class="log-row postcard ${found?'earned':''}">
          <img src="${c.img}" alt=""><div><b>${c.name} ${found?'💌':''}</b>
          ${locked ? t('invite.lock', { n: c.reqStars }) : c.fav}
          ${found ? `<blockquote>“${book.letters[c.id]}”</blockquote>` : ''}</div>${actionHtml}</article>`;
      }).join('');
  }

  function stats(profile, range) {
    const j = profile.journal;
    if (!j.history.length) return `<div class="log-event"><h3>${t('stats.empty')}</h3>${t('stats.hint')}</div>` + renderTelemetrySummary(j);
    const rows = j.history.slice(-range);
    const sum = field => rows.reduce((n,r) => n+r[field],0);
    const sold = sum('served');
    const total = rows.reduce((n,r)=>n+book.profit(r),0);
    const best = rows.reduce((a,b)=>book.profit(a)>=book.profit(b)?a:b);
    const peak = Math.max(1,...rows.map(r=>Math.abs(book.profit(r))));
    return `<div class="log-ranges">${[7,14,30].map(n =>
      `<button data-range="${n}" aria-pressed="${range===n}">${n}${t('stats.shifts')}</button>`).join('')}</div>
      <p>${t('stats.range', { first: rows[0].day, last: rows.at(-1).day, n: rows.length })}</p>
      <section class="log-metrics">
        <div>${t('stats.sales')}<b>${t('play.coins', { n: fmt(sum('sales')+sum('tips')) })}</b></div>
        <div>${t('stats.other')}<b>${t('play.coins', { n: fmt(sum('other')+sum('bonus')) })}</b></div>
        <div>${t('stats.cost')}<b>${t('play.coins', { n: fmt(sum('cost')) })}</b></div>
        <div${total < 0 ? ' class="loss"' : ''}>${t('stats.net')}<b>${t('play.coins', { n: signed(total) })}</b></div>
        <div>${t('stats.sold')}<b>${sold} ${t('meta.drinks')} / ${sum('lost')} ${t('stats.guests')}</b></div>
        <div>${t('stats.avg')}<b>${sold?(sum('stars')/sold).toFixed(2)+' ⭐':'—'}</b></div>
      </section>
      <p>${t('stats.best', { day: best.day, profit: signed(book.profit(best)) })}</p>
      <b>${t('stats.details')}</b>
      ${rows.reverse().map(r => {
        const net = book.profit(r);
        return `<details class="log-day"><summary>${t('start.day', { n: r.day })}
          <span class="log-track"><i style="width:${100*Math.abs(net)/peak}%;background:${net<0?'#b3483d':'#468655'}"></i></span>
          <b${net < 0 ? ' class="neg"' : ''}>${t('play.coins', { n: signed(net) })}</b></summary>
          ${t('stats.counts', { n: r.served, perfect: r.excellent, lost: r.lost })}<br>
          ${t('stats.amounts', { sales: r.sales, tips: r.tips, bonus: r.other+r.bonus, cost: r.cost })}</details>`;
      }).join('')}
      ${window.I18N.helpBlock(t('stats.costs'), 'helpStats')}
      ${renderTelemetrySummary(j)}`;
  }

  function isDebugUrl() {
    try {
      return new URLSearchParams(window.location?.search || '').get('debug') === '1';
    } catch (_) {
      return false;
    }
  }

  function isTabVisible(tab, profile) {
    if (!profile || profile.tutorials?.pace === 'legacy') return true;
    const lv = window.BaristaXP ? window.BaristaXP.getLevelInfo(profile.baristaXp || 0).level : 1;
    const any50 = Object.values(profile.hearts || {}).some(h => (Number(h) || 0) >= 50);
    if (tab === 'journey') {
      const j = profile.journey;
      return lv >= window.BaristaJourney.UNLOCK_LEVEL || any50 || !!profile.graduation?.graduated
        || !!(j && (j.stamps > 0 || j.active || j.label > 0 || (j.slots || []).some(s => s.progress > 0)));
    }
    if (tab === 'workshop') {
      const w = profile.workshop || {};
      return lv >= (window.BaristaWorkshop?.FIRST_LEVEL ?? 20) || Object.keys(window.BaristaWorkshop?.series || {}).some(k => (w[k]?.done?.length || 0) > 0);
    }
    if (tab === 'projects') {
      const items = Object.values(profile.projects?.items || {});
      return lv >= (window.BaristaProjects?.UNLOCK_LEVEL ?? 25) || !!window.BaristaProjects?.unlocked?.(profile) || items.some(it => (it.stage || 0) > 0);
    }
    if (tab === 'tales') {
      return any50 || Object.keys(profile.tales?.records || {}).length > 0;
    }
    return true;
  }

  function renderTelemetrySummary(j) {
    if (!isDebugUrl()) return '';
    const m = j.metrics || {};
    const ms = m.milestones || {};
    const playMin = Math.round((m.playSec || 0) / 60);
    const activeDays = (m.activeDates || []).length;
    const fmtMs = (d, min) => d ? t('stats.time', { day: d, min }) : t('stats.locked');
    return `<div class="log-event" style="margin-top:8px;text-align:left;font-size:11.5px;">
      <b>${t('stats.progress', { min: playMin })}</b><br>
      ${t('stats.active')}: <b>${activeDays}${t('stats.days')}</b> · ${t('stats.stuck')}: <b>${m.stuckAt5CardsDays || 0}</b><br>
      ${t('stats.garden')}: <b>${fmtMs(ms.branch1Day, ms.branch1Min)}</b> · Rooftop: <b>${fmtMs(ms.branch2Day, ms.branch2Min)}</b><br>
      ${t('stats.rank')}: <b>${fmtMs(ms.rankSDay, ms.rankSMin)}</b> · ${t('stats.cards')}: <b>${fmtMs(ms.allCardsDay, ms.allCardsMin)}</b><br>
      ${t('stats.shop')}: <b>${fmtMs(ms.allShopDay, ms.allShopMin)}</b> · ${t('stats.gear')}: <b>${fmtMs(ms.masterShopDay, ms.masterShopMin)}</b><br>
      ${t('stats.studio')}: <b>${fmtMs(ms.studioDay, ms.studioMin)}</b> · ${t('stats.full')}: <b>${fmtMs(ms.fullShopDay, ms.fullShopMin)}</b><br>
      <button data-copy-metrics="1" style="margin-top:6px;">${t('stats.copy')}</button>
    </div>`;
  }

  function themes(profile) {
    const j = profile.journal;
    return `<p>${t('theme.rules')}</p>` +
      book.themes.map(([id,icon,name,hint,available]) => {
        const selected = j.theme === id;
        return `<div class="log-row"><span class="log-icon sample-${id}">${icon}</span>
          <div><b>${name}</b>${hint}</div>
          <button data-theme="${id}" ${selected || !available(j)?'disabled':''}>
          ${selected?t('theme.active'):available(j)?t('theme.select'):'🔒'}</button></div>`;
      }).join('');
  }

  function renderStage5Metrics(profile) {
    const tm = profile.tales?.metrics || {};
    const wm = profile.workshop?.metrics || {};
    const tDone = Object.values(profile.tales?.records || {}).filter(r => r.chapter >= 3).length;
    const wDone = Object.keys(window.BaristaWorkshop?.series || {}).reduce((n, k) => n + (profile.workshop?.[k]?.done?.length || 0), 0);
    const wTotal = Object.values(window.BaristaWorkshop?.series || {}).reduce((n, s) => n + s.rounds.length, 0);
    const tTotal = Object.keys(window.BaristaTales?.catalog || {}).length || 7;
    return `<section class="trip-book"><b>${t('stats.extra')}</b>
      <div>${t('stats.tales', { done: tDone, total: tTotal, starts: tm.starts || 0, clears: tm.clears || 0, retries: tm.retries || 0, aborts: tm.aborts || 0 })}</div>
      <div>${t('stats.workshop', { done: wDone, total: wTotal, starts: wm.starts || 0, clears: wm.clears || 0, retries: wm.retries || 0, aborts: wm.aborts || 0 })}</div></section>`;
  }

  function render(tab, profile, shift, range, unlockedRecipes = [], extra = {}) {
    let visibleCount = 0;
    document.querySelectorAll('[data-journal]').forEach(b => {
      const visible = isTabVisible(b.dataset.journal, profile);
      b.hidden = !visible;
      if (visible) visibleCount++;
      b.setAttribute('aria-pressed', String(b.dataset.journal === tab));
    });
    const tabsEl = document.querySelector('#journalModal .journal-tabs');
    if (tabsEl) tabsEl.dataset.count = String(visibleCount);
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
