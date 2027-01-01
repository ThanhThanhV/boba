/**
 * CoachGuide — Unified non-blocking coach mark system & onboarding flag registry.
 * Loaded before SaveManager so save migration shares the single MARKS table.
 */
window.CoachGuide = (() => {
  // Single source of truth for every onboarding coach mark & in-shift "New!" flag.
  // Marks with enabled: false are registered here for save migration and activated in later tasks.
  const MARKS = [
    // Restock & Forecast (active in hd-core)
    { id: 'forecast', icon: '📊', day: 4, scope: 'restock', target: '#btnForecast', priority: 100, textKey: 'coach.forecast',
      when: (ctx) => !ctx || typeof ctx.targetDay !== 'number' || typeof ctx.forecastDay !== 'number' || ctx.targetDay >= ctx.forecastDay },
    { id: 'quick_restock', icon: '⚡', day: 2, scope: 'restock', target: '#btnQuickRestock', priority: 95, textKey: 'coach.quick_restock',
      when: (ctx, p) => !ctx || typeof ctx.targetDay !== 'number' || typeof ctx.forecastDay !== 'number'
        || ctx.targetDay < ctx.forecastDay || !(p && p.tutorials && p.tutorials.c_quick_restock) },
    { id: 'budget_slider', icon: '💰', day: 4, scope: 'forecast', target: '#stockBudget', priority: 100, textKey: 'coach.budget_slider' },

    // Restock extras (activated in hd-coach-a)
    { id: 'repair', icon: '🔧', scope: 'restock', target: '#restockMaintBox .shop-buy', priority: 90, textKey: 'coach.repair' },
    { id: 'snacks', icon: '🥐', day: 7, scope: 'restock', target: '.restock-snacks-hdr', priority: 80, textKey: 'coach.snacks',
      when: (ctx) => !ctx || typeof ctx.targetDay !== 'number' || typeof ctx.snacksDay !== 'number' || ctx.targetDay >= ctx.snacksDay },
    { id: 'marketing', icon: '📢', day: 8, scope: 'restock', target: '.marketing-grid .mkt-card:nth-child(2)', priority: 75, textKey: 'coach.marketing',
      when: (ctx) => !ctx || typeof ctx.targetDay !== 'number' || typeof ctx.marketingDay !== 'number' || ctx.targetDay >= ctx.marketingDay },
    { id: 'restock_shop', enabled: false, icon: '🏪', day: 2, scope: 'restock', target: '#btnRestockOpenShop', priority: 60, textKey: 'coach.restock_shop' },

    // Day report, Shop, Quests, Start (activated in hd-coach-a)
    { id: 'shop', enabled: false, icon: '🏪', day: 2, scope: ['day_report', 'hud'], target: { day_report: '#btnDayOpenShop', hud: '#btnShop' }, priority: 90, textKey: 'coach.shop' },
    { id: 'shop_equipment', icon: '⚙️', day: 3, scope: 'shop', target: '.shop-tab[data-shop-tab="equipment"]', priority: 80, textKey: 'coach.shop_equipment',
      when: (ctx) => !!ctx && ctx.tab === 'equipment' },
    { id: 'shop_decor', enabled: false, icon: '🎨', day: 4, scope: 'shop', target: '.shop-tab[data-shop-tab="decors"]', priority: 75, textKey: 'coach.shop_decor',
      when: (ctx) => !!ctx && ctx.tab === 'decors' },
    { id: 'shop_branches', enabled: false, icon: '🏠', day: 5, scope: 'shop', target: '.shop-tab[data-shop-tab="branches"]', priority: 70, textKey: 'coach.shop_branches',
      when: (ctx) => !!ctx && ctx.tab === 'branches' },
    { id: 'helper', icon: '🐾', day: 10, scope: 'shop', target: '[data-equip-id="helper"]', priority: 95, textKey: 'coach.helper',
      when: (ctx) => !!ctx && ctx.tab === 'equipment' },
    { id: 'skins', icon: '✨', day: 12, scope: 'shop', target: '.shop-skins-hdr', priority: 90, textKey: 'coach.skins',
      when: (ctx) => !!ctx && ctx.tab === 'decors' },
    { id: 'studio', icon: '🏡', day: 14, scope: 'shop', target: '.studio-slot-tabs', priority: 95, textKey: 'coach.studio',
      when: (ctx) => !!ctx && ctx.tab === 'decors' },
    { id: 'exchange', icon: '🎟️', day: 14, scope: 'quests', target: '#btnExchangeTicket', priority: 90, textKey: 'coach.exchange',
      when: (ctx) => !ctx || !ctx.tab || ctx.tab === 'daily' },
    { id: 'daily_tab', enabled: false, icon: '📅', day: 2, scope: 'quests', target: '.shop-tab[data-quest-tab="daily"]', priority: 85, textKey: 'coach.daily_tab' },
    { id: 'checkin', enabled: false, icon: '🎁', day: 2, scope: 'start', target: '#btnStartCheckin', priority: 100, textKey: 'coach.checkin' },
    { id: 'settings', enabled: false, icon: '⚙️', day: 2, scope: 'start', target: '#btnStartSettings', priority: 50, textKey: 'coach.settings',
      when: (ctx, p) => (p ? p.day : 1) >= 2 },

    // Recipe book, Journal, Modes, Settings, HUD (activated in hd-coach-b)
    { id: 'quests', enabled: false, icon: '🎯', day: 2, scope: 'hud', target: '#btnQuests', priority: 100, textKey: 'coach.quests',
      when: (ctx, p) => ((ctx && ctx.day) || (p ? p.day : 1)) >= 2 },
    { id: 'recipes', enabled: false, icon: '📖', day: 3, scope: 'hud', target: '#btnRecipes', priority: 95, textKey: 'coach.recipes',
      when: (ctx, p) => ((ctx && ctx.day) || (p ? p.day : 1)) >= 3 },
    { id: 'practice_book', icon: '🧋', day: 3, scope: 'recipes', target: '.practice-small', priority: 85, textKey: 'coach.practice_book',
      when: (ctx) => !ctx || !ctx.tab || ctx.tab === 'recipes' },
    { id: 'rnd', icon: '🧪', day: 6, scope: 'recipes', target: '.shop-tab[data-book-tab="rnd"]', priority: 95, textKey: 'coach.rnd' },
    { id: 'gift', icon: '🎁', hearts: 10, scope: 'recipes', target: '[data-gift-cust], [data-gift-snack-cust]', priority: 90, textKey: 'coach.gift',
      when: (ctx) => !ctx || !ctx.tab || ctx.tab === 'customers' },
    { id: 'journal', enabled: false, icon: '📔', day: 4, scope: 'start', target: '#btnStartJournal', priority: 85, textKey: 'coach.journal' },
    { id: 'themes', enabled: false, icon: '🎨', day: 4, scope: 'journal', target: '[data-journal="themes"]', priority: 80, textKey: 'coach.themes' },
    { id: 'invite', icon: '💌', day: 4, scope: 'journal', target: '[data-invite]', priority: 85, textKey: 'coach.invite',
      when: (ctx) => !ctx || !ctx.tab || ctx.tab === 'cards' },
    { id: 'modes', enabled: false, icon: '🎮', day: 3, scope: 'start', target: '#btnModes', priority: 90, textKey: 'coach.modes' },
    { id: 'practice', enabled: false, icon: '🧋', day: 3, scope: 'modes', target: '#btnPractice', priority: 100, textKey: 'coach.practice' },
    { id: 'endless', enabled: false, icon: '⚡', day: 6, scope: 'modes', target: '#btnStartEndless', priority: 95, textKey: 'coach.endless' },
    { id: 'challenges', icon: '🏆', day: 9, scope: 'modes', target: '#btnStartChallenges', priority: 90, textKey: 'coach.challenges' },
    { id: 'daily_challenge', icon: '🗓️', day: 9, scope: ['start', 'quests'], target: { start: '#btnStartDailyChallenge', quests: '#btnDailyChallenge' }, priority: 88, textKey: 'coach.daily_challenge',
      when: (ctx) => !ctx || !ctx.tab || ctx.tab === 'daily' },
    { id: 'backup', icon: '📋', day: 2, scope: 'settings', target: '#btnExportSave', priority: 90, textKey: 'coach.backup',
      when: (ctx, p) => (p ? p.day : 1) >= 2 },
    { id: 'journey_tab', icon: '🗺️', lv: window.BaristaJourney?.UNLOCK_LEVEL ?? 15, scope: 'journal', target: '[data-journal="journey"]', priority: 95, textKey: 'coach.journey_tab' },
    { id: 'swap_goal', icon: '🔄', lv: window.BaristaJourney?.UNLOCK_LEVEL ?? 15, scope: 'hud', target: '#btnSwapGoal', priority: 85, textKey: 'coach.swap_goal' },
    { id: 'workshop_tab', icon: '🛠️', lv: window.BaristaWorkshop?.FIRST_LEVEL ?? 20, scope: 'journal', target: '[data-journal="workshop"]', priority: 95, textKey: 'coach.workshop_tab' },
    { id: 'projects_tab', icon: '📐', lv: window.BaristaProjects?.UNLOCK_LEVEL ?? 25, scope: 'journal', target: '[data-journal="projects"]', priority: 95, textKey: 'coach.projects_tab' },
    { id: 'tales_tab', icon: '❤️', hearts: 50, scope: 'journal', target: '[data-journal="tales"]', priority: 95, textKey: 'coach.tales_tab' },

    // In-shift "New!" guide flags (activated in hd-shift)
    { id: 'snack_tray', icon: '🥐', day: 7, scope: 'shift_guide', target: null, priority: 0, textKey: 'coach.snack_tray', enabled: false },
    { id: 'tray_pager', icon: '🔀', scope: 'shift_guide', target: null, priority: 0, textKey: 'coach.tray_pager', enabled: false },
    { id: 'mystery_hint', icon: '🕵️', day: 10, scope: 'shift_guide', target: null, priority: 0, textKey: 'coach.mystery_hint', enabled: false },
    { id: 'trash', icon: '🗑️', day: 2, scope: 'shift_guide', target: null, priority: 0, textKey: 'coach.trash', enabled: false }
  ];

  const MARKS_BY_ID = Object.fromEntries(MARKS.map((m) => [m.id, m]));
  const PROTECTED_IDS = ['btnStartPlay', 'btnStartNextDay', 'btnConfirmOpenDay', 'btnServe'];

  function isLegacyRaw(raw) {
    if (!raw || typeof raw !== 'object') return false;
    const pace = raw.tutorials && raw.tutorials.pace;
    if (pace === 'legacy') return true;
    if (pace === 'v2') return false;
    const day = Math.max(1, Math.floor(Number(raw.day) || 1));
    return day > 1;
  }

  function maxHeartsRaw(raw) {
    const h = raw && raw.hearts && typeof raw.hearts === 'object' ? raw.hearts : null;
    if (!h) return 0;
    let max = 0;
    for (const v of Object.values(h)) {
      const n = Number(v) || 0;
      if (n > max) max = n;
    }
    return max;
  }

  function levelRaw(raw) {
    const xp = Math.max(0, Math.floor(Number(raw && raw.baristaXp) || 0));
    if (typeof window !== 'undefined' && window.BaristaXP && typeof window.BaristaXP.getLevelInfo === 'function') {
      return window.BaristaXP.getLevelInfo(xp).level;
    }
    return 1;
  }

  function seenByDefault(raw, id) {
    if (!raw || typeof raw !== 'object') return false;
    if (isLegacyRaw(raw)) return true;
    const mark = MARKS_BY_ID[id];
    if (!mark) return false;
    const day = Math.max(1, Math.floor(Number(raw.day) || 1));
    if (typeof mark.day === 'number' && day > mark.day) return true;
    if (typeof mark.lv === 'number' && levelRaw(raw) > mark.lv) return true;
    if (typeof mark.hearts === 'number' && maxHeartsRaw(raw) > mark.hearts) return true;
    return false;
  }

  /* ==========================================================================
     RUNTIME (DOM-aware, configured by game.js via init())
     ========================================================================== */
  let deps = {
    getProfile: () => null,
    save: () => {},
    isSandboxMode: () => false,
    t: (k) => k,
    getFrameScale: () => 1,
    onHide: null
  };
  let activeMark = null;
  let activeTarget = null;
  let targetCleanup = null;
  let scrollCleanup = null;
  let rafId = 0;
  let okBound = false;

  function init(config) {
    deps = { ...deps, ...(config || {}) };
    if (!okBound && typeof document !== 'undefined') {
      const okBtn = document.getElementById('btnCoachOk');
      if (okBtn) {
        okBtn.addEventListener('click', () => {
          if (activeMark) dismissCoach(activeMark.id);
        });
        okBound = true;
      }
    }
  }

  function matchesScope(mark, scope) {
    return Array.isArray(mark.scope) ? mark.scope.includes(scope) : mark.scope === scope;
  }

  function isElementVisible(el, includeDisabled = false) {
    if (!el || el.hidden || (!includeDisabled && (el.disabled || el.getAttribute('aria-disabled') === 'true'))) return false;
    if (el.closest('.start-screen.hidden')) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function findVisibleTarget(target, scope) {
    if (!target || typeof document === 'undefined') return null;
    const selector = typeof target === 'object' ? target[scope] : target;
    if (!selector) return null;
    const nodes = document.querySelectorAll(selector);
    for (const el of nodes) {
      if (isElementVisible(el)) return el;
    }
    return null;
  }

  function scrollTargetIntoView(targetEl) {
    const scroller = targetEl && targetEl.closest('.modal-box, #journalContent, .list-col');
    if (!scroller || scroller.scrollHeight <= scroller.clientHeight + 2) return;
    const sr = scroller.getBoundingClientRect();
    const tr = targetEl.getBoundingClientRect();
    if (!sr.height) return;
    const effScale = (sr.height / (scroller.clientHeight || 1)) || deps.getFrameScale() || 1;
    const topPad = 16;
    const stickyOpen = scroller.classList.contains('restock-modal-box')
      && targetEl.id !== 'btnRestockOpenShop'
      && targetEl.id !== 'btnConfirmOpenDay';
    const bottomPad = stickyOpen ? 96 : 16;
    if (tr.bottom > sr.bottom - bottomPad * effScale) {
      scroller.scrollTop += Math.ceil((tr.bottom - sr.bottom) / effScale) + bottomPad;
    } else if (tr.top < sr.top + topPad * effScale) {
      scroller.scrollTop -= Math.ceil((sr.top - tr.top) / effScale) + topPad;
    }
  }

  function rectsOverlap(a, b, pad = 0) {
    return a.left < b.right + pad && a.right > b.left - pad
      && a.top < b.bottom + pad && a.bottom > b.top - pad;
  }

  function clearListeners() {
    if (targetCleanup) { targetCleanup(); targetCleanup = null; }
    if (scrollCleanup) { scrollCleanup(); scrollCleanup = null; }
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function hideCoach(silent = false) {
    const wasOpen = !!activeMark;
    clearListeners();
    if (activeTarget) {
      activeTarget.classList.remove('coach-target');
      activeTarget = null;
    }
    activeMark = null;
    if (typeof document !== 'undefined') {
      const bubble = document.getElementById('coachBubble');
      if (bubble) {
        bubble.hidden = true;
        bubble.style.visibility = '';
        bubble.dataset.coachId = '';
        bubble.classList.remove('place-above', 'place-below');
      }
    }
    if (wasOpen && !silent && typeof deps.onHide === 'function') deps.onHide();
  }

  function dismissCoach(id) {
    const targetId = id || (activeMark && activeMark.id);
    if (!targetId) return;
    const p = deps.getProfile();
    if (p && p.tutorials && p.tutorials.pace !== 'legacy') {
      const key = 'c_' + targetId;
      const changed = !p.tutorials[key];
      p.tutorials[key] = true;
      if (changed && !deps.isSandboxMode()) deps.save();
    }
    if (activeMark && activeMark.id === targetId) hideCoach();
  }

  function schedulePosition() {
    if (!activeMark || typeof requestAnimationFrame !== 'function') return;
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      positionCoach();
    });
  }

  function positionCoach() {
    if (!activeMark || !activeTarget || typeof document === 'undefined') return;
    const frame = document.getElementById('gameFrame');
    const bubble = document.getElementById('coachBubble');
    if (!frame || !bubble || bubble.hidden) return;
    if (!activeTarget.isConnected || !isElementVisible(activeTarget)) {
      hideCoach();
      return;
    }

    const fr = frame.getBoundingClientRect();
    const sc = deps.getFrameScale() || (fr.width / (frame.offsetWidth || 430)) || 1;
    const frameW = frame.offsetWidth || 430;
    const frameH = frame.offsetHeight || 740;
    const toLocal = (r) => ({
      left: (r.left - fr.left) / sc,
      top: (r.top - fr.top) / sc,
      right: (r.right - fr.left) / sc,
      bottom: (r.bottom - fr.top) / sc,
      width: r.width / sc,
      height: r.height / sc
    });

    const tRectRaw = activeTarget.getBoundingClientRect();
    // If target is inside a scrolling modal container and scrolled out of view, hide visually until back in view.
    const scroller = activeTarget.closest('.modal-box, #journalContent, .list-col');
    if (scroller) {
      const sr = scroller.getBoundingClientRect();
      if (tRectRaw.bottom < sr.top + 4 || tRectRaw.top > sr.bottom - 4) {
        bubble.style.visibility = 'hidden';
        return;
      }
    }
    bubble.style.visibility = '';

    const tr = toLocal(tRectRaw);
    bubble.style.left = '0px';
    bubble.style.top = '0px';
    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    if (!bw || !bh) return;

    const pad = 10;
    const gap = 10;
    const idealLeft = Math.max(pad, Math.min(frameW - bw - pad, tr.left + tr.width / 2 - bw / 2));

    const protectedRects = [];
    for (const pid of PROTECTED_IDS) {
      const pel = document.getElementById(pid);
      if (pel && pel !== activeTarget && isElementVisible(pel, true)) {
        protectedRects.push(toLocal(pel.getBoundingClientRect()));
      }
    }

    const fits = (left, top) =>
      left >= pad - 0.5 && left + bw <= frameW - pad + 0.5
      && top >= pad - 0.5 && top + bh <= frameH - pad + 0.5;
    const hitsProtected = (left, top) => {
      const box = { left, top, right: left + bw, bottom: top + bh };
      return protectedRects.some((pr) => rectsOverlap(box, pr, 4));
    };
    const hitsTarget = (left, top) => {
      const box = { left, top, right: left + bw, bottom: top + bh };
      return rectsOverlap(box, tr, 2);
    };

    const candidates = [
      { place: 'below', left: idealLeft, top: tr.bottom + gap },
      { place: 'above', left: idealLeft, top: tr.top - bh - gap }
    ];
    // Extra fallback spots that stay above/below protected buttons if both default spots overlap one.
    for (const pr of protectedRects) {
      candidates.push({ place: 'above', left: idealLeft, top: pr.top - bh - 8 });
      candidates.push({ place: 'below', left: idealLeft, top: pr.bottom + 8 });
    }

    let chosen = candidates.find((c) => fits(c.left, c.top) && !hitsProtected(c.left, c.top) && !hitsTarget(c.left, c.top));
    if (!chosen) {
      chosen = candidates.find((c) => fits(c.left, c.top) && !hitsProtected(c.left, c.top));
    }
    if (!chosen) {
      // Clamp vertically into frame as last resort, preferring side with more space.
      const belowSpace = frameH - tr.bottom;
      const aboveSpace = tr.top;
      const place = belowSpace >= aboveSpace ? 'below' : 'above';
      const rawTop = place === 'below' ? tr.bottom + gap : tr.top - bh - gap;
      chosen = { place, left: idealLeft, top: Math.max(pad, Math.min(frameH - bh - pad, rawTop)) };
    }

    bubble.style.left = `${Math.round(chosen.left)}px`;
    bubble.style.top = `${Math.round(chosen.top)}px`;
    bubble.classList.toggle('place-below', chosen.place === 'below');
    bubble.classList.toggle('place-above', chosen.place === 'above');

    const arrowX = Math.max(18, Math.min(bw - 18, (tr.left + tr.width / 2) - chosen.left));
    bubble.style.setProperty('--coach-arrow-x', `${Math.round(arrowX)}px`);
  }

  function syncCoach(scope, ctx) {
    if (typeof document === 'undefined') return null;
    const p = deps.getProfile();
    if (!p || !p.tutorials || p.tutorials.pace === 'legacy') {
      hideCoach();
      return null;
    }
    if (deps.isSandboxMode() && scope !== 'modes') {
      hideCoach();
      return null;
    }

    const candidates = MARKS
      .filter((m) => m.enabled !== false && m.target && matchesScope(m, scope) && !p.tutorials['c_' + m.id])
      .filter((m) => typeof m.when !== 'function' || m.when(ctx, p))
      .sort((a, b) => (b.priority || 0) - (a.priority || 0));

    let picked = null;
    let targetEl = null;
    for (const m of candidates) {
      const el = findVisibleTarget(m.target, scope);
      if (el) {
        picked = m;
        targetEl = el;
        break;
      }
    }

    if (!picked || !targetEl) {
      hideCoach();
      return null;
    }

    hideCoach(true);
    scrollTargetIntoView(targetEl);
    activeMark = picked;
    activeTarget = targetEl;
    activeTarget.classList.add('coach-target');

    const bubble = document.getElementById('coachBubble');
    const textEl = document.getElementById('coachText');
    if (!bubble || !textEl) return null;

    document.getElementById('coachIcon').textContent = picked.icon;
    textEl.textContent = deps.t(picked.textKey);
    bubble.dataset.coachId = picked.id;
    bubble.hidden = false;

    const onTargetInteract = () => dismissCoach(picked.id);
    // HUD keeps the existing full shift pause until the first input or five seconds.
    const dismissEvents = scope === 'hud' ? ['pointerdown', 'click', 'keydown'] : [];
    for (const event of dismissEvents) document.addEventListener(event, onTargetInteract, true);
    const timeout = scope === 'hud' ? setTimeout(onTargetInteract, 5000) : null;
    targetEl.addEventListener('click', onTargetInteract, true);
    const isRange = targetEl.tagName === 'INPUT' && targetEl.type === 'range';
    if (isRange) {
      targetEl.addEventListener('input', onTargetInteract, { once: true });
      targetEl.addEventListener('change', onTargetInteract, { once: true });
    }
    targetCleanup = () => {
      clearTimeout(timeout);
      for (const event of dismissEvents) document.removeEventListener(event, onTargetInteract, true);
      targetEl.removeEventListener('click', onTargetInteract, true);
      if (isRange) {
        targetEl.removeEventListener('input', onTargetInteract);
        targetEl.removeEventListener('change', onTargetInteract);
      }
    };

    // Keep bubble aligned during modal scroll or entrance animation (event-driven via rAF, never in tick()).
    const listeners = [];
    let node = targetEl.parentElement;
    while (node && node !== document.body) {
      if (node.matches && node.matches('.modal-box, #journalContent, .list-col, .day-body')) {
        node.addEventListener('scroll', schedulePosition, { passive: true });
        listeners.push([node, 'scroll', schedulePosition]);
        if (node.classList.contains('modal-box')) {
          node.addEventListener('animationend', schedulePosition, { once: true });
          listeners.push([node, 'animationend', schedulePosition]);
        }
      }
      node = node.parentElement;
    }
    scrollCleanup = () => {
      for (const [el, ev, fn] of listeners) el.removeEventListener(ev, fn);
    };

    positionCoach();
    schedulePosition();
    return picked.id;
  }

  function refreshText() {
    if (!activeMark || typeof document === 'undefined') return;
    const textEl = document.getElementById('coachText');
    if (textEl) textEl.textContent = deps.t(activeMark.textKey);
    positionCoach();
  }

  return {
    MARKS,
    seenByDefault,
    init,
    syncCoach,
    positionCoach,
    dismissCoach,
    hideCoach,
    refreshText,
    isOpen: () => !!activeMark,
    getActiveId: () => (activeMark ? activeMark.id : null)
  };
})();
