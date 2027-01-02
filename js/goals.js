// Pure Next-Goal Director: determines the most actionable next milestone for HUD & end-of-day UI.
window.BaristaGoals = (() => {
  const { t, fmt } = window.I18N;
  function pctOf(cur, target) {
    if (!target || target <= 0) return 100;
    return Math.max(0, Math.min(100, Math.round((cur / target) * 100)));
  }

  function getNextGoal(profile, data, { skipDaily = false } = {}) {
    const { LIQUIDS, CUSTOMERS, EQUIPMENT, DECORS, BRANCHES, SHOP_RANKS, SIGNATURE_RECIPES, CUP_SKINS } = data;
    const book = window.BaristaJournal;
    // Day pacing from game.js: never point at a mode that is still closed or an item not yet on sale.
    const pace = window.BaristaPace;
    const saleOk = (id) => !pace || pace.onSale(id);
    const openOk = (key) => !pace || pace.isOpen(key);
    const dailyOk = () => !pace || (pace.dailyOpen
      ? pace.dailyOpen(profile.day)
      : (!pace.day || (profile.day || 1) >= pace.day('daily')));

    // Daily Meta (Pending real-day check-in or completed daily quest)
    const dailyMetaMod = window.BaristaDailyMeta;
    if (!skipDaily && dailyMetaMod && profile.dailyMeta && dailyOk()) {
      const now = new Date();
      const isoToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      if (dailyMetaMod.hasPendingClaims(profile.dailyMeta, isoToday)) {
        return {
          id: 'daily_meta',
          text: t('goal.daily'),
          shortLabel: t('goal.claim'),
          pct: 100,
          ready: true,
          action: { type: 'quests', tab: 'daily' }
        };
      }
    }

    // 1. Next Branch
    const nextBranch = BRANCHES[profile.branch + 1];
    let curRank = SHOP_RANKS[0];
    for (const r of SHOP_RANKS) {
      if (profile.stars >= r.reqStars) curRank = r;
    }
    const nextRank = SHOP_RANKS.find((r) => profile.stars < r.reqStars) || null;

    const shopOpen = openOk('shop');
    const branchesOpen = shopOpen && openOk('branches');
    if (nextBranch && branchesOpen) {
      const coinPct = Math.min(1, profile.coins / nextBranch.price);
      const starPct = Math.min(1, profile.stars / nextBranch.reqStars);
      const pct = Math.round(((coinPct + starPct) / 2) * 100);
      const ready = profile.coins >= nextBranch.price && profile.stars >= nextBranch.reqStars;
      return {
        id: 'branch',
        text: ready
          ? t('play.ready', { branch: nextBranch.short })
          : t('play.branch', { icon: curRank.icon, rank: curRank.id, branch: nextBranch.short, stars: fmt(profile.stars), target: fmt(nextBranch.reqStars), coins: fmt(profile.coins), cost: fmt(nextBranch.price) }),
        shortLabel: ready
          ? t('goal.open', { branch: nextBranch.short })
          : t('goal.branch', { branch: nextBranch.short, stars: profile.stars, target: nextBranch.reqStars, coins: profile.coins, cost: nextBranch.price }),
        pct,
        ready,
        action: { type: 'shop', tab: 'branches' }
      };
    }

    const missingLiq = shopOpen && Object.values(LIQUIDS).find(l => !profile.ownedLiquids.includes(l.id) && saleOk(l.id));
    function flavorGoal() {
      return {
        id: 'liquid',
        text: t('goal.flavor', { icon: missingLiq.icon, name: missingLiq.name, coins: fmt(profile.coins), cost: fmt(missingLiq.price) }),
        shortLabel: t('goal.unlock', { name: missingLiq.name, cost: missingLiq.price }),
        pct: pctOf(profile.coins, missingLiq.price),
        ready: profile.coins >= missingLiq.price,
        action: { type: 'shop', tab: 'ingredients' }
      };
    }
    if (!branchesOpen && missingLiq) return flavorGoal();

    // 2. Next Shop Rank (up to S)
    if (nextRank) {
      const pct = pctOf(profile.stars - curRank.reqStars, nextRank.reqStars - curRank.reqStars);
      return {
        id: 'rank',
        text: t('play.rank', { icon: curRank.icon, rank: curRank.id, next: nextRank.icon, id: nextRank.id, stars: fmt(profile.stars), target: fmt(nextRank.reqStars), bonus: fmt(Math.round(nextRank.priceBonus * 100)) }),
        shortLabel: t('goal.rank', { id: nextRank.id, stars: profile.stars, target: nextRank.reqStars }),
        pct,
        ready: false,
        action: { type: 'quests' }
      };
    }

    // 3. Undiscovered Signature Recipes (that can be researched with owned liquids)
    const unlockedSigs = new Set(profile.unlockedSignatures || []);
    const readySig = SIGNATURE_RECIPES.find(
      (s) => !unlockedSigs.has(s.id) && s.reqLiquids.every((l) => profile.ownedLiquids.includes(l))
    );
    if (readySig && openOk('rnd')) {
      const done = unlockedSigs.size;
      const total = SIGNATURE_RECIPES.length;
      return {
        id: 'rnd',
        text: t('goal.rnd', { done, total }),
        shortLabel: t('goal.research', { done, total }),
        pct: pctOf(done, total),
        ready: profile.coins >= 80,
        action: { type: 'recipes', tab: 'rnd' }
      };
    }

    // 4. Missing Postcards (unlocked customers without postcard)
    const cards = profile.journal?.cards || [];
    const missingCust = CUSTOMERS.find(c => c.id === profile.pendingInviteCustId) ||
      CUSTOMERS.find(c => !cards.includes(c.id) && profile.stars >= (c.reqStars || 0));
    if (missingCust && openOk('journal')) {
      const invited = profile.pendingInviteCustId === missingCust.id;
      return {
        id: 'card',
        text: invited
          ? t('goal.invited', { name: missingCust.name, n: cards.length, total: CUSTOMERS.length })
          : t('goal.invite', { name: missingCust.name, n: cards.length, total: CUSTOMERS.length }),
        shortLabel: invited
          ? t('goal.wait', { name: missingCust.name, n: cards.length, total: CUSTOMERS.length })
          : t('goal.card', { name: missingCust.name, n: cards.length, total: CUSTOMERS.length }),
        pct: pctOf(cards.length, CUSTOMERS.length),
        ready: !invited && profile.coins >= (book?.INVITE_COST || 70),
        action: { type: 'journal', tab: 'cards' }
      };
    }

    // 5. Unowned Shop items (Liquids -> Equipment -> Decors -> Skins)
    if (shopOpen) {
      if (missingLiq) return flavorGoal();

      for (const eq of openOk('gear') ? EQUIPMENT : []) {
        const lv = profile.equip?.[eq.id] || 0;
        if (lv < eq.prices.length && (lv > 0 || eq.id !== 'helper' || saleOk('helper'))) {
          const price = eq.prices[lv];
          return {
            id: 'equip',
            text: t('goal.gear', { icon: eq.icon, name: eq.name, lv: lv + 1, coins: profile.coins, cost: price }),
            shortLabel: t('goal.upgrade', { name: eq.name, lv: lv + 1, cost: price }),
            pct: pctOf(profile.coins, price),
            ready: profile.coins >= price,
            action: { type: 'shop', tab: 'equipment' }
          };
        }
      }

      const decorOpen = openOk('decor');
      const missingDecor = decorOpen && DECORS.find((d) => !(profile.decors || []).includes(d.id));
      if (missingDecor) {
        return {
          id: 'decor',
          text: t('goal.decor', { icon: missingDecor.icon, name: missingDecor.name, coins: profile.coins, cost: missingDecor.price }),
          shortLabel: t('goal.buyDecor', { name: missingDecor.name, cost: missingDecor.price }),
          pct: pctOf(profile.coins, missingDecor.price),
          ready: profile.coins >= missingDecor.price,
          action: { type: 'shop', tab: 'decors' }
        };
      }

      const missingSkin = decorOpen && saleOk('skins') && CUP_SKINS.find((s) => !(profile.ownedSkins || []).includes(s.id));
      if (missingSkin) {
        return {
          id: 'skin',
          text: t('goal.skin', { icon: missingSkin.icon, name: missingSkin.name, coins: profile.coins, cost: missingSkin.price }),
          shortLabel: t('goal.buySkin', { name: missingSkin.name, cost: missingSkin.price }),
          pct: pctOf(profile.coins, missingSkin.price),
          ready: profile.coins >= missingSkin.price,
          action: { type: 'shop', tab: 'decors' }
        };
      }
    }

    // 6. Master Upgrades (Barista Lv.12+) or Barista XP milestone
    const xpMod = window.BaristaXP;
    if (xpMod) {
      const lvInfo = xpMod.getLevelInfo(profile.baristaXp || 0);
      if (lvInfo.masterUnlocked) {
        if (shopOpen && openOk('gear')) {
          for (const eq of EQUIPMENT) {
            const lv = profile.equip?.[eq.id] || 0;
            const totalCap = eq.prices.length + (eq.masterPrices?.length || 0);
            if (lv >= eq.prices.length && lv < totalCap) {
              const mPrice = eq.masterPrices[lv - eq.prices.length];
              return {
                id: 'master_equip',
                text: t('goal.master', { name: eq.name, lv: lv + 1, coins: profile.coins, cost: mPrice }),
                shortLabel: t('goal.masterGear', { name: eq.name, lv: lv + 1, cost: mPrice }),
                pct: pctOf(profile.coins, mPrice),
                ready: profile.coins >= mPrice,
                action: { type: 'shop', tab: 'equipment' }
              };
            }
          }
        }
      } else if (lvInfo.level < xpMod.MASTER_UNLOCK_LEVEL) {
        return {
          id: 'barista_lv',
          text: t('goal.masterLevel', { icon: lvInfo.icon, lv: lvInfo.level, target: xpMod.MASTER_UNLOCK_LEVEL }),
          shortLabel: t('goal.level', { target: xpMod.MASTER_UNLOCK_LEVEL, lv: lvInfo.level }),
          pct: pctOf(lvInfo.level, xpMod.MASTER_UNLOCK_LEVEL),
          ready: false,
          action: { type: 'quests', tab: 'shift' }
        };
      }
    }

    // 6.4 Stage 5 content that can be played right now (short, story-driven wins first).
    const journalOpen = openOk('journal');
    const phase5Now = journalOpen ? stageFiveNow(profile, data) : null;
    if (phase5Now) return phase5Now;

    // Show the graduation preview before long collections.
    const gradGoal = levelGoal(profile, window.BaristaGraduation?.PEEK_LV ?? 40, journalOpen);
    if (gradGoal) return gradGoal;

    // 6.5 30 Challenge Stages
    const chMod = window.BaristaChallenges;
    if (chMod && profile.challenges && openOk('challenges')) {
      const totalChStars = chMod.totalStars(profile.challenges);
      const maxChStars = chMod.STAGES.length * 3;
      if (totalChStars < maxChStars) {
        const nextStage = chMod.STAGES.find((s) => (profile.challenges.stars?.[String(s.id)] || 0) < 3) || chMod.STAGES[0];
        return {
          id: 'challenges',
          text: t('goal.challenge', { title: nextStage.title, n: totalChStars, total: maxChStars }),
          shortLabel: t('goal.clear', { title: nextStage.title, n: totalChStars, total: maxChStars }),
          pct: pctOf(totalChStars, maxChStars),
          ready: true,
          action: { type: 'challenges' }
        };
      }
    }

    // 6.8 Decor Studio Collection (36 items)
    const studioMod = window.BaristaDecorStudio;
    if (studioMod && profile.decorStudio && shopOpen && openOk('decor') && saleOk('studio')) {
      const ownedCount = (profile.decorStudio.owned || []).length;
      const totalStudio = studioMod.ITEMS.length;
      if (ownedCount < totalStudio) {
        return {
          id: 'studio',
          text: t('goal.studio', { n: ownedCount, total: totalStudio }),
          shortLabel: t('goal.collect', { n: ownedCount, total: totalStudio }),
          pct: pctOf(ownedCount, totalStudio),
          ready: false,
          action: { type: 'shop', tab: 'decors' }
        };
      }
    }

    // 7. Closest unfinished Badge
    if (book && typeof book.badges === 'function' && journalOpen) {
      const unfinished = book.badges(profile)
        .filter(([,,, n, t]) => n < t)
        .sort((a, b) => (b[3] / b[4]) - (a[3] / a[4]));
      if (unfinished.length > 0) {
        const [icon, name, unit, n, target] = unfinished[0];
        return {
          id: 'badge',
          text: t('goal.badge', { icon, name, n, target, unit }),
          shortLabel: t('goal.earn', { name, n, target, unit }),
          pct: pctOf(n, target),
          ready: false,
          action: { type: 'journal', tab: 'badges' }
        };
      }
    }

    // Finish the character recipes before suggesting the final friendship tier.
    for (const target of [25, 50]) {
      const hearts = c => profile.hearts?.[c.id] || 0;
      const next = CUSTOMERS.filter(c => hearts(c) < target)
        .sort((a,b) => hearts(b) - hearts(a))[0];
      if (next) {
        const reward = target === 25 ? t('goal.special') : t('goal.soulmate');
        const label = `${reward} · ${next.name} (${hearts(next)}/${target} ❤️)`;
        return {
          id: 'friendship', text: label, shortLabel: label,
          pct: pctOf(hearts(next), target), ready: false,
          action: { type: 'recipes', tab: 'customers' }
        };
      }
    }
    const lvGoal = levelGoal(profile, 0, false);
    if (lvGoal) return lvGoal;

    // After Lv.50: keep guiding towards the unfinished long-term projects before declaring 100%.
    const projGoal = journalOpen ? projectGoal(profile, false) : null;
    if (projGoal) return projGoal;

    // A soulmate story still being followed (even when pinned) is not "100% complete".
    const taleGoal = journalOpen ? activeTaleGoal(profile, data) : null;
    if (taleGoal) return taleGoal;

    // 8. 100% Complete
    return {
      id: 'complete',
      text: t('play.best', { branch: BRANCHES[profile.branch]?.short || t('goal.cafe'), n: fmt(profile.bestEndless) }),
      shortLabel: t('goal.rush', { n: profile.bestEndless }),
      pct: 100,
      ready: false,
      action: { type: 'endless' }
    };
  }

  // Next Barista level reward while below Lv.50 (only from minLevel up).
  function levelGoal(profile, minLevel, showJourney) {
    const xpMod = window.BaristaXP;
    if (!xpMod) return null;
    const info = xpMod.getLevelInfo(profile.baristaXp || 0);
    if (info.level >= xpMod.MAX_LEVEL || info.level < minLevel) return null;
    const next = xpMod.nextMilestone ? xpMod.nextMilestone(info.level).level : xpMod.MAX_LEVEL;
    const prev = xpMod.MILESTONES.findLast(m => m.level <= info.level)?.level ?? 0;
    const reward = xpMod.nextMilestoneReward(info.level);
    return {
      id: 'barista_lv', text: `Barista Lv.${info.level} → ${reward}`,
      shortLabel: reward, pct: pctOf(info.level - prev, next - prev), ready: false,
      action: showJourney ? { type: 'journal', tab: 'journey' } : { type: 'quests', tab: 'shift' }
    };
  }

  function activeTaleGoal(profile, data) {
    const tales = window.BaristaTales;
    const t5 = profile.tales;
    if (!tales || !t5?.active || !Object.hasOwn(tales.catalog, t5.active)) return null;
    const ch = t5.records?.[t5.active]?.chapter || 0;
    const name = (data.CUSTOMERS || []).find((c) => c.id === t5.active)?.name || t5.active;
    const label = t('goal.taleActive', { name, ch: Math.min(3, ch + 1) });
    return { id: 'tale_active', text: label, shortLabel: label, pct: Math.round((ch / 3) * 100), ready: false,
      action: { type: 'tale', custId: t5.active } };
  }

  // Stage 5B/5C/5D actions that are available immediately. Returns null when nothing is playable now.
  function stageFiveNow(profile, data) {
    const tales = window.BaristaTales, ws = window.BaristaWorkshop;
    const custName = (id) => (data.CUSTOMERS || []).find((c) => c.id === id)?.name || id;
    if (tales && profile.tales?.records) {
      const state = profile.tales;
      // A private soulmate order is waiting (skip when the pin already shows it).
      if (state.active && !state.pinned && tales.ticket(profile, state.active)) {
        const label = t('goal.private', { name: custName(state.active) });
        return { id: 'tale_ready', text: label, shortLabel: label, pct: 100, ready: true,
          action: { type: 'tale', custId: state.active } };
      }
      if (!state.active) {
        const id = Object.keys(tales.catalog).find((k) => tales.available(profile, k));
        if (id) {
          const ch = state.records[id]?.chapter || 0;
          const label = t('goal.story', {
            chapter: ch ? t('goal.chapter', { n: ch + 1 }) : t('goal.read'),
            name: custName(id), title: t('goal.story.' + id)
          });
          return { id: 'tale_start', text: label, shortLabel: label, pct: Math.round((ch / 3) * 100), ready: true,
            action: { type: 'tale', custId: id } };
        }
      }
    }
    if (ws && profile.workshop && typeof ws.nextOpen === 'function') {
      const next = ws.nextOpen(profile);
      if (next) {
        const label = t('goal.workshop', { title: next.series.title, n: next.done + 1, total: next.total, reward: next.series.reward });
        return { id: 'workshop', text: label, shortLabel: label, pct: pctOf(next.done, next.total), ready: true,
          action: { type: 'journal', tab: 'workshop' } };
      }
    }
    return projectGoal(profile, true);
  }

  // 5D: the nearest project step. buildableOnly=true only reports a step that can be built right now.
  function projectGoal(profile, buildableOnly) {
    const pm = window.BaristaProjects;
    if (!pm || !profile.projects?.items || !pm.unlocked(profile)) return null;
    let best = null;
    for (const proj of pm.CATALOG) {
      const st = profile.projects.items[proj.id];
      const step = st && proj.steps[st.stage];
      if (!step) continue;
      const chk = pm.canBuildNext(profile, proj.id);
      if (chk.ok) {
        const label = t('goal.project', { icon: proj.icon, name: t('goal.project.' + proj.id), step: st.stage + 1 });
        return { id: 'project', text: label, shortLabel: label, pct: 100, ready: true,
          action: { type: 'journal', tab: 'projects' } };
      }
      if (buildableOnly) continue;
      const gated = !step.check(profile) || (pm.waitLeft && pm.waitLeft(profile, proj.id) > 0);
      const pct = gated ? 0 : pctOf(profile.coins || 0, step.cost);
      if (!best || pct > best.pct) {
        const reason = chk.wait ? t('goal.prepare', { n: chk.wait })
          : chk.cost ? t('friend.missing', { n: window.I18N.fmt(chk.cost - (profile.coins || 0)) })
          : t('goal.project.' + proj.id + '.' + st.stage);
        const label = t('goal.step', { icon: proj.icon, step: st.stage + 1, reason });
        best = { id: 'project', text: label, shortLabel: label, pct, ready: false,
          action: { type: 'journal', tab: 'projects' } };
      }
    }
    return best;
  }

  return { getNextGoal };
})();
