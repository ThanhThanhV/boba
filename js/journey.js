// Career-only, cumulative goals. Nothing here consumes the order generator's RNG.
window.BaristaJourney = (() => {
  const XP = 60;
  // Display names follow the live language; ids and targets are what the save uses.
  const task = (id, icon, target, whole) => ({ id, icon, target, ...(whole ? { whole } : {}),
    get name() { return window.I18N.t('trip.task.' + id); } });
  const tasks = [
    task('good', '☕', 16),
    task('perfect', '🎯', 12),
    task('profit', '📈', 3, true),
    task('served', '🧋', 24),
    task('excellent', '🌟', 14),
    task('busy', '🏡', 4, true)
  ];
  const byId = new Map(tasks.map(t => [t.id,t]));
  const UNLOCK_LEVEL = 15;
  const levels = [UNLOCK_LEVEL,20,25,30,32,35,40,45,50];
  const keys = [...levels.map(n=>'lv'+n),'friends','shop'];
  const count = n => Number.isSafeInteger(n) && n>0 ? Math.min(n,99999999) : 0;
  const stats = ['views','picks','switches','completed','nextShifts','afterReward','sessionSec','sessions'];
  function clean(raw) {
    const slots = tasks.slice(0,3).map((t,i) => {
      const s = raw?.slots?.[i];
      const task = s?.id===tasks[i+3].id ? tasks[i+3] : t;
      return {id:task.id, progress:s?.id===task.id ? Math.min(task.target,count(s.progress)) : 0};
    });
    const active = slots.some(s=>s.id===raw?.active) ? raw.active : null;
    const stamps = count(raw?.stamps);
    const metrics = Object.fromEntries(stats.map(k=>[k,count(raw?.metrics?.[k])]));
    metrics.completed = stamps;
    metrics.first = {};
    for (const k of keys) {
      const m = raw?.metrics?.first?.[k];
      if (count(m?.day)) metrics.first[k] = {
        day:count(m.day), sec:count(m.sec), date:/^\d{4}-\d{2}-\d{2}$/.test(m.date) ? m.date : '',
        existing:m.existing===true, continued:!!m.continued
      };
    }
    return {slots,active,stamps,label:Math.min(count(raw?.label),Math.floor(stamps/4)),
      lastDay:count(raw?.lastDay), rewardDay:count(raw?.rewardDay),
      seenDay:count(raw?.seenDay), startDay:count(raw?.startDay),
      wholeFrom:count(raw?.wholeFrom), metrics};
  }
  const current = j => j.slots.find(s=>s.id===j.active);
  const done = s => !!s && s.progress>=byId.get(s.id).target;
  const unlocked = p => window.BaristaXP.getLevelInfo(p.baristaXp).level>=UNLOCK_LEVEL ||
    Object.values(p.hearts || {}).some(n=>n>=50);
  function observe(p,date,existing=false) {
    const j=p.journey, m=j.metrics;
    const mark = key => {
      if (!m.first[key]) m.first[key]={day:p.day,sec:m.sessionSec,date,existing,continued:false};
    };
    const level=window.BaristaXP.getLevelInfo(p.baristaXp).level;
    for(const n of levels) if(level>=n) mark('lv'+n);
    if(window.BARISTA_DATA.CUSTOMERS.every(c=>p.hearts[c.id]>=50)) mark('friends');
    if(p.journal.metrics.milestones.fullShopDay) mark('shop');
  }
  function start(j,day) {
    if(day<=j.startDay) return;
    j.startDay=day;
    if(j.lastDay && j.lastDay===day-1) {
      j.metrics.nextShifts++;
      if(j.rewardDay===day-1) j.metrics.afterReward++;
    }
    for(const m of Object.values(j.metrics.first)) if(day>m.day) m.continued=true;
  }
  function viewed(j,day) {
    if(j.seenDay===day) return;
    j.seenDay=day;
    j.metrics.views++;
  }
  function choose(p,id,started) {
    const j=p.journey;
    if(!unlocked(p) || !j.slots.some(s=>s.id===id) || j.active===id || done(current(j))) return false;
    if(j.active) j.metrics.switches++;
    j.metrics.picks++;
    j.active=id;
    // Never count most of a shift already played under another goal.
    j.wholeFrom=p.day+(started?1:0);
    return true;
  }
  function advance(j,id,day) {
    const s=current(j);
    if(day<=j.lastDay || !s || s.id!==id || done(s)) return false;
    s.progress++;
    return true;
  }
  function served(j,stars,day) {
    if(stars>=1) advance(j,'served',day);
    if(stars>=2) advance(j,'good',day);
    if(stars===3) advance(j,'excellent',day);
  }
  function settle(p,row) {
    const j=p.journey;
    if(!row || row.day!==p.day || row.day<=j.lastDay || !unlocked(p)) return null;
    viewed(j,row.day);
    const s=current(j);
    if(row.day>=j.wholeFrom) {
      if(window.BaristaJournal.profit(row)>0) advance(j,'profit',row.day);
      if(row.served>=4) advance(j,'busy',row.day);
    }
    j.lastDay=row.day;
    if(!done(s)) return null;
    const idx=tasks.indexOf(byId.get(s.id));
    const reward={id:s.id,xp:XP};
    j.slots[idx%3]={id:tasks[(idx+3)%tasks.length].id,progress:0};
    j.active=null;
    j.rewardDay=row.day;
    j.metrics.completed=++j.stamps;
    return reward;
  }
  return {XP,UNLOCK_LEVEL,byId,clean,current,done,unlocked,observe,start,viewed,choose,advance,served,settle};
})();
