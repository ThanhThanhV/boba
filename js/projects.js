// Stage 5D: Long-Term Decor Projects (4 areas x 3 steps = 320,000 coins sink + surplus Ticket color tints).
// Completely separate from barista57 Full Shop milestone; never gates stories, XP or Lv.50 graduation.
window.BaristaProjects = (() => {
  const fmt = n => window.I18N ? window.I18N.fmt(n) : n.toLocaleString('vi');
  // Names and labels are getters so cards follow the live language; saves keep only ids.
  const tr = (key, vars) => window.I18N.t(key, vars);
  const UNLOCK_LEVEL = 25;
  const TINT_COST = 3; // Tickets per extra color palette
  // Career shifts to play after building a step before the next one opens (index = next step).
  // Rich players still live through each step; legacy saves without builtAtDays start unblocked.
  const STEP_WAIT = [0, 2, 3];

  const CATALOG = [
    {
      id: 'terrace',
      icon: '🌅',
      get name() { return tr('goal.project.terrace'); },
      tints: [
        { id: 'warm',   get name() { return tr('proj.terrace.tint.warm'); },   color: '#e59a54', cost: 0 },
        { id: 'rose',   get name() { return tr('proj.terrace.tint.rose'); }, color: '#d96c8e', cost: TINT_COST },
        { id: 'indigo', get name() { return tr('proj.terrace.tint.indigo'); }, color: '#6b5eb8', cost: TINT_COST }
      ],
      steps: [
        {
          cost: 15000,
          get name() { return tr('proj.terrace.step.0'); },
          get reqLabel() { return tr('goal.project.terrace.0'); },
          check: (p) => (p.journal?.days || 0) >= 5
        },
        {
          cost: 25000,
          get name() { return tr('proj.terrace.step.1'); },
          get reqLabel() { return tr('goal.project.terrace.1'); },
          check: (p) => (p.journal?.excellent || 0) >= 20
        },
        {
          cost: 40000,
          get name() { return tr('proj.terrace.step.2'); },
          get reqLabel() { return tr('goal.project.terrace.2'); },
          check: (p) => getLevel(p) >= 32 || soulmateCount(p) >= 1
        }
      ]
    },
    {
      id: 'photo_corner',
      icon: '📸',
      get name() { return tr('goal.project.photo_corner'); },
      tints: [
        { id: 'cream',  get name() { return tr('proj.photo_corner.tint.cream'); },  color: '#d4a359', cost: 0 },
        { id: 'pastel', get name() { return tr('proj.photo_corner.tint.pastel'); },   color: '#e87ca8', cost: TINT_COST },
        { id: 'mint',   get name() { return tr('proj.photo_corner.tint.mint'); },  color: '#46a68c', cost: TINT_COST }
      ],
      steps: [
        {
          cost: 15000,
          get name() { return tr('proj.photo_corner.step.0'); },
          get reqLabel() { return tr('goal.project.photo_corner.0'); },
          check: (p) => (p.journal?.cards?.length || 0) >= 6
        },
        {
          cost: 25000,
          get name() { return tr('proj.photo_corner.step.1'); },
          get reqLabel() { return tr('goal.project.photo_corner.1'); },
          check: (p) => (p.unlockedSignatures?.length || 0) >= 3
        },
        {
          cost: 40000,
          get name() { return tr('proj.photo_corner.step.2'); },
          get reqLabel() { return tr('goal.project.photo_corner.2'); },
          check: (p) => getLevel(p) >= 35 || soulmateCount(p) >= 3
        }
      ]
    },
    {
      id: 'roastery',
      icon: '☕',
      get name() { return tr('goal.project.roastery'); },
      tints: [
        { id: 'copper', get name() { return tr('proj.roastery.tint.copper'); }, color: '#b56537', cost: 0 },
        { id: 'walnut', get name() { return tr('proj.roastery.tint.walnut'); },    color: '#6e452b', cost: TINT_COST },
        { id: 'gold',   get name() { return tr('proj.roastery.tint.gold'); }, color: '#c79b2c', cost: TINT_COST }
      ],
      steps: [
        {
          cost: 15000,
          get name() { return tr('proj.roastery.step.0'); },
          get reqLabel() { return tr('goal.project.roastery.0'); },
          check: (p) => getLevel(p) >= 32
        },
        {
          cost: 25000,
          get name() { return tr('proj.roastery.step.1'); },
          get reqLabel() { return tr('goal.project.roastery.1'); },
          check: (p) => seriesComplete(p, 'night') || getLevel(p) >= 35
        },
        {
          cost: 40000,
          get name() { return tr('proj.roastery.step.2'); },
          get reqLabel() { return tr('goal.project.roastery.2'); },
          check: (p) => getLevel(p) >= 38
        }
      ]
    },
    {
      id: 'gallery',
      icon: '🏛️',
      get name() { return tr('goal.project.gallery'); },
      tints: [
        { id: 'ivory',  get name() { return tr('proj.gallery.tint.ivory'); }, color: '#c9a675', cost: 0 },
        { id: 'royal',  get name() { return tr('proj.gallery.tint.royal'); }, color: '#6b479e', cost: TINT_COST },
        { id: 'jade',   get name() { return tr('proj.gallery.tint.jade'); },    color: '#2e8268', cost: TINT_COST }
      ],
      steps: [
        {
          cost: 15000,
          get name() { return tr('proj.gallery.step.0'); },
          get reqLabel() { return tr('goal.project.gallery.0'); },
          check: (p) => getLevel(p) >= 35
        },
        {
          cost: 25000,
          get name() { return tr('proj.gallery.step.1'); },
          get reqLabel() { return tr('goal.project.gallery.1'); },
          check: (p) => seriesComplete(p, 'lab') || getLevel(p) >= 38
        },
        {
          cost: 40000,
          get name() { return tr('proj.gallery.step.2'); },
          get reqLabel() { return tr('goal.project.gallery.2'); },
          check: (p) => getLevel(p) >= 42
        }
      ]
    }
  ];

  const BY_ID = Object.fromEntries(CATALOG.map((c) => [c.id, c]));
  const LEVEL_FINAL_STEPS = { 38: 'roastery', 42: 'gallery' };

  function getLevel(p) {
    return window.BaristaXP ? window.BaristaXP.getLevelInfo(p?.baristaXp || 0).level : 1;
  }

  function seriesComplete(p, key) {
    const total = window.BaristaWorkshop?.series?.[key]?.rounds?.length ?? 4;
    return p.workshop?.[key]?.done?.length === total;
  }

  function soulmateCount(p) {
    return Object.values(p?.hearts || {}).filter((h) => (Number(h) || 0) >= 50).length;
  }

  function unlocked(p) {
    if (!p) return false;
    if (getLevel(p) >= UNLOCK_LEVEL) return true;
    const ms = p.journal?.metrics?.milestones;
    if (ms?.allShopDay && ms?.masterShopDay) return true;
    // Also unlock if all coin-priced Studio items (24 items) are owned
    const studioItems = window.BaristaDecorStudio?.ITEMS || [];
    const coinItems = studioItems.filter((i) => i.currency === 'coins');
    if (coinItems.length > 0 && coinItems.every((i) => p.decorStudio?.owned?.includes(i.id))) return true;
    return false;
  }

  function clean(raw) {
    const r = raw && typeof raw === 'object' ? raw : {};
    const items = {};
    for (const proj of CATALOG) {
      const entry = r.items?.[proj.id];
      const validTints = new Set(proj.tints.map((t) => t.id));
      const defaultTint = proj.tints[0].id;
      const stage = Number.isSafeInteger(entry?.stage) ? Math.max(0, Math.min(3, entry.stage)) : 0;
      const ownedTints = [...new Set([
        defaultTint,
        ...(Array.isArray(entry?.tints) ? entry.tints.filter((id) => validTints.has(id)) : [])
      ])];
      const activeTint = ownedTints.includes(entry?.tint) ? entry.tint : defaultTint;
      items[proj.id] = {
        stage,
        tints: ownedTints,
        tint: activeTint,
        show: stage > 0 && entry?.show !== false,
        builtAtDays: stage > 0 && Number.isSafeInteger(entry?.builtAtDays) && entry.builtAtDays > 0 ? Math.min(entry.builtAtDays, 99999999) : 0
      };
    }
    return { items };
  }

  // Shifts still to play before the next step of projId can be built (0 = ready).
  function waitLeft(p, projId) {
    const st = p?.projects?.items?.[projId];
    if (!st || st.stage <= 0 || st.stage >= 3) return 0;
    const played = Math.max(0, (p.journal?.days || 0) - (st.builtAtDays || 0));
    return Math.max(0, STEP_WAIT[st.stage] - played);
  }

  function canBuildNext(p, projId) {
    const proj = BY_ID[projId];
    if (!proj || !p || !unlocked(p)) return { ok: false, reason: tr('proj.locked') };
    const st = p.projects?.items?.[projId];
    if (!st || st.stage >= proj.steps.length) return { ok: false, reason: tr('proj.complete') };
    const step = proj.steps[st.stage];
    if (!step.check(p)) return { ok: false, reason: step.reqLabel };
    const wait = waitLeft(p, projId);
    if (wait > 0) return { ok: false, reason: tr('goal.prepare', { n: wait }), wait };
    if ((p.coins || 0) < step.cost) {
      return { ok: false, reason: tr('proj.short', { n: fmt(step.cost - (p.coins || 0)) }), cost: step.cost };
    }
    return { ok: true, step, nextStage: st.stage + 1, cost: step.cost };
  }

  function readySteps(p) {
    return CATALOG.flatMap(({ id }) => {
      const check = canBuildNext(p, id);
      return check.ok ? [{ id, step: check.step, nextStage: check.nextStage }] : [];
    });
  }

  function buildNext(p, projId) {
    const check = canBuildNext(p, projId);
    if (!check.ok) return { ok: false, reason: check.reason };
    p.coins -= check.cost;
    const st = p.projects.items[projId];
    st.stage = check.nextStage;
    st.show = true;
    st.builtAtDays = p.journal?.days || 0;
    return { ok: true, stage: st.stage, cost: check.cost, step: check.step, proj: BY_ID[projId] };
  }

  function selectOrBuyTint(p, projId, tintId) {
    const proj = BY_ID[projId];
    const st = p?.projects?.items?.[projId];
    if (!proj || !st || st.stage <= 0) return { ok: false, reason: tr('proj.needStep') };
    const tint = proj.tints.find((t) => t.id === tintId);
    if (!tint) return { ok: false, reason: tr('proj.badTint') };
    if (st.tints.includes(tintId)) {
      st.tint = tintId;
      return { ok: true, purchased: false, tint };
    }
    const tickets = p.dailyMeta?.tickets || 0;
    if (tickets < tint.cost) return { ok: false, reason: tr('proj.shortTickets', { n: tint.cost - tickets }) };
    p.dailyMeta.tickets -= tint.cost;
    st.tints.push(tintId);
    st.tint = tintId;
    return { ok: true, purchased: true, cost: tint.cost, tint };
  }

  function toggleDisplay(p, projId) {
    const st = p?.projects?.items?.[projId];
    if (!st || st.stage <= 0) return false;
    st.show = !st.show;
    return true;
  }

  function getDisplayed(p) {
    const out = [];
    for (const proj of CATALOG) {
      const st = p?.projects?.items?.[proj.id];
      if (!st || st.stage <= 0 || !st.show) continue;
      const tintObj = proj.tints.find((t) => t.id === st.tint) || proj.tints[0];
      out.push({ id: proj.id, icon: proj.icon, name: proj.name, stage: st.stage, color: tintObj.color, tintName: tintObj.name });
    }
    return out;
  }

  // ===== Visuals: one framed emblem per project on the back wall; it grows with each step. =====
  // Each emblem lives in a 44×34 box. Stage 1 = base motif, 2 = extra detail, 3 = tinted backdrop + gold star.
  const MOTIFS = {
    terrace: [
      (c) => `<path d="M6,27 L38,27" stroke="#7a4c2a" stroke-width="1.6"/><path d="M13,27 A9,9 0 0 1 31,27 Z" fill="${c}"/>`,
      () => `<path d="M4,8 Q22,15 40,8" stroke="#7a4c2a" stroke-width="1" fill="none"/>` +
        [9, 16, 22, 28, 35].map((x, i) => `<circle cx="${x}" cy="${i === 2 ? 11.8 : i % 4 ? 10.8 : 9}" r="1.7" fill="#ffd43b"/>`).join('')
    ],
    photo_corner: [
      (c) => `<rect x="7" y="11" width="12" height="14" rx="1" fill="#fff" stroke="${c}" stroke-width="1.6" transform="rotate(-6 13 18)"/>` +
        `<rect x="22" y="10" width="12" height="14" rx="1" fill="#fff" stroke="${c}" stroke-width="1.6" transform="rotate(5 28 17)"/>`,
      (c) => `<path d="M4,7 Q22,12 40,7" stroke="#7a4c2a" stroke-width="1" fill="none"/><circle cx="13" cy="9" r="1.4" fill="${c}"/><circle cx="29" cy="9" r="1.4" fill="${c}"/>` +
        `<rect x="9" y="14" width="8" height="6" fill="${c}" opacity="0.45"/><rect x="24" y="13" width="8" height="6" fill="${c}" opacity="0.45"/>`
    ],
    roastery: [
      (c) => `<path d="M13,14 L29,14 L27,27 L15,27 Z" fill="${c}" stroke="#59351d" stroke-width="1.3"/><path d="M29,17 Q34,18 29,23" stroke="#59351d" stroke-width="1.3" fill="none"/>`,
      () => `<path d="M17,11 Q19,8 17,5 M22,11 Q24,8 22,5" stroke="#b9a48e" stroke-width="1.2" fill="none"/>` +
        `<ellipse cx="7" cy="27" rx="2.6" ry="1.8" fill="#6e452b"/><ellipse cx="37" cy="27" rx="2.6" ry="1.8" fill="#6e452b"/><ellipse cx="35" cy="22" rx="2.2" ry="1.5" fill="#6e452b"/>`
    ],
    gallery: [
      (c) => `<rect x="9" y="14" width="4" height="13" fill="${c}"/><rect x="20" y="14" width="4" height="13" fill="${c}"/><rect x="31" y="14" width="4" height="13" fill="${c}"/>` +
        `<rect x="6" y="27" width="32" height="2.5" fill="#7a4c2a"/>`,
      (c) => `<path d="M6,13 L22,5 L38,13 Z" fill="${c}" stroke="#59351d" stroke-width="1.1"/>`
    ]
  };

  function emblem(projId, stage, color) {
    const m = MOTIFS[projId];
    if (!m || stage <= 0) return '';
    let out = `<rect x="1" y="1" width="42" height="32" rx="4" fill="#fffaf0" stroke="${color}" stroke-width="2"/>`;
    if (stage >= 3) out += `<rect x="3" y="3" width="38" height="28" rx="3" fill="${color}" opacity="0.2"/>`;
    out += m[0](color);
    if (stage >= 2) out += m[1](color);
    if (stage >= 3) out += `<circle cx="38" cy="6" r="4.6" fill="#ffd43b" stroke="#9e6808" stroke-width="1"/><path d="M38,3.4 L38.8,5.3 L40.8,5.4 L39.2,6.6 L39.8,8.6 L38,7.5 L36.2,8.6 L36.8,6.6 L35.2,5.4 L37.2,5.3 Z" fill="#fff8d6"/>`;
    return out;
  }

  function tintColor(proj, tintId) {
    return (proj.tints.find((t) => t.id === tintId) || proj.tints[0]).color;
  }

  // What a project looks like right now, or under a temporary preview {id, stage, tint} that never touches the save.
  function look(p, proj, preview) {
    const st = p?.projects?.items?.[proj.id];
    if (preview && preview.id === proj.id) {
      return { stage: Math.max(1, Math.min(3, preview.stage || st?.stage || 1)), color: tintColor(proj, preview.tint || st?.tint), preview: true };
    }
    return st && st.stage > 0 && st.show ? { stage: st.stage, color: tintColor(proj, st.tint), preview: false } : null;
  }

  // Back-wall layer (viewBox 0 0 440 340, sliced): a 2×2 gallery on the visible wall just above the cup.
  // (The top ~60 units are cropped by preserveAspectRatio slice on the 430px frame; the cup rim starts near y=123.)
  function wallSvg(p, preview = null) {
    return CATALOG.map((proj, i) => {
      const v = look(p, proj, preview);
      if (!v) return '';
      return `<g class="proj-emblem${v.preview ? ' is-preview' : ''}" data-proj-art="${proj.id}" data-stage="${v.stage}" transform="translate(${170 + (i % 2) * 42}, ${63 + Math.floor(i / 2) * 30}) scale(0.82)">` +
        emblem(proj.id, v.stage, v.color) + '</g>';
    }).join('');
  }

  function thumb(projId, stage, color, label = '') {
    return `<span class="proj-thumb-wrap"><svg class="proj-thumb" viewBox="0 0 44 34" aria-hidden="true">${emblem(projId, stage, color)}</svg>${label ? `<small>${label}</small>` : ''}</span>`;
  }

  function render(p, armedKey = '', preview = null) {
    const isOpen = unlocked(p);
    if (!isOpen) {
      return `<div class="log-event"><h3>${tr('proj.lockedTitle')}</h3>
        ${tr('proj.lockedUnlock')}
        ${window.I18N.helpBlock(tr('proj.lockedInfo'), 'helpProjLocked')}</div>`;
    }
    const coins = fmt(p.coins || 0);
    const tickets = p.dailyMeta?.tickets || 0;
    const totalBuilt = CATALOG.reduce((s, c) => s + (p.projects?.items?.[c.id]?.stage || 0), 0);
    const cards = CATALOG.map((proj) => {
      const st = p.projects.items[proj.id];
      const activeTint = proj.tints.find((t) => t.id === st.tint) || proj.tints[0];
      const nextStep = proj.steps[st.stage];
      let actionHtml = '';
      if (nextStep) {
        const check = canBuildNext(p, proj.id);
        const key = `${proj.id}:${st.stage}`;
        const armed = armedKey === key;
        const costStr = fmt(nextStep.cost);
        actionHtml = `
          <div class="proj-step">
            <b>${tr('proj.step', { n: st.stage + 1, name: nextStep.name })}</b>
            <small>${tr('proj.req', { req: nextStep.reqLabel })}${STEP_WAIT[st.stage] ? tr('proj.wait', { n: STEP_WAIT[st.stage] }) : ''}${tr('proj.cost', { cost: costStr })}</small>
            <button data-proj-build="${proj.id}" data-proj-stage="${st.stage}" ${check.ok ? '' : 'disabled'}>
              ${armed ? tr('proj.confirm', { cost: costStr }) : check.ok ? tr('proj.build', { n: st.stage + 1, cost: costStr }) : check.reason}
            </button>
          </div>`;
      } else {
        actionHtml = `<div class="proj-done">${tr('proj.done')}</div>`;
      }

      const tintBar = st.stage > 0 ? `
        <div class="proj-tints">
          ${proj.tints.map((t) => {
            const owned = st.tints.includes(t.id);
            const selected = st.tint === t.id;
            const label = selected ? `✓ ${t.name}` : owned ? t.name : `${t.name} (${t.cost}🎟️)`;
            return `<button data-proj-tint="${proj.id}" data-tint-id="${t.id}" aria-pressed="${selected}" style="--tint:${t.color}">${label}</button>`;
          }).join('')}
          <button data-proj-toggle="${proj.id}">${st.show ? tr('proj.hide') : tr('late.show')}</button>
        </div>` : '';

      const isPreview = preview && preview.id === proj.id;
      const v = isPreview ? look(p, proj, preview) : null;
      const shownStage = v ? v.stage : st.stage;
      const shownColor = v ? v.color : activeTint.color;
      const art = shownStage > 0
        ? thumb(proj.id, shownStage, shownColor, isPreview ? tr('proj.previewing') : tr('proj.onWall'))
        : `<span class="proj-thumb-wrap empty">${tr('proj.empty')}</span>`;
      const previewBtns = [
        nextStep ? `<button class="proj-preview-btn${isPreview && preview.stage === st.stage + 1 && !preview.tint ? ' is-on' : ''}" data-proj-preview="${proj.id}" data-preview-stage="${st.stage + 1}">${tr('proj.preview', { n: st.stage + 1 })}</button>` : '',
        ...(st.stage > 0 ? proj.tints.filter((t) => !st.tints.includes(t.id)).map((t) =>
          `<button class="proj-preview-btn${isPreview && preview.tint === t.id ? ' is-on' : ''}" data-proj-preview="${proj.id}" data-preview-stage="${st.stage}" data-preview-tint="${t.id}" style="--tint:${t.color}">👁️ ${t.name}</button>`) : [])
      ].join('');
      return `<section class="proj-card" style="--proj-color:${activeTint.color}">
        <div class="proj-head"><b>${proj.icon} ${proj.name}</b><span>${tr('proj.steps', { n: st.stage })}</span></div>
        <div class="proj-visual">${art}<div class="proj-preview-row">${previewBtns}</div></div>
        ${actionHtml}
        ${tintBar}
      </section>`;
    }).join('');

    return `<h3>${tr('proj.title', { n: totalBuilt, total: CATALOG.length * 3 })}</h3>
      <p>${tr('proj.intro', { coins, tickets })}</p>
      ${window.I18N.helpBlock(tr('proj.rules'), 'helpProj')}
      ${cards}`;
  }

  return {
    UNLOCK_LEVEL, TINT_COST, CATALOG, BY_ID, LEVEL_FINAL_STEPS, STEP_WAIT, waitLeft,
    unlocked, clean, canBuildNext, readySteps, buildNext, selectOrBuyTint, toggleDisplay, getDisplayed, render,
    emblem, wallSvg, thumb
  };
})();
