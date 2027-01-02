/**
 * Boba Paws: Barista v5 — Deep Barista Gameplay
 * Features: 5-Pillar Economy, SaveManager v4, Shake Mechanic, Fever Combo x2,
 *           Mystery/Riddle Orders (Day 3+), Customer Hearts, Endless Rush Mode
 */
(() => {
  const { LIQUIDS, TOPPINGS, CUSTOMERS, RECIPES, EQUIPMENT, DECORS, BRANCHES, SHOP_RANKS, WEATHERS, MARKETING_PACKS, SNACKS, SIGNATURE_RECIPES, CHARACTER_RECIPES = [], TRIPLE_LAYER_RECIPES = [], CUP_SKINS } = window.BARISTA_DATA;
  const { t, fmt } = window.I18N;
  const journal = window.BaristaJournal;
  const journey = window.BaristaJourney;
  const tales = window.BaristaTales;
  const talesView = window.TalesView;
  const workshop = window.BaristaWorkshop;
  const projects = window.BaristaProjects;
  const graduation = window.BaristaGraduation;
  let privateOrder = null;
  let armedProjectKey = '';
  let projectPreview = null; // {id, stage, tint}: temporary 5D look, never saved
  const tripView = window.JourneyView;
  const friendship = window.BaristaFriendship;
  const baristaXp = window.BaristaXP;
  const dailyMeta = window.BaristaDailyMeta;
  const decorStudio = window.BaristaDecorStudio;
  const challenges = window.BaristaChallenges;
  const SNACK_IDS = ['croissant', 'mochi', 'macaron'];
  const RND_COST = 80;
  let rndSelection = [];
  let rndLastMsg = '';
  let currentQuestTab = 'shift';
  let currentStudioSlot = 'wall';

  /* ==========================================================================
     1. PERSISTENT PROFILE (Managed by window.SaveManager)
     ========================================================================== */
  let profile = window.SaveManager.createDefaultState();
  // Reduced motion: 'auto' follows the OS (prefers-reduced-motion), true/false is the player's choice.
  const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let motionCalm = false;
  function isReducedMotion() {
    const v = profile.settings?.reducedMotion;
    return v === true || (v !== false && !!motionQuery?.matches);
  }
  function applyMotionPreference() {
    motionCalm = isReducedMotion();
    document.documentElement.classList.toggle('reduced-motion', motionCalm);
    const btn = document.getElementById('btnToggleMotion');
    if (btn) {
      const v = profile.settings?.reducedMotion;
      btn.textContent = v === true ? t('motion.less') : v === false ? t('motion.full')
        : t('motion.system', { name: t(motionCalm ? 'motion.reduced' : 'motion.normal') });
    }
  }

  function saveProfile(immediateCloud = false) {
    if (!ready) return;
    if (gameMode === 'career' && dayState?.active && cup && order) {
      // Each review settles exactly one customer before the exit animation.
      const index = dayState.reviews.length;
      profile.career = {
        ...dayState, index, comboStreak,
        queue: dayState.queue.map(({ customer, recipe, perfectLayersHit, ...item }) => ({
          ...item, customerId: customer.id,
          recipe: { id: recipe.id, name: recipe.name, riddle: recipe.riddle, isSignature: recipe.isSignature, isCharacterRecipe: recipe.isCharacterRecipe, isTripleLayer: recipe.isTripleLayer },
          perfectLayersHit: [...perfectLayersHit]
        })),
        cup: index !== dayState.index ? null : { ...cup, helperTriggered: false }
      };
    }
    if (pendingRestockDay) {
      profile.pendingRestockCost = pendingRestockCost;
      profile.pendingMarketingId = pendingMarketingId;
    }
    journey.observe(profile,todayIsoDate());
    window.SaveManager.save(profile, immediateCloud);
    syncSaveWarning();
  }

  function getEquipLvl(id) { return profile.equip[id] || 0; }
  function hasDecor(id) { return profile.decors.includes(id); }
  function getCurrentBranch() { return BRANCHES[profile.branch] || BRANCHES[0]; }

  function getEquippedSkin() {
    const id = profile.equippedSkin || 'classic';
    return CUP_SKINS.find((s) => s.id === id) || CUP_SKINS[0];
  }

  function getUnlockedCustomers() {
    return CUSTOMERS.filter((c) => !c.reqStars || profile.stars >= c.reqStars);
  }

  function getLiquidShelfLifeDays() {
    return 3 + getEquipLvl('fridge');
  }

  function getLiquidMaxStock() {
    return [12, 15, 18, 22, 26, 30][getEquipLvl('fridge')] || 12;
  }

  // The career day being played (or being closed by finishDay) right now; 0 outside a shift.
  function currentShiftDay() {
    return gameMode === 'career' && dayState && dayState.day === profile.day ? dayState.day : 0;
  }

  function celebrateGraduationIfDue() {
    if (!ready || !graduation || !graduation.markCelebrated(profile)) return;
    saveProfile();
    showLevelFeedback(t('play.graduate'));
  }

  function levelNotice(before, level, inReport = false) {
    const milestone = baristaXp.MILESTONES.findLast(m => m.level > before && m.level <= level);
    const n = fmt(level);
    if (milestone) {
      if (!inReport) return milestone.text;
      return t('report.level', { n, detail: milestone.text.replace(/^Lv\.\d+\s*[:·]\s*/, '') });
    }
    for (const [lv, id] of Object.entries(projects?.LEVEL_FINAL_STEPS || {})) {
      if (lv <= before || lv > level) continue;
      const project = projects.BY_ID[id];
      const build = projects.canBuildNext(profile, id);
      if (build.ok && build.nextStage === project.steps.length) {
        return t('unlock.projectFinal', { n, name: project.name });
      }
    }
    const next = baristaXp.nextMilestone(level);
    if (next) {
      return t('unlock.next', {
        n, k: fmt(next.level - level), next: fmt(next.level), label: t('rank.next.' + next.level)
      });
    }
    const title = t('unlock.rank.' + baristaXp.TITLES.findLast(rank => rank.minLv <= level).minLv);
    return inReport ? t('report.level', { n, detail: title }) : t('unlock.level', { n, title });
  }

  const SERIES_XP = 200;
  const CHAPTER_XP = 100;

  function awardBaristaXp(amount, dayLevels) {
    if (!baristaXp || amount <= 0 || gameMode === 'practice') return;
    const setBonus = decorStudio?.getActiveSetBonus(profile.decorStudio)?.xpBonus || 0;
    applyBaristaXp(Math.round(amount * (1 + setBonus)), dayLevels);
  }

  // Series and chapters grant fixed XP even when the final cup is served in practice.
  function applyBaristaXp(finalAmt, dayLevels) {
    if (!baristaXp) return;
    const before = baristaXp.getLevelInfo(profile.baristaXp || 0).level;
    profile.baristaXp = Math.min(99999999, (profile.baristaXp || 0) + finalAmt);
    const afterInfo = baristaXp.getLevelInfo(profile.baristaXp);
    if (afterInfo.level > before) {
      window.GameSDK.happyTime();
      const graduated = graduation && graduation.sync(profile, currentShiftDay(), getUnlockedRecipes());
      if (dayLevels) {
        dayLevels.before ??= before;
        dayLevels.level = afterInfo.level;
        if (graduated) dayLevels.graduated = true;
      } else if (graduated) {
        applyBranchTheme();
      } else {
        showLevelFeedback(levelNotice(before, afterInfo.level));
      }
    }
  }

  function getHelperDailyWage() {
    const lv = getEquipLvl('helper');
    const eq = EQUIPMENT.find((e) => e.id === 'helper');
    return (eq && eq.dailyWages && eq.dailyWages[lv]) || 0;
  }

  function getMachineDurability() {
    return typeof profile.machineDurability === 'number' ? profile.machineDurability : 100;
  }

  function getRepairCost() {
    const dur = getMachineDurability();
    if (dur >= 95) return 0;
    return Math.max(12, Math.round((100 - dur) * (0.45 + profile.branch * 0.15)));
  }

  function repairMachine() {
    const cost = getRepairCost();
    if (cost <= 0 || profile.coins < cost) return false;
    addCoins(-cost);
    profile.machineDurability = 100;
    if (window.CoachGuide) window.CoachGuide.dismissCoach('repair');
    saveProfile();
    window.BaristaAudio.playPerfect();
    popFeedback(t('play.repaired'));
    return true;
  }

  function degradeMachine(amount = 6) {
    if (!isInventoryActive()) return;
    if (profile.day < paceDay('wear')) return;
    const prev = getMachineDurability();
    const next = Math.max(0, prev - amount);
    profile.machineDurability = next;
    if (prev >= 40 && next < 40) {
      popFeedback(t('play.repair'));
    }
  }

  function getCurrentRank() {
    let cur = SHOP_RANKS[0];
    for (const r of SHOP_RANKS) {
      if (profile.stars >= r.reqStars) cur = r;
    }
    return cur;
  }

  function getNextRank() {
    return SHOP_RANKS.find((r) => profile.stars < r.reqStars) || null;
  }

  function isShiftSpecialOrder(item) {
    return !!item && (!!item.isCustomMix || isCustomizedOrder(item));
  }

  function isSpecialOrder(item) {
    return isShiftSpecialOrder(item) || !!item.recipe?.isSignature;
  }

  function progressSpecialOrders(item, stars) {
    if (stars < 2 || !isSpecialOrder(item)) return;
    if (isShiftSpecialOrder(item)) updateQuestProgress('serve_special', 1);
    updateRealDailyProgress('real_special', 1);
  }

  function buildDailyQuests(dayNum, queue) {
    const totalCustomers = queue.length;
    const revenueTarget = Math.min(
      Math.round((85 + dayNum * 18) * getCurrentBranch().priceMult),
      queue.reduce((sum, item) => sum + item.price + 10, 0)
    );
    const pool = [
      {
        id: 'serve_3star',
        target: Math.min(4, Math.max(2, totalCustomers - 2)),
        progress: 0,
        rewardCoins: 28 + dayNum * 3,
        rewardStars: 1,
        claimed: false
      },
      {
        id: 'perfect_pours',
        target: Math.min(5, Math.max(3, totalCustomers - 1)),
        progress: 0,
        rewardCoins: 24 + dayNum * 3,
        rewardStars: 1,
        claimed: false
      },
      {
        id: 'reach_combo',
        target: 3,
        progress: 0,
        rewardCoins: 32 + dayNum * 3,
        rewardStars: 2,
        claimed: false
      },
      {
        id: 'earn_coins',
        target: revenueTarget,
        progress: 0,
        rewardCoins: 30 + dayNum * 4,
        rewardStars: 1,
        claimed: false
      },
      {
        id: 'no_walkout',
        target: 1,
        progress: 0,
        rewardCoins: 35 + dayNum * 3,
        rewardStars: 2,
        claimed: false,
        endOfDayOnly: true
      }
    ];
    if (dayNum >= 2 && queue.filter(isShiftSpecialOrder).length >= 2) {
      pool.push({
        id: 'serve_special',
        target: 2,
        progress: 0,
        rewardCoins: 34 + dayNum * 3,
        rewardStars: 1,
        claimed: false
      });
    }
    // Shuffle and pick 3 distinct quests
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 3).map(q => ({ ...q, title: shiftTitle(q) }));
  }

  // Recompute on display for resumed shifts and language changes.
  function shiftTitle(q) {
    return t('shift.' + q.id, { n: q.target });
  }

  function updateQuestBadgeUI() {
    const btn = document.getElementById('btnQuests');
    if (!btn) return;
    const qs = (gameMode === 'career' && dayState && dayState.quests) ? dayState.quests : [];
    const shiftClaim = qs.some((q) => !q.claimed && q.progress >= q.target);
    // Day 1 is for learning to pour, and before the daily milestone the real-day tab is hidden:
    // never show a red dot on 🎯 for daily claims until the daily tab is open.
    const dailyClaim = dailyMeta && profile.day > 1 && isDailyTabOpen()
      ? dailyMeta.hasPendingClaims(profile.dailyMeta, todayIsoDate())
      : false;
    btn.classList.toggle('has-claim', shiftClaim || dailyClaim);
    btn.dataset.claimTab = shiftClaim ? 'shift' : dailyClaim ? 'daily' : '';
    document.querySelectorAll('.shop-tab[data-quest-tab]').forEach((t) => {
      t.classList.toggle('has-claim', (t.dataset.questTab === 'shift' && shiftClaim) || (t.dataset.questTab === 'daily' && dailyClaim));
    });
  }

  function updateRealDailyProgress(type, amount = 1) {
    if (!dailyMeta || gameMode !== 'career') return;
    if (!profile.dailyMeta) profile.dailyMeta = dailyMeta.clean();
    const newlyDone = dailyMeta.addProgress(profile.dailyMeta, todayIsoDate(), type, amount);
    if (newlyDone && isDailyTabOpen()) {
      popFeedback(t('play.daily'));
    }
    updateQuestBadgeUI();
  }

  function updateQuestProgress(type, amount, isMax = false) {
    if (gameMode !== 'career' || !dayState || !Array.isArray(dayState.quests)) return;
    let newlyCompleted = false;
    let changed = false;
    dayState.quests.forEach((q) => {
      if (q.id !== type || q.claimed) return;
      const previous = q.progress;
      const wasDone = q.progress >= q.target;
      q.progress = isMax ? Math.max(q.progress, amount) : (q.progress + amount);
      if (q.progress > q.target) q.progress = q.target;
      if (q.progress !== previous) changed = true;
      if (!wasDone && q.progress >= q.target) newlyCompleted = true;
    });
    if (changed) syncDesktopPanels();
    if (newlyCompleted) {
      popFeedback(t('play.quest'));
    }
    updateQuestBadgeUI();
  }

  function claimQuest(questId) {
    if (!dayState?.active || !Array.isArray(dayState.quests)) return false;
    const q = dayState.quests.find((x) => x.id === questId);
    if (!q || q.claimed || q.progress < q.target) return false;
    q.claimed = true;
    addCoins(q.rewardCoins);
    profile.stars += q.rewardStars;
    awardBaristaXp(25);
    saveProfile();
    updateTopResources();
    window.BaristaAudio.playResult(3);
    popFeedback(`🎯 +${q.rewardCoins} 🪙 & +${q.rewardStars} ⭐!`);
    updateQuestBadgeUI();
    syncDesktopPanels();
    return true;
  }

  function openQuestsModal(tab = currentQuestTab) {
    stopPouring();
    closeAllModals();
    const dailyOpen = isDailyTabOpen();
    if (tab === 'daily' && !dailyOpen) tab = 'shift';
    currentQuestTab = tab;
    document.querySelectorAll('.shop-tab[data-quest-tab]').forEach((t) => {
      if (t.dataset.questTab === 'daily') t.hidden = !dailyOpen;
      t.classList.toggle('active', t.dataset.questTab === tab);
    });

    const curRank = getCurrentRank();
    const nextRank = getNextRank();
    const rankCard = document.getElementById('rankSummaryCard');
    const xpCard = document.getElementById('baristaXpCard');
    const list = document.getElementById('questsList');
    list.innerHTML = '';

    const current = journal.week(profile.journal, profile.day);
    document.getElementById('btnQuestJournal').textContent = `📔 ${t('gate.journal')} · ${current.icon} ${current.title} ${current.won ? '✓' : '→'}`;

    if (tab === 'daily' && dailyMeta) {
      const today = todayIsoDate();
      list.dataset.dailyDate = today;
      if (!profile.dailyMeta) profile.dailyMeta = dailyMeta.clean();
      dailyMeta.syncDate(profile.dailyMeta, today);
      updateTopResources();
      rankCard.style.display = 'none';
      if (xpCard) xpCard.style.display = 'none';

      const dailyCard = dailyChallengeCard();
      if (dailyCard) list.appendChild(dailyCard);

      const studioOpen = onSale('studio', !!profile.decorStudio?.owned?.length);
      const wallet = document.createElement('div');
      wallet.className = 'ticket-wallet-bar';
      wallet.innerHTML = `<span>${t('daily.wallet')} <b>${profile.dailyMeta.tickets}</b></span><span>📅 ${today}</span>`;
      if (!studioOpen) {
        const hint = document.createElement('small');
        hint.textContent = t('daily.studioHint', SALE.studio);
        wallet.firstElementChild.append(document.createElement('br'), hint);
      }
      list.appendChild(wallet);

      const ciBox = document.createElement('div');
      ciBox.className = 'checkin-box';
      const canCi = dailyMeta.canCheckin(profile.dailyMeta, today);
      const step = profile.dailyMeta.checkinStep || 0;
      ciBox.innerHTML = `
        <div style="font-size:11.5px;font-weight:900;color:#5c310d;">${t('daily.week')} <small style="font-weight:700;color:#8a5c36;">${t('daily.streak')}</small></div>
        <div class="checkin-grid">${dailyMeta.CHECKIN_REWARDS.map((r, idx) => {
          const isDone = idx < step || (!canCi && step === 0);
          const isToday = canCi && idx === step;
          return `<div class="checkin-day ${isDone ? 'done' : isToday ? 'today' : ''}">${t('daily.day')}${r.day}<br>${r.tickets ? r.tickets + '🎟️' : r.coins + '🪙'}</div>`;
        }).join('')}</div>
      `;
      const ciBtn = document.createElement('button');
      ciBtn.className = canCi ? 'btn-main' : 'btn-soft';
      ciBtn.id = 'btnDailyCheckin';
      ciBtn.style.margin = '0';
      ciBtn.style.padding = '7px';
      ciBtn.style.fontSize = '11.5px';
      const curReward = dailyMeta.CHECKIN_REWARDS[step] || dailyMeta.CHECKIN_REWARDS[0];
      ciBtn.textContent = canCi ? t('daily.check', { day: curReward.day, label: curReward.label }) : t('daily.done');
      ciBtn.disabled = !canCi;
      if (canCi) {
        ciBtn.onclick = () => {
          if (!ciBtn.isConnected) return;
          if (claimDailyCheckin()) openQuestsModal('daily');
        };
      }
      ciBox.appendChild(ciBtn);
      list.appendChild(ciBox);

      profile.dailyMeta.quests.forEach((q) => {
        const done = q.progress >= q.target;
        const qPct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));
        const card = document.createElement('div');
        card.className = 'quest-card' + (q.claimed ? ' claimed' : done ? ' done' : '');
        card.innerHTML = `
          <div class="quest-meta">
            <div class="quest-title">${q.claimed ? '✅' : done ? '🎁' : '📅'} ${q.title}</div>
            <div class="quest-reward">${t('daily.reward')} +${q.rewardTickets} 🎟️ • +${q.rewardXp} XP (${q.progress}/${q.target})</div>
            <div class="quest-bar"><div class="quest-bar-fill" style="width:${qPct}%"></div></div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.className = 'shop-buy' + (q.claimed ? ' owned' : '');
        btn.dataset.claimRealQuest = q.id;
        btn.textContent = q.claimed ? t('shift.claimed') : done ? t('daily.claim') : `${q.progress}/${q.target}`;
        btn.disabled = q.claimed || !done;
        if (!q.claimed && done) {
          btn.onclick = () => {
            if (!btn.isConnected) return;
            if (todayIsoDate() !== today) {
              openQuestsModal('daily');
              popFeedback(t('daily.new'));
              return;
            }
            const claimed = dailyMeta.claimQuest(profile.dailyMeta, q.id);
            if (!claimed) return;
            awardBaristaXp(claimed.rewardXp);
            saveProfile(true);
            updateQuestBadgeUI();
            window.BaristaAudio.playResult(3);
            popFeedback(t('daily.claimed', { n: claimed.rewardTickets, xp: claimed.rewardXp }));
            openQuestsModal('daily');
          };
        }
        card.appendChild(btn);
        list.appendChild(card);
      });

      const graduated = profile.graduation?.graduated;
      const showExchange = studioOpen || profile.dailyMeta.exchangeCount > 0 || graduated;
      if (showExchange) {
        const ex = dailyMeta.getExchangeOffer(profile.dailyMeta, today);
        const exBox = document.createElement('div');
        exBox.className = 'exchange-card';
        const limit = graduated ? t('daily.regularLimit') : t('daily.limit');
        exBox.innerHTML = `<div><b>${t('daily.exchange', { used: ex.used, max: ex.max })}</b><br><small>${ex.available ? t('daily.trade') : limit}</small></div>`;
        function finishExchange() {
          saveProfile(true);
          window.BaristaAudio.playPerfect();
          popFeedback(t('daily.traded'));
          openQuestsModal('daily');
        }
        const exBtn = document.createElement('button');
        exBtn.className = 'shop-buy' + (!ex.available ? ' owned' : '');
        exBtn.id = 'btnExchangeTicket';
        exBtn.textContent = ex.available ? `${ex.price}🪙 → 1🎟️` : t('daily.none');
        exBtn.disabled = !ex.available || profile.coins < ex.price;
        if (ex.available) {
          exBtn.onclick = () => {
            if (!exBtn.isConnected) return;
            const curEx = dailyMeta.getExchangeOffer(profile.dailyMeta, todayIsoDate());
            // Never debit more than the price that was shown before the tap.
            if (!curEx.available || curEx.price > ex.price || profile.coins < curEx.price) {
              openQuestsModal('daily');
              return;
            }
            addCoins(-curEx.price);
            profile.dailyMeta.tickets += 1;
            profile.dailyMeta.exchangeCount += 1;
            finishExchange();
          };
        }
        exBox.appendChild(exBtn);
        list.appendChild(exBox);
        if (graduated) {
          const gradBox = document.createElement('div');
          gradBox.className = 'exchange-card';
          gradBox.textContent = t('daily.graduate');
          const gradBtn = document.createElement('button');
          gradBtn.id = 'btnExchangeGraduate';
          gradBtn.className = 'shop-buy';
          gradBtn.textContent = t('daily.graduateTrade', { price: fmt(dailyMeta.GRADUATE_EXCHANGE_PRICE) });
          gradBtn.disabled = !dailyMeta.exchangeGraduate(profile.dailyMeta, profile.coins);
          gradBtn.onclick = () => {
            if (!gradBtn.isConnected || !profile.graduation?.graduated) return;
            const result = dailyMeta.exchangeGraduate(profile.dailyMeta, profile.coins);
            if (!result) {
              gradBtn.disabled = true;
              return;
            }
            const scrollTop = list.scrollTop;
            addCoins(result.coins - profile.coins);
            profile.dailyMeta.tickets = result.tickets;
            finishExchange();
            list.scrollTop = scrollTop;
          };
          gradBox.appendChild(gradBtn);
          list.appendChild(gradBox);
        }
      }

      document.getElementById('questsModal').classList.add('open');
      list.scrollTop = 0;
      if (window.CoachGuide) window.CoachGuide.syncCoach('quests', { tab });
      return;
    }

    rankCard.style.display = 'block';
    const showXp = isBaristaXpVisible();
    if (xpCard) xpCard.style.display = showXp ? 'block' : 'none';
    const pct = nextRank
      ? Math.min(100, Math.round(((profile.stars - curRank.reqStars) / Math.max(1, nextRank.reqStars - curRank.reqStars)) * 100))
      : 100;
    rankCard.innerHTML = `
      <div class="rank-head">
        <span>${curRank.icon} ${t('rank.current', { id: curRank.id, name: curRank.name })}</span>
        <span class="rank-bonus-pill">${t('rank.price', { n: Math.round(curRank.priceBonus * 100) })}</span>
      </div>
      <div class="rank-sub">${nextRank
        ? t('rank.next', { icon: nextRank.icon, id: nextRank.id, stars: profile.stars, target: nextRank.reqStars, bonus: Math.round(nextRank.priceBonus * 100) })
        : t('rank.top', { n: profile.stars })}</div>
      <div class="quest-bar"><div class="quest-bar-fill" style="width:${pct}%"></div></div>
    `;

    if (xpCard && baristaXp && showXp) {
      const lvInfo = baristaXp.getLevelInfo(profile.baristaXp || 0);
      xpCard.innerHTML = `
        <div class="rank-head">
          <span>${lvInfo.icon} ${t('rank.levelLabel', { level: lvInfo.level })} — ${lvInfo.title}</span>
          <span class="xp-pill">${lvInfo.nextXp ? `${lvInfo.curXp}/${lvInfo.nextXp} XP` : t('rank.maxLabel', { level: lvInfo.level })}</span>
        </div>
        <div class="rank-sub">${baristaXp.nextMilestoneReward(lvInfo.level)}</div>
        <div class="quest-bar"><div class="xp-bar-fill" style="width:${lvInfo.pct}%"></div></div>
      `;
    } else if (xpCard) {
      xpCard.innerHTML = '';
    }

    const qs = (dayState && Array.isArray(dayState.quests)) ? dayState.quests : [];
    if (qs.length === 0) {
      list.innerHTML = `<div style="padding:12px;font-size:12px;color:#7a4c2a;">${t('shift.empty')}</div>`;
    } else {
      qs.forEach((q) => {
        const done = q.progress >= q.target;
        const qPct = Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));
        const card = document.createElement('div');
        card.className = 'quest-card' + (q.claimed ? ' claimed' : done ? ' done' : '');
        card.innerHTML = `
          <div class="quest-meta">
            <div class="quest-title">${q.claimed ? '✅' : done ? '🎁' : '🎯'} ${shiftTitle(q)}</div>
            <div class="quest-reward">${t('shift.reward')} +${q.rewardCoins} 🪙 • +${q.rewardStars} ⭐ (${q.progress}/${q.target})</div>
            <div class="quest-bar"><div class="quest-bar-fill" style="width:${qPct}%"></div></div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.className = 'shop-buy' + (q.claimed ? ' owned' : '');
        btn.textContent = q.claimed ? t('shift.claimed') : done ? t('shift.claim') : `${q.progress}/${q.target}`;
        btn.disabled = q.claimed || !done;
        if (!q.claimed && done) {
          btn.onclick = () => {
            claimQuest(q.id);
            openQuestsModal('shift');
          };
        }
        card.appendChild(btn);
        list.appendChild(card);
      });
    }
    document.getElementById('questsModal').classList.add('open');
    list.scrollTop = 0;
    if (window.CoachGuide) window.CoachGuide.syncCoach('quests', { tab });
  }

  function createMaintenanceCardHTML(onRepaired) {
    const dur = getMachineDurability();
    const cost = getRepairCost();
    const card = document.createElement('div');
    const isDanger = dur <= 10;
    const isWarn = dur < 40;
    card.className = 'maint-card' + (isDanger ? ' danger' : isWarn ? ' warn' : '');
    const statusTxt = isDanger
      ? t('gear.worn')
      : isWarn
        ? t('gear.weak')
        : t('gear.stable');
    card.innerHTML = `
      <div class="shop-ico">🔧</div>
      <div class="restock-meta">
        <div class="restock-name-row">
          <span>${t('gear.condition')} <b>${dur}%</b></span>
        </div>
        <div class="restock-sub">${statusTxt}</div>
        <div class="restock-bar"><div class="restock-bar-inner ${isDanger ? 'empty' : isWarn ? 'low' : ''}" style="width:${dur}%"></div></div>
      </div>
    `;
    const btn = document.createElement('button');
    btn.className = 'shop-buy' + (cost === 0 ? ' owned' : '');
    btn.textContent = cost === 0 ? t('gear.good') : t('gear.repair', { n: cost });
    btn.disabled = cost === 0 || profile.coins < cost;
    showShortfall(btn, cost);
    if (cost > 0) {
      btn.onclick = () => {
        if (repairMachine() && typeof onRepaired === 'function') onRepaired();
      };
    }
    card.appendChild(btn);
    return card;
  }

  /* ==========================================================================
     1B. INVENTORY, FIFO EXPIRY (LIQUIDS 3D, TOPPINGS 1D) & RESTOCK SYSTEM
     ========================================================================== */
  function isInventoryActive() {
    return gameMode === 'career';
  }

  const MECHANIC_TUTORIAL_KEYS = ['layer', 'shake', 'topping', 'custom', 'favorite'];
  // "Something new every day": the day each mode, mechanic or shop item opens for a new profile.
  // Saves that were already past Day 1 when this schedule shipped keep the older, faster one, so nothing
  // they could already see or use is ever locked again (tutorials.pace = 'legacy').
  const PACE = {
    v2: { shop: 2, gear: 3, decor: 4, branches: 5, journal: 7, practice: 3, weather: 3, custom: 4, forecast: 8, vip: 5, daily: 5, wear: 6, endless: 6, rnd: 6, snacks: 7,
      marketing: 8, mix: 8, challenges: 12, mystery: 11, critic: 13 },
    legacy: { shop: 2, gear: 2, decor: 2, branches: 2, journal: 2, practice: 2, weather: 2, custom: 2, forecast: 2, vip: 3, daily: 2, wear: 1, endless: 3, rnd: 2, snacks: 2,
      marketing: 2, mix: 3, challenges: 4, mystery: 4, critic: 5 }
  };
  const GATE_KEYS = ['shop', 'rnd', 'practice', 'journal', 'endless', 'challenges'];
  const isLegacyPace = () => profile?.tutorials?.pace === 'legacy';
  const isDailyTabOpen = (day = profile.day) =>
    isLegacyPace() || day >= paceDay('daily') || (profile?.dailyMeta?.tickets || 0) > 0;
  const paceDay = (key) => PACE[isLegacyPace() ? 'legacy' : 'v2'][key];
  const isBaristaXpVisible = (day = profile.day) =>
    isLegacyPace() || day >= 5 || (baristaXp ? baristaXp.getLevelInfo(profile.baristaXp || 0).level : 1) >= 3;
  // Shop items that go on sale on a given day, or earlier once the café has enough stars.
  const SALE = {
    strawberry: { day: 2 }, mango: { day: 4, stars: 12 }, taro: { day: 9, stars: 30 }, soda: { day: 12, stars: 45 },
    helper: { day: 10 }, skins: { day: 12, stars: 45 }, studio: { day: 14, stars: 55 }
  };
  function onSale(key, owned = false, atDay = profile.day) {
    const s = SALE[key];
    return owned || !s || isLegacyPace() || atDay >= s.day || (!!s.stars && profile.stars >= s.stars);
  }
  function saleLabel(key) {
    const s = SALE[key];
    return s.stars ? t('pace.saleStars', { n: s.day, stars: s.stars }) : t('pace.sale', { n: s.day });
  }
  function saleLockRow(icon, name, key) {
    const row = document.createElement('div');
    row.className = 'shop-item pace-locked';
    row.innerHTML = `<div class="shop-ico">${icon}</div><div class="shop-info"><div class="t"></div><div class="d"></div></div>`;
    row.querySelector('.t').textContent = name;
    row.querySelector('.d').textContent = saleLabel(key);
    const btn = document.createElement('button');
    btn.className = 'shop-buy';
    btn.disabled = true;
    btn.textContent = '🔒';
    row.appendChild(btn);
    return row;
  }

  function ensureInventoryMaps() {
    if (!profile.liquidBatches || typeof profile.liquidBatches !== 'object') profile.liquidBatches = {};
    if (!profile.toppingStock || typeof profile.toppingStock !== 'object') {
      profile.toppingStock = { boba: 0, cream: 0, berry: 0, citrus: 0 };
    }
    if (!profile.snackStock || typeof profile.snackStock !== 'object') {
      profile.snackStock = { croissant: 0, mochi: 0, macaron: 0 };
    }
    if (!profile.tutorials || typeof profile.tutorials !== 'object') {
      profile.tutorials = { restock: false, outOfStock: false, rushDay: false };
    }
    MECHANIC_TUTORIAL_KEYS.forEach((k) => {
      if (typeof profile.tutorials[k] !== 'boolean') profile.tutorials[k] = profile.day > 2;
    });
    if (profile.tutorials.pace !== 'v2' && profile.tutorials.pace !== 'legacy') {
      profile.tutorials.pace = profile.day > 1 ? 'legacy' : 'v2';
    }
    GATE_KEYS.forEach((k) => {
      if (typeof profile.tutorials['u_' + k] !== 'boolean') profile.tutorials['u_' + k] = profile.day > paceDay(k);
    });
    if (window.CoachGuide && Array.isArray(window.CoachGuide.MARKS)) {
      window.CoachGuide.MARKS.forEach((m) => {
        const key = 'c_' + m.id;
        if (typeof profile.tutorials[key] !== 'boolean') {
          profile.tutorials[key] = window.CoachGuide.seenByDefault(profile, m.id);
        }
      });
    }
  }

  function getSnackStock(snackId) {
    ensureInventoryMaps();
    return Math.max(0, Math.floor(profile.snackStock[snackId] || 0));
  }

  function addSnackStock(snackId, amount) {
    ensureInventoryMaps();
    const maxCap = SNACKS[snackId]?.maxStock || 6;
    const cur = getSnackStock(snackId);
    const added = Math.min(amount, Math.max(0, maxCap - cur));
    profile.snackStock[snackId] = cur + added;
    return added;
  }

  function cupDebits() {
    return cup.debits ??= { liquids: [], toppings: [], snack: null };
  }

  function consumeSnack(snackId) {
    if (!isInventoryActive()) return true;
    ensureInventoryMaps();
    const cur = getSnackStock(snackId);
    if (cur <= 0) return false;
    profile.snackStock[snackId] = cur - 1;
    if (currentShiftDay() === 1) cupDebits().snack = snackId;
    return true;
  }

  function rollNextWeather(nextDayNum, prevWeather = 'sunny') {
    if (nextDayNum < paceDay('weather')) return 'sunny';
    const keys = Object.keys(WEATHERS).filter((k) => k !== prevWeather);
    return keys[Math.floor(Math.random() * keys.length)] || 'sunny';
  }

  function getActiveWeather() {
    const id = (gameMode === 'career' && dayState && dayState.weather)
      ? dayState.weather
      : (profile.nextWeather || 'sunny');
    return WEATHERS[id] || WEATHERS.sunny;
  }

  function getActiveMarketing() {
    const id = (gameMode === 'career' && dayState && dayState.marketingId) ? dayState.marketingId : 'none';
    return MARKETING_PACKS.find((m) => m.id === id) || MARKETING_PACKS[0];
  }

  function hasHotTrend() {
    return !!(gameMode === 'career' && dayState && dayState.hotTrendActive);
  }

  function updateDayBuffBar() {
    const bar = document.getElementById('dayBuffBar');
    if (!bar) return;
    if (gameMode !== 'career' || !dayState) {
      bar.style.display = 'none';
      return;
    }
    const chips = [];
    const w = getActiveWeather();
    if (w && w.id !== 'sunny') {
      chips.push(`<span class="day-buff-chip">${w.icon} ${w.name}</span>`);
    }
    const mkt = getActiveMarketing();
    if (mkt && mkt.id !== 'none') {
      chips.push(`<span class="day-buff-chip">${mkt.icon} ${mkt.name}</span>`);
    }
    if (hasHotTrend()) {
      chips.push(`<span class="day-buff-chip hot-trend">${t('play.trendBadge')}</span>`);
    }
    if (chips.length > 0) {
      bar.innerHTML = chips.join('');
      bar.style.display = 'flex';
      placeDayBuffBar();
    } else {
      bar.style.display = 'none';
    }
  }

  function addSnackToCup(snackId) {
    if (!order || order.serving || !isSessionActive()) return;
    if (cup.snack === snackId) return;
    if (cup.snack) {
      popFeedback(t('play.oneSnack'));
      return;
    }
    if (isInventoryActive() && !consumeSnack(snackId)) {
      window.BaristaAudio.playTrash();
      popFeedback(t('play.empty', { item: SNACKS[snackId]?.short || t('play.snack') }));
      return;
    }
    cup.snack = snackId;
    if (order.snack && cup.snack === order.snack) markShiftGuideSeen('snack_tray', false);
    window.BaristaAudio.playPop();
    popFeedback(t('play.added', { icon: SNACKS[snackId].icon, item: SNACKS[snackId].short }));
    if (isInventoryActive()) saveProfile();
    renderSnackTrayBar();
    updateChecklistAndHints();
    updateServeButton();
  }

  // What the player actually earns for a snack (Sân Vườn branch pays +15%).
  function snackSellPrice(id) {
    const base = SNACKS[id]?.sellPrice || 0;
    return profile.branch === 1 ? Math.round(base * 1.15) : base;
  }

  function renderSnackTrayBar() {
    renderSnackTrayButtons();
    placeGradSignboard(); // the tray height decides where the Lv.50 board fits
  }

  function renderSnackTrayButtons() {
    const bar = document.getElementById('snackTrayBar');
    if (!bar) return;
    const tasting = gameMode==='practice' && !!privateOrder?.snack;
    if ((!tasting && gameMode !== 'career') || !order) {
      bar.style.display = 'none';
      return;
    }
    const hasAnySnack = tasting || SNACK_IDS.some((id) => getSnackStock(id) > 0);
    if (!hasAnySnack && !order.snack) {
      bar.style.display = 'none';
      return;
    }
    bar.innerHTML = '';
    SNACK_IDS.forEach((id) => {
      const s = SNACKS[id];
      const cnt = tasting ? Infinity : getSnackStock(id);
      if (cnt <= 0 && order.snack !== id && cup.snack !== id) return;
      const btn = document.createElement('button');
      const isAdded = cup.snack === id;
      const isNeeded = !isMysteryHidden() && order.snack === id && !isAdded && cnt > 0;
      btn.className = 'snack-btn'
        + (isAdded ? ' added' : '')
        + (isNeeded ? ' needed-hint' : '')
        + (cnt <= 0 && !isAdded ? ' out-of-stock' : '');
      btn.innerHTML = `<span>${s.icon}</span><span class="snack-cnt">${isAdded ? '✓' : tasting ? '∞' : cnt > 0 ? '×' + fmt(cnt) : t('play.out')}</span>`;
      btn.title = tasting ? s.name : `${s.name} (+${fmt(snackSellPrice(id))} 🪙)`;
      btn.onclick = () => addSnackToCup(id);
      bar.appendChild(btn);
    });
    [...bar.children].forEach((b, i) => { if (KEY_SNACKS[i]) b.dataset.kbd = KEY_SNACKS[i]; });
    bar.style.display = bar.children.length > 0 ? 'flex' : 'none';
  }

  function getLiquidStock(liquidId) {
    ensureInventoryMaps();
    const batches = profile.liquidBatches[liquidId];
    if (!Array.isArray(batches)) return 0;
    return batches.reduce((s, b) => s + (Number(b.amount) || 0), 0);
  }

  function getLiquidMinDaysLeft(liquidId) {
    ensureInventoryMaps();
    const batches = profile.liquidBatches[liquidId];
    if (!Array.isArray(batches) || batches.length === 0) return 0;
    let minD = 99;
    batches.forEach((b) => {
      if (b.amount > 0.005 && b.daysLeft < minD) minD = b.daysLeft;
    });
    return minD === 99 ? 0 : minD;
  }

  function addLiquidBatch(liquidId, amount, daysLeft = getLiquidShelfLifeDays()) {
    ensureInventoryMaps();
    const maxCap = getLiquidMaxStock();
    const current = getLiquidStock(liquidId);
    const space = Math.max(0, maxCap - current);
    const toAdd = Math.min(amount, space);
    if (toAdd <= 0.005) return 0;

    if (!Array.isArray(profile.liquidBatches[liquidId])) profile.liquidBatches[liquidId] = [];
    const batches = profile.liquidBatches[liquidId];
    const sameDay = batches.find((b) => b.daysLeft === daysLeft);
    if (sameDay) {
      sameDay.amount = Math.round((sameDay.amount + toAdd) * 100) / 100;
    } else {
      batches.push({ amount: Math.round(toAdd * 100) / 100, daysLeft });
      batches.sort((a, b) => a.daysLeft - b.daysLeft);
    }
    return toAdd;
  }

  // Imported batches may be out of order. New batches are sorted when added.
  const orderedBatches = new WeakSet();
  function consumeLiquid(liquidId, requestedAmount) {
    if (!isInventoryActive()) return requestedAmount;
    ensureInventoryMaps();
    const batches = profile.liquidBatches[liquidId];
    if (!Array.isArray(batches) || batches.length === 0) return 0;

    if (!orderedBatches.has(batches)) {
      batches.sort((a, b) => a.daysLeft - b.daysLeft);
      orderedBatches.add(batches);
    }
    let remaining = requestedAmount;
    let consumed = 0;

    for (let i = 0; i < batches.length && remaining > 1e-8; i++) {
      const take = Math.min(batches[i].amount, remaining);
      if (currentShiftDay() === 1 && take > 0) {
        const { daysLeft } = batches[i];
        const { liquids } = cupDebits();
        const used = liquids.find(b => b.id === liquidId && b.daysLeft === daysLeft);
        if (used) used.amount += take;
        else liquids.push({ id: liquidId, daysLeft, amount: take });
      }
      batches[i].amount -= take;
      remaining -= take;
      consumed += take;
    }
    while (batches.length && batches[0].amount <= 1e-8) batches.shift();
    return consumed;
  }

  function getToppingStock(topId) {
    if (TOPPINGS[topId]?.unlimited) return Infinity;
    ensureInventoryMaps();
    return Math.max(0, Math.floor(profile.toppingStock[topId] || 0));
  }

  function addToppingStock(topId, amount) {
    if (TOPPINGS[topId]?.unlimited) return 0;
    ensureInventoryMaps();
    const maxCap = TOPPINGS[topId]?.maxStock || 9;
    const cur = getToppingStock(topId);
    const added = Math.min(amount, Math.max(0, maxCap - cur));
    profile.toppingStock[topId] = cur + added;
    return added;
  }

  function consumeTopping(topId) {
    if (!isInventoryActive() || TOPPINGS[topId]?.unlimited) return true;
    ensureInventoryMaps();
    const cur = getToppingStock(topId);
    if (cur <= 0) return false;
    profile.toppingStock[topId] = cur - 1;
    if (currentShiftDay() === 1) cupDebits().toppings.push(topId);
    return true;
  }

  // Opening week: the first two career days charge no rent, so a shaky first shift never ends in the red.
  const OPENING_GRACE_DAYS = 2;
  function getDailyRent(dayNum) {
    return dayNum <= OPENING_GRACE_DAYS ? 0 : getCurrentBranch().rent;
  }

  // Progressive unlocks: a brand-new player starts with only the shop floor. Side modes open one by one
  // on the day the player reaches, so the title screen and HUD grow with them instead of all at once.
  // Saves already past a gate, or that have used a mode before, see everything as before.
  const GATE_ICONS = { shop: '🏪', rnd: '🧪', practice: '🧋', journal: '📔', endless: '⚡', challenges: '🏆' };
  const FEATURE_GATES = GATE_KEYS.map((key) => ({ key, icon: GATE_ICONS[key], get day() { return paceDay(key); } }));
  // A mode glows on the HUD/title from the day it opens until the player first uses it (saved, so a reload
  // or a restored save keeps the hint).
  const isFreshUnlock = (key) => !profile.tutorials?.['u_' + key];
  const SHOP_TAB_KEYS = { equipment: 'gear', decors: 'decor', branches: 'branches' };
  const SHOP_OWNED = {
    gear: () => Object.values(profile.equip).some(level => level > 0),
    decor: () => profile.decors.length > 0 || profile.ownedSkins.some(id => id !== 'classic') || !!profile.decorStudio?.owned.length,
    branches: () => profile.branch > 0
  };
  function isFeatureOpen(key, atDay = profile.day) {
    if (Object.hasOwn(SHOP_OWNED, key)) return isLegacyPace() || atDay >= paceDay(key) || SHOP_OWNED[key]();
    const gate = FEATURE_GATES.find((g) => g.key === key);
    if (!gate || atDay >= gate.day || !isFreshUnlock(key)) return true;
    if (key === 'rnd' && profile.unlockedSignatures?.length) return true;
    if (key === 'shop' && (profile.ownedLiquids.some(id => !LIQUIDS[id].defaultOwned) ||
        Object.values(SHOP_OWNED).some(owned => owned()))) return true;
    if (key === 'journal' && (
        journey.unlocked(profile) ||
        Object.keys(profile.tales?.records || {}).length > 0 ||
        (profile.journey?.stamps || 0) > 0 || !!profile.journey?.active || (profile.journey?.label || 0) > 0 ||
        Object.keys(workshop?.series || {}).some(k => (profile.workshop?.[k]?.done?.length || 0) > 0) ||
        Object.values(profile.projects?.items || {}).some(it => (it?.stage || 0) > 0) ||
        !!profile.graduation?.graduated)) return true;
    if (key === 'endless' && profile.bestEndless > 0) return true;
    if (key === 'challenges' && challenges && challenges.totalStars(profile.challenges) > 0) return true;
    return false;
  }
  function isRealQuestAllowed(id) {
    if (isLegacyPace()) return true;
    const day = profile?.day || 1;
    if (id === 'real_vip') return day >= paceDay('vip');
    if (id === 'real_special') return day >= paceDay('custom');
    return true;
  }
  window.BaristaPace = { onSale: (id) => onSale(id), isOpen: (key) => isFeatureOpen(key), dailyOpen: isDailyTabOpen, day: paceDay, questOk: isRealQuestAllowed };
  function requireFeature(key) {
    if (isFeatureOpen(key)) return true;
    const gate = FEATURE_GATES.find(g => g.key === key);
    popFeedback(t('play.locked', { name: t('gate.' + gate.key), n: fmt(gate.day) }));
    return false;
  }
  const FEATURE_BUTTONS = {
    shop: ['btnShop'], practice: ['btnPractice'],
    journal: ['btnStartJournal', 'btnQuestJournal'],
    endless: ['btnStartEndless', 'btnEndless'], challenges: ['btnStartChallenges']
  };
  // Secondary modal buttons follow the unlock gate (hidden until open) without glow or mutating u_* flags.
  const GATE_VISIBILITY_BUTTONS = {
    shop: ['btnDayOpenShop', 'btnRestockOpenShop'],
    journal: ['btnDayJournal']
  };
  const PACE_MECHANICS = ['weather', 'custom', 'forecast', 'vip', 'snacks', 'marketing', 'mix', 'mystery', 'critic'];
  const SALE_ITEMS = { strawberry: () => profile.ownedLiquids.includes('strawberry'), mango: () => profile.ownedLiquids.includes('mango'),
    taro: () => profile.ownedLiquids.includes('taro'), soda: () => profile.ownedLiquids.includes('soda'),
    helper: () => getEquipLvl('helper') > 0, skins: () => profile.ownedSkins.length > 1, studio: () => !!profile.decorStudio?.owned?.length };
  // Everything that opens on the next day: modes, new kinds of guests, and shop items going on sale.
  function tomorrowItems(day) {
    const next = day + 1;
    const items = FEATURE_GATES.filter(g => g.day === next && !isFeatureOpen(g.key, day))
      .map(g => g.icon + ' ' + t('gate.' + g.key));
    Object.keys(SHOP_OWNED).filter(k => paceDay(k) === next && !isFeatureOpen(k, day))
      .forEach(k => items.push(t('pace.k.' + k)));
    PACE_MECHANICS.filter(k => paceDay(k) === next).forEach(k => items.push(t('pace.k.' + k)));
    Object.entries(SALE_ITEMS).forEach(([k, owned]) => {
      if (SALE[k].day === next && !owned() && !onSale(k, false, day)) items.push(t('pace.k.' + k));
    });
    if (next >= 5 && next % 5 === 0) items.push(t('pace.k.rush'));
    return items;
  }
  function tomorrowLabel(day) {
    const items = tomorrowItems(day);
    return items.length ? t('start.tomorrow', { items: items.join(' · ') }) : '';
  }
  function renderTomorrow(element, label, subNote = '') {
    element.hidden = !label && !subNote;
    element.replaceChildren();
    if (label) {
      // Keep the prefix with the first item and allow wrapping only after each dot.
      const parts = label.split(' · ');
      parts.forEach((part, i) => {
        const span = document.createElement('span');
        span.className = 'tomorrow-item';
        span.textContent = part + (i < parts.length - 1 ? ' ·' : '');
        if (i) element.append(' ');
        element.append(span);
      });
    }
    if (subNote) {
      const note = document.createElement('div');
      note.className = 'tomorrow-note';
      note.textContent = subNote;
      element.append(note);
    }
  }
  function applyFeatureGates() {
    for (const [key, ids] of Object.entries(FEATURE_BUTTONS)) {
      const open = isFeatureOpen(key);
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        // The HUD race button doubles as the exit button in practice, challenge and race modes.
        el.hidden = id === 'btnEndless' ? gameMode === 'career' : !open;
        el.classList.toggle('just-unlocked', id !== 'btnEndless' && open && isFreshUnlock(key));
      });
    }
    for (const [key, ids] of Object.entries(GATE_VISIBILITY_BUTTONS)) {
      const open = isFeatureOpen(key);
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.hidden = !open;
      });
    }
    const rndOpen = isFeatureOpen('rnd');
    const rndGlow = rndOpen && isFreshUnlock('rnd');
    const recipesBtn = document.getElementById('btnRecipes');
    if (recipesBtn) recipesBtn.classList.toggle('just-unlocked', rndGlow);
    const rndTab = document.querySelector('.shop-tab[data-book-tab="rnd"]');
    if (rndTab) {
      rndTab.hidden = !rndOpen;
      rndTab.classList.toggle('just-unlocked', rndGlow);
    }
    const dailyTab = document.querySelector('.shop-tab[data-quest-tab="daily"]');
    if (dailyTab) dailyTab.hidden = !isDailyTabOpen();
    const modes = document.getElementById('btnModes');
    const buttons = ['btnPractice', 'btnStartEndless', 'btnStartChallenges']
      .map(id => document.getElementById(id)).filter(button => !button.hidden);
    modes.hidden = !buttons.length;
    modes.classList.toggle('just-unlocked', buttons.some(b => b.classList.contains('just-unlocked')));
    renderTomorrow(document.getElementById('startLocked'), tomorrowLabel(profile.day));
  }
  function markUnlockSeen(key) {
    if (!isFeatureOpen(key) || !isFreshUnlock(key)) return;
    // Saved with the next regular save (practice and races must not write the save on their own).
    profile.tutorials['u_' + key] = true;
    applyFeatureGates();
  }

  function processEndOfDayExpiry(keepToppings = false) {
    ensureInventoryMaps();
    let expiredLiquidCups = 0;
    const expiredLiquidDetails = [];

    profile.ownedLiquids.forEach((liqId) => {
      const batches = profile.liquidBatches[liqId] || [];
      const kept = [];
      let lostHere = 0;
      batches.forEach((b) => {
        const nextDays = (b.daysLeft || 1) - 1;
        if (nextDays <= 0) {
          lostHere += b.amount;
        } else {
          kept.push({ amount: Math.round(b.amount * 100) / 100, daysLeft: nextDays });
        }
      });
      profile.liquidBatches[liqId] = kept;
      if (lostHere > 0.05) {
        expiredLiquidCups += lostHere;
        expiredLiquidDetails.push(t('stock.expired', { name: LIQUIDS[liqId].short, n: lostHere.toFixed(1) }));
      }
    });

    let expiredToppingCount = 0;
    const fridgeLv = getEquipLvl('fridge');
    const keepOvernight = [0, 0, 0, 1, 2, 3][fridgeLv] || 0;
    CUSTOM_TOPPING_IDS.forEach((tId) => {
      const left = getToppingStock(tId);
      if (!keepToppings && left > keepOvernight) {
        expiredToppingCount += (left - keepOvernight);
        profile.toppingStock[tId] = keepOvernight;
      }
    });

    let expiredSnackCount = 0;
    const keepSnackOvernight = fridgeLv >= 5 ? 1 : 0;
    SNACK_IDS.forEach((sId) => {
      const left = getSnackStock(sId);
      if (left > keepSnackOvernight) {
        expiredSnackCount += (left - keepSnackOvernight);
        profile.snackStock[sId] = keepSnackOvernight;
      }
    });

    return {
      expiredLiquidCups: Math.round(expiredLiquidCups * 10) / 10,
      expiredLiquidDetails,
      expiredToppingCount,
      expiredSnackCount
    };
  }

  function getMissingIngredientsForOrder() {
    return getOrderShortage().missing;
  }

  function getOrderShortage() {
    if (!isInventoryActive() || !order || !cup || order.serving) return { missing: [], shortOnLiquid: false };
    const missing = [];
    const needed = new Map();
    order.layers.forEach((req, idx) => {
      const actual = cup.layers[idx];
      const poured = actual?.liquid === req.liquid ? actual.amount : 0;
      needed.set(req.liquid, (needed.get(req.liquid) || 0) + Math.max(0, req.amount - poured));
    });
    let possibleFill = getTotalFill();
    for (const [id, amount] of needed) {
      const available = getLiquidStock(id);
      possibleFill += Math.min(amount, available);
      if (amount > available + 0.05 + 1e-8) missing.push(LIQUIDS[id].short);
    }
    const shortOnLiquid = possibleFill + 1e-8 < getMinServeFill();
    if (!shortOnLiquid) {
      missing.length = 0;
    } else if (!missing.length) {
      // Small shortages in multiple layers may add up to more than the 5% allowance.
      for (const [id, amount] of needed) {
        if (amount > getLiquidStock(id)) missing.push(LIQUIDS[id].short);
      }
    }

    order.toppings.forEach((tId) => {
      if (TOPPINGS[tId]?.unlimited) return;
      const alreadyInCup = (tId === 'boba' && cup.boba.length > 0)
        || (tId === 'cream' && cup.cream)
        || (tId === 'berry' && cup.berry)
        || (tId === 'citrus' && cup.citrus);
      if (!alreadyInCup && getToppingStock(tId) <= 0) {
        const name = TOPPINGS[tId]?.name || tId;
        if (!missing.includes(name)) missing.push(name);
      }
    });

    return { missing, shortOnLiquid };
  }

  function refreshDispenserStockBadges() {
    const active = isInventoryActive();
    document.querySelectorAll('.liquid-btn').forEach((btn) => {
      const id = btn.dataset.liquid;
      const tag = btn.querySelector('.stock-tag');
      const barFill = btn.querySelector('.stock-bar-fill');
      if (!active) {
        if (tag) { tag.textContent = '∞'; tag.className = 'stock-tag unlimited'; }
        if (barFill) { barFill.style.width = '100%'; barFill.className = 'stock-bar-fill'; }
        btn.classList.remove('out-of-stock');
        return;
      }
      const amt = getLiquidStock(id);
      const maxCap = getLiquidMaxStock();
      const pct = Math.max(0, Math.min(100, (amt / maxCap) * 100));
      const isEmpty = amt <= 1e-8;
      const isLow = !isEmpty && amt < 1.5;

      if (tag) {
        tag.textContent = isEmpty ? t('play.out') : fmt(amt, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
        tag.className = 'stock-tag' + (isEmpty ? ' empty' : isLow ? ' low' : '');
      }
      if (barFill) {
        barFill.style.width = `${pct}%`;
        barFill.className = 'stock-bar-fill' + (isEmpty ? ' empty' : isLow ? ' low' : '');
      }
      btn.classList.toggle('out-of-stock', isEmpty);
    });

    let unlocked;
    document.querySelectorAll('.top-btn').forEach((btn, i) => {
      const id = btn.dataset.top;
      const tag = btn.querySelector('.stock-tag');
      const unlimited = !active || TOPPINGS[id].unlimited;
      const count = unlimited ? Infinity : getToppingStock(id);
      let locked = false;
      if (count === 0 && !(profile.day >= paceDay('custom') && CUSTOM_TOPPING_IDS.includes(id))) {
        unlocked ??= getUnlockedRecipes();
        locked = !unlocked.some(r => r.toppings.includes(id));
      }
      if (locked || !KEY_TOPPINGS[i]) delete btn.dataset.kbd;
      else btn.dataset.kbd = KEY_TOPPINGS[i];
      const name = TOPPINGS[id].name;
      btn.title = t(locked ? 'tray.locked' : 'tray.tap', { name });
      btn.setAttribute('aria-label', locked ? btn.title : name);
      if (unlimited) {
        if (tag) { tag.textContent = '∞'; tag.className = 'stock-tag unlimited'; }
        btn.classList.remove('out-of-stock');
        return;
      }
      const isEmpty = count <= 0;
      const isLow = count === 1;
      const neededNow = !locked && !!order && !order.serving && order.toppings.includes(id);
      if (tag) {
        tag.textContent = isEmpty ? (neededNow ? t('play.out') : locked ? '🔒' : '0') : `×${fmt(count)}`;
        tag.className = 'stock-tag' + (isEmpty ? (neededNow ? ' empty' : ' idle') : isLow ? ' low' : '');
      }
      btn.classList.toggle('out-of-stock', isEmpty);
    });
  }

  function updateOutOfStockUI() {
    const btn = document.getElementById('btnOutOfStock');
    const tip = document.getElementById('oosTip');
    if (!btn || !tip) return;

    refreshDispenserStockBadges();
    const { missing, shortOnLiquid } = getOrderShortage();
    const show = missing.length > 0;
    btn.style.display = show ? 'flex' : 'none';

    tip.style.display = 'none';
    document.querySelector('.side-controls')?.classList.toggle('oos', show && shortOnLiquid);
    if (show) ensureInventoryMaps();
  }

  function refuseOutOfStockOrder() {
    if (!order || order.serving || !dayState?.active || !getMissingIngredientsForOrder().length) return;
    stopPouring();
    order.serving = true;
    document.getElementById('tutPointer').style.display = 'none';
    ensureInventoryMaps();
    profile.tutorials.outOfStock = true;
    updateServeButton();

    comboStreak = 0;
    updateComboUI();
    dayState.walkouts++;

    const exprImg = (order.customer.expressions && order.customer.expressions.angry) || order.customer.img;
    dayState.reviews.push({
      index: dayState.reviews.length + 1,
      custName: order.customer.name,
      custExprImg: exprImg,
      recipeName: order.recipe.name,
      stars: 0,
      comment: t('play.soldOut'),
      earned: 0,
      liquidScore: 0,
      iceScore: 0,
      toppingScore: 0,
      mysteryBonus: 0,
      loyalBonus: 0,
      isVip: !!order.isVip,
      isMystery: !!order.isMystery,
      walkout: true
    });

    saveProfile();
    setCustomerExpression('angry', true);
    document.getElementById('customerBox')?.classList.add('sad');
    window.BaristaAudio.playTrash();
    popFeedback(t('play.apology'));

    const mySeq = ++serveSeqId;
    setTimeout(() => {
      if (mySeq !== serveSeqId) return;
      window.BaristaAudio.playDoorExit();
      document.getElementById('customerBox')?.classList.add('leaving');
    }, 520);
    setTimeout(() => {
      if (mySeq !== serveSeqId) return;
      if (dayState && dayState.active) {
        dayState.index++;
        loadNextCustomer();
      }
    }, 1050);
  }

  function canMakeRecipe(recipe) {
    const available = recipe.layers.reduce((sum, l) =>
      sum + Math.min(l.amount, getLiquidStock(l.liquid)), 0);
    return available + 1e-8 >= getMinServeFill() &&
      recipe.toppings.every(id => getToppingStock(id) > 0);
  }

  function restockOffer(item, space) {
    const quantity = Math.min(item.packSize, Math.floor(Math.max(0, space) * 100 + 1e-8) / 100);
    const price = Math.ceil(quantity * item.restockPrice / item.packSize - 1e-8);
    return { quantity, price };
  }

  function getRestockStep(isLiquid) {
    return isLiquid ? 2 : 1;
  }

  function roundQty2(n) {
    return Math.round(Math.max(0, n) * 100) / 100;
  }

  function restockQtyPrice(item, qty) {
    if (!item || qty <= 1e-8) return 0;
    return Math.ceil(qty * item.restockPrice / item.packSize - 1e-8);
  }

  function restockStepOffer(item, space, isLiquid) {
    const step = getRestockStep(isLiquid);
    const quantity = Math.min(step, Math.floor(Math.max(0, space) * 100 + 1e-8) / 100);
    const price = restockQtyPrice(item, quantity);
    return { quantity, price, step };
  }

  function ensureRestockDraft(targetDay) {
    if (!restockDraft || restockDraft.day !== targetDay) {
      restockDraft = {
        day: targetDay,
        liquids: {},
        toppings: {},
        snacks: {},
        marketingId: pendingMarketingId || 'none'
      };
    }
    return restockDraft;
  }

  function clampRestockDraft(targetDay) {
    const draft = ensureRestockDraft(targetDay);
    const maxCap = getLiquidMaxStock();
    Object.keys(draft.liquids).forEach((id) => {
      if (!profile.ownedLiquids.includes(id) || !LIQUIDS[id]) {
        delete draft.liquids[id];
        return;
      }
      const space = Math.floor(Math.max(0, maxCap - getLiquidStock(id)) * 100 + 1e-8) / 100;
      const clamped = Math.min(space, roundQty2(draft.liquids[id] || 0));
      if (clamped <= 1e-8) delete draft.liquids[id];
      else draft.liquids[id] = clamped;
    });
    Object.keys(draft.toppings).forEach((id) => {
      const top = TOPPINGS[id];
      if (!top) { delete draft.toppings[id]; return; }
      const space = Math.max(0, (top.maxStock || 9) - getToppingStock(id));
      const clamped = Math.min(space, Math.max(0, Math.floor(draft.toppings[id] || 0)));
      if (clamped <= 0) delete draft.toppings[id];
      else draft.toppings[id] = clamped;
    });
    Object.keys(draft.snacks).forEach((id) => {
      const s = SNACKS[id];
      if (!s || targetDay < paceDay('snacks')) { delete draft.snacks[id]; return; }
      const space = Math.max(0, (s.maxStock || 6) - getSnackStock(id));
      const clamped = Math.min(space, Math.max(0, Math.floor(draft.snacks[id] || 0)));
      if (clamped <= 0) delete draft.snacks[id];
      else draft.snacks[id] = clamped;
    });
    if (targetDay < paceDay('marketing')) {
      draft.marketingId = pendingMarketingId || 'none';
    } else if (!MARKETING_PACKS.some((m) => m.id === draft.marketingId)) {
      draft.marketingId = pendingMarketingId || 'none';
    }
    return draft;
  }

  function getDraftLiquidQty(id) {
    return (restockDraft && restockDraft.liquids[id]) || 0;
  }

  function getDraftToppingQty(id) {
    return (restockDraft && restockDraft.toppings[id]) || 0;
  }

  function getDraftSnackQty(id) {
    return (restockDraft && restockDraft.snacks[id]) || 0;
  }

  function getEffectiveLiquidStock(id) {
    return getLiquidStock(id) + getDraftLiquidQty(id);
  }

  function getEffectiveToppingStock(id) {
    return getToppingStock(id) + getDraftToppingQty(id);
  }

  function canMakeRecipeWithDraft(recipe) {
    const available = recipe.layers.reduce((sum, l) =>
      sum + Math.min(l.amount, getEffectiveLiquidStock(l.liquid)), 0);
    return available + 1e-8 >= getMinServeFill() &&
      recipe.toppings.every(id => getEffectiveToppingStock(id) > 0);
  }

  function getRestockDraftSummary() {
    if (!restockDraft) {
      return { itemCost: 0, marketingDelta: 0, totalCost: 0, itemCount: 0, remainingCoins: profile.coins, overBudget: false, hasChanges: false };
    }
    let itemCost = 0;
    let itemCount = 0;
    Object.entries(restockDraft.liquids).forEach(([id, qty]) => {
      if (qty > 1e-8 && LIQUIDS[id]) {
        itemCost += restockQtyPrice(LIQUIDS[id], qty);
        itemCount++;
      }
    });
    Object.entries(restockDraft.toppings).forEach(([id, qty]) => {
      if (qty > 0 && TOPPINGS[id]) {
        itemCost += restockQtyPrice(TOPPINGS[id], qty);
        itemCount++;
      }
    });
    Object.entries(restockDraft.snacks).forEach(([id, qty]) => {
      if (qty > 0 && SNACKS[id]) {
        itemCost += restockQtyPrice(SNACKS[id], qty);
        itemCount++;
      }
    });
    const baseMkt = MARKETING_PACKS.find((m) => m.id === (pendingMarketingId || 'none')) || MARKETING_PACKS[0];
    const draftMkt = MARKETING_PACKS.find((m) => m.id === (restockDraft.marketingId || 'none')) || MARKETING_PACKS[0];
    const marketingDelta = draftMkt.price - baseMkt.price;
    const totalCost = itemCost + marketingDelta;
    const remainingCoins = profile.coins - totalCost;
    return {
      itemCost,
      marketingDelta,
      totalCost,
      itemCount,
      remainingCoins,
      overBudget: remainingCoins < 0,
      hasChanges: itemCount > 0 || draftMkt.id !== baseMkt.id
    };
  }

  function adjustDraftItem(kind, id, dir) {
    if (!pendingRestockDay || !profile.needsRestock) return;
    const draft = clampRestockDraft(pendingRestockDay);
    const isLiquid = kind === 'liquid';
    const item = isLiquid ? LIQUIDS[id] : kind === 'topping' ? TOPPINGS[id] : SNACKS[id];
    if (!item) return;
    const map = isLiquid ? draft.liquids : kind === 'topping' ? draft.toppings : draft.snacks;
    const curStock = isLiquid ? getLiquidStock(id) : kind === 'topping' ? getToppingStock(id) : getSnackStock(id);
    const maxCap = isLiquid ? getLiquidMaxStock() : (item.maxStock || (kind === 'topping' ? 9 : 6));
    const curDraft = map[id] || 0;
    const step = getRestockStep(isLiquid);

    if (dir > 0) {
      const spaceLeft = Math.floor(Math.max(0, maxCap - curStock - curDraft) * 100 + 1e-8) / 100;
      const addQty = Math.min(step, spaceLeft);
      if (addQty <= 1e-8) return;
      const nextQty = roundQty2(curDraft + addQty);
      const deltaCost = restockQtyPrice(item, nextQty) - restockQtyPrice(item, curDraft);
      const summary = getRestockDraftSummary();
      if (summary.remainingCoins < deltaCost) return;
      map[id] = nextQty;
      if (kind === 'snack' && window.CoachGuide) window.CoachGuide.dismissCoach('snacks');
    } else {
      if (curDraft <= 1e-8) return;
      let nextQty = 0;
      if (isLiquid) {
        const rem = roundQty2(curDraft % step);
        nextQty = rem > 1e-8 ? roundQty2(curDraft - rem) : Math.max(0, roundQty2(curDraft - step));
      } else {
        nextQty = Math.max(0, Math.floor(curDraft) - step);
      }
      if (nextQty <= 1e-8) delete map[id];
      else map[id] = nextQty;
    }
    window.BaristaAudio.playPop();
    openRestockModal(pendingRestockDay, { preserveScroll: true });
  }

  function resetRestockDraft() {
    if (!pendingRestockDay || !restockDraft) return;
    restockDraft = {
      day: pendingRestockDay,
      liquids: {},
      toppings: {},
      snacks: {},
      marketingId: pendingMarketingId || 'none'
    };
    window.BaristaAudio.playPop();
    openRestockModal(pendingRestockDay, { preserveScroll: true });
  }

  function commitRestockDraft(targetDay) {
    ensureInventoryMaps();
    const draft = clampRestockDraft(targetDay);
    const summary = getRestockDraftSummary();
    if (summary.overBudget) {
      window.BaristaAudio.playTrash();
      popFeedback(t('stock.cartOver', { over: Math.abs(summary.remainingCoins) }));
      return false;
    }
    if (!getUnlockedRecipes().some(canMakeRecipeWithDraft)) {
      window.BaristaAudio.playTrash();
      popFeedback(t('stock.blocked'));
      return false;
    }
    const shelfDays = getLiquidShelfLifeDays();
    Object.entries(draft.liquids).forEach(([liqId, qty]) => {
      if (qty > 1e-8) addLiquidBatch(liqId, qty, shelfDays);
    });
    Object.entries(draft.toppings).forEach(([tId, qty]) => {
      if (qty > 0) addToppingStock(tId, qty);
    });
    Object.entries(draft.snacks).forEach(([sId, qty]) => {
      if (qty > 0) addSnackStock(sId, qty);
    });
    if (draft.marketingId && draft.marketingId !== pendingMarketingId) {
      pendingMarketingId = draft.marketingId;
    }
    if (summary.totalCost !== 0) {
      addCoins(-summary.totalCost);
      pendingRestockCost += summary.totalCost;
    }
    restockDraft = null;
    return true;
  }

  // A private random stream keeps the estimate repeatable without rolling live orders.
  function forecastStock(day, marketingId, includeDraft = false) {
    let seed = day + 1009;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const ids = [...profile.ownedLiquids, ...CUSTOM_TOPPING_IDS];
    const samples = Object.fromEntries(ids.map(id => [id, []]));
    const traffic = [];
    for (let i = 0; i < 96; i++) {
      const totals = Object.fromEntries(ids.map(id => [id, 0]));
      const { queue } = buildDayQueue(day, profile.nextWeather, marketingId, profile.hotTrendDays > 0, random);
      traffic.push(queue.length);
      for (const item of queue) {
        for (const layer of item.layers) totals[layer.liquid] += layer.amount;
        for (const id of item.toppings) totals[id]++;
      }
      for (const id of ids) samples[id].push(totals[id]);
    }
    // The middle half of samples gives a typical range, not a guarantee.
    const rows = ids.map(id => {
      const counts = samples[id].sort((a,b) => a-b);
      const liquid = !!LIQUIDS[id];
      const item = LIQUIDS[id] || TOPPINGS[id];
      const stock = liquid
        ? (includeDraft ? getEffectiveLiquidStock(id) : getLiquidStock(id))
        : (includeDraft ? getEffectiveToppingStock(id) : getToppingStock(id));
      const capacity = liquid ? getLiquidMaxStock() : item.maxStock;
      const mean = counts.reduce((sum,n) => sum+n, 0) / counts.length;
      return { id, item, liquid, stock, capacity, low:counts[24], high:counts[72], mean };
    });
    const canMake = includeDraft ? canMakeRecipeWithDraft : canMakeRecipe;
    return { day, rows, min: Math.min(...traffic), max: Math.max(...traffic),
      needsCoffee: !getUnlockedRecipes().some(canMake) };
  }

  function planStock(forecast, budget) {
    let spent = 0;
    const rows = forecast.rows.map(row => ({ ...row, buy:0, cost:0 }));
    // Secure a sellable drink first, then prioritize likely shortages over optional extras.
    const ranked = rows.slice().sort((a,b) => {
      const priority = row => forecast.needsCoffee && row.id === 'coffee' ? Infinity :
        (row.mean - row.stock) / row.item.restockPrice;
      return priority(b) - priority(a);
    });
    for (const row of ranked) {
      const basic = row.id === 'coffee' && forecast.needsCoffee;
      const target = Math.max(basic ? 1 : 0, row.high);
      while (row.stock + row.buy + 1e-8 < target) {
        const offer = restockStepOffer(row.item, row.capacity - row.stock - row.buy, row.liquid);
        if (!offer.quantity) break;
        const nextBuy = roundQty2(row.buy + offer.quantity);
        const deltaCost = restockQtyPrice(row.item, nextBuy) - row.cost;
        if (spent + deltaCost > budget) break;
        row.buy = nextBuy;
        row.cost += deltaCost;
        spent += deltaCost;
      }
      if (basic && !row.buy) break;
    }
    return { rows, spent };
  }

  let forecastPreview = null;
  function showForecast() {
    if (!pendingRestockDay || !profile.needsRestock || pendingRestockDay < paceDay('forecast')) return;
    const draft = clampRestockDraft(pendingRestockDay);
    const summary = getRestockDraftSummary();
    const availCoins = Math.max(0, summary.remainingCoins);
    forecastPreview = forecastStock(pendingRestockDay, draft.marketingId, true);
    const {min, max} = forecastPreview;
    const slider = document.getElementById('stockBudget');
    slider.max = Math.min(availCoins, planStock(forecastPreview, Infinity).spent);
    slider.value = slider.max;
    document.getElementById('forecastRange').textContent =
      t('plan.summary', { range: min === max ? min : min + '–' + max, coins: availCoins });
    renderPlan();
    closeAllModals();
    document.getElementById('planItems').scrollTop = 0;
    document.getElementById('forecastModal').classList.add('open');
    if (window.CoachGuide) {
      window.CoachGuide.syncCoach('forecast', { targetDay: pendingRestockDay });
    }
  }

  function renderPlan() {
    if (!forecastPreview) return;
    const summary = getRestockDraftSummary();
    const availCoins = Math.max(0, summary.remainingCoins);
    const budget = Number(document.getElementById('stockBudget').value);
    document.getElementById('stockLimit').textContent = budget + ' 🪙';
    const plan = planStock(forecastPreview, budget);
    const fmt = n => String(Number(n.toFixed(1)));
    document.getElementById('planItems').innerHTML = plan.rows.map(row => {
      const { item, stock, low, high, buy, cost } = row;
      const need = stock + buy + 1e-8 < high;
      return `<div class="plan-grid"><span>${item.icon} ${item.short || item.name}${need ? `<small>${t('plan.low')}</small>` : ''}</span>
        <span>${fmt(stock)}</span><span>${low === high ? fmt(low) : fmt(low)+'–'+fmt(high)}</span>
        <strong>${buy ? '+' + fmt(buy) + '<small>' + cost + ' 🪙</small>' : '—'}</strong></div>`;
    }).join('');
    document.getElementById('planNote').textContent =
      t('plan.note');
    const button = document.getElementById('btnBuyPlan');
    button.disabled = !plan.spent;
    button.textContent = plan.spent ? t('plan.buy', { n: plan.spent }) : t('plan.none');
    document.getElementById('planTotal').textContent = plan.spent
      ? t('plan.balance', { n: availCoins - plan.spent })
      : (planStock(forecastPreview, Infinity).spent ? t('plan.raise') : t('plan.enough'));
  }

  function buyPlan() {
    if (!forecastPreview || !profile.needsRestock || forecastPreview.day !== pendingRestockDay) return;
    const summary = getRestockDraftSummary();
    const availCoins = Math.max(0, summary.remainingCoins);
    const budget = Math.min(availCoins, Number(document.getElementById('stockBudget').value));
    const {rows, spent} = planStock(forecastPreview, budget);
    if (!spent || !Number.isFinite(budget) || spent > budget) return;
    for (const row of rows) {
      const stock = row.liquid ? getEffectiveLiquidStock(row.id) : getEffectiveToppingStock(row.id);
      if (Math.abs(stock - row.stock) > 1e-6 || (row.buy && stock + row.buy > row.capacity + 1e-8)) return showForecast();
    }
    forecastPreview = null;
    if (window.CoachGuide) {
      window.CoachGuide.dismissCoach('quick_restock');
      window.CoachGuide.dismissCoach('budget_slider');
    }
    applyStockPlanToDraft(rows);
  }

  function applyStockPlanToDraft(rows, preserveScroll = false) {
    if (!pendingRestockDay) return;
    const draft = clampRestockDraft(pendingRestockDay);
    for (const row of rows) {
      if (!row.buy) continue;
      if (row.liquid) {
        draft.liquids[row.id] = roundQty2((draft.liquids[row.id] || 0) + row.buy);
      } else {
        draft.toppings[row.id] = Math.round((draft.toppings[row.id] || 0) + row.buy);
      }
    }
    clampRestockDraft(pendingRestockDay);
    window.BaristaAudio.playPerfect();
    openRestockModal(pendingRestockDay, { preserveScroll });
  }

  // One-tap restock on the main restock screen: fills the draft cart from the forecast plan
  // so the player can review and tweak with - / + before opening the shop.
  function createQuickRestockCard(targetDay, compact = false) {
    const draft = clampRestockDraft(targetDay);
    const summary = getRestockDraftSummary();
    const availCoins = Math.max(0, summary.remainingCoins);
    const forecast = forecastStock(targetDay, draft.marketingId, true);
    const coffeeStepPrice = restockStepOffer(LIQUIDS.coffee, getLiquidMaxStock() - getEffectiveLiquidStock('coffee'), true).price || 7;
    const reserve = Math.min(availCoins, getDailyRent(targetDay));
    const budget = Math.max(availCoins - reserve, Math.min(availCoins, coffeeStepPrice));
    const plan = planStock(forecast, budget);
    const card = document.createElement('div');
    card.className = 'quick-restock';
    if (summary.overBudget) {
      card.hidden = true;
      return card;
    }
    const range = forecast.min === forecast.max ? forecast.min : `${forecast.min}–${forecast.max}`;
    if (!plan.spent) {
      const needMore = planStock(forecast, Infinity).spent > 0;
      if (needMore && availCoins <= 0) {
        card.hidden = true;
        return card;
      }
      card.innerHTML = `<div class="quick-restock-note">${needMore
        ? t('plan.short')
        : t('plan.ready', { range })}</div>`;
      return card;
    }
    const items = plan.rows.filter((r) => r.buy).map((r) => r.item.icon).join(' ');
    const noteHtml = compact
      ? `<span class="nowrap">${t('plan.guests', { range })}</span> · <span class="nowrap">${t('plan.left', { n: availCoins - plan.spent })}</span>`
      : `${items} · <span class="nowrap">${t('plan.guests', { range })}</span> · <span class="nowrap">${t('plan.left', { n: availCoins - plan.spent })}</span>${reserve > 0 && availCoins - plan.spent >= reserve ? ` <span class="nowrap">${t('plan.rent', { n: reserve })}</span>` : ''}`;
    card.innerHTML = `
      <button class="quick-restock-btn" id="btnQuickRestock">${t('plan.quick', { n: plan.spent })}</button>
      <div class="quick-restock-note">${noteHtml}</div>`;
    card.querySelector('button').onclick = () => {
      if (pendingRestockDay !== targetDay) return;
      const curSummary = getRestockDraftSummary();
      const curAvail = Math.max(0, curSummary.remainingCoins);
      const curReserve = Math.min(curAvail, getDailyRent(targetDay));
      const curBudget = Math.max(curAvail - curReserve, Math.min(curAvail, coffeeStepPrice));
      const fresh = planStock(forecastStock(targetDay, draft.marketingId, true), curBudget);
      if (!fresh.spent || fresh.spent > curAvail) return;
      if (window.CoachGuide) window.CoachGuide.dismissCoach('quick_restock');
      applyStockPlanToDraft(fresh.rows, true);
    };
    return card;
  }

  function buildStepperControl({ kind, id, name, draftQty, maxSpaceLeft, item, isLiquid, remainingCoins }) {
    const fmtNum = (n) => String(Number(n.toFixed(1)));
    const wrap = document.createElement('div');
    wrap.className = 'restock-stepper-wrap';

    const stepper = document.createElement('div');
    stepper.className = 'restock-stepper';

    const minusBtn = document.createElement('button');
    minusBtn.type = 'button';
    minusBtn.className = 'stepper-btn minus';
    minusBtn.textContent = '−';
    minusBtn.dataset.restockKind = kind;
    minusBtn.dataset.restockId = id;
    minusBtn.dataset.restockDir = '-1';
    minusBtn.setAttribute('aria-label', t('stock.subLabel', { name }));
    minusBtn.disabled = draftQty <= 1e-8;
    minusBtn.onclick = () => adjustDraftItem(kind, id, -1);

    const val = document.createElement('span');
    val.className = 'stepper-val' + (draftQty > 1e-8 ? ' active' : '');
    val.textContent = draftQty > 1e-8
      ? (isLiquid ? t('stock.cupsVal', { qty: fmtNum(draftQty) }) : t('stock.qtyVal', { qty: fmtNum(draftQty) }))
      : '0';

    const stepOffer = restockStepOffer(item, maxSpaceLeft, isLiquid);
    const isFull = stepOffer.quantity <= 1e-8;
    const nextQty = roundQty2(draftQty + stepOffer.quantity);
    const nextDeltaCost = isFull ? 0 : (restockQtyPrice(item, nextQty) - restockQtyPrice(item, draftQty));

    const plusBtn = document.createElement('button');
    plusBtn.type = 'button';
    plusBtn.className = 'stepper-btn plus';
    plusBtn.textContent = '+';
    plusBtn.dataset.restockKind = kind;
    plusBtn.dataset.restockId = id;
    plusBtn.dataset.restockDir = '1';
    plusBtn.setAttribute('aria-label', t('stock.addLabel', { name }));
    plusBtn.disabled = isFull || remainingCoins < nextDeltaCost;
    plusBtn.onclick = () => adjustDraftItem(kind, id, 1);

    stepper.append(minusBtn, val, plusBtn);

    const priceEl = document.createElement('div');
    const lineCost = restockQtyPrice(item, draftQty);
    if (draftQty > 1e-8) {
      priceEl.className = 'stepper-price active';
      priceEl.textContent = t('stock.costLine', { price: lineCost });
    } else if (isFull) {
      priceEl.className = 'stepper-price full';
      priceEl.textContent = t('stock.full');
    } else {
      priceEl.className = 'stepper-price';
      priceEl.textContent = isLiquid
        ? t('stock.stepCups', { qty: fmtNum(stepOffer.quantity), price: nextDeltaCost })
        : t('stock.stepEach', { qty: fmtNum(stepOffer.quantity), price: nextDeltaCost });
    }

    wrap.append(stepper, priceEl);
    return wrap;
  }

  function setHelpOpen(btn, open) {
    const box = btn && document.getElementById(btn.getAttribute('aria-controls'));
    if (!box) return;
    box.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (window.CoachGuide?.positionCoach) window.CoachGuide.positionCoach();
  }
  window.BaristaHelp = { setOpen: setHelpOpen };

  function openRestockModal(targetDay, opts = {}) {
    const restockBox = document.querySelector('#restockModal .modal-box');
    const prevScroll = opts.preserveScroll && restockBox ? restockBox.scrollTop : 0;
    forecastPreview = null;
    ensureInventoryMaps();
    pendingRestockDay = targetDay;
    const draft = clampRestockDraft(targetDay);
    const summary = getRestockDraftSummary();

    const forecastBtn = document.getElementById('btnForecast');
    forecastBtn.textContent = t('plan.details');
    forecastBtn.hidden = targetDay < paceDay('forecast');
    const restockShopBtn = document.getElementById('btnRestockOpenShop');
    if (restockShopBtn) {
      const shopOpen = isFeatureOpen('shop', targetDay);
      restockShopBtn.hidden = !shopOpen;
      restockShopBtn.classList.toggle('just-unlocked', shopOpen && isFreshUnlock('shop'));
    }
    closeAllModals();

    const isRush = targetDay >= 5 && targetDay % 5 === 0;
    const w = WEATHERS[profile.nextWeather] || WEATHERS.sunny;
    const hasTrend = (profile.hotTrendDays || 0) > 0;
    document.getElementById('restockTitle').textContent = t('stock.morning', { n: targetDay });

    const fc = document.getElementById('restockForecast');
    fc.className = 'restock-forecast' + (isRush || hasTrend ? ' rush' : '');
    const weatherLine = targetDay < paceDay('weather') ? '' : `${w.icon} <b>${w.name}</b> · ${w.desc}`;
    const trendLine = hasTrend ? `<br>🔥 <b>${t('stock.trend')}</b>` : '';
    if (isRush) {
      fc.innerHTML = (!profile.tutorials.rushDay
        ? t('stock.firstRush')
        : t('stock.rush', { n: targetDay }))
        + weatherLine + trendLine;
    } else {
      fc.innerHTML = (weatherLine || !trendLine ? weatherLine + trendLine : trendLine.slice(4));
    }
    fc.style.display = fc.innerHTML ? '' : 'none';

    // p18/gd23: compact restock runs through Day 5 for v2 profiles; rules sit behind ?.
    const compact = !isLegacyPace() && targetDay >= 2 && targetDay <= 5;
    setHelpOpen(document.getElementById('btnRestockHelp'), false);

    document.getElementById('restockCoins').textContent = profile.coins;
    const walletBar = document.getElementById('restockWalletBar');
    if (walletBar) walletBar.classList.toggle('over-budget', summary.overBudget);
    const spentTag = document.getElementById('restockSpentTag');
    spentTag.classList.toggle('has-cart', summary.totalCost > 0 && !summary.overBudget);
    if (summary.totalCost > 0) {
      spentTag.textContent = t('stock.cart', { n: summary.totalCost, left: summary.remainingCoins });
    } else if (pendingRestockCost > 0) {
      spentTag.textContent = t('stock.cost', { n: pendingRestockCost });
    } else {
      spentTag.textContent = t('stock.cartEmpty');
    }
    const resetBtn = document.getElementById('btnResetRestockDraft');
    if (resetBtn) {
      resetBtn.hidden = !summary.hasChanges;
      resetBtn.textContent = t('stock.reset');
    }
    const overEl = document.getElementById('restockOverBudget');
    if (overEl) {
      overEl.hidden = !summary.overBudget;
      if (summary.overBudget) {
        overEl.textContent = t('stock.cartOver', { over: Math.abs(summary.remainingCoins) });
      }
    }

    // Always leave a route to a basic coffee, even with unusable mixed stock.
    const coffeeMinPrice = restockStepOffer(LIQUIDS.coffee, getLiquidMaxStock() - getLiquidStock('coffee'), true).price || 7;
    const bailoutEl = document.getElementById('restockBailout');
    if (!getUnlockedRecipes().some(canMakeRecipe) && profile.coins < coffeeMinPrice) {
      bailoutEl.style.display = 'block';
      bailoutEl.innerHTML = `
        <div>${t('stock.emergency')}</div>
        <button id="btnClaimBailout">${t('stock.free')}</button>
      `;
      document.getElementById('btnClaimBailout').onclick = () => {
        if (getUnlockedRecipes().some(canMakeRecipe) || profile.coins >= coffeeMinPrice) return;
        addLiquidBatch('coffee', 3, 1);
        addLiquidBatch('milk', 3, 1);
        saveProfile();
        window.BaristaAudio.playPerfect();
        popFeedback(t('stock.received'));
        openRestockModal(targetDay, { preserveScroll: true });
      };
    } else {
      bailoutEl.style.display = 'none';
    }

    const listRoot = document.getElementById('restockList');
    const keepManualOpen = opts.preserveScroll && listRoot.querySelector('details')?.open;
    listRoot.replaceChildren();

    // Show quick Machine Maintenance box if durability < 70%
    const maintBox = document.getElementById('restockMaintBox');
    if (maintBox) {
      maintBox.innerHTML = '';
      if (getMachineDurability() < 70) {
        maintBox.style.display = 'block';
        maintBox.appendChild(createMaintenanceCardHTML(() => openRestockModal(targetDay, { preserveScroll: true })));
      } else {
        maintBox.style.display = 'none';
      }
    }

    const openButton = document.getElementById('btnConfirmOpenDay');
    const quick = createQuickRestockCard(targetDay, compact);
    restockBox.classList.toggle('compact-restock', compact);
    restockBox.querySelector(':scope > .quick-restock')?.remove();
    let list = listRoot;
    if (compact) {
      fc.before(quick, openButton);
      const manual = document.createElement('details');
      manual.open = !!keepManualOpen;
      const label = document.createElement('summary');
      label.textContent = t('stock.manual');
      list = document.createElement('div');
      list.className = 'restock-manual-items';
      manual.append(label, list);
      listRoot.appendChild(manual);
    } else {
      listRoot.after(openButton);
      listRoot.appendChild(quick);
    }

    const lockedMessages = [];

    // Section 0: Morning Marketing Campaign (drafted; charged only when opening the day)
    const cheapestPack = Math.min(...MARKETING_PACKS.filter((m) => m.price > 0).map((m) => m.price));
    const marketingOpen = targetDay >= paceDay('marketing');
    const showMarketing = marketingOpen && (draft.marketingId !== 'none' || profile.coins >= cheapestPack);
    if (!marketingOpen) {
      lockedMessages.push(t('pace.adsFrom', { n: paceDay('marketing') }));
    } else {
      const mktHdr = document.createElement('div');
      mktHdr.className = 'restock-section-hdr';
      mktHdr.textContent = showMarketing ? t('stock.ads') : t('stock.adsAt', { n: cheapestPack });
      list.appendChild(mktHdr);

      if (showMarketing) {
        const mktGrid = document.createElement('div');
        mktGrid.className = 'marketing-grid';
        const curMkt = MARKETING_PACKS.find((m) => m.id === draft.marketingId) || MARKETING_PACKS[0];
        MARKETING_PACKS.forEach((pack) => {
          const isActive = pack.id === draft.marketingId;
          const netDelta = pack.price - curMkt.price;
          const canSelect = isActive || summary.remainingCoins >= netDelta;
          const btn = document.createElement('button');
          btn.className = 'mkt-card' + (isActive ? ' active' : '');
          btn.disabled = !canSelect;
          btn.innerHTML = `
            <div class="mkt-title">${pack.icon} ${pack.name} ${pack.price > 0 ? `<span class="nowrap">(${pack.price}🪙)</span>` : ''}</div>
            <div class="mkt-desc">${pack.desc}</div>
          `;
          btn.onclick = () => {
            if (!btn.isConnected || isActive || !canSelect) return;
            draft.marketingId = pack.id;
            if (window.CoachGuide) window.CoachGuide.dismissCoach('marketing');
            window.BaristaAudio.playPop();
            openRestockModal(targetDay, { preserveScroll: true });
          };
          mktGrid.appendChild(btn);
        });
        list.appendChild(mktGrid);
      }
    }

    const fmtNum = (n) => String(Number(n.toFixed(1)));

    // Section 1: Liquids (FIFO, HSD scales with Fridge; step 2 cups)
    const shelfDays = getLiquidShelfLifeDays();
    const maxCap = getLiquidMaxStock();
    const liqHdr = document.createElement('div');
    liqHdr.className = 'restock-section-hdr';
    liqHdr.textContent = t('stock.liquids', { n: shelfDays });
    list.appendChild(liqHdr);

    profile.ownedLiquids.forEach((liqId) => {
      const l = LIQUIDS[liqId];
      if (!l) return;
      const cur = getLiquidStock(liqId);
      const draftQty = getDraftLiquidQty(liqId);
      const eff = cur + draftQty;
      const minD = getLiquidMinDaysLeft(liqId);
      const basePct = Math.min(100, (cur / maxCap) * 100);
      const draftPct = Math.min(100 - basePct, (draftQty / maxCap) * 100);
      const isEmpty = eff <= 1e-8;
      const isLow = !isEmpty && eff < 2.0;

      let hsdPill = '';
      if (isEmpty) {
        hsdPill = `<span class="restock-hsd-pill empty">${t('stock.soldOut')}</span>`;
      } else if (minD === 1) {
        hsdPill = `<span class="restock-hsd-pill warn">${t('stock.last')}</span>`;
      } else if (minD > 1 && minD < shelfDays) {
        hsdPill = `<span class="restock-hsd-pill">${t('stock.days', { n: minD })}</span>`;
      }

      const row = document.createElement('div');
      row.className = 'restock-item' + (draftQty > 1e-8 ? ' in-cart' : isEmpty ? ' empty-warn' : isLow ? ' low-warn' : '');
      const addBadge = draftQty > 1e-8 ? ` <span class="restock-draft-add">+${fmtNum(draftQty)}</span>` : '';
      row.innerHTML = `
        <div class="shop-ico">${l.icon}</div>
        <div class="restock-meta">
          <div class="restock-name-row">
            <span>${l.name}</span>
            ${hsdPill}
          </div>
          <div class="restock-sub">${t('stock.cups', { qty: cur.toFixed(1) + addBadge, max: maxCap })}</div>
          <div class="restock-bar">
            <div class="restock-bar-inner ${cur <= 1e-8 ? 'empty' : cur < 2.0 ? 'low' : ''}" style="width:${basePct.toFixed(1)}%"></div>
            ${draftQty > 1e-8 ? `<div class="restock-bar-draft" style="width:${draftPct.toFixed(1)}%"></div>` : ''}
          </div>
        </div>
      `;

      row.appendChild(buildStepperControl({
        kind: 'liquid',
        id: liqId,
        name: l.name,
        draftQty,
        maxSpaceLeft: Math.max(0, maxCap - eff),
        item: l,
        isLiquid: true,
        remainingCoins: summary.remainingCoins
      }));
      list.appendChild(row);
    });

    // Section 2: Toppings (HSD 1 day — expires tonight; step 1 portion)
    const topHdr = document.createElement('div');
    topHdr.className = 'restock-section-hdr';
    topHdr.textContent = t('stock.tops');
    list.appendChild(topHdr);

    CUSTOM_TOPPING_IDS.forEach((tId) => {
      const top = TOPPINGS[tId];
      if (!top) return;
      const cur = getToppingStock(tId);
      const draftQty = getDraftToppingQty(tId);
      const eff = cur + draftQty;
      const topCap = top.maxStock || 9;
      const basePct = Math.min(100, (cur / topCap) * 100);
      const draftPct = Math.min(100 - basePct, (draftQty / topCap) * 100);
      const isEmpty = eff <= 0;

      const row = document.createElement('div');
      row.className = 'restock-item' + (draftQty > 0 ? ' in-cart' : isEmpty ? ' empty-warn' : '');
      const addBadge = draftQty > 0 ? ` <span class="restock-draft-add">+${draftQty}</span>` : '';
      row.innerHTML = `
        <div class="shop-ico">${top.icon}</div>
        <div class="restock-meta">
          <div class="restock-name-row">
            <span>${top.name}</span>
            ${isEmpty ? `<span class="restock-hsd-pill empty">${t('stock.noTop')}</span>` : ''}
          </div>
          <div class="restock-sub">${t('stock.portions', { cur: String(cur) + addBadge, max: topCap })}</div>
          <div class="restock-bar">
            <div class="restock-bar-inner ${cur <= 0 ? 'empty' : cur <= 2 ? 'low' : ''}" style="width:${basePct.toFixed(1)}%"></div>
            ${draftQty > 0 ? `<div class="restock-bar-draft" style="width:${draftPct.toFixed(1)}%"></div>` : ''}
          </div>
        </div>
      `;

      row.appendChild(buildStepperControl({
        kind: 'topping',
        id: tId,
        name: top.name,
        draftQty,
        maxSpaceLeft: Math.max(0, topCap - eff),
        item: top,
        isLiquid: false,
        remainingCoins: summary.remainingCoins
      }));
      list.appendChild(row);
    });

    // Section 3: Side Snacks (HSD 1 day — combo upsell; step 1 pastry)
    const snacksOpen = targetDay >= paceDay('snacks');
    if (!snacksOpen) {
      lockedMessages.push(t('pace.snacksFrom', { n: paceDay('snacks') }));
    } else {
      const snackHdr = document.createElement('div');
      snackHdr.className = 'restock-section-hdr restock-snacks-hdr';
      snackHdr.textContent = t('stock.pastries');
      list.appendChild(snackHdr);

      SNACK_IDS.forEach((sId) => {
        const s = SNACKS[sId];
        const cur = getSnackStock(sId);
        const draftQty = getDraftSnackQty(sId);
        const eff = cur + draftQty;
        const snackCap = s.maxStock || 6;
        const basePct = Math.min(100, (cur / snackCap) * 100);
        const draftPct = Math.min(100 - basePct, (draftQty / snackCap) * 100);

        const row = document.createElement('div');
        row.className = 'restock-item' + (draftQty > 0 ? ' in-cart' : '');
        const addBadge = draftQty > 0 ? ` <span class="restock-draft-add">+${draftQty}</span>` : '';
        row.innerHTML = `
          <div class="shop-ico">${s.icon}</div>
          <div class="restock-meta">
            <div class="restock-name-row">
              <span>${s.name}</span>
              <span class="restock-hsd-pill">${t('stock.sell', { n: snackSellPrice(s.id) })}</span>
            </div>
            <div class="restock-sub">${t('stock.case', { cur: String(cur) + addBadge, max: snackCap })}</div>
            <div class="restock-bar">
              <div class="restock-bar-inner" style="width:${basePct.toFixed(1)}%"></div>
              ${draftQty > 0 ? `<div class="restock-bar-draft" style="width:${draftPct.toFixed(1)}%"></div>` : ''}
            </div>
          </div>
        `;
        row.appendChild(buildStepperControl({
          kind: 'snack',
          id: sId,
          name: s.name,
          draftQty,
          maxSpaceLeft: Math.max(0, snackCap - eff),
          item: s,
          isLiquid: false,
          remainingCoins: summary.remainingCoins
        }));
        list.appendChild(row);
      });
    }

    if (!compact && lockedMessages.length > 0) {
      const note = document.createElement('div');
      note.className = 'restock-locked-note';
      note.textContent = lockedMessages.join('  •  ');
      list.appendChild(note);
    }

    const canMakeAny = getUnlockedRecipes().some(canMakeRecipeWithDraft);
    openButton.disabled = summary.overBudget || !canMakeAny;
    if (summary.overBudget) {
      openButton.textContent = t('stock.overBudgetBtn', { over: Math.abs(summary.remainingCoins) });
    } else if (!canMakeAny) {
      openButton.textContent = profile.coins < coffeeMinPrice ? t('stock.claim') : t('stock.need');
    } else {
      openButton.textContent = summary.totalCost > 0
        ? t('stock.openDayCost', { n: targetDay, cost: summary.totalCost })
        : t('stock.openDay', { n: targetDay });
    }
    document.getElementById('restockModal').classList.add('open');
    if (restockBox) restockBox.scrollTop = opts.preserveScroll ? prevScroll : 0;
    if (window.CoachGuide) {
      window.CoachGuide.syncCoach('restock', {
        targetDay,
        forecastDay: paceDay('forecast'),
        snacksDay: paceDay('snacks'),
        marketingDay: paceDay('marketing')
      });
    }
  }

  function getTipMultiplier() {
    let mult = 1.0;
    if (hasDecor('plant')) mult += 0.10;
    if (hasDecor('lights')) mult += 0.12;
    if (hasDecor('espresso')) mult += 0.15;
    if (hasDecor('pastry')) mult += 0.20;
    if (gameMode === 'career') {
      mult += (getActiveWeather().tipBonus || 0) + (getActiveMarketing().tipBonus || 0);
    }
    const skin = getEquippedSkin();
    if (skin && skin.tipBonus) mult += skin.tipBonus;
    if (friendship) mult += friendship.getSoulmateTipBonus(profile);
    if (order && order.customer && order.customer.tipBonus) mult += order.customer.tipBonus;
    if (order && order.isGoldenHour) mult += 0.20; // Rooftop Night Golden Hour!
    const hLv = getEquipLvl('helper');
    if (hLv >= 5) mult *= 1.65;
    else if (hLv >= 4) mult *= 1.5;
    else if (hLv >= 3) mult *= 1.4;
    if (comboStreak >= 3) mult *= 1.6; // FEVER MODE x1.6!
    return mult;
  }

  function getEspressoPriceBonus() {
    return [0, 5, 10, 16, 24, 34][getEquipLvl('espresso_lvl')] || 0;
  }

  function getPerfectTolerance() {
    let base = [0.065, 0.080, 0.095, 0.115, 0.130, 0.145][getEquipLvl('nozzle')] || 0.065;
    if (isInventoryActive()) {
      const dur = getMachineDurability();
      if (dur <= 10) base *= 0.62;
      else if (dur < 40) base *= 0.78;
    }
    return base;
  }

  function getPatienceSeconds(isVip, dayNum = 1, baseRecipe = null, isMystery = false, endlessServed = -1) {
    const lv = getEquipLvl('speaker');
    const mult = [1.0, 1.2, 1.4, 1.65, 1.85, 2.10][lv] || 1.0;

    // Fair complexity allowance so multi-layer / shaken / mystery drinks stay challenging yet fair
    let complexBonus = 0;
    if (baseRecipe) {
      if (baseRecipe.layers.length >= 2) complexBonus += 2.0;
      if (baseRecipe.needsShake) complexBonus += 1.5;
      complexBonus += baseRecipe.toppings.length * 0.7;
    }
    if (isMystery) complexBonus += 4.0;

    if (endlessServed >= 0) {
      const base = Math.max(9.0, 18.0 - endlessServed * 0.75) + complexBonus * 0.6;
      return Math.round(base * mult);
    }

    // Career difficulty ramps cleanly from Day 1 (20s) down to Day 7+ (12s)
    const dayBase = Math.max(12.0, 20.0 - Math.max(0, dayNum - 1) * 1.3);
    const totalBase = (dayBase + complexBonus) * (isVip ? 0.72 : 1.0);
    return Math.max(8, Math.round(totalBase * mult));
  }

  // The caller saves once after updating the other half of the transaction.
  function addCoins(amount) {
    profile.coins = Math.max(0, Math.round(profile.coins + amount));
    updateTopResources();
  }

  let playSecBuffer = 0;
  let sessionBuffer = 0;
  function beginSession(existing) {
    sessionBuffer = playSecBuffer = 0;
    lastTs = performance.now();
    profile.journey.metrics.sessions++;
    journey.observe(profile,todayIsoDate(),existing);
  }

  function todayIsoDate() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function runGoalAction(action) {
    if (!action) return openShopModal('branches');
    if (action.type === 'shop') openShopModal(action.tab || 'branches');
    else if (action.type === 'quests') openQuestsModal(action.tab || 'shift');
    else if (action.type === 'endless') {
      if (requireFeature('endless')) startEndlessMode(onStartScreen);
    }
    else if (action.type === 'challenges') {
      if (requireFeature('challenges')) openChallengesModal();
    }
    else if (action.type === 'recipes') openRecipesModal(action.tab || 'rnd');
    else if (action.type === 'journal') openJournal(action.tab || 'cards');
    else if (action.type === 'tale' && action.custId) openTale(action.custId);
    else openShopModal('branches');
  }

  let currentPin = null, showMainGoal = false;
  function updateJourneyPin() {
    const pin = document.getElementById('journeyPin');
    const swap = document.getElementById('btnSwapGoal');
    const unlocked = gameMode === 'career' && journey.unlocked(profile);
    const key = unlocked && (profile.tales.pinned ? 'story:' + profile.tales.active : profile.journey.active);
    if (key !== currentPin) showMainGoal = false;
    currentPin = key;
    const pinned = !!key && !showMainGoal;
    swap.hidden = !key;
    pin.hidden = !unlocked || showMainGoal;
    const copy = document.querySelector('.goal-copy');
    copy.classList.toggle('career-goal', gameMode === 'career');
    copy.hidden = pinned;
    document.querySelector('.goal-progress-wrap').hidden = pinned;
    if (!pin.hidden) {
      pin.title = profile.tales.pinned ? talesView.pin(profile) : tripView.pin(profile);
      pin.textContent = pinned ? pin.title : '📌';
      pin.setAttribute('aria-label', pin.title);
    }
  }

  // Large late-game numbers (5-digit coins + 4-digit stars) overflow the left HUD group under the action buttons.
  // Tighten the pills first; if that is still not enough, show compact numbers (full value stays in the tooltip).
  function fitHudPills() {
    const left = document.querySelector('.hud-left');
    if (!left) return;
    const coinEl = document.getElementById('coinText'), starEl = document.getElementById('starText');
    left.classList.remove('hud-tight');
    coinEl.parentElement.title = t('play.coins', { n: fmt(profile.coins) });
    starEl.parentElement.title = t('play.stars', { n: fmt(profile.stars) });
    if (left.scrollWidth <= left.clientWidth + 1) return;
    left.classList.add('hud-tight');
    if (left.scrollWidth <= left.clientWidth + 1) return;
    const compact = (n, min) => n >= min ? window.I18N.fmt(Math.floor(n / 100) / 10) + 'k' : fmt(n);
    for (const min of [10000, 1000]) {
      coinEl.textContent = compact(profile.coins, min);
      starEl.textContent = compact(profile.stars, min);
      if (left.scrollWidth <= left.clientWidth + 1) return;
    }
    // Last resort on very narrow frames: the exit button of race/practice/challenge keeps only its icon.
    const exitBtn = document.getElementById('btnEndless');
    if (gameMode !== 'career' && exitBtn && exitBtn.textContent.endsWith(t('play.exit'))) {
      exitBtn.textContent = exitBtn.textContent.slice(0, -t('play.exit').length).trimEnd();
      exitBtn.setAttribute('aria-label', t('play.exit'));
    }
  }

  function updateTopResources() {
    updateJourneyPin();
    document.getElementById('coinText').textContent = fmt(profile.coins);
    document.getElementById('starText').textContent = fmt(profile.stars);
    applyFeatureGates();
    fitHudPills();

    const goalStrip = document.getElementById('goalStrip');
    const goalText = document.getElementById('goalText');
    const goalFill = document.getElementById('goalFill');
    const shopOpen = isFeatureOpen('shop');
    if (goalStrip) {
      const passive = gameMode === 'career' && !shopOpen;
      goalStrip.classList.toggle('passive', passive);
      goalStrip.title = passive ? '' : (gameMode === 'practice' ? t('practice.change') : t('hud.branches'));
    }

    if (gameMode === 'practice') {
      goalText.textContent = privateOrder?.key ? (
        privateOrder.key === 'week'
          ? (privateOrder.speedSec
            ? t('practice.speed', { n: fmt(Math.ceil(order?.patience ?? privateOrder.speedSec)), item: SNACKS[privateOrder.snack].short })
            : t('practice.relax', { item: SNACKS[privateOrder.snack].short }))
          : privateOrder.key === 'lab'
          ? t('practice.lab')
          : privateOrder.snack
          ? t('practice.snack', { icon: privateOrder.key === 'festival' ? '🎉' : '🌿', item: SNACKS[privateOrder.snack].short })
          : t('practice.night'))
        : privateOrder ? t('practice.story')
        : t('practice.free');
      goalFill.style.width = privateOrder?.speedSec && order
        ? Math.max(0, Math.min(100, Math.round((order.patience / privateOrder.speedSec) * 100))) + '%'
        : '0%';
      return;
    }
    if (gameMode === 'challenge' && challengeState) {
      const st = challengeState.stage;
      const pct = Math.round((challengeState.index / Math.max(1, st.count)) * 100);
      goalText.textContent = `${st.icon} ${challengeState.index}/${st.count} · ${t('challenge.' + st.type + '.desc')}`;
      goalFill.style.width = `${pct}%`;
      return;
    }
    if (gameMode === 'endless' && endlessState) {
      const pct = profile.bestEndless > 0 ? Math.min(100, Math.round((endlessState.score / Math.max(1, profile.bestEndless)) * 100)) : 50;
      const next = endlessState.score < 5 ? 5 : (Math.floor(endlessState.score / 10) + 1) * 10;
      const bonus = raceReward(0, 2, next-1).bonus;
      goalText.textContent = t('rush.progress', { score: endlessState.score, best: profile.bestEndless, next, bonus });
      goalFill.style.width = `${pct}%`;
      return;
    }

    if (!shopOpen) {
      const total = dayState?.queue?.length || 4;
      const done = dayState ? Math.min(total, dayState.reviews.length) : 0;
      goalText.textContent = t('hud.opening', { done: fmt(done), total: fmt(total) });
      goalFill.style.width = `${Math.round((done / Math.max(1, total)) * 100)}%`;
      return;
    }

    const goal = window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA);
    goalText.textContent = goal.text;
    if (!document.getElementById('desktopRight').hidden) {
      document.getElementById('desktopGoal').textContent = goal.text;
    }
    goalFill.style.width = `${goal.pct}%`;
  }

  /* ==========================================================================
     2. GAME MODE, DAY, ENDLESS & COMBO STATE
     ========================================================================== */
  let ready = false;
  let gameMode = 'career'; // career, endless, practice or challenge
  function cozyActive() {
    return gameMode === 'career' && profile.settings.cozyMode;
  }
  let practiceRecipe = null;
  let practiceFromTitle = false;
  let challengeState = null;
  let challengeFromTitle = false;
  let onStartScreen = true;
  let guidedTutorialActive = false;
  let hudCoachShownInShift = false;
  let dayState = null;
  let pendingRestockDay = null;
  let pendingRestockCost = 0;
  let pendingMarketingId = 'none';
  let restockDraft = null;
  let endlessState = null;
  let order = null;
  let cup = null;
  let pouringLiquid = null;
  let pouringPointer = null;
  // Desktop keyboard controls (KeyboardEvent.code, so Vietnamese IMEs like Telex/VNI do not interfere).
  const KEY_TOPPINGS = ['Q', 'W', 'E', 'R', 'T'];
  const KEY_SNACKS = ['Z', 'X', 'C'];
  let pouringKey = null;
  let waveTime = 0;
  let particles = [];
  let bubbles = [];     // rising bubbles inside liquid
  let ripples = [];     // expanding surface splash rings
  let doubleAdClaimed = false;
  let currentShopTab = 'ingredients';
  let currentBookTab = 'recipes';
  let comboStreak = 0;
  let shiftCelebrated = false;

  function celebrateShift() {
    if (shiftCelebrated) return;
    shiftCelebrated = true;
    window.GameSDK.happyTime();
  }
  let serveSeqId = 0;

  function createEmptyCup() {
    return {
      layers: [],
      ice: [],
      iceScoops: 0,
      boba: [],
      cream: false,
      creamAnim: 0,
      berry: false,
      berryAnim: 0,
      citrus: false,
      citrusAnim: 0,
      snack: null,
      shakes: 0,
      shakeAnim: 0,
      mixProgress: 0,  // 0 = layered with soft gradient, 1 = fully homogenized color
      targetMix: 0,
      autoMixNotified: false,
      splashEnergy: 0, // dynamic wave surge when ice/boba drops in
      squashAnim: 0,   // elastic cup bounce on ingredient impact
      lidClosed: false,
      lidAnim: 0,
      helperTriggered: false
    };
  }

  function getCupBlendedColor() {
    if (!cup || cup.layers.length === 0) return { hex: '#b8e8ff', topHex: '#ffffff' };
    const entries = cup.layers.map((l) => {
      const info = LIQUIDS[l.liquid];
      return {
        color: info.color,
        amount: l.amount,
        milkiness: info.milkiness,
        tintStrength: info.tintStrength
      };
    });
    return window.LiquidPhysics.mixColors(entries);
  }

  function checkSpontaneousMixing() {
    if (!cup || cup.layers.length < 2) return;
    // The workshop uses a layering spoon only for the prescribed sequence.
    // The live ingredient densities cannot sustain three separate layers by themselves.
    if ((privateOrder?.key==='night' || privateOrder?.keepLayers) && cup.layers.every((l,i)=>l.liquid===order.layers[i]?.liquid)) return;
    // Check adjacent pairs: if heavier poured on lighter or equal densities, liquids diffuse & blend!
    let shouldMix = false;
    for (let i = 0; i < cup.layers.length - 1; i++) {
      const botInfo = LIQUIDS[cup.layers[i].liquid];
      const topInfo = LIQUIDS[cup.layers[i + 1].liquid];
      if (!window.LiquidPhysics.canStayLayered(botInfo, topInfo)) {
        shouldMix = true;
        break;
      }
    }
    if (shouldMix) {
      cup.targetMix = Math.max(cup.targetMix, 0.9);
      if (!cup.autoMixNotified) {
        cup.autoMixNotified = true;
        popFeedback(t('play.blend'));
      }
    }
  }

  function getTopLiquidColors() {
    if (cup && cup.layers.length > 0) {
      const top = LIQUIDS[cup.layers[cup.layers.length - 1].liquid];
      const blended = getCupBlendedColor();
      const main = window.LiquidPhysics.lerpHex(top.color, blended.hex, cup.mixProgress);
      const light = window.LiquidPhysics.lightenHex(main, 0.24);
      return { main, light };
    }
    return { main: '#b8e8ff', light: '#ffffff' };
  }

  function spawnCrownSplash(x, y, intensity = 1.0) {
    if (motionCalm) return;
    const col = getTopLiquidColors();
    // 1. Expanding elliptical water ripple ring
    ripples.push({ x, y, rx: 6, maxRx: 34 * intensity, life: 0.42, maxLife: 0.42, color: col.light });
    // 2. Crown droplets arcing outward left & right + upward!
    const count = Math.round(14 * intensity);
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const spread = (0.25 + Math.random() * 0.75) * side;
      const vx = spread * (75 + Math.random() * 85) * intensity;
      const vy = -(115 + Math.random() * 125) * intensity;
      particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 4,
        vx,
        vy,
        r: (2.6 + Math.random() * 3.4) * Math.min(1.2, intensity),
        color: Math.random() < 0.35 ? '#ffffff' : (Math.random() < 0.5 ? col.light : col.main),
        droplet: true,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75
      });
    }
    // 3. Rising internal bubbles
    for (let b = 0; b < Math.round(6 * intensity); b++) {
      bubbles.push({
        x: x + (Math.random() - 0.5) * 42,
        y: y + 10 + Math.random() * 32,
        vy: -(24 + Math.random() * 36),
        r: 2 + Math.random() * 3.2,
        life: 0.65 + Math.random() * 0.5,
        maxLife: 1.15
      });
    }
  }

  function spawnSparkles(x, y, color, count = 12) {
    if (motionCalm) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 95;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        r: 2.5 + Math.random() * 3.2,
        color: i % 3 === 0 ? '#fff9db' : color,
        sparkle: true,
        life: 0.42 + Math.random() * 0.3,
        maxLife: 0.72
      });
    }
  }

  function getTotalFill() {
    if (!cup) return 0;
    return cup.layers.reduce((s, l) => s + l.amount, 0);
  }

  function unlockedRegularRecipes() {
    return RECIPES.filter(r => r.reqLiquids.every(id => profile.ownedLiquids.includes(id)));
  }

  const hotByProfile = new WeakMap();
  function dailyHotRecipe(date = todayIsoDate()) {
    if (!isLegacyPace() && profile.day < 2) return null;
    const menu = unlockedRegularRecipes();
    const cached = hotByProfile.get(profile);
    if (cached?.date === date) {
      const recipe = menu.find(r => r.id === cached.recipeId);
      if (recipe) return recipe;
    }
    if (!menu.length) return null;
    menu.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    let hash = 2166136261;
    for (const ch of date) hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
    const recipe = menu[(hash >>> 0) % menu.length];
    hotByProfile.set(profile, { date, recipeId: recipe.id });
    return recipe;
  }

  function getUnlockedRecipes() {
    const base = unlockedRegularRecipes();
    const unlockedSigIds = new Set(profile.unlockedSignatures || []);
    const sigs = SIGNATURE_RECIPES.filter(
      (r) => unlockedSigIds.has(r.id) && r.reqLiquids.every((liq) => profile.ownedLiquids.includes(liq))
    );
    const charRecs = friendship ? friendship.getUnlockedCharacterRecipes(profile, window.BARISTA_DATA) : [];
    const tripleRecs = profile.branch >= 2
      ? TRIPLE_LAYER_RECIPES.filter((r) => r.reqLiquids.every((liq) => profile.ownedLiquids.includes(liq)))
      : [];
    return [...base, ...sigs, ...charRecs, ...tripleRecs];
  }

  function updateComboUI() {
    setTimeout(placeDayBuffBar, 0);
    const pill = document.getElementById('comboPill');
    const frame = document.getElementById('gameFrame');
    if (comboStreak >= 3) {
      pill.textContent = t('combo.fever', { n: fmt(comboStreak) });
      pill.className = 'combo-pill show fever';
      frame.classList.add('fever-active');
    } else if (comboStreak >= 2) {
      pill.textContent = t('combo.run', { n: fmt(comboStreak) });
      pill.className = 'combo-pill show';
      frame.classList.remove('fever-active');
    } else {
      pill.className = 'combo-pill';
      frame.classList.remove('fever-active');
    }
  }

  const CUSTOM_TOPPING_IDS = ['boba', 'cream', 'berry', 'citrus'];

  function generateCustomMixRecipe(random = Math.random) {
    const owned = profile.ownedLiquids.filter((id) => LIQUIDS[id]);
    if (owned.length < 2) return null;

    // Collect existing 2-layer pairs in RECIPES to prefer fresh, novel combinations
    const existingPairs = new Set();
    RECIPES.forEach((r) => {
      if (r.layers.length === 2) {
        const key = [r.layers[0].liquid, r.layers[1].liquid].sort().join('+');
        existingPairs.add(key);
      }
    });

    const novelPairs = [];
    const allPairs = [];
    for (let i = 0; i < owned.length; i++) {
      for (let j = i + 1; j < owned.length; j++) {
        const pair = [owned[i], owned[j]];
        allPairs.push(pair);
        const key = [...pair].sort().join('+');
        if (!existingPairs.has(key)) novelPairs.push(pair);
      }
    }

    const pool = novelPairs.length > 0 && random() < 0.8 ? novelPairs : allPairs;
    const [liqA, liqB] = pool[Math.floor(random() * pool.length)];
    const infoA = LIQUIDS[liqA];
    const infoB = LIQUIDS[liqB];

    // Decide layering vs shaking based on liquid density physics
    let botId = liqA;
    let topId = liqB;
    let needsShake = true;
    const aOverB = window.LiquidPhysics.canStayLayered(infoB, infoA);
    const bOverA = window.LiquidPhysics.canStayLayered(infoA, infoB);

    if (aOverB || bOverA) {
      botId = bOverA ? liqA : liqB;
      topId = bOverA ? liqB : liqA;
      needsShake = random() < 0.35; // 65% layered 2-tier, 35% shaken blend
    } else {
      if (random() < 0.5) [botId, topId] = [topId, botId];
      needsShake = true;
    }

    const ratios = [[0.50, 0.50], [0.55, 0.45], [0.60, 0.40], [0.40, 0.60]];
    const [r1, r2] = ratios[Math.floor(random() * ratios.length)];
    const layers = [
      { liquid: botId, amount: r1 },
      { liquid: topId, amount: r2 }
    ];

    const iceChoices = [0, 2, 2, 3, 3, 4];
    const ice = iceChoices[Math.floor(random() * iceChoices.length)];

    // Pick 0-2 toppings with light flavor affinity
    const topCountRoll = random();
    const topCount = topCountRoll < 0.15 ? 0 : topCountRoll < 0.70 ? 1 : 2;
    const preferred = [];
    if (botId === 'soda' || topId === 'soda' || botId === 'mango' || topId === 'mango') preferred.push('citrus');
    if (botId === 'strawberry' || topId === 'strawberry') preferred.push('berry', 'boba', 'cream');
    if (botId === 'milk' || topId === 'milk' || botId === 'taro' || topId === 'taro' || botId === 'matcha' || topId === 'matcha') {
      preferred.push('boba', 'cream');
    }

    const toppings = [];
    const candidates = [...new Set([...preferred, ...CUSTOM_TOPPING_IDS])];
    while (toppings.length < topCount && candidates.length > 0) {
      const pickFrom = toppings.length === 0 && preferred.length > 0 && random() < 0.7 ? preferred : candidates;
      const chosen = pickFrom[Math.floor(random() * pickFrom.length)];
      if (!toppings.includes(chosen)) toppings.push(chosen);
      const idx = candidates.indexOf(chosen);
      if (idx >= 0) candidates.splice(idx, 1);
    }

    const tierValue = (id) => {
      const p = LIQUIDS[id]?.price || 0;
      if (p >= 140) return 22;
      if (p >= 100) return 19;
      if (p >= 70) return 16;
      if (p >= 50) return 15;
      return 12;
    };
    const basePrice = Math.min(
      58,
      10 + tierValue(botId) + Math.round(tierValue(topId) * 0.75) + toppings.length * 4 + (needsShake ? 3 : 2)
    );

    const { name, quote } = mixCopy(layers, needsShake, ice, toppings);
    return {
      id: `custom_${botId}_${topId}`,
      name,
      img: 'assets/cup_coffee.png',
      reqLiquids: [botId, topId],
      basePrice,
      needsShake,
      quote,
      riddle: quote,
      layers,
      ice,
      toppings,
      isCustomMix: true
    };
  }

  function mixCopy(layers, needsShake, ice, toppings) {
    const botInfo = LIQUIDS[layers[0].liquid];
    const topInfo = LIQUIDS[layers[1].liquid];
    const name = needsShake
      ? t('order.mix', { a: botInfo.short, b: topInfo.short })
      : t('order.layers', { a: botInfo.short, b: topInfo.short });

    const topText = toppings.length > 0
      ? t('order.tops', { items: toppings.map((t) => TOPPINGS[t].name).join(' & ') })
      : '';
    const iceText = ice === 0 ? t('order.mixNone') : ice === 4 ? t('order.mixExtra') : t('order.mixIce', { n: fmt(ice) });
    const quote = needsShake
      ? t('order.mixQuote', { a: botInfo.short, b: topInfo.short, ice: iceText, tops: topText })
      : t('order.layerQuote', { a: botInfo.short, b: topInfo.short, ice: iceText, tops: topText });
    return { name, quote };
  }

  // Derive the request from the order so saved drinks also follow language changes.
  function orderQuote(baseRecipe, iceReq, toppings, snackReq) {
    const customNotes = [];
    if (iceReq !== baseRecipe.ice) {
      if (iceReq === 0) customNotes.push(t('order.noIce'));
      else if (iceReq === 4) customNotes.push(t('order.extraIce'));
      else customNotes.push(t('order.ice', { n: fmt(iceReq) }));
    }
    for (const toAdd of toppings) {
      if (!baseRecipe.toppings.includes(toAdd)) customNotes.push(t('order.add', { item: TOPPINGS[toAdd].name }));
    }
    for (const toRem of baseRecipe.toppings) {
      if (!toppings.includes(toRem)) customNotes.push(t('order.remove', { item: TOPPINGS[toRem].name }));
    }
    let finalQuote = customNotes.length > 0
      ? t('order.notes', { quote: baseRecipe.quote, notes: customNotes.join(', ') })
      : baseRecipe.quote;
    if (snackReq) {
      finalQuote += t('order.snack', { item: SNACKS[snackReq].name });
    }
    return finalQuote;
  }

  function makeSingleOrder(baseRecipe, cust, isVip, isMystery, dayNum, endlessServed = -1, opts = {}) {
    const random = opts.random || Math.random;
    const branch = getCurrentBranch();
    const isCritic = !!opts.isCritic;
    const weather = opts.weather || WEATHERS.sunny;
    const marketing = opts.marketing || MARKETING_PACKS[0];
    const hotTrend = !!opts.hotTrend;

    let iceReq = baseRecipe.ice;
    const toppings = [...baseRecipe.toppings];
    let extraPrice = 0;
    let hasToppingMod = false;

    const canCustomize = !opts.basic && !isMystery && !baseRecipe.isCustomMix && (dayNum >= paceDay('custom') || endlessServed >= 0);

    // 1. Dynamic Ice request (influenced by Weather!)
    if (canCustomize && (random() < 0.28 || weather.id === 'hot' || weather.id === 'rainy')) {
      const icePool = weather.id === 'hot' ? [3, 4] : weather.id === 'rainy' ? [0, 2] : [0, 2, 3, 4];
      const altIce = icePool.filter((v) => v !== iceReq);
      if (altIce.length > 0 && random() < 0.55) {
        iceReq = altIce[Math.floor(random() * altIce.length)];
      }
    }

    // 2. Dynamic Topping add / remove / swap request
    const modChance = endlessServed >= 0
      ? 0.45
      : Math.min(0.55, 0.30 + Math.max(0, dayNum - 2) * 0.05);

    if (canCustomize && random() < modChance) {
      const addable = CUSTOM_TOPPING_IDS.filter((t) => !toppings.includes(t));
      const canAdd = addable.length > 0 && toppings.length < 3;
      const canRemove = toppings.length > 0;

      let action = null;
      if (canAdd && canRemove) {
        const roll = random();
        action = roll < 0.48 ? 'add' : roll < 0.80 ? 'remove' : 'swap';
      } else if (canAdd) {
        action = 'add';
      } else if (canRemove) {
        action = 'remove';
      }

      if (action === 'add' || action === 'swap') {
        const toAdd = addable[Math.floor(random() * addable.length)];
        toppings.push(toAdd);
        extraPrice += 4;
        hasToppingMod = true;
      }
      if (action === 'remove' || action === 'swap') {
        const protectCream = cust.id === 'bear' && ['matcha_cream', 'matcha_latte'].includes(baseRecipe.id);
        let removable = action === 'swap' ? toppings.slice(0, -1) : toppings;
        if (protectCream || opts.preserveFavorite) {
          removable = removable.filter((t) => !(protectCream && t === 'cream'));
        }
        if (removable.length > 0 && !opts.preserveFavorite) {
          const toRem = removable[Math.floor(random() * removable.length)];
          const idx = toppings.indexOf(toRem);
          if (idx >= 0) {
            toppings.splice(idx, 1);
            hasToppingMod = true;
          }
        }
      }
    }

    // 3. Optional Side Snack request (only in Career mode Day 2+ if player stocked snacks or owns Pastry display)
    let snackReq = null;
    if (!opts.basic && endlessServed < 0 && !isMystery && dayNum >= 2) {
      const stockedSnacks = SNACK_IDS.filter(id => (opts.remainingSnacks?.[id] ?? getSnackStock(id)) > 0);
      const gardenBoost = profile.branch === 1 ? 0.10 : 0;
      const snackChance = (hasDecor('pastry') ? 0.52 : 0.42) + gardenBoost;
      if (stockedSnacks.length > 0 && random() < snackChance) {
        snackReq = stockedSnacks[Math.floor(random() * stockedSnacks.length)];
        if (opts.remainingSnacks) opts.remainingSnacks[snackReq]--;
      }
    }

    const rankMult = 1 + getCurrentRank().priceBonus;
    const weatherMatch = weather.favLiquids.length > 0 && baseRecipe.layers.some((l) => weather.favLiquids.includes(l.liquid));
    const gardenWeatherExtra = (profile.branch === 1 && weatherMatch) ? 0.05 : 0;
    const weatherPriceBonus = (weather.id === 'hot'
      ? (weatherMatch ? weather.priceBonus : 0)
      : (weather.priceBonus || 0)) + gardenWeatherExtra;
    const skinPriceBonus = getEquippedSkin()?.priceBonus || 0;
    const dayBonusMult = 1 + weatherPriceBonus + (marketing.priceBonus || 0) + skinPriceBonus + (hotTrend ? 0.30 : 0);

    const rawPrice = (baseRecipe.basePrice + extraPrice + getEspressoPriceBonus()) * branch.priceMult * rankMult * dayBonusMult;
    const finalPrice = Math.round(isVip ? rawPrice * 1.8 : isCritic ? rawPrice * 1.35 : rawPrice);
    const effectiveSpec = {
      layers: baseRecipe.layers,
      needsShake: !!baseRecipe.needsShake,
      toppings
    };
    const basePat = getPatienceSeconds(isVip, dayNum, effectiveSpec, isMystery, endlessServed);
    const pat = Math.max(7, Math.round(basePat * (cust.patienceMult || 1.0) * (opts.patienceMult || 1.0)));

    return {
      recipe: baseRecipe,
      customer: cust,
      layers: baseRecipe.layers.map((l) => ({ ...l })),
      ice: iceReq,
      toppings,
      snack: snackReq,
      needsShake: !!baseRecipe.needsShake,
      quote: orderQuote(baseRecipe, iceReq, toppings, snackReq),
      isCustomMix: !!baseRecipe.isCustomMix,
      hasToppingMod,
      isCritic,
      isGoldenHour: !!opts.isGoldenHour,
      price: finalPrice,
      isVip,
      isMystery,
      mysteryRevealed: false,
      maxPatience: pat,
      patience: pat,
      serving: false,
      perfectLayersHit: new Set()
    };
  }

  function buildDayQueue(dayNum, weatherId = 'sunny', marketingId = 'none', hotTrend = false, sampleRandom = null) {
    const random = sampleRandom || Math.random;
    const unlocked = getUnlockedRecipes();
    const opening = dayNum !== 1 ? [] : isLegacyPace() ? unlocked.slice(0, 3)
      : ['boba_milk', 'iced_coffee', 'bac_xiu', 'matcha_cream']
        .map(id => unlocked.find(r => r.id === id)).filter(Boolean);
    const branch = getCurrentBranch();
    const weather = WEATHERS[weatherId] || WEATHERS.sunny;
    const marketing = MARKETING_PACKS.find((m) => m.id === marketingId) || MARKETING_PACKS[0];
    const isRushDay = dayNum >= 5 && dayNum % 5 === 0;

    let totalCustomers = 4;
    if (dayNum >= 2) {
      const dayBonus = Math.min(2, Math.floor((dayNum - 1) / 3)); // +1 at Day 4, +2 at Day 7+
      const decorBonus = profile.decors.length >= 2 ? 1 : 0;      // Cozy shop draws more foot traffic
      const base = 4 + branch.extraCustomers + dayBonus + decorBonus + (weather.extraCustomers || 0) + (marketing.extraCustomers || 0);
      if (isRushDay) {
        totalCustomers = Math.max(6, Math.min(10, base + 2));
      } else {
        const variance = [-1, 0, 0, 1][Math.floor(random() * 4)];
        totalCustomers = Math.max(4, Math.min(10, base + variance));
      }
    }

    // Randomly assign VIP, Mystery & Food Critic slots (skipping slot 0 so player warms up smoothly)
    const specialPool = [];
    for (let s = 1; s < totalCustomers; s++) specialPool.push(s);
    for (let s = specialPool.length - 1; s > 0; s--) {
      const j = Math.floor(random() * (s + 1));
      [specialPool[s], specialPool[j]] = [specialPool[j], specialPool[s]];
    }

    const vipSlots = new Set();
    // New-player pacing (see PACE): custom requests, then VIPs, mixes, riddles and critics on later days.
    // VIPs bought with marketing always arrive.
    const vipCount = (dayNum < paceDay('vip') ? 0 : (isRushDay ? 2 : 1)) + (dayNum < 2 ? 0 : (marketing.extraVips || 0));
    for (let v = 0; v < vipCount && specialPool.length > 0; v++) {
      vipSlots.add(specialPool.pop());
    }

    const mysterySlots = new Set();
    const skipRushMystery = !isLegacyPace() && isRushDay && dayNum < 20;
    if (dayNum >= paceDay('mystery') && !skipRushMystery && specialPool.length > 0) {
      mysterySlots.add(specialPool.pop());
    }

    const criticSlots = new Set();
    const hasCriticToday = dayNum >= paceDay('critic') && (dayNum % 3 === 0 || random() < 0.35);
    if (hasCriticToday && specialPool.length > 0) {
      criticSlots.add(specialPool.pop());
    }

    const mixDay = paceDay('mix');
    const customMixChance = dayNum >= mixDay
      ? Math.min(0.45, 0.20 + (dayNum - mixDay) * 0.04 + (weather.id === 'festival' ? 0.12 : 0))
      : 0;
    const queue = [];
    const remainingSnacks = { ...profile.snackStock };
    let lastCustId = null;

    // Postcard Invite (highest priority) or Pity guarantee after dry streak (never mutates profile!)
    let favSlot = -1;
    let favCust = null;
    let favRecipe = null;
    let usedInviteCustId = null;
    const activeCusts = getUnlockedCustomers();
    const invitedId = profile.pendingInviteCustId;
    if (invitedId) {
      const c = activeCusts.find((x) => x.id === invitedId);
      const favs = c ? journal.favoriteRecipesFor(c.id, unlocked) : [];
      if (c && favs.length > 0) {
        favCust = c;
        favRecipe = favs[Math.floor(random() * favs.length)];
        usedInviteCustId = c.id;
      }
    } else if (dayNum >= 2 && (profile.journal?.cardDryStreak || 0) >= (journal.PITY_STREAK || 3)) {
      const missingCusts = activeCusts.filter(
        (c) => !(profile.journal?.cards || []).includes(c.id) && journal.favoriteRecipesFor(c.id, unlocked).length > 0
      );
      if (missingCusts.length > 0) {
        favCust = missingCusts[Math.floor(random() * missingCusts.length)];
        const favs = journal.favoriteRecipesFor(favCust.id, unlocked);
        favRecipe = favs[Math.floor(random() * favs.length)];
      }
    }
    if (favCust && favRecipe) {
      favSlot = Math.min(totalCustomers - 1, Math.max(1, Math.floor(totalCustomers / 2)));
      mysterySlots.delete(favSlot);
    }

    for (let i = 0; i < totalCustomers; i++) {
      const isFavGuaranteed = i === favSlot && !!favCust && !!favRecipe;
      const isVip = vipSlots.has(i);
      const isMystery = !isFavGuaranteed && mysterySlots.has(i);
      const isCritic = criticSlots.has(i);

      let baseRecipe;
      if (isFavGuaranteed) {
        baseRecipe = favRecipe;
      } else if (i < opening.length) {
        baseRecipe = opening[i];
      } else if (!isMystery && !isCritic && profile.ownedLiquids.length >= 2 && random() < customMixChance) {
        baseRecipe = generateCustomMixRecipe(random) || unlocked[0];
      } else {
        const weighted = [];
        unlocked.forEach((r) => {
          let w = r.basePrice >= 34 ? 3 : 1;
          if (weather.favLiquids.length > 0 && r.layers.some((l) => weather.favLiquids.includes(l.liquid))) {
            w *= 2;
          }
          for (let k = 0; k < w; k++) weighted.push(r);
        });
        baseRecipe = weighted[Math.floor(random() * weighted.length)];
      }

      // Shuffle unlocked customer characters while avoiding back-to-back repeats
      let cust;
      if (isFavGuaranteed) {
        cust = favCust;
      } else {
        const custPool = activeCusts.filter((c) => c.id !== lastCustId);
        cust = (custPool.length > 0 ? custPool : activeCusts)[Math.floor(random() * (custPool.length || activeCusts.length))];
      }
      lastCustId = cust.id;

      queue.push(makeSingleOrder(baseRecipe, cust, isVip, isMystery, dayNum, -1, {
        isCritic,
        isGoldenHour: profile.branch >= 2 && i >= totalCustomers - 2,
        preserveFavorite: isFavGuaranteed,
        remainingSnacks,
        random,
        weather,
        marketing,
        hotTrend
      }));
    }
    // Keep the random day, but guarantee at least one viable order when opening.
    if (!sampleRandom && !queue.some(canMakeRecipe)) {
      const fallback = unlocked.find(canMakeRecipe);
      if (fallback) {
        const first = queue[0];
        queue[0] = makeSingleOrder(fallback, first.customer, false, false, dayNum, -1,
          { weather, marketing, hotTrend, basic: true });
      }
    }
    // 5E after Lv.50: the honorary partner drops by, ordering the house signature drink when it can be made.
    if (graduation && !sampleRandom && profile.graduation?.graduated) {
      const g = profile.graduation;
      const sigRecipe = unlocked.find((r) => r.id === g.sigDrinkId);
      const partner = activeCusts.find((c) => c.id === g.partnerId);
      const pick = graduation.pickShiftAppearance(profile,
        queue.map((o, i) => ({ special: i === favSlot || o.isVip || o.isMystery || o.isCritic, custId: o.customer?.id })),
        { sigAvailable: !!sigRecipe && canMakeRecipe(sigRecipe), partnerAvailable: !!partner });
      if (pick) {
        const prev = queue[pick.slot];
        const visit = makeSingleOrder(pick.sigDrinkId ? sigRecipe : prev.recipe, pick.partnerId ? partner : prev.customer,
          false, false, dayNum, -1, { weather, marketing, hotTrend, basic: true, isGoldenHour: prev.isGoldenHour });
        visit.isHouseSignature = !!pick.sigDrinkId;
        visit.isGradPartner = !!pick.partnerId;
        if (visit.isGradPartner) {
          visit.maxPatience = visit.patience = Math.round(visit.maxPatience * graduation.PARTNER_PATIENCE);
          visit.quote = graduation.partnerQuote(partner.id, dayNum) + (visit.isHouseSignature ? ' ' + graduation.HOUSE_SIG_QUOTE : '');
        } else {
          visit.quote = graduation.HOUSE_SIG_QUOTE;
        }
        if (prev.snack) remainingSnacks[prev.snack]++;
        queue[pick.slot] = visit;
      }
    }
    // Apply once to the finished career queue. Resumed shifts keep their quoted prices.
    const hot = gameMode === 'career' && dailyHotRecipe();
    if (hot) {
      const matches = o => !o.isMystery && o.recipe.id === hot.id;
      if (!queue.some(matches)) {
        // Keep the only serveable order when stock is low, even if a random topping would be unavailable.
        const viable = sampleRandom ? [] : queue.filter(canMakeRecipe);
        const onlyViable = viable.length === 1 ? viable[0] : null;
        const slots = queue.map((_, i) => i).filter(i => {
          const o = queue[i];
          return i !== favSlot && i >= opening.length &&
            (o !== onlyViable || canMakeRecipe(hot)) &&
            !o.isVip && !o.isMystery && !o.isCritic && !o.isHouseSignature && !o.isGradPartner;
        });
        if (slots.length) {
          const i = slots[Math.floor(random() * slots.length)];
          const prev = queue[i];
          if (prev.snack) remainingSnacks[prev.snack]++;
          queue[i] = makeSingleOrder(hot, prev.customer, false, false, dayNum, -1,
            { weather, marketing, hotTrend, random, remainingSnacks, basic: prev === onlyViable, isGoldenHour: prev.isGoldenHour });
        }
      }
      for (const o of queue) {
        if (!matches(o)) continue;
        o.isDailyHot = true;
        o.price = Math.round(o.price * 1.3);
      }
    }
    return { queue, isRushDay, hasCriticToday, usedInviteCustId };
  }

  function applyBranchTheme() {
    const frame = document.getElementById('gameFrame');
    BRANCHES.forEach((b) => frame.classList.remove(b.themeClass));
    frame.classList.add(getCurrentBranch().themeClass);
    frame.dataset.scenery = profile.journal.theme;
    if (decorStudio && profile.decorStudio) {
      decorStudio.applyVisuals(frame, profile.decorStudio);
      const badge = document.getElementById('studioMascotBadge');
      if (badge) {
        const mItem = decorStudio.ITEM_BY_ID[profile.decorStudio.equipped?.mascot];
        const mSet = mItem ? decorStudio.SET_BY_ID[mItem.setId] : null;
        if (mSet) {
          badge.textContent = mSet.mascotEmoji;
          badge.style.display = 'inline-block';
        } else {
          badge.style.display = 'none';
        }
      }
    }
    talesView.counter(profile,document.getElementById('taleCounter'));
    document.getElementById('gardenTray').hidden=!profile.workshop.garden.show;
    const bunting = document.getElementById('festivalBunting');
    if (bunting) bunting.style.display = profile.workshop.festival?.show ? '' : 'none';
    const wsShowcase = document.getElementById('workshopShowcase');
    if (wsShowcase) {
      const icons = [];
      if (profile.workshop.lab?.show) icons.push('📜');
      if (profile.workshop.festival?.show) icons.push('🎪');
      if (profile.workshop.week?.show) icons.push('🎓');
      wsShowcase.hidden = icons.length === 0;
      wsShowcase.textContent = icons.join(' ');
    }
    renderProjectWall();
    const projShowcase = document.getElementById('projectShowcase');
    if (projShowcase && projects && profile.projects) {
      const shown = projects.getDisplayed(profile);
      projShowcase.hidden = shown.length === 0;
      if (shown.length > 0) {
        // One badge per displayed project so each bought ticket tint is visible on the counter.
        projShowcase.replaceChildren(...shown.map((x) => {
          const badge = document.createElement('span');
          badge.className = 'proj-badge';
          badge.textContent = x.icon;
          badge.style.borderColor = x.color;
          badge.style.background = x.color + '33';
          return badge;
        }));
        projShowcase.title = shown.map((x) => `${x.name} (${x.stage}/3 · ${x.tintName})`).join(' · ');
      } else {
        projShowcase.textContent = '';
        projShowcase.title = '';
      }
    }
    const gradEl = document.getElementById('gradTrophy');
    if (gradEl && graduation) {
      graduation.sync(profile, currentShiftDay(), getUnlockedRecipes());
      gradEl.hidden = !profile.graduation?.showTrophy;
      const board = document.getElementById('gradSignboard');
      if (board) {
        board.style.display = profile.graduation?.showTrophy ? '' : 'none';
        const drink = [...RECIPES, ...SIGNATURE_RECIPES, ...CHARACTER_RECIPES, ...TRIPLE_LAYER_RECIPES]
          .find((r) => r.id === profile.graduation?.sigDrinkId);
        const name = drink ? drink.name : '';
        board.querySelector('.grad-board-drink').textContent = name.length > 16 ? name.slice(0, 15) + '…' : name;
        placeGradSignboard();
      }
      celebrateGraduationIfDue();
    }
    const rack = document.getElementById('soulmateMascotRack');
    if (rack && friendship) {
      const mascots = friendship.getSoulmateMascots(profile);
      if (mascots.length > 0) {
        rack.textContent = mascots.map((m) => m.icon).join('');
        rack.title = t('friend.mascots', { bonus: mascots.length * 3, names: mascots.map((m) => m.name).join(', ') });
        rack.style.display = 'inline-flex';
      } else {
        rack.style.display = 'none';
      }
    }
  }

  function updateHelperBadge(msg = null, working = false) {
    const lv = getEquipLvl('helper');
    const el = document.getElementById('helperBadge');
    const st = document.getElementById('helperStatus');
    const disabledByChallenge = gameMode === 'challenge' && !!challengeState?.stage?.noHelper;
    el.classList.toggle('show', lv > 0 && gameMode !== 'practice' && !disabledByChallenge);
    if (lv > 0 && !disabledByChallenge) {
      st.textContent = msg || t('play.helper', { n: fmt(lv) });
      el.classList.toggle('working', working);
    }
  }

  function restoreCareer(saved, day = profile.day) {
    if (!saved || saved.day !== day) return null;
    const layersOK = layers => Array.isArray(layers) && layers.every(l =>
      Object.hasOwn(LIQUIDS, l.liquid) && Number.isFinite(l.amount) && l.amount >= 0 && l.amount <= 1);
    try {
      const d = JSON.parse(JSON.stringify(saved));
      // Imported labels can appear inside HTML templates.
      if (!d.active || !Number.isInteger(d.comboStreak) || !Object.hasOwn(WEATHERS, d.weather) ||
          ![d.earnedSales, d.earnedTips, d.restockCost, d.servedCount, d.walkouts, d.starsSum].every(Number.isFinite) ||
          /[<>]|\\"/.test(JSON.stringify(d)) ||
          !Array.isArray(d.queue) || !d.queue.length || d.queue.length > 10 ||
          !Array.isArray(d.reviews) || d.reviews.length !== d.index || d.index > d.queue.length ||
          !Array.isArray(d.quests) || d.quests.length !== 3 ||
          !d.quests.every(q => q && Number.isFinite(q.progress) && Number.isFinite(q.target) &&
            Number.isFinite(q.rewardCoins) && Number.isFinite(q.rewardStars)) ||
          !d.reviews.every(rv => Number.isInteger(rv.stars) && rv.stars >= 0 && rv.stars <= 3 &&
            typeof rv.custExprImg === 'string' && /^assets\/cust_\w+\.(png|webp|svg)$/.test(rv.custExprImg))) return null;
      // BP3 saves can travel between the PNG and WebP builds.
      const rasterExt = CUSTOMERS.find(c => /\.(png|webp)$/.test(c.img)).img.split('.').pop();
      for (const review of d.reviews) {
        review.custExprImg = review.custExprImg.replace(/\.(png|webp)$/, '.' + rasterExt);
      }
      // Older or hand-edited saves may lack waste tracking; never let it turn the day report into NaN.
      if (!Number.isInteger(d.patienceWalkouts) || d.patienceWalkouts < 0 || d.patienceWalkouts > d.walkouts) d.patienceWalkouts = 0;
      d.wasteCost = Number.isFinite(d.wasteCost) && d.wasteCost >= 0 ? d.wasteCost : 0;
      for (const o of d.queue) {
        o.customer = CUSTOMERS.find(c => c.id === o.customerId);
        if (!o.customer || !o.recipe || !layersOK(o.layers) || !o.layers.length ||
            !Array.isArray(o.toppings) || !o.toppings.every(t => CUSTOM_TOPPING_IDS.includes(t)) ||
            (o.snack && !SNACK_IDS.includes(o.snack)) || !Number.isFinite(o.price) ||
            !Number.isFinite(o.patience) || !(o.maxPatience > 0)) return null;
        o.perfectLayersHit = new Set(o.perfectLayersHit);
        o.serving = false;
      }
      const c = d.cup;
      if (c && (!layersOK(c.layers) || !Array.isArray(c.ice) || c.ice.length > 15 ||
          c.ice.length !== c.iceScoops * 3 || !c.ice.every(i => Number.isFinite(i.rx) && Number.isFinite(i.ry)) ||
          !Array.isArray(c.boba) || c.boba.length > 16 || !c.boba.every(b => Number.isFinite(b.xOff)) ||
          (c.snack && !SNACK_IDS.includes(c.snack)))) return null;
      return d;
    } catch (_) {
      return null;
    }
  }

  function practicePicker() {
    if (!ready || gameMode === 'endless' || privateOrder) return;
    if (!requireFeature('practice')) return;
    stopPouring();
    closeAllModals();
    const list = document.getElementById('practiceList');
    list.replaceChildren();
    for (const recipe of getUnlockedRecipes()) {
      const choice = document.createElement('button');
      choice.className = 'practice-choice';
      const layers = recipe.layers.map(l => LIQUIDS[l.liquid].short + ' ' + fmt(Math.round(l.amount*100)) + '%');
      choice.innerHTML = `<img src="${recipe.img}" alt=""><span>${recipe.name}<small>${layers.join(' · ')}${recipe.needsShake ? t('practice.shake') : ''}</small></span>`;
      choice.onclick = () => startPractice(recipe);
      list.appendChild(choice);
    }
    document.getElementById('practiceModal').classList.add('open');
  }

  function startPractice(recipe) {
    if (!recipe || gameMode === 'endless' || gameMode === 'challenge') return;
    if (!privateOrder && !requireFeature('practice')) return;
    stopPouring();
    if (gameMode !== 'practice') {
      practiceFromTitle = onStartScreen;
      if (dayState?.active) saveProfile(true);
    }
    closeAllModals();
    hideStartScreen();
    practiceRecipe = recipe;
    gameMode = 'practice';
    if (privateOrder) {
      document.getElementById('gameFrame').classList.add('story-brew');
      document.getElementById('btnRepeatPractice').disabled = false;
    }
    dayState = endlessState = null;
    pendingRestockDay = null;
    restockDraft = null;
    comboStreak = 0;
    document.getElementById('gameFrame').classList.add('practicing');
    // Barista Week speed run: keep the 24s countdown bar visible.
    document.getElementById('gameFrame').classList.toggle('practicing-speed', !!privateOrder?.speedSec);
    document.getElementById('btnEndless').classList.remove('active-endless');
    renderPracticeLabels();
    updateDayBuffBar();
    updateComboUI();
    applyBranchTheme();
    updateDecorVisuals();
    liquidTrayPage = Math.max(0, getLiquidTrayIndex(recipe.layers[0].liquid));
    toppingTrayPage = 0;
    renderDispensers();
    loadNextCustomer();
    syncGameplay();
  }

  function renderPracticeLabels() {
    document.getElementById('btnFinishPractice').textContent = privateOrder
      ? (privateOrder.key ? t('practice.toShift') : t('practice.toStory'))
      : t('practice.exit');
    document.getElementById('btnEndless').textContent = t('practice.leave');
    document.getElementById('btnEndless').title = t('practice.exit');
    document.getElementById('goalStrip').title = t('practice.change');
    document.getElementById('dayText').textContent = privateOrder?.key ? t('practice.theme') : privateOrder ? t('practice.friend') : t('practice.short');
  }

  function clearPractice() {
    if (!practiceRecipe) return;
    practiceRecipe = null;
    if (privateOrder) {
      privateOrder = null;
      document.getElementById('gameFrame').classList.remove('story-brew');
      document.getElementById('btnFinishPractice').textContent = t('practice.exit');
      document.getElementById('btnRepeatPractice').disabled = false;
    }
    document.getElementById('gameFrame').classList.remove('practicing', 'practicing-speed');
    updatePartnerGuest();
    document.getElementById('btnEndless').title = t('hud.rushTitle');
    document.getElementById('goalStrip').title = t('hud.branches');
  }

  function exitPractice() {
    if (gameMode !== 'practice') return;
    const session = privateOrder;
    if (session && !session.settled) {
      if (session.key && profile.workshop?.metrics) profile.workshop.metrics.aborts++;
      else if (!session.key && profile.tales?.metrics) profile.tales.metrics.aborts++;
      saveProfile();
    }
    if (practiceFromTitle) showStartScreen();
    else if (session?.finished) {
      clearPractice();
      closeAllModals();
      gameMode = 'career';
      dayState = session.finished;
      order = cup = null;
      syncGameplay();
      applyBranchTheme();
      updateTopResources();
      updateTaleReport();
      updateWorkshopReport();
      updateGraduationReport();
      updateProjectReport();
      document.getElementById('dayModal').classList.add('open');
    } else enterCareer();
    if (session?.key) openJournal('workshop');
    else if (session) openTale(session.id);
  }

  function openChallengesModal() {
    if (!challenges) return;
    stopPouring();
    if (gameMode !== 'challenge') challengeFromTitle = onStartScreen;
    closeAllModals();
    if (!profile.challenges) profile.challenges = challenges.clean();
    const total = challenges.totalStars(profile.challenges);
    document.getElementById('challengesTitle').textContent = t('challenge.total', { total });
    const list = document.getElementById('challengesList');
    list.innerHTML = '';
    challenges.STAGES.forEach((st) => {
      const unlocked = challenges.isUnlocked(profile.challenges, st.id);
      const earned = profile.challenges.stars[String(st.id)] || 0;
      const row = document.createElement('div');
      row.className = 'challenge-row' + (earned > 0 ? ' cleared' : !unlocked ? ' locked' : '');
      const starStr = earned > 0 ? '⭐'.repeat(earned) + '☆'.repeat(3 - earned) : (unlocked ? '☆☆☆' : '');
      row.innerHTML = `
        <div class="shop-ico">${st.icon}</div>
        <div class="shop-info">
          <div class="t">${st.title}<span class="challenge-stars">${starStr}</span></div>
          <div class="d">${st.desc}</div>
          <div class="d"><span class="nowrap">${t('challenge.first')}: +${st.rewardCoins}🪙</span> · <span class="nowrap">3⭐: +${st.rewardTickets3Star}🎟️</span></div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.className = 'shop-buy' + (earned === 3 ? ' owned' : '');
      btn.dataset.challengeStage = st.id;
      btn.textContent = !unlocked ? '🔒' : earned > 0 ? t('challenge.replay') : t('challenge.start');
      btn.disabled = !unlocked;
      if (unlocked) {
        btn.onclick = () => startChallenge(st.id);
      }
      row.appendChild(btn);
      list.appendChild(row);
    });
    document.getElementById('challengesModal').classList.add('open');
  }

  function startChallenge(stageId) {
    if (!challenges) return;
    if (!profile.challenges) profile.challenges = challenges.clean();
    const isDaily = stageId === 'daily';
    if (isDaily && !isFeatureOpen('challenges')) return;
    if (!isDaily && !challenges.isUnlocked(profile.challenges, stageId)) return;
    const stage = isDaily ? challenges.dailyStage(todayIsoDate()) : challenges.STAGES.find((s) => s.id === stageId);
    if (!stage) return;
    if (isDaily && gameMode !== 'challenge') challengeFromTitle = onStartScreen || (gameMode === 'endless' && endlessFromTitle);
    if (isDaily && gameMode === 'career' && window.CoachGuide) window.CoachGuide.dismissCoach('daily_challenge');
    if (gameMode === 'career' && dayState?.active) saveProfile(true);
    clearPractice();
    gameMode = 'challenge';
    dayState = endlessState = null;
    pendingRestockDay = null;
    pendingRestockCost = 0;
    pendingMarketingId = 'none';
    restockDraft = null;
    comboStreak = 0;
    hideStartScreen();
    closeAllModals();

    const allRecipesById = Object.fromEntries(RECIPES.map((r) => [r.id, r]));
    const queue = stage.recipeIds.map((rid, i) => {
      const rec = allRecipesById[rid] || RECIPES[0];
      const cust = CUSTOMERS[((stage.daily ? stage.custOffset : stage.id) + i) % CUSTOMERS.length];
      return makeSingleOrder(rec, cust, stage.allVip, stage.allMystery, Math.max(2, Math.ceil((stage.daily ? stage.level : stage.id) / 3)), -1, {
        basic: true,
        patienceMult: stage.patienceMult
      });
    });

    challengeState = {
      stage,
      queue,
      index: 0,
      results: [],
      trashes: 0,
      active: true
    };

    document.getElementById('btnEndless').classList.add('active-endless');
    document.getElementById('btnEndless').textContent = t('meta.exit');
    document.getElementById('dayText').textContent = stage.daily ? t('dailyc.day') : t('challenge.day', { id: stage.id });
    updateTopResources();
    applyBranchTheme();
    updateDecorVisuals();
    updateHelperBadge();
    updateComboUI();
    updateDayBuffBar();
    renderSnackTrayBar();
    renderDispensers();
    loadNextCustomer();
    syncGameplay();
  }

  // Daily special: no stage-list stars, one ticket + XP reward per date, best stars kept for the day.
  function finishDailyChallenge(st, evalRes) {
    if (!profile.dailyMeta) profile.dailyMeta = dailyMeta.clean();
    const res = dailyMeta.settleDaily(profile.dailyMeta, st.date, evalRes.stageStars);
    const levels = {};
    if (res.xp > 0) awardBaristaXp(res.xp, levels);
    saveProfile(true);
    updateQuestBadgeUI();
    window.BaristaAudio.playResult(Math.max(1, evalRes.stageStars));
    document.getElementById('challengeResultTitle').textContent = evalRes.stageStars > 0
      ? t('dailyc.won', { stars: '⭐'.repeat(evalRes.stageStars) }) : t('dailyc.lost');
    const rewardText = res.first ? `+${res.tickets} 🎟️ · +${res.xp} XP`
      : res.best >= dailyMeta.DAILY_CHALLENGE_REWARD.minStars ? t('dailyc.claimed') : t('dailyc.need');
    const body = document.getElementById('challengeResultBody');
    body.replaceChildren();
    [[t('challenge.target'), st.title], [t('challenge.perfect'), `${evalRes.threeStars}/${st.count}`],
      [t('challenge.passed'), `${evalRes.passedOrders}/${st.count}`],
      ...(st.zeroWaste ? [[t('challenge.trash'), String(evalRes.trashes)]] : []),
      [t('dailyc.best'), '⭐'.repeat(res.best) || '—'],
      [t('challenge.rewards'), rewardText]].forEach(([k, v]) => {
      const line = document.createElement('div');
      line.className = 'score-line';
      const a = document.createElement('span'); a.textContent = k;
      const b = document.createElement('span'); b.textContent = v;
      line.append(a, b);
      body.appendChild(line);
    });
    document.getElementById('btnNextChallenge').style.display = 'none';
    document.getElementById('btnRetryChallenge').dataset.retryStage = 'daily';
    openChallengeResult(levels);
  }

  // Card for today's daily special (quests tab and title), or null while challenges are still closed.
  function dailyChallengeCard(compact = false) {
    if (!challenges || !dailyMeta || !isFeatureOpen('challenges')) return null;
    if (!profile.dailyMeta) profile.dailyMeta = dailyMeta.clean();
    const today = todayIsoDate();
    const st = challenges.dailyStage(today);
    const rec = dailyMeta.dailyBest(profile.dailyMeta, today);
    const btn = document.createElement('button');
    btn.className = compact ? 'start-today-quests' : 'daily-challenge-card';
    btn.id = compact ? 'btnStartDailyChallenge' : 'btnDailyChallenge';
    btn.textContent = rec.claimed
      ? t('dailyc.cardDone', { title: st.title, stars: '⭐'.repeat(rec.best) })
      : t('dailyc.card', { title: st.title, tickets: dailyMeta.DAILY_CHALLENGE_REWARD.tickets, xp: dailyMeta.DAILY_CHALLENGE_REWARD.xp });
    btn.onclick = () => {
      if (!btn.isConnected) return;
      window.BaristaAudio.playPop();
      startChallenge('daily');
    };
    return btn;
  }

  function exitChallenge() {
    challengeState = null;
    if (challengeFromTitle) showStartScreen();
    else enterCareer();
  }

  function handleChallengeWalkout() {
    if (gameMode !== 'challenge' || !challengeState?.active || !order || order.serving) return;
    order.serving = true;
    stopPouring();
    updateServeButton();
    challengeState.results.push({ stars: 0, walkout: true });
    challengeState.index++;
    setCustomerExpression('angry', true);
    popFeedback(t('challenge.left'));
    const mySeq = ++serveSeqId;
    setTimeout(() => {
      // A newer stage or customer bumps serveSeqId, so this stale timeout must not reset it.
      if (mySeq === serveSeqId && gameMode === 'challenge' && challengeState?.active) loadNextCustomer();
    }, 550);
  }

  function finishChallenge() {
    if (!challenges || !challengeState) return;
    challengeState.active = false;
    syncDesktopPanels();
    syncGameplay();
    const st = challengeState.stage;
    const evalRes = challenges.evaluateRun(st, challengeState.results, challengeState.trashes);
    if (st.daily) return finishDailyChallenge(st, evalRes);
    if (!profile.challenges) profile.challenges = challenges.clean();
    const reward = challenges.settleStage(profile.challenges, st, evalRes.stageStars);
    if (reward.coins > 0) addCoins(reward.coins);
    const levels = {};
    if (reward.xp > 0) awardBaristaXp(reward.xp, levels);
    if (reward.tickets > 0) {
      if (!profile.dailyMeta && dailyMeta) profile.dailyMeta = dailyMeta.clean();
      if (profile.dailyMeta) profile.dailyMeta.tickets += reward.tickets;
    }
    saveProfile(true);
    window.BaristaAudio.playResult(Math.max(1, evalRes.stageStars));

    document.getElementById('challengeResultTitle').textContent =
      evalRes.stageStars > 0
        ? t('challenge.won', { id: st.id, stars: '⭐'.repeat(evalRes.stageStars) })
        : t('challenge.lost', { id: st.id });

    const rewardParts = [];
    if (reward.coins > 0) rewardParts.push(`+${reward.coins} 🪙`);
    if (reward.xp > 0) rewardParts.push(`+${reward.xp} XP`);
    if (reward.tickets > 0) rewardParts.push(`+${reward.tickets} 🎟️`);

    document.getElementById('challengeResultBody').innerHTML = `
      <div class="score-line"><span>${t('challenge.target')}</span><span>${st.title}</span></div>
      <div class="score-line"><span>${t('challenge.perfect')}</span><span>${evalRes.threeStars}/${st.count}</span></div>
      <div class="score-line"><span>${t('challenge.passed')}</span><span>${evalRes.passedOrders}/${st.count}</span></div>
      ${st.zeroWaste ? `<div class="score-line"><span>${t('challenge.trash')}</span><span>${evalRes.trashes}</span></div>` : ''}
      <div class="score-line"><span>${t('challenge.rewards')}</span><span style="color:#2e7d3b;">${rewardParts.length ? rewardParts.join(' · ') : t('challenge.claimed')}</span></div>
    `;
    const nextBtn = document.getElementById('btnNextChallenge');
    const hasNext = st.id < challenges.STAGES.length && challenges.isUnlocked(profile.challenges, st.id + 1);
    nextBtn.style.display = hasNext ? 'block' : 'none';
    nextBtn.dataset.nextStage = st.id + 1;
    document.getElementById('btnRetryChallenge').dataset.retryStage = st.id;
    openChallengeResult(levels);
  }

  function openChallengeResult(levels) {
    closeAllModals();
    document.getElementById('challengeResultModal').classList.add('open');
    if (levels.graduated) applyBranchTheme();
    else if (levels.level) showLevelFeedback(levelNotice(levels.before, levels.level));
  }

  function enterCareer() {
    clearPractice();
    if (!ready) return;
    stopPouring();
    hideStartScreen();
    if (profile.needsRestock) {
      serveSeqId++;
      gameMode = 'career';
      challengeState = endlessState = dayState = order = cup = null;
      pendingRestockCost = profile.pendingRestockCost || 0;
      pendingMarketingId = profile.pendingMarketingId || 'none';
      if (graduation) graduation.sync(profile, 0, getUnlockedRecipes());
      document.getElementById('dayText').textContent = t('start.day', { n: fmt(profile.day) });
      updateTopResources();
      openRestockModal(profile.day);
      celebrateGraduationIfDue();
    } else {
      startDay(profile.day);
    }
  }

  // Hearts when the shift began, for the "now a Regular / Friend" moments in the day report.
  // A shift resumed after a reload starts counting from the reload.
  let shiftHearts = null;
  function renderFriendMoments() {
    const box = document.getElementById('dayFriends');
    if (!box) return;
    box.replaceChildren();
    const moments = friendship && shiftHearts?.day === dayState?.day
      ? friendship.tierMoments(shiftHearts.hearts, profile.hearts, CUSTOMERS) : [];
    moments.forEach((m) => {
      const card = document.createElement('button');
      card.className = 'friend-moment';
      const portrait = document.createElement('img');
      portrait.src = m.img;
      portrait.alt = '';
      const head = document.createElement('b');
      head.textContent = t('moment.head', { icon: m.tier.icon, name: m.name, tier: m.tier.name });
      const line = document.createElement('span');
      line.textContent = '“' + m.line + '”';
      card.append(portrait, head, line);
      card.onclick = () => { window.BaristaAudio.playPop(); openRecipesModal('customers'); };
      box.appendChild(card);
    });
    box.hidden = !moments.length;
  }

  function startDay(dayNum) {
    gameMode = 'career';
    challengeState = endlessState = null;
    hudCoachShownInShift = false;
    profile.day = dayNum;
    const resumed = restoreCareer(profile.career);
    if (!resumed || shiftHearts?.day !== dayNum) shiftHearts = { day: dayNum, hearts: { ...(profile.hearts || {}) } };
    comboStreak = resumed?.comboStreak || 0;
    // Reconstruct previous FEVER entries even if the combo has since ended.
    shiftCelebrated = resumed?.reviews.some(({ stars }, i, reviews) =>
      stars === 3 && reviews[i - 1]?.stars === 3 && reviews[i - 2]?.stars === 3) ?? false;
    doubleAdClaimed = false;
    closeAllModals();

    const weatherId = dayNum < paceDay('weather') ? 'sunny' : (profile.nextWeather || 'sunny');
    const marketingId = pendingMarketingId || 'none';
    const hotTrendActive = (profile.hotTrendDays || 0) > 0;
    const built = resumed || buildDayQueue(dayNum, weatherId, marketingId, hotTrendActive);
    const { queue, isRushDay, hasCriticToday } = built;

    dayState = resumed || {
      day: dayNum,
      isRushDay,
      weather: weatherId,
      marketingId,
      hotTrendActive,
      hasCriticToday,
      gotNewCard: false,
      queue,
      quests: buildDailyQuests(dayNum, queue),
      index: 0,
      earnedSales: 0,
      earnedTips: 0,
      restockCost: pendingRestockCost,
      wasteCost: 0,
      walkouts: 0,
      patienceWalkouts: 0,
      starsSum: 0,
      servedCount: 0,
      reviews: [],
      active: true
    };
    if (!resumed) journey.start(profile.journey,dayNum);
    if (!resumed && built.usedInviteCustId && profile.pendingInviteCustId === built.usedInviteCustId) {
      profile.pendingInviteCustId = null;
    }
    journal.recordDate(profile.journal, todayIsoDate());
    journal.recordMilestones(profile, window.BARISTA_DATA);
    profile.pendingRestockCost = 0;
    profile.pendingMarketingId = 'none';
    pendingRestockCost = 0;
    pendingRestockDay = null;
    pendingMarketingId = 'none';
    restockDraft = null;
    updateQuestBadgeUI();
    updateDayBuffBar();

    document.getElementById('btnEndless').classList.remove('active-endless');
    document.getElementById('btnEndless').textContent = t('hud.rush');
    renderDayLabel(dayNum, isRushDay, dayState.weather);
    updateTopResources();
    applyBranchTheme();
    updateDecorVisuals();
    updateHelperBadge();
    updateComboUI();
    renderDispensers();
    loadNextCustomer(resumed?.cup);
    if (!dayState.active) return;
    saveProfile();
    if (isRushDay && !resumed) {
      setTimeout(() => {
        if (dayState && dayState.active && dayState.day === dayNum) {
          popFeedback(t('play.rush', { n: fmt(queue.length) }));
        }
      }, 280);
    }
    syncGameplay();
  }

  function renderDayLabel(dayNum, isRushDay, weather) {
    const wIcon = (WEATHERS[weather] || WEATHERS.sunny).icon;
    document.getElementById('dayText').textContent = (isRushDay ? '🔥' : wIcon) + ' ' + t('start.day', { n: fmt(dayNum) });
  }

  let endlessFromTitle = false;
  function leaveEndless() {
    if (endlessFromTitle) { endlessFromTitle = false; showStartScreen(); } else enterCareer();
  }

  function startEndlessMode(fromTitle = false) {
    if (fromTitle) hideStartScreen();
    if (gameMode !== 'endless') endlessFromTitle = fromTitle;
    stopPouring();
    if (gameMode === 'career' && dayState?.active) saveProfile(true);
    clearPractice();
    gameMode = 'endless';
    challengeState = dayState = null;
    pendingRestockDay = null;
    pendingRestockCost = 0;
    pendingMarketingId = 'none';
    restockDraft = null;
    comboStreak = 0;
    updateDayBuffBar();
    renderSnackTrayBar();
    closeAllModals();

    endlessState = {
      score: 0,
      lives: 3,
      reviveUsed: false,
      coinsEarned: 0,
      previousBest: profile.bestEndless,
      bonus: 0,
      active: true
    };
    shiftCelebrated = false;

    document.getElementById('btnEndless').classList.add('active-endless');
    document.getElementById('btnEndless').textContent = t('meta.exit');
    document.getElementById('dayText').textContent = t('rush.day');
    updateTopResources();
    applyBranchTheme();
    updateDecorVisuals();
    updateHelperBadge();
    updateComboUI();
    renderDispensers();
    loadNextCustomer();
    syncGameplay();
  }

  let currentCustomerExpr = 'idle';
  const preloadedImgs = new Map();

  function cacheImage(src) {
    if (!src || preloadedImgs.has(src)) return;
    const im = new Image();
    im.decoding = 'async';
    im.src = src;
    preloadedImgs.set(src, im);
  }

  function preloadCustomerExpressions() {
    getUnlockedCustomers().forEach((c) => {
      if (c.img) cacheImage(c.img);
    });
  }

  function preloadActiveCustomer(cust) {
    if (!cust || !cust.expressions) return;
    Object.values(cust.expressions).forEach((src) => cacheImage(src));
  }

  // 5C festival: the second friend of the pair stands next to the ordering guest.
  function updatePartnerGuest(expr = 'idle') {
    const el = document.getElementById('customerPartnerImg');
    if (!el) return;
    const partner = gameMode === 'practice' ? privateOrder?.partnerCustomer : null;
    el.hidden = !partner;
    if (!partner) { el.removeAttribute('src'); return; }
    el.src = (partner.expressions && partner.expressions[expr]) || partner.img;
    el.alt = partner.name;
  }

  function setCustomerExpression(expr, animate = true) {
    if (!order || !order.customer) return;
    const imgEl = document.getElementById('customerImg');
    const boxEl = document.getElementById('customerBox');
    if (!imgEl) return;

    const fallbackSrc = order.customer.img;
    const targetSrc = (order.customer.expressions && order.customer.expressions[expr]) || fallbackSrc;
    const changed = currentCustomerExpr !== expr || !imgEl.getAttribute('src') || imgEl.getAttribute('src') !== targetSrc;
    currentCustomerExpr = expr;

    if (boxEl) {
      boxEl.classList.toggle('impatient', expr === 'impatient');
    }

    if (changed) {
      imgEl.dataset.retryCount = '0';
      imgEl.onerror = () => {
        const retries = Number(imgEl.dataset.retryCount || 0);
        if (retries === 0) {
          imgEl.dataset.retryCount = '1';
          const sep = targetSrc.includes('?') ? '&' : '?';
          imgEl.src = `${targetSrc}${sep}r=${Date.now()}`;
        } else if (retries === 1 && targetSrc !== fallbackSrc && fallbackSrc) {
          imgEl.dataset.retryCount = '2';
          imgEl.src = fallbackSrc;
        } else {
          imgEl.onerror = null;
        }
      };
      imgEl.src = targetSrc;
      if (animate) {
        imgEl.classList.remove('expr-pop');
        void imgEl.offsetWidth;
        imgEl.classList.add('expr-pop');
      }
    }
  }

  function loadNextCustomer(restoredCup = null) {
    document.getElementById('customerVoice')?.remove();
    lastTs = performance.now();
    serveSeqId++;
    if (gameMode === 'practice') {
      order = makeSingleOrder(practiceRecipe, privateOrder?.customer || CUSTOMERS[0], false, false, 1, -1, { basic: true });
      if (privateOrder?.snack) order.snack=privateOrder.snack;
      if (privateOrder?.speedSec) {
        order.maxPatience = privateOrder.speedSec;
        order.patience = privateOrder.speedSec;
      }
      document.getElementById('custProgress').textContent = '∞';
    } else if (gameMode === 'challenge' && challengeState) {
      if (challengeState.index >= challengeState.queue.length) {
        finishChallenge();
        return;
      }
      order = challengeState.queue[challengeState.index];
      document.getElementById('custProgress').textContent = `${fmt(challengeState.index + 1)}/${fmt(challengeState.queue.length)}`;
    } else if (gameMode === 'career') {
      if (dayState.index >= dayState.queue.length) {
        finishDay();
        return;
      }
      order = dayState.queue[dayState.index];
      document.getElementById('custProgress').textContent = `${fmt(dayState.index + 1)}/${fmt(dayState.queue.length)}`;
    } else {
      const unlocked = getUnlockedRecipes();
      const activeCusts = getUnlockedCustomers();
      const cust = activeCusts[Math.floor(Math.random() * activeCusts.length)];
      const isVip = endlessState.score > 0 && endlessState.score % 4 === 3;
      const isMystery = !isVip && endlessState.score >= 3 && Math.random() < 0.25;
      const baseRecipe = (!isMystery && profile.ownedLiquids.length >= 2 && Math.random() < 0.35)
        ? (generateCustomMixRecipe() || unlocked[0])
        : unlocked[Math.floor(Math.random() * unlocked.length)];
      order = makeSingleOrder(baseRecipe, cust, isVip, isMystery, profile.day, endlessState.score);
      document.getElementById('custProgress').textContent = '❤️'.repeat(endlessState.lives);
    }

    cup = restoredCup || createEmptyCup();
    pouringLiquid = null;
    const fx = document.getElementById('fxOverlay');
    if (fx) fx.innerHTML = '';
    window.BaristaAudio.stopPour();
    window.BaristaAudio.playBell();

    const box = document.getElementById('customerBox');
    box.classList.remove('leaving', 'happy', 'sipping', 'sad', 'impatient');
    box.classList.add('entering');
    document.querySelector('.patience-wrap')?.classList.remove('urgent');
    currentCustomerExpr = '';
    preloadActiveCustomer(order.customer);
    setCustomerExpression('idle', false);
    updatePartnerGuest();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => box.classList.remove('entering'));
    });

    const ticket = document.getElementById('orderTicket');
    ticket.classList.remove('fading-out', 'scored');
    document.getElementById('cupReport').hidden = true;
    ticket.classList.toggle('vip-order', order.isVip);
    ticket.classList.toggle('critic-order', !!order.isCritic);
    ticket.classList.toggle('mystery-order', order.isMystery && !order.mysteryRevealed);
    ticket.classList.toggle('custom-order', !!order.isCustomMix && !order.isVip && !order.isMystery && !order.isCritic);

    renderOrderTicket();
    updateTopResources();
    updateHelperBadge();
    renderSnackTrayBar();
    updateChecklistAndHints();
    updateShakeButton();
    updateServeButton();
    if (restoredCup) maybeTriggerHelperCat();
    fitOrderTicket();
    if (syncHudCoach()) drawCupScene(0);
  }

  function syncHudCoach() {
    if (!window.CoachGuide || !ready || onStartScreen || adBusy) return null;
    if (gameMode !== 'career' || !dayState?.active || dayState.day < 2 || dayState.index !== 0) return null;
    if (hudCoachShownInShift || !order || order.serving) return null;
    if (document.querySelector('.modal-overlay.open')) return null;
    const ptr = document.getElementById('tutPointer');
    if (ptr && ptr.style.display !== 'none') return null;
    const shownId = window.CoachGuide.syncCoach('hud', { day: dayState.day });
    if (shownId) {
      hudCoachShownInShift = true;
      syncGameplay();
    }
    return shownId;
  }

  // CSS handles pointer and viewport changes, so resizing never needs a render loop.
  function syncDesktopPanels() {
    const byId = id => document.getElementById(id);
    const playing = !onStartScreen && order && isSessionActive();
    const careerExtras = playing && gameMode === 'career' && dayState.day >= 2;
    byId('desktopLeft').hidden = !playing;
    byId('desktopRight').hidden = !careerExtras;
    byId('desktopHot').hidden = !careerExtras;
    if (!playing) return;

    const mystery = isMysteryHidden();
    byId('desktopDrink').textContent = mystery ? t('order.guess') : order.recipe.name;
    const layers = byId('desktopLayers');
    layers.replaceChildren();
    layers.hidden = mystery;
    byId('desktopExtras').textContent = mystery ? order.recipe.riddle : [
      order.ice ? t('order.ice', { n: fmt(order.ice) }) : t('order.noIce'),
      ...order.toppings.map(id => TOPPINGS[id].name),
      order.needsShake && t('desktop.shake'),
      order.snack && SNACKS[order.snack].name
    ].filter(Boolean).join(' · ');
    if (!mystery) {
      for (const layer of order.layers) {
        const item = document.createElement('li');
        item.textContent = LIQUIDS[layer.liquid].name + ' ' + fmt(Math.round(layer.amount * 100)) + '%';
        layers.appendChild(item);
      }
    }
    if (!careerExtras) return;

    const hot = dailyHotRecipe();
    byId('desktopHot').hidden = !hot;
    byId('desktopHot').textContent = hot ? t('today.hot', { name: hot.name }) : '';
    const quests = byId('desktopQuests');
    quests.replaceChildren();
    for (const q of dayState.quests) {
      const row = document.createElement('p');
      const count = document.createElement('span');
      count.className = 'nowrap';
      count.textContent = fmt(q.progress) + '/' + fmt(q.target) + (q.claimed ? ' ✓' : '');
      row.append(shiftTitle(q), count);
      const bar = document.createElement('progress');
      bar.max = q.target;
      bar.value = q.progress;
      row.appendChild(bar);
      quests.appendChild(row);
    }
    byId('desktopGoal').textContent = window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA).text;
    renderTomorrow(byId('desktopTomorrow'), tomorrowLabel(dayState.day));
  }

  function renderOrderTicket() {
    if (gameMode === 'career' || gameMode === 'endless') {
      if (order.isCustomMix && order.layers.length === 2) {
        const copy = mixCopy(order.layers, order.needsShake, order.ice, order.toppings);
        order.recipe = { ...order.recipe, ...copy, riddle: copy.quote };
        order.quote = copy.quote;
      } else {
        const recipe = [...RECIPES, ...SIGNATURE_RECIPES, ...CHARACTER_RECIPES, ...TRIPLE_LAYER_RECIPES]
          .find(r => r.id === order.recipe.id);
        if (recipe) {
          order.recipe = recipe;
          if (!order.isGradPartner && !order.isHouseSignature) {
            order.quote = orderQuote(recipe, order.ice, order.toppings, order.snack);
          }
        }
      }
    } else if (gameMode === 'practice' && !privateOrder) {
      order.quote = order.recipe.quote;
    }
    const loyalTag = orderLoyalTag();
    syncDesktopPanels();
    const inChallenge = gameMode === 'challenge';

    if (order.isMystery && !order.mysteryRevealed) {
      document.getElementById('orderTitle').innerHTML = `<span class="mystery-badge">${t('order.mystery')}</span>`;
      document.getElementById('orderQuote').textContent = order.recipe.riddle;
    } else if (order.isCritic) {
      document.getElementById('orderTitle').innerHTML = `<span class="critic-badge">${t('order.critic')}</span>${order.recipe.name}${loyalTag}`;
      document.getElementById('orderQuote').textContent = t('order.criticQuote', { quote: order.quote });
    } else if (order.isVip) {
      const subBadge = order.recipe.isTripleLayer
        ? `<span class="triple-badge">${t('order.triple')}</span>`
        : order.isCustomMix
          ? `<span class="custom-badge">${t('order.mixBadge')}</span>`
          : isCustomizedOrder(order)
            ? `<span class="mod-badge">${t('order.custom')}</span>`
            : '';
      document.getElementById('orderTitle').innerHTML = `<span class="vip-badge">${t(inChallenge ? 'order.vipBadge' : 'order.vipBonusBadge')}</span>${subBadge}${order.recipe.name}${loyalTag}`;
      document.getElementById('orderQuote').textContent = inChallenge || order.isCustomMix || isCustomizedOrder(order) || order.snack
        ? t('order.vip', { quote: order.quote })
        : t('order.vipFast');
    } else if (order.recipe.isTripleLayer) {
      document.getElementById('orderTitle').innerHTML = `<span class="triple-badge">${t('order.triple')}</span>${order.recipe.name}${loyalTag}`;
      document.getElementById('orderQuote').textContent = order.quote;
    } else if (order.recipe.isCharacterRecipe) {
      document.getElementById('orderTitle').innerHTML = `<span class="char-badge">${t('order.friend')}</span>${order.recipe.name}${loyalTag}`;
      document.getElementById('orderQuote').textContent = order.quote;
    } else if (order.recipe.isSignature) {
      document.getElementById('orderTitle').innerHTML = `<span class="sig-badge">${t('order.signatureBadge')}</span>${order.recipe.name}${loyalTag}`;
      document.getElementById('orderQuote').textContent = order.quote;
    } else if (order.isCustomMix) {
      document.getElementById('orderTitle').innerHTML = `<span class="custom-badge">${t('order.own')}</span>${order.recipe.name}${loyalTag}`;
      document.getElementById('orderQuote').textContent = order.quote;
    } else if (isCustomizedOrder(order)) {
      document.getElementById('orderTitle').innerHTML = `<span class="mod-badge">${t('order.custom')}</span>${order.recipe.name}${loyalTag}`;
      document.getElementById('orderQuote').textContent = order.quote;
    } else {
      document.getElementById('orderTitle').innerHTML = `${order.recipe.name}${loyalTag}`;
      document.getElementById('orderQuote').textContent = order.quote;
    }
    const gradBadge = gradVisitBadge();
    if (gradBadge) document.getElementById('orderTitle').insertAdjacentHTML('afterbegin', gradBadge);
    // Chips already say what a regular order needs; the customer's line only stays where it carries
    // information the chips cannot show (riddles, critic, special requests, partner visits, other modes).
    const shiftMode = gameMode === 'career' || gameMode === 'endless';
    document.getElementById('orderQuote').hidden = shiftMode
      && !(order.isMystery && !order.mysteryRevealed)
      && !order.isCritic && !order.isCustomMix
      && !order.isGradPartner && !order.isHouseSignature;
    const snackPriceTxt = order.snack ? ` (+${fmt(snackSellPrice(order.snack))}🪙)` : '';
    const price = document.getElementById('orderPrice');
    price.hidden = inChallenge;
    price.textContent = inChallenge ? '' : gameMode === 'practice' ? '∞' :
      gameMode === 'endless' ? `≈${fmt(Math.round(order.price * .65))} 🪙` : `${order.isDailyHot ? '🔥 ' : ''}${fmt(order.price)} 🪙${snackPriceTxt}`;
  }

  // The checklist can shrink and scroll even when the ticket itself fits.
  function fitOrderTicket() {
    const t = document.getElementById('orderTicket');
    if (!t?.classList || !t.scrollHeight) return;
    t.classList.remove('compact');
    const list = document.getElementById('orderChecklist');
    if (t.scrollHeight > t.clientHeight || list.scrollHeight > list.clientHeight) {
      t.classList.add('compact');
    }
  }

  /* ==========================================================================
     3. LIVE CHECKLIST, MYSTERY HINTS, SHAKE & HELPER CAT
     ========================================================================== */
  function isMysteryHidden() {
    return !!(order && order.isMystery && !order.mysteryRevealed);
  }

  function getActiveTargetLayerIndex() {
    if (!order || !cup) return -1;
    let cumTarget = 0;
    const totalFill = getTotalFill();
    for (let i = 0; i < order.layers.length; i++) {
      cumTarget += order.layers[i].amount;
      if (totalFill < cumTarget - 0.05) return i;
    }
    return -1;
  }

  function checkLayerDone(layerIdx) {
    if (!order || !cup) return false;
    const req = order.layers[layerIdx];
    const actual = cup.layers[layerIdx];
    if (!actual || actual.liquid !== req.liquid) return false;
    return Math.abs(actual.amount - req.amount) <= getPerfectTolerance() + 0.045;
  }

  function maybeTriggerHelperCat() {
    const lv = getEquipLvl('helper');
    if (gameMode === 'practice' || (gameMode === 'challenge' && challengeState?.stage?.noHelper) || lv <= 0 || !order || !cup || cup.helperTriggered || order.serving) return;
    // Helper cat respects Mystery Riddle (doesn't spoil the answer unless revealed)
    if (isMysteryHidden()) return;
    if (getActiveTargetLayerIndex() !== -1) return;

    cup.helperTriggered = true;
    const actions = [];
    const needIce = Math.max(0, order.ice - cup.iceScoops);
    for (let i = 0; i < needIce; i++) actions.push('ice');

    const hasTop = (id) => !isInventoryActive() || getToppingStock(id) > 0;
    if (lv >= 2) {
      if (order.toppings.includes('boba') && cup.boba.length === 0 && hasTop('boba')) actions.push('boba');
      if (order.toppings.includes('berry') && !cup.berry && hasTop('berry')) actions.push('berry');
      if (order.toppings.includes('citrus') && !cup.citrus && hasTop('citrus')) actions.push('citrus');
    }
    if (lv >= 4) {
      if (order.toppings.includes('cream') && !cup.cream && hasTop('cream')) actions.push('cream');
    }

    if (actions.length === 0) return;

    updateHelperBadge(t('play.helping'), true);
    const targetCup = cup;
    actions.forEach((act, idx) => {
      setTimeout(() => {
        if (!order || order.serving || cup !== targetCup) return;
        if (document.hidden || document.querySelector('.modal-overlay.open')) {
          cup.helperTriggered = false;
          updateHelperBadge();
          return;
        }
        if (act !== 'ice' || cup.iceScoops < order.ice) addTopping(act, true);
        if (idx === actions.length - 1) {
          setTimeout(() => { if (cup === targetCup) updateHelperBadge(); }, 550);
        }
      }, 150 + idx * 170);
    });
  }

  // ❤️ regular, 💌 favourite and 🌙 golden-hour tags shown after the order name.
  function orderLoyalTag() {
    const custHearts = profile.hearts[order.customer.id] || 0;
    const favorite = gameMode === 'career' && !isMysteryHidden() && journal.likes(order, order.snack);
    return (custHearts >= 3 ? ' ❤️' : '') + (favorite ? ' 💌' : '') + (order.isGoldenHour ? ` <span class="golden-hour-badge">${t('order.gold')}</span>` : '');
  }

  // 5E honorary visit badge, placed before the drink name so the title ellipsis never hides it.
  function gradVisitBadge() {
    if (!order?.isGradPartner && !order?.isHouseSignature) return '';
    const label = order.isGradPartner ? (order.isHouseSignature ? t('order.partnerSig') : t('order.partner')) : t('order.house');
    return `<span class="grad-sig-badge">${label}</span>`;
  }

  function revealMysteryHint() {
    if (!order || order.serving || !isMysteryHidden()) return;
    if (gameMode === 'challenge') {
      window.BaristaAudio.playTrash();
      popFeedback(t('order.solve'));
      return;
    }
    if (profile.coins >= 5) addCoins(-5);
    order.mysteryRevealed = true;
    syncDesktopPanels();
    markShiftGuideSeen('mystery_hint', false);
    saveProfile();
    document.getElementById('orderTicket').classList.remove('mystery-order');
    document.getElementById('orderTitle').innerHTML = `${order.recipe.name}${orderLoyalTag()}`;
    window.BaristaAudio.playPop();
    updateChecklistAndHints();
    updateShakeButton();
    maybeTriggerHelperCat();
  }

  function updateChecklistAndHints() {
    if (!order || !cup) return;
    const listEl = document.getElementById('orderChecklist');
    listEl.innerHTML = '';

    const hidden = isMysteryHidden();
    const { missing: missingNow, shortOnLiquid } = getOrderShortage();
    const shiftHints = gameMode === 'career' && !isLegacyPace() && !hidden && !order.serving;
    const showMistakes = shiftHints && profile.day >= 2;
    let snackTurn = false;
    // The next pouring step is the first layer not yet within tolerance. A layer can be "done" a little under
    // its mark, so once every layer is done the last one is topped up until the cup reaches the serve minimum.
    // Ice, shake and toppings come only after that, so the guide never points at a locked GIAO LY button.
    const layerSettled = (idx) => {
      const req = order.layers[idx], actual = cup.layers[idx];
      return checkLayerDone(idx) || cup.layers.length > idx + 1
        || (!!actual && actual.liquid === req.liquid && actual.amount > req.amount);
    };
    let stepLayerIdx = order.layers.findIndex((_, idx) => !layerSettled(idx));
    const fillShort = getTotalFill() + 1e-8 < getMinServeFill();
    const toppingUp = stepLayerIdx === -1 && fillShort;
    if (toppingUp) stepLayerIdx = order.layers.length - 1;
    const liquidsComplete = stepLayerIdx === -1;
    let neededLiquidId = null;
    const neededToppings = new Set();

    if (hidden) {
      const bar = document.createElement('div');
      bar.className = 'mystery-bar';
      if (gameMode !== 'challenge') {
        const reward = document.createElement('span');
        reward.className = 'check-chip';
        reward.textContent = gameMode === 'endless' ? '🕵️ +≈10🪙' : '🕵️ +15🪙';
        bar.appendChild(reward);
      }
      const btn = document.createElement('button');
      btn.className = 'hint-reveal-btn';
      if (gameMode === 'challenge') {
        btn.textContent = '💡 🔒';
        btn.setAttribute('aria-label', t('order.noHint'));
        btn.disabled = true;
      } else if (missingNow.length) {
        btn.textContent = t('order.short');
        btn.disabled = true;
      } else {
        btn.setAttribute('aria-label', t(profile.coins >= 5 ? 'order.hint' : 'order.freeHint'));
        btn.innerHTML = (profile.coins >= 5 ? '💡 −5🪙' : t('order.free'))
          + ' <span class="kbd-only kbd-inline">H</span>';
        btn.onclick = revealMysteryHint;
      }
      bar.appendChild(btn);
      listEl.appendChild(bar);
    } else {
      // p18: the chips carry special requests, layer order and stock problems, so no sentence is needed.
      const base = isCustomizedOrder(order) ? order.recipe : null;
      const layered = order.layers.length >= 2;
      const stockMark = (chip, name, blocking) => {
        if (!missingNow.includes(name)) return;
        chip.classList.add(blocking ? 'chip-short' : 'chip-warn');
        chip.prepend(blocking ? '✕ ' : '⚠️ ');
      };
      let activeStep = null;
      const stepChip = (done, pending = !done) => {
        const chip = document.createElement('span');
        chip.className = 'check-chip' + (done ? ' done' : '');
        if (pending && !activeStep) {
          activeStep = chip;
          chip.classList.add('active-step');
        }
        return chip;
      };
      order.layers.forEach((req, idx) => {
        const liq = LIQUIDS[req.liquid];
        const done = checkLayerDone(idx) && !(toppingUp && idx === stepLayerIdx);
        const chip = stepChip(done, idx === stepLayerIdx);
        if (showMistakes && isLayerMistaken(idx)) chip.classList.add('chip-short');
        const num = layered ? (['①', '②', '③', '④'][idx] || '') : '';
        chip.textContent = `${num}${done ? '✅' : liq.icon} ${liq.short} ${fmt(Math.round(req.amount * 100))}%`;
        if (!done && shortOnLiquid) stockMark(chip, liq.short, true);
        listEl.appendChild(chip);
      });
      if (stepLayerIdx >= 0) neededLiquidId = order.layers[stepLayerIdx].liquid;

      if (order.ice > 0) {
        const iceDone = cup.iceScoops === order.ice;
        const chip = stepChip(iceDone, cup.iceScoops < order.ice);
        chip.setAttribute('role', 'img');
        chip.setAttribute('aria-label', t('check.ice', { icon: '🧊', count: fmt(cup.iceScoops), total: fmt(order.ice) }));
        const dots = document.createElement('span');
        dots.className = 'ice-dots';
        for (let i = 0; i < Math.max(order.ice, cup.iceScoops); i++) {
          const dot = document.createElement('i');
          if (i < cup.iceScoops) dot.classList.add('on');
          if (i >= order.ice) dot.classList.add('over');
          dots.appendChild(dot);
        }
        chip.append('🧊', dots);
        if (base && order.ice !== base.ice) {
          chip.classList.add('chip-mod');
          chip.append(order.ice > base.ice ? ' ▲' : ' ▼');
        }
        listEl.appendChild(chip);
        if (cup.iceScoops < order.ice && liquidsComplete) neededToppings.add('ice');
      } else {
        const noIceOk = cup.iceScoops === 0;
        const chip = document.createElement('span');
        chip.className = 'check-chip' + (noIceOk ? ' done' : '');
        chip.textContent = t('check.none', { icon: noIceOk ? '✅' : '❌' });
        if (base && base.ice > 0) chip.classList.add('chip-mod');
        listEl.appendChild(chip);
      }

      if (order.needsShake) {
        const shDone = cup.shakes >= 3;
        const chip = stepChip(shDone);
        chip.textContent = t('check.shake', { icon: shDone ? '✅' : '🌀', n: fmt(cup.shakes) });
        listEl.appendChild(chip);
      }

      order.toppings.forEach((tId) => {
        const t = TOPPINGS[tId];
        const hasIt = (tId === 'boba' && cup.boba.length > 0)
          || (tId === 'cream' && cup.cream)
          || (tId === 'berry' && cup.berry)
          || (tId === 'citrus' && cup.citrus);
        const chip = stepChip(hasIt);
        const added = base && !base.toppings.includes(tId);
        chip.textContent = `${added ? '+' : ''}${hasIt ? '✅' : t.icon} ${t.name}`;
        if (added) chip.classList.add('chip-mod');
        if (!hasIt) stockMark(chip, t.name, false);
        listEl.appendChild(chip);
        if (!hasIt && liquidsComplete && (!isInventoryActive() || getToppingStock(tId) > 0)) neededToppings.add(tId);
      });

      // A topping the customer asked to leave out stays on the ticket, struck through.
      if (base) base.toppings.filter(tId => !order.toppings.includes(tId)).forEach((tId) => {
        const tp = TOPPINGS[tId];
        const chip = document.createElement('span');
        chip.className = 'check-chip chip-removed';
        chip.textContent = `${tp.icon} ${tp.name}`;
        chip.setAttribute('aria-label', t('order.remove', { item: tp.name }));
        listEl.appendChild(chip);
      });

      if (order.snack) {
        const sn = SNACKS[order.snack];
        const snDone = cup.snack === order.snack;
        const chip = stepChip(snDone);
        snackTurn = chip === activeStep;
        chip.textContent = `${snDone ? '✅' : sn.icon} ${sn.short}`;
        listEl.appendChild(chip);
      }
      // Screen readers still get the request as a sentence.
      if (base) listEl.setAttribute('aria-label', order.quote || '');
      else listEl.removeAttribute('aria-label');
    }

    document.querySelectorAll('.liquid-btn').forEach((btn) => {
      btn.classList.toggle('needed-hint', !hidden && !shortOnLiquid && btn.dataset.liquid === neededLiquidId);
    });
    document.querySelectorAll('.top-btn').forEach((btn) => {
      const tid = btn.dataset.top;
      btn.classList.toggle('needed-hint', !hidden && neededToppings.has(tid));
      const added = (tid === 'boba' && cup.boba.length > 0)
        || (tid === 'cream' && cup.cream)
        || (tid === 'berry' && cup.berry)
        || (tid === 'citrus' && cup.citrus);
      btn.classList.toggle('added', added);
    });

    // Highlight inactive tray tab if needed liquid or topping lives on another tray (hidden for Mystery orders!)
    const neededLiqPage = (!hidden && neededLiquidId) ? getLiquidTrayIndex(neededLiquidId) : -1;
    document.querySelectorAll('#liquidTrayPager .tray-tab').forEach((tab) => {
      const p = Number(tab.dataset.trayPage);
      tab.classList.toggle('has-needed', neededLiqPage >= 0 && p === neededLiqPage && p !== liquidTrayPage);
    });
    const neededTopPages = new Set();
    if (!hidden) {
      neededToppings.forEach((tid) => {
        const tp = getToppingTrayIndex(tid);
        if (tp >= 0) neededTopPages.add(tp);
      });
    }
    document.querySelectorAll('#toppingTrayPager .tray-tab').forEach((tab) => {
      const p = Number(tab.dataset.trayPage);
      tab.classList.toggle('has-needed', neededTopPages.has(p) && p !== toppingTrayPage);
    });

    const guide = document.getElementById('pourGuide');
    const needShake = liquidsComplete && order.needsShake && cup.shakes < 3;
    const needSnack = liquidsComplete && !!order.snack && !cup.snack
      && (!isInventoryActive() || getSnackStock(order.snack) > 0);
    if (shortOnLiquid) {
      guide.innerHTML = t('guide.out', { items: hidden ? t('guide.items') : '<b>' + missingNow.join(', ') + '</b>' });
    } else if (missingNow.length) {
      guide.textContent = t('guide.short', { items: hidden ? t('guide.toppings') : missingNow.join(', ') });
    } else if (hidden) {
      guide.textContent = '';
    } else if (order.serving) {
      guide.innerHTML = t('guide.taste');
    } else if (neededLiquidId) {
      const l = LIQUIDS[neededLiquidId];
      guide.innerHTML = toppingUp
        ? t('guide.more', { icon: l.icon, name: l.short })
        : t('guide.pour', { icon: l.icon, name: l.short });
    } else if (neededToppings.has('ice')) {
      guide.innerHTML = t('guide.ice', { n: fmt(order.ice) });
    } else if (needShake) {
      guide.innerHTML = t('guide.tapShake');
    } else if (neededToppings.size > 0) {
      guide.innerHTML = t('guide.top');
    } else if (needSnack) {
      const sn = SNACKS[order.snack];
      guide.innerHTML = t('guide.snack', { icon: sn.icon, name: sn.short });
    } else {
      guide.innerHTML = gameMode === 'practice'
        ? t('guide.practice')
        : t('guide.serve');
    }
    updateTutorialPointer(neededLiquidId, neededToppings, {
      outOfStock: shortOnLiquid, needSnack, shiftHints, snackTurn, neededLiqPage
    });
    const handShown = document.getElementById('tutPointer')?.style.display === 'block';
    const news = orderNewsLine();
    if (news) {
      // One instruction at a time: when the hand already shows the step, the "New!" note replaces the
      // step line; without the hand (or when stock is short) the step stays under the note.
      if (handShown && !shortOnLiquid && !missingNow.length) guide.textContent = '';
      const span = document.createElement('span');
      span.className = 'guide-news';
      span.textContent = news;
      guide.prepend(span);
    }
    const basicStepsOn = gameMode === 'practice' || guidedTutorialActive || profile.day <= 2;
    // The guide hand already shows the step, so the bubble only stays for news or a stock problem.
    guide.hidden = hidden || handShown
      ? !news && !shortOnLiquid && !missingNow.length
      : !basicStepsOn && !news && !missingNow.length && !toppingUp;
    fitGuideBubble(guide);

    document.getElementById('fillPctText').textContent = t('tray.percent', { n: fmt(Math.min(100, Math.round(getTotalFill() * 100))) });
    // One tap per dot on the ticket (each tap drops 3 cubes).
    document.getElementById('iceCountText').textContent = t(cup.iceScoops === 1 ? 'tray.scoop' : 'tray.scoops', { n: fmt(cup.iceScoops) });
  }

  // First-encounter tutorials: the guide hand comes back the first time a career order uses a mechanic
  // the player has never served, instead of only for the first two customers of Day 1.
  const MECHANIC_TUTORIALS = [
    { key: 'custom', has: (o) => isCustomizedOrder(o) },
    { key: 'layer', has: (o) => o.layers.length >= 2 },
    { key: 'shake', has: (o) => !!o.needsShake },
    { key: 'topping', has: (o) => o.toppings.length > 0 }
  ];
  function markShiftGuideSeen(id, shouldSave = false) {
    if (gameMode !== 'career' || isLegacyPace() || !profile?.tutorials) return;
    const key = 'c_' + id;
    if (!profile.tutorials[key]) {
      profile.tutorials[key] = true;
      if (shouldSave) saveProfile();
    }
  }
  function isLayerMistaken(idx) {
    const req = order.layers[idx], actual = cup.layers[idx];
    if (idx === order.layers.length - 1 && cup.layers.length > order.layers.length) return true;
    return !!actual && actual.amount > 0.005 &&
      (actual.liquid !== req.liquid || actual.amount > req.amount + (getPerfectTolerance() + 0.045));
  }
  function isCupMistaken() {
    return !!order && !!cup && !order.serving && !isMysteryHidden()
      && order.layers.some((_, idx) => isLayerMistaken(idx));
  }
  function isFirstFavoriteOrder(o) {
    // Not on the very first drink of the career: that one is only about learning to pour.
    const veryFirst = dayState?.day === 1 && dayState.index === 0;
    return gameMode === 'career' && !!o && !veryFirst && !profile.tutorials?.favorite && !isMysteryHidden() && journal.likes(o, o.snack);
  }
  // A "new" line shown on top of the step guide for the whole order (a floating toast could be overwritten).
  function orderNewsLine() {
    if (isMysteryHidden()) return '';
    // The very first drink is taught by the hand alone; a "New!" note there is a second instruction.
    if (dayState?.day === 1 && dayState.index === 0 && gameMode === 'career') return '';
    const fresh = newMechanicsIn(order).find(m => m.key !== 'shake');
    if (fresh) return t('guide.new', { hint: t('guide.' + fresh.key) });
    if (isFirstFavoriteOrder(order)) return t('guide.favorite');
    return '';
  }
  // A request that changes the base recipe (ice amount or toppings); custom mixes have their own badge.
  function isCustomizedOrder(o) {
    return !!o && !o.isCustomMix && (!!o.hasToppingMod || (!!o.recipe && o.ice !== o.recipe.ice));
  }
  function newMechanicsIn(o) {
    if (gameMode !== 'career' || !o || !profile.tutorials) return [];
    return MECHANIC_TUTORIALS.filter((m) => !profile.tutorials[m.key] && m.has(o));
  }
  function markMechanicsSeen(o) {
    if (o?.isMystery) markShiftGuideSeen('mystery_hint', false);
    if (isFirstFavoriteOrder(o)) profile.tutorials.favorite = true;
    // The arrows teach shaking independently of the single text note.
    const fresh = newMechanicsIn(o);
    if (fresh.some(m => m.key === 'shake')) profile.tutorials.shake = true;
    const first = fresh.find(m => m.key !== 'shake');
    if (first) profile.tutorials[first.key] = true;
  }

  function updateTutorialPointer(neededLiquidId, neededToppings, {
    outOfStock, needSnack, shiftHints, snackTurn, neededLiqPage
  } = {}) {
    const ptr = document.getElementById('tutPointer');
    const tag = document.getElementById('tutActionTag');
    if (!ptr) return;

    // Auto-guide on first 2 customers of Day 1, OR whenever player turns on guided hand from Help
    const autoNewPlayer = gameMode === 'career' && dayState && dayState.day === 1 && dayState.index <= 1 && profile.stars < 6;
    const firstEncounter = newMechanicsIn(order).length > 0;
    const firstRefusal = outOfStock && !profile.tutorials.outOfStock;
    const shiftTurn = shiftHints && !outOfStock && !pouringLiquid;
    const remake = shiftTurn && profile.day >= 2 && isCupMistaken();
    const firstTrash = remake && !profile.tutorials.c_trash;
    const firstSwitch = shiftTurn && !remake && !profile.tutorials.c_tray_pager
      && neededLiqPage >= 0 && neededLiqPage !== liquidTrayPage;
    const firstSnack = shiftTurn && !remake && !profile.tutorials.c_snack_tray
      && needSnack && snackTurn;
    document.getElementById('btnTrash').classList.toggle('need-trash', remake);
    const showHand = !onStartScreen
      && (autoNewPlayer || guidedTutorialActive || firstEncounter || firstRefusal || firstTrash || firstSwitch || firstSnack)
      && order && !order.serving
      && !isMysteryHidden()
      && !document.querySelector('.modal-overlay.open')
      && !(window.CoachGuide && window.CoachGuide.isOpen());

    if (!showHand) {
      ptr.style.display = 'none';
      return;
    }

    let targetEl = null;
    let label = t('pointer.tap');
    let isHold = false;
    let isReleaseNow = false;

    if (outOfStock) {
      targetEl = document.getElementById('btnOutOfStock');
      label = t('pointer.out');
    } else if (firstTrash) {
      targetEl = document.getElementById('btnTrash');
      label = t('pointer.trash');
    } else if (pouringLiquid) {
      // While player is actively holding a pour button, LOCK the hand on that button (never jump!)
      targetEl = document.querySelector(`.liquid-btn[data-liquid="${pouringLiquid}"]`);
      isHold = true;
      // Check if current liquid level has reached the target green zone -> tell player to release!
      let cum = 0;
      const fill = getTotalFill();
      const tol = getPerfectTolerance();
      let reached = false;
      for (let i = 0; i < order.layers.length; i++) {
        cum += order.layers[i].amount;
        if (order.layers[i].liquid === pouringLiquid) {
          reached = fill >= pourZoneStart(i, cum, tol);
          break;
        }
      }
      if (reached) {
        label = t('pointer.release');
        isReleaseNow = true;
      } else {
        label = t('pointer.pour');
      }
    } else if (neededLiquidId) {
      targetEl = document.querySelector(`.liquid-btn[data-liquid="${neededLiquidId}"]`);
      if (targetEl) {
        label = t('hint.pointer');
        isHold = true;
      } else {
        targetEl = document.querySelector(`#liquidTrayPager .tray-tab[data-tray-page="${neededLiqPage}"]`);
        label = t('pointer.switch');
      }
    } else if (isShakeTurn()) {
      targetEl = document.getElementById('btnShake');
      label = t('pointer.shake', { n: fmt(3 - cup.shakes) });
    } else if (neededToppings && neededToppings.size > 0) {
      const firstTop = [...neededToppings][0];
      targetEl = document.querySelector(`.top-btn[data-top="${firstTop}"]`);
      if (targetEl) {
        if (firstTop === 'ice') {
          const left = Math.max(1, order.ice - cup.iceScoops);
          label = t('pointer.ice', { n: fmt(left) });
        } else {
          label = t('pointer.add');
        }
      } else {
        const tp = getToppingTrayIndex(firstTop);
        targetEl = document.querySelector(`#toppingTrayPager .tray-tab[data-tray-page="${tp}"]`);
        label = t('pointer.switch');
      }
    } else if (needSnack) {
      targetEl = document.querySelector('#snackTrayBar .snack-btn.needed-hint');
      label = t('pointer.snack');
    } else {
      targetEl = document.getElementById('btnServe');
      label = t('pointer.serve');
    }

    if (!targetEl) {
      ptr.style.display = 'none';
      return;
    }
    const frameEl = document.getElementById('gameFrame');
    const frameRect = frameEl.getBoundingClientRect();
    const rect = targetEl.getBoundingClientRect();
    const sc = currentFrameScale || 1;
    ptr.classList.toggle('hold-mode', isHold);
    ptr.classList.toggle('release-now', isReleaseNow);
    if (tag) {
      tag.textContent = label;
      tag.classList.toggle('release-now', isReleaseNow);
    }
    ptr.style.display = 'block';
    // Convert screen coordinates back into unscaled local coordinates inside #gameFrame!
    const pointRight = targetEl.matches('#btnTrash, #btnOutOfStock');
    const smallButton = targetEl.matches('.tray-tab, .snack-btn');
    const tipX = pointRight ? rect.left + 5 * sc : rect.left + rect.width / 2;
    ptr.style.left = `${(tipX - frameRect.left) / sc}px`;
    // Jars and bins: press on the lid so the hand never covers the name printed on the jar body
    // (new players need to read "Cà phê" / "Đá viên"). Action buttons: press their middle so the hand
    // doesn't sit on the button stacked above (e.g. ĐÃ LẮC above GIAO LY).
    const onLid = targetEl.matches('.liquid-btn, .top-btn');
    const onMiddle = pointRight || targetEl.matches('#btnServe, #btnShake');
    if (tag && onMiddle) tag.style.transform = '';
    ptr.classList.toggle('on-lid', onLid || smallButton);
    ptr.classList.toggle('point-right', pointRight);
    ptr.classList.toggle('tag-left', onMiddle);
    ptr.style.top = onLid
      ? `${(rect.top + rect.height * 0.36 - frameRect.top) / sc}px`
      : onMiddle
        ? `${(rect.top + rect.height * 0.55 - frameRect.top) / sc}px`
        : `${(rect.top - frameRect.top) / sc + (smallButton ? 1 : 8)}px`;
    // Keep the yellow label inside the frame (BẤM LẮC sits on the right edge).
    if (tag && !onMiddle) {
      tag.style.transform = '';
      // Measure from the target, not the label's current box: the hand may still be gliding there.
      const half = tag.getBoundingClientRect().width / 2;
      const cx = rect.left + rect.width / 2;
      const over = cx + half - (frameRect.right - 4);
      const under = (frameRect.left + 4) - (cx - half);
      if (over > 0) tag.style.transform = `translateX(${-over / sc}px)`;
      else if (under > 0) tag.style.transform = `translateX(${under / sc}px)`;
    }
  }

  function isShakeTurn() {
    return !!(order?.needsShake && cup && !cup.lidClosed && !isMysteryHidden() &&
      cup.shakes < 3 && cup.iceScoops >= order.ice && getTotalFill() + 1e-8 >= getMinServeFill());
  }

  function updateShakeButton() {
    const btn = document.getElementById('btnShake');
    const canShow = order && getTotalFill() >= 0.25 && (order.needsShake || isMysteryHidden());
    btn.classList.toggle('show', !!canShow);
    const n = cup?.shakes ?? 0;
    btn.classList.toggle('need-shake', isShakeTurn());
    btn.classList.toggle('done', n >= 3);
    btn.querySelectorAll('.shake-dots i').forEach((dot, i) => dot.classList.toggle('on', i < n));
    btn.setAttribute('aria-label', t('cup.shake') + ' ' + fmt(n) + '/3');
  }

  function getOrderTargetFill() {
    if (!order || !order.layers) return 1.0;
    return order.layers.reduce((sum, l) => sum + l.amount, 0);
  }

  function pourZoneStart(idx, cum, tol) {
    return idx === order.layers.length - 1 ? Math.max(cum - tol, getMinServeFill()) : cum - tol;
  }

  function getMinServeFill() {
    // Every recipe sums to 100% — player must fill at least 95% before serving!
    return 0.95;
  }

  function updateServeButton() {
    const btn = document.getElementById('btnServe');
    const fill = getTotalFill();
    const minFill = getMinServeFill();
    const lockedByFill = fill + 1e-8 < minFill;
    btn.style.setProperty('--serve-fill', (order && lockedByFill ? 100 * fill / minFill : 0) + '%');
    btn.disabled = !order || order.serving;
    btn.classList.toggle('locked', lockedByFill || !order || order.serving);

    const allLayersDone = order && order.layers.every((_, idx) => checkLayerDone(idx));
    const iceOk = order && cup.iceScoops === order.ice;
    const shakeOk = order && (!order.needsShake || cup.shakes >= 3);
    const topsOk = order && order.toppings.every((tId) =>
      (tId === 'boba' && cup.boba.length > 0) ||
      (tId === 'cream' && cup.cream) ||
      (tId === 'berry' && cup.berry) ||
      (tId === 'citrus' && cup.citrus)
    );
    const snackOk = order && (!order.snack || cup.snack === order.snack
      || (isInventoryActive() && getSnackStock(order.snack) <= 0));
    btn.classList.toggle('ready-pulse', !!(allLayersDone && iceOk && shakeOk && topsOk && snackOk && !lockedByFill && !btn.disabled));
    updateOutOfStockUI();
  }

  let levelTimer = null;
  let pendingFeedback = null;

  function showLevelFeedback(text) {
    clearTimeout(levelTimer);
    showFeedback(text, true);
    levelTimer = setTimeout(() => {
      levelTimer = null;
      if (pendingFeedback !== null) showFeedback(pendingFeedback);
      pendingFeedback = null;
    }, 1600); // .feedback-float.long.pop
  }

  function popFeedback(text) {
    if (levelTimer !== null) {
      pendingFeedback = text;
      return;
    }
    showFeedback(text);
  }

  function showFeedback(text, long = false) {
    const el = document.getElementById('feedbackFloat');
    el.textContent = text;
    el.classList.toggle('long', long || text.length > 22);
    el.classList.toggle('above-modal', onStartScreen || !!document.querySelector('.modal-overlay.open'));
    placeCheer(el);
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }

  /* ==========================================================================
     4. POURING, SHAKING, TOPPINGS & WASTE COST
     ========================================================================== */
  function isSessionActive() {
    return (gameMode === 'practice' && !!practiceRecipe) ||
           (gameMode === 'challenge' && challengeState && challengeState.active) ||
           (gameMode === 'career' && dayState && dayState.active) ||
           (gameMode === 'endless' && endlessState && endlessState.active);
  }

  function startPouring(liquidId, btnEl, pointerId = null) {
    if (pouringLiquid || !order || order.serving || !isSessionActive() || onStartScreen || adBusy || document.querySelector('.modal-overlay.open') || (window.CoachGuide && window.CoachGuide.isOpen())) return;
    if (isInventoryActive() && getLiquidStock(liquidId) <= 1e-8) {
      window.BaristaAudio.playTrash();
      popFeedback(t('play.emptyLiquid', { item: LIQUIDS[liquidId]?.short || t('play.liquid') }));
      updateOutOfStockUI();
      return;
    }
    if (getTotalFill() >= 0.999) {
      popFeedback(t('play.full'));
      return;
    }
    pouringLiquid = liquidId;
    lastPourUI = '';
    lastPercent = -1;
    lastStockLabel = null;
    pouringPointer = pointerId;
    if (btnEl) btnEl.classList.add('pouring');
    window.BaristaAudio.startPour(getTotalFill());
  }

  function stopPouring() {
    pouringKey = null;
    if (!pouringLiquid) return;
    const justPoured = pouringLiquid;
    pouringLiquid = null;
    pouringPointer = null;
    document.querySelectorAll('.liquid-btn.pouring').forEach((b) => b.classList.remove('pouring'));
    window.BaristaAudio.stopPour();
    if (isInventoryActive()) {
      refreshDispenserStockBadges();
    }

    if (order && cup) {
      let cumTarget = 0;
      const totalFill = getTotalFill();
      const tol = getPerfectTolerance();
      for (let i = 0; i < order.layers.length; i++) {
        cumTarget += order.layers[i].amount;
        if (order.layers[i].liquid === justPoured && !order.perfectLayersHit.has(i)) {
          const correctLayers = cup.layers.length === i + 1 &&
            cup.layers.every((layer, idx) => layer.liquid === order.layers[idx].liquid &&
              Math.abs(layer.amount - order.layers[idx].amount) <= tol);
          if (correctLayers && Math.abs(totalFill - cumTarget) <= tol) {
            order.perfectLayersHit.add(i);
            window.BaristaAudio.playPerfect();
            popFeedback(t('combo.perfect'));
            spawnSplashParticles(130, 120, '#ffe066', 12);
            updateQuestProgress('perfect_pours', 1);
            updateRealDailyProgress('real_perfect', 1);
            awardBaristaXp(4);
            if (gameMode === 'career' && journey.advance(profile.journey,'perfect',dayState.day)) updateJourneyPin();
          }
          break;
        }
      }
      updateChecklistAndHints();
      updateShakeButton();
      updateServeButton();
      maybeTriggerHelperCat();
      if (isInventoryActive()) saveProfile();
    }
  }

  function shakeCup() {
    if (!order || order.serving || !isSessionActive() || getTotalFill() < 0.2) return;
    if (cup.shakes >= 3) return;
    cup.shakes++;
    cup.shakeAnim = 1.0;
    cup.splashEnergy = 1.0;
    cup.squashAnim = 0.7;
    // Physically blend layers progressively with each shake!
    cup.targetMix = Math.min(1.0, Math.max(cup.targetMix, cup.shakes / 3));
    window.BaristaAudio.playShake();
    const g = getCupGeom();
    const surfY = g.bottomY - Math.min(1, getTotalFill()) * (g.cupH - 12);
    spawnCrownSplash(g.cx, surfY, 1.05);
    spawnSparkles(g.cx, g.topY + 12, '#ffffff', 8);
    // Tumble all ice cubes physically inside the cup on shake!
    cup.ice.forEach((ic) => {
      ic.vx += (Math.random() - 0.5) * 290;
      ic.vy += (Math.random() - 0.65) * 240;
      ic.vRot += (Math.random() - 0.5) * 11;
    });

    if (cup.shakes === 3) {
      window.BaristaAudio.playPerfect();
      popFeedback(t('combo.shaken'));
      spawnSparkles(g.cx, g.topY, '#ffe066', 16);
    }
    updateChecklistAndHints();
    updateShakeButton();
    updateServeButton();
    if (isInventoryActive()) saveProfile();
  }

  function addTopping(topId, fromHelper = false) {
    if (!order || order.serving || !isSessionActive()) return;
    const g = getCupGeom();
    const fill = getTotalFill();
    const surfY = g.bottomY - Math.min(1, fill) * (g.cupH - 12);

    if (topId === 'ice') {
      const ICE_PER_SCOOP = 3;
      const MAX_ICE_SCOOPS = 5;
      if (cup.iceScoops >= MAX_ICE_SCOOPS) {
        if (!fromHelper) popFeedback(t('play.iceFull'));
        return;
      }
      cup.iceScoops++;
      // Drop 3 organically scattered ice cubes with real 2D gravity, buoyancy & collision physics!
      for (let k = 0; k < ICE_PER_SCOOP; k++) {
        const rx = (Math.random() - 0.5) * g.topHalfW * 1.18;
        const ry = -g.cupH - 12 - k * 24 - Math.random() * 16;
        cup.ice.push({
          rx,
          ry,
          vx: (Math.random() - 0.5) * 95,
          vy: 50 + Math.random() * 45,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 5.2,
          size: 14.5 + Math.random() * 3.2,
          phase: Math.random() * Math.PI * 2,
          splashed: false
        });
      }
      window.BaristaAudio.playIceClink();
      setTimeout(() => { if (cup) window.BaristaAudio.playIceClink(); }, 70);
      cup.squashAnim = 0.85;
    } else if (topId === 'boba') {
      if (cup.boba.length > 0) return;
      if (isInventoryActive() && !consumeTopping('boba')) {
        if (!fromHelper) { window.BaristaAudio.playTrash(); popFeedback(t('play.empty', { item: TOPPINGS[topId].name })); }
        updateOutOfStockUI();
        return;
      }
      for (let i = 0; i < 16; i++) {
        const row = Math.floor(i / 6);
        const col = (i % 6) - 2.5;
        cup.boba.push({
          xOff: col * 0.14 + (Math.random() - 0.5) * 0.06,
          yOff: row * 11 + Math.random() * 4,
          fallY: -110 - i * 9 - Math.random() * 25
        });
      }
      window.BaristaAudio.playBobaDrop();
      cup.squashAnim = 0.75;
      // 3 cascading little splashes as the scoop of pearls rains in!
      [60, 150, 240].forEach((delay, idx) => {
        setTimeout(() => {
          if (!cup) return;
          const curSurfY = g.bottomY - Math.min(1, getTotalFill()) * (g.cupH - 12);
          cup.splashEnergy = Math.min(1.3, cup.splashEnergy + 0.55);
          spawnCrownSplash(g.cx + (idx - 1) * 16, curSurfY, 0.75);
        }, delay);
      });
    } else if (topId === 'cream') {
      if (cup.cream) return;
      if (fill < 0.35 && !fromHelper) {
        window.BaristaAudio.playTrash();
        popFeedback(t('play.creamFirst'));
        return;
      }
      if (isInventoryActive() && !consumeTopping('cream')) {
        if (!fromHelper) { window.BaristaAudio.playTrash(); popFeedback(t('play.empty', { item: TOPPINGS[topId].name })); }
        updateOutOfStockUI();
        return;
      }
      cup.cream = true;
      cup.creamAnim = 0.01;
      cup.squashAnim = 0.65;
      window.BaristaAudio.playCreamSpray();
      const creamSparkY = Math.max(g.topY - 8, surfY - 12);
      spawnSparkles(g.cx, creamSparkY, '#fff8e6', 16);
    } else if (topId === 'berry') {
      if (cup.berry) return;
      if (isInventoryActive() && !consumeTopping('berry')) {
        if (!fromHelper) { window.BaristaAudio.playTrash(); popFeedback(t('play.empty', { item: TOPPINGS[topId].name })); }
        updateOutOfStockUI();
        return;
      }
      cup.berry = true;
      cup.berryAnim = 0.01;
      cup.squashAnim = 0.55;
      window.BaristaAudio.playPop();
      const berryY = fill > 0.04 ? Math.max(g.topY - 4, surfY - (cup.cream ? 16 : 2)) : g.bottomY - 14;
      spawnSparkles(g.cx - cupHalfWidthAtY(g, berryY) * 0.45, berryY, '#ff4d6d', 14);
    } else if (topId === 'citrus') {
      if (cup.citrus) return;
      if (isInventoryActive() && !consumeTopping('citrus')) {
        if (!fromHelper) { window.BaristaAudio.playTrash(); popFeedback(t('play.empty', { item: TOPPINGS[topId].name })); }
        updateOutOfStockUI();
        return;
      }
      cup.citrus = true;
      cup.citrusAnim = 0.01;
      cup.squashAnim = 0.55;
      window.BaristaAudio.playPop();
      const citrusY = fill > 0.04 ? Math.max(g.topY - 4, surfY - (cup.cream ? 14 : 2)) : g.bottomY - 14;
      spawnSparkles(g.cx + cupHalfWidthAtY(g, citrusY) * 0.45, citrusY, '#ff9f1c', 14);
    }

    if (isInventoryActive()) {
      refreshDispenserStockBadges();
      saveProfile();
    }
    updateChecklistAndHints();
    updateShakeButton();
    updateServeButton();
  }

  function refundCupIngredients() {
    const { liquids, toppings, snack } = cupDebits();
    // Preserve FIFO expiry and sub-centilitre pours without purchase rounding.
    for (const { id, daysLeft, amount } of liquids) {
      const batches = profile.liquidBatches[id];
      const batch = batches.find(b => b.daysLeft === daysLeft);
      if (batch) batch.amount += amount;
      else {
        batches.push({ daysLeft, amount });
        batches.sort((a, b) => a.daysLeft - b.daysLeft);
      }
    }
    for (const id of toppings) addToppingStock(id, 1);
    if (snack) addSnackStock(snack, 1);
  }

  function resetCurrentCup() {
    if (!order || order.serving || !cup || cup.lidClosed) return;
    stopPouring();
    const refund = currentShiftDay() === 1;
    if (refund) refundCupIngredients();
    const hadContent = getTotalFill() > 0.01 || cup.ice.length > 0 || cup.boba.length > 0 || cup.cream || cup.berry || cup.citrus || !!cup.snack;
    if (hadContent && gameMode === 'challenge' && challengeState) {
      challengeState.trashes++;
      popFeedback(challengeState.stage.zeroWaste ? t('play.waste') : t('play.new'));
    } else if (hadContent && gameMode === 'career') {
      popFeedback(t(refund ? 'play.refunded' : 'play.discard'));
      if (profile.day >= 2) markShiftGuideSeen('trash', false);
    } else {
      popFeedback(t('play.new'));
    }
    cup = createEmptyCup();
    // A discarded cup must not earn the same quest layer twice on this order.
    renderSnackTrayBar();
    updateHelperBadge();
    if (isInventoryActive()) saveProfile();
    window.BaristaAudio.playTrash();
    updateChecklistAndHints();
    updateShakeButton();
    updateServeButton();
  }

  /* ==========================================================================
     5. LIVE SERVING ANIMATION, CUSTOMER TASTING & INLINE REVIEW
     ========================================================================== */
  function captureCupSnapshot() {
    // Render a 1:1 cup-only pass (NO coaster, NO guide lines, NO particles) so the served cup
    // is pixel-for-pixel identical to the exact glass the player just mixed — only scaled down!
    const g = getCupGeom();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const prevHidden = cup.hiddenOnBench;
    cup.hiddenOnBench = false;
    drawCupScene(0, { cupOnly: true });

    const padX = 22;
    const sx = Math.max(0, Math.floor((g.cx - g.topHalfW - padX) * dpr));
    const sy = Math.max(0, Math.floor((g.topY - g.topHalfW * 1.25) * dpr));
    const maxBottom = Math.min(canvas.height, Math.ceil((g.bottomY + 14) * dpr));
    const sw = Math.min(canvas.width - sx, Math.floor((g.topHalfW * 2 + padX * 2) * dpr));
    const sh = Math.max(1, maxBottom - sy);

    let result = null;
    if (sw > 10 && sh > 10) {
      const tmp = document.createElement('canvas');
      tmp.width = sw;
      tmp.height = sh;
      tmp.getContext('2d').drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
      result = {
        url: tmp.toDataURL('image/png'),
        w: sw / dpr,
        h: sh / dpr,
        xInCanvas: sx / dpr,
        yInCanvas: sy / dpr
      };
    }

    cup.hiddenOnBench = prevHidden;
    drawCupScene(0);
    return result;
  }

  function showCustomerVoice(stars) {
    const variant = Math.floor(Math.random() * 2);
    const bubble = document.createElement('div');
    bubble.id = 'customerVoice';
    bubble.textContent = t(`voice.${order.customer.id}.${stars}.${variant}`);
    // Practice covers the counter. Keep the line with the result so buttons stay put.
    if (gameMode === 'practice') {
      document.getElementById('practiceDetails').prepend(bubble);
      return;
    }
    document.getElementById('customerBox').after(bubble);
    setTimeout(() => bubble.remove(), 1600);
  }

  function spawnCustomerReactions(stars) {
    const fx = document.getElementById('fxOverlay');
    const frameEl = document.getElementById('gameFrame');
    const custBox = document.getElementById('customerBox');
    if (!fx || !frameEl || !custBox) return;

    const fr = frameEl.getBoundingClientRect();
    const cr = custBox.getBoundingClientRect();
    const sc = currentFrameScale || 1;
    const cx = (cr.left + cr.width / 2 - fr.left) / sc;
    const cy = (cr.top + 38 - fr.top) / sc;

    const icons = stars === 3 ? ['❤️', '⭐', '✨', '❤️', '🌟']
      : stars === 2 ? ['✨', '😊', '⭐']
      : ['💧', '😅'];

    icons.forEach((ico, idx) => {
      setTimeout(() => {
        const el = document.createElement('div');
        el.className = 'cust-react-float';
        el.textContent = ico;
        const dx = (idx - (icons.length - 1) / 2) * 26;
        el.style.setProperty('--dx', `${dx}px`);
        el.style.left = `${cx + (Math.random() - 0.5) * 32}px`;
        el.style.top = `${cy + (Math.random() - 0.5) * 14}px`;
        fx.appendChild(el);
        setTimeout(() => el.remove(), 1100);
      }, idx * 80);
    });
  }

  function animateCoinsToWallet(totalCoins) {
    const fx = document.getElementById('fxOverlay');
    const frameEl = document.getElementById('gameFrame');
    const custBox = document.getElementById('customerBox');
    const coinEl = document.getElementById('coinText');
    if (!fx || !frameEl || !custBox || !coinEl || totalCoins <= 0) {
      return;
    }

    const fr = frameEl.getBoundingClientRect();
    const cr = custBox.getBoundingClientRect();
    const wr = coinEl.getBoundingClientRect();
    const sc = currentFrameScale || 1;

    const sx = (cr.left + cr.width * 0.65 - fr.left) / sc;
    const sy = (cr.top + cr.height * 0.5 - fr.top) / sc;
    const ex = (wr.left + wr.width / 2 - fr.left) / sc;
    const ey = (wr.top + wr.height / 2 - fr.top) / sc;

    const coinCount = Math.min(7, Math.max(3, Math.ceil(totalCoins / 10)));
    for (let i = 0; i < coinCount; i++) {
      setTimeout(() => {
        const c = document.createElement('div');
        c.className = 'fly-coin';
        c.textContent = '🪙';
        c.style.left = `${sx + (Math.random() - 0.5) * 26}px`;
        c.style.top = `${sy + (Math.random() - 0.5) * 18}px`;
        fx.appendChild(c);

        requestAnimationFrame(() => {
          c.style.left = `${ex}px`;
          c.style.top = `${ey}px`;
          c.style.transform = 'scale(0.65)';
          c.style.opacity = '0.2';
        });

        setTimeout(() => {
          window.BaristaAudio.playCoinDing(i);
          c.remove();
        }, 500);
      }, i * 75);
    }
  }

  function handleCareerWalkout() {
    if (!order || order.serving || !dayState?.active) return;
    const mySeq = ++serveSeqId;
    stopPouring();
    order.serving = true;
    updateServeButton();
    comboStreak = 0;
    updateComboUI();
    dayState.walkouts++;
    dayState.patienceWalkouts++;

    const ptr = document.getElementById('tutPointer');
    if (ptr) ptr.style.display = 'none';

    window.BaristaAudio.playTrash();
    popFeedback(t('play.walkout'));

    // Save walkout into today's review history (resets next day)
    const angryImg = (order.customer.expressions && order.customer.expressions.angry) || order.customer.img;
    dayState.reviews.push({
      index: dayState.reviews.length + 1,
      custName: order.customer.name,
      custExprImg: angryImg,
      recipeName: order.recipe.name,
      stars: 0,
      comment: t('review.walkout'),
      earned: 0,
      isVip: !!order.isVip,
      isMystery: !!order.isMystery,
      walkout: true
    });

    saveProfile();
    spawnCustomerReactions(1);

    const box = document.getElementById('customerBox');
    box.classList.remove('impatient', 'sipping', 'happy');
    setCustomerExpression('angry', true);
    box.classList.add('sad');
    document.querySelector('.patience-wrap')?.classList.remove('urgent');
    document.getElementById('orderTicket').classList.add('fading-out');

    setTimeout(() => {
      if (mySeq !== serveSeqId) return;
      window.BaristaAudio.playDoorExit();
      box.classList.add('leaving');
    }, 750);

    setTimeout(() => {
      if (mySeq !== serveSeqId) return;
      if (dayState && dayState.active) {
        dayState.index++;
        loadNextCustomer();
      }
    }, 1500);
  }

  function handleEndlessStrike(reason) {
    if (gameMode !== 'endless' || !endlessState || !endlessState.active) return;
    endlessState.lives--;
    comboStreak = 0;
    updateComboUI();
    window.BaristaAudio.playTrash();
    popFeedback(`${reason} (-1 ❤️)`);

    if (endlessState.lives <= 0) {
      finishEndlessMode();
    } else {
      const mySeq = ++serveSeqId;
      const box = document.getElementById('customerBox');
      document.getElementById('orderTicket').classList.add('fading-out');
      setTimeout(() => {
        if (mySeq !== serveSeqId) return;
        window.BaristaAudio.playDoorExit();
        if (box) box.classList.add('leaving');
      }, 450);
      setTimeout(() => {
        if (mySeq !== serveSeqId) return;
        if (endlessState && endlessState.active) loadNextCustomer();
      }, 1050);
    }
  }

  function finishEndlessMode() {
    endlessState.active = false;
    syncDesktopPanels();
    syncGameplay();
    window.BaristaAudio.playResult(2);

    const isNewRecord = endlessState.score > endlessState.previousBest;
    if (isNewRecord) {
      saveProfile(true);
      celebrateShift();
    }

    document.getElementById('endlessSub').textContent = isNewRecord
      ? t('rush.record', { n: endlessState.score })
      : t('rush.score', { n: endlessState.score });

    document.getElementById('endlessBreakdown').innerHTML = `
      <div class="score-line"><span>${t('rush.served')}</span><span>${endlessState.score} ${t('meta.drinks')}</span></div>
      <div class="score-line"><span>${t('rush.bonus')}</span><span>+${endlessState.bonus} 🪙</span></div>
      <div class="score-line"><span>${t('rush.best')}</span><span>${profile.bestEndless} ${t('meta.drinks')}</span></div>
      <div class="score-line" style="border-top:1.5px dashed #dfc099;padding-top:5px;color:#21662b;">
        <span>${t('rush.total')}</span><span>+${endlessState.coinsEarned} 🪙</span>
      </div>
    `;
    closeAllModals();
    syncRewardButtons();
    document.getElementById('endlessModal').classList.add('open');
  }

  function raceReward(value, stars, score) {
    if (stars < 2) return { coins:0, stars:0, bonus:0 };
    const next = score + 1;
    const bonus = next === 5 ? 15 : next === 10 ? 30 : next % 10 === 0 ? 50 : 0;
    return { coins: Math.round(value * 0.65) + bonus, stars:1, bonus };
  }

  function iceScoops(n) {
    return t(n === 1 ? 'score.scoop' : 'score.scoops', { n: fmt(n) });
  }

  function scoreAdvice(liquidScore, iceScore, actualTops, shakePenalty) {
    const notes = [];
    if (liquidScore < 50) {
      const mismatch = order.layers.findIndex((l,i) => l.liquid !== cup.layers[i]?.liquid);
      if (mismatch >= 0) {
        notes.push(t('score.layer', { layer: fmt(mismatch+1), name: LIQUIDS[order.layers[mismatch].liquid].short, loss: fmt(50-liquidScore) }));
      } else if (cup.layers.length > order.layers.length) {
        notes.push(t('score.extraLayer', { n: fmt(50-liquidScore) }));
      } else {
        const errors = order.layers.map((l,i) => Math.abs(l.amount-cup.layers[i].amount));
        const i = errors.indexOf(Math.max(...errors));
        const req = order.layers[i];
        notes.push(t('score.fill', { name: LIQUIDS[req.liquid].short, actual: fmt(Math.round(cup.layers[i].amount*100)), target: fmt(Math.round(req.amount*100)), loss: fmt(50-liquidScore) }));
      }
    }
    if (iceScore < 25) {
      const diff = cup.iceScoops - order.ice;
      notes.push(t(diff > 0 ? 'score.tooMuch' : 'score.tooLittle', {
        ice: iceScoops(Math.abs(diff)), loss: fmt(25 - iceScore)
      }));
    }
    for (const id of order.toppings) if (!actualTops.includes(id)) notes.push(t('score.missing', { item: TOPPINGS[id].name }));
    for (const id of actualTops) if (!order.toppings.includes(id)) notes.push(t('score.extra', { item: TOPPINGS[id].name }));
    if (shakePenalty) notes.push(t('score.shake', { n: fmt(3-cup.shakes) }));
    if (order.snack && cup.snack !== order.snack) notes.push(t('score.snack', { item: SNACKS[order.snack].short }));
    return notes;
  }

  function serveDrink() {
    if (!order || order.serving || !isSessionActive()) return;
    const minFill = getMinServeFill();
    if (getTotalFill() + 1e-8 < minFill) {
      window.BaristaAudio.playTrash();
      popFeedback(t('play.fillMore'));
      return;
    }
    stopPouring();
    markMechanicsSeen(order);
    const ptr = document.getElementById('tutPointer');
    if (ptr) ptr.style.display = 'none';
    order.serving = true;
    document.getElementById('pourGuide').innerHTML = t('guide.taste');
    document.getElementById('fillPctText').textContent = t('tray.fill');
    document.getElementById('iceCountText').textContent = t('tray.ice');
    cup.lidClosed = true;
    updateShakeButton();
    cup.lidStarted = performance.now();
    cup.lidAnim = motionCalm ? 1 : 0;
    window.BaristaAudio.playLidSnap();
    updateServeButton();
    document.querySelector('.patience-wrap')?.classList.remove('urgent');
    document.getElementById('customerBox')?.classList.remove('impatient');
    if (currentCustomerExpr === 'impatient') setCustomerExpression('idle', false);

    // 1. Liquid accuracy (50 pts)
    const reqLayers = order.layers;
    let matchedLayers = 0;
    let totalErr = 0;
    reqLayers.forEach((req, idx) => {
      const actual = cup.layers[idx];
      if (actual && actual.liquid === req.liquid) {
        matchedLayers++;
        totalErr += Math.abs(actual.amount - req.amount);
      } else {
        const anyMatch = cup.layers.find((l) => l.liquid === req.liquid);
        if (anyMatch) {
          matchedLayers += 0.5;
          totalErr += Math.abs(anyMatch.amount - req.amount) + 0.12;
        } else {
          totalErr += 0.45;
        }
      }
    });
    const extraLiq = Math.max(0, cup.layers.length - reqLayers.length);
    const tol = getPerfectTolerance();
    const baseLiq = (matchedLayers / reqLayers.length) * 50;
    const errPenalty = Math.max(0, (totalErr - tol * reqLayers.length * 0.65) * 62) + extraLiq * 15;
    const liquidScore = Math.max(0, Math.min(50, Math.round(baseLiq - errPenalty)));

    // 2. Ice (25 pts — counted by scoops, 3 cubes per scoop!)
    const iceDiff = Math.abs(cup.iceScoops - order.ice);
    const iceScore = iceDiff === 0 ? 25 : iceDiff === 1 ? 16 : 5;

    // 3. Toppings + Shake (25 pts)
    const reqSet = new Set(order.toppings);
    const actualTops = [];
    if (cup.boba.length > 0) actualTops.push('boba');
    if (cup.cream) actualTops.push('cream');
    if (cup.berry) actualTops.push('berry');
    if (cup.citrus) actualTops.push('citrus');

    let missingTops = 0, wrongTops = 0;
    reqSet.forEach((t) => { if (!actualTops.includes(t)) missingTops++; });
    actualTops.forEach((t) => { if (!reqSet.has(t)) wrongTops++; });
    const shakePenalty = (order.needsShake && cup.shakes < 3) ? 10 : 0;
    const toppingScore = Math.max(0, 25 - missingTops * 12 - wrongTops * 8 - shakePenalty);

    const totalScore = liquidScore + iceScore + toppingScore;
    const stars = totalScore >= 85 ? 3 : totalScore >= 60 ? 2 : 1;

    const notes = scoreAdvice(liquidScore, iceScore, actualTops, shakePenalty);
    const advice = notes[0] || t('score.perfect');
    if (gameMode === 'practice') {
      window.BaristaAudio.playResult(stars);
      document.getElementById('practiceScore').textContent = '⭐'.repeat(stars) + '  ' + fmt(totalScore) + '/100';
      const details = document.getElementById('practiceDetails');
      details.textContent = t('practice.points', { pour: fmt(liquidScore), ice: fmt(iceScore), other: fmt(toppingScore) });
      showCustomerVoice(stars);
      for (const note of notes.length ? notes : [advice]) {
        const p = document.createElement('p');
        p.textContent = note;
        details.appendChild(p);
      }
      // Let level feedback appear above the result modal during settlement.
      document.getElementById('practiceResult').classList.add('open');
      if (privateOrder?.key) {
        const outcome=workshop.finish(profile,privateOrder,stars,cup);
        if (outcome.ok) {
          privateOrder.settled = true;
          if (outcome.unlocked) {
            applyBaristaXp(SERIES_XP);
            outcome.text = t('practice.withXp', { reward: outcome.text, xp: SERIES_XP });
          }
          saveProfile(true);
          applyBranchTheme();
          document.getElementById('btnRepeatPractice').disabled=true;
        }
        const result=document.createElement('p');
        result.className='trip-reward';
        result.textContent=outcome.text;
        details.prepend(result);
      } else if (privateOrder) {
        const ch = tales.deliver(profile,privateOrder,stars);
        if (ch) {
          privateOrder.settled = true;
          applyBaristaXp(CHAPTER_XP);
          saveProfile(true);
          applyBranchTheme();
          document.getElementById('btnRepeatPractice').disabled = true;
        }
        const result = document.createElement('p');
        result.className='trip-reward';
        result.textContent = ch
          ? t('practice.withXp', { reward: t(ch === 3 ? 'practice.photo' : 'practice.sample'), xp: CHAPTER_XP })
          : t('practice.retryFree');
        details.prepend(result);
      }
      return;
    }

    const flawless = totalScore === 100;
    if (flawless) profile.journal.metrics.flawless++;

    function showCupReport(bonus = '') {
      const report = document.getElementById('cupReport');
      report.textContent = `${'⭐'.repeat(stars)}  ${fmt(totalScore)}/100`;
      const row = document.createElement('div');
      row.className = 'score-chips';
      for (const [key, points, max] of [
        ['score.liquid', liquidScore, 50],
        ['score.ice', iceScore, 25],
        ['score.toppings', toppingScore, 25]
      ]) {
        const chip = document.createElement('span');
        chip.textContent = t(key, { n: fmt(points) });
        if (points < max) chip.className = 'partial';
        row.appendChild(chip);
      }
      report.appendChild(row);
      if (flawless) {
        const stamp = document.createElement('span');
        stamp.className = 'score-stamp';
        stamp.textContent = t('score.flawless');
        report.appendChild(stamp);
        window.BaristaAudio.playFlawless();
      }
      if (notes.length) report.append((flawless ? '\n' : '') + advice);
      report.append(bonus);
      report.hidden = false;
      document.getElementById('orderTicket').classList.add('scored');
    }

    if (gameMode === 'challenge' && challengeState) {
      if (flawless) saveProfile();
      window.BaristaAudio.playResult(stars);
      challengeState.results.push({ stars, walkout: false });
      challengeState.index++;
      showCupReport();
      showCustomerVoice(stars);
      const chSeq = ++serveSeqId;
      function advance(event) {
        if (event && (event.target.closest('.hud-btn') || document.querySelector('.modal-overlay.open'))) return;
        clearTimeout(timer);
        document.removeEventListener('click', advance, true);
        if (chSeq !== serveSeqId || gameMode !== 'challenge' || !challengeState?.active) return;
        // Consume the tap before it can add ingredients to the next cup.
        if (event) {
          event.preventDefault();
          event.stopPropagation();
        }
        loadNextCustomer();
      }
      const timer = setTimeout(advance, 1100);
      document.addEventListener('click', advance, true);
      return;
    }

    // Combo & Fever update
    if (stars === 3) {
      comboStreak++;
      if (comboStreak === 3) {
        window.BaristaAudio.playFever();
        celebrateShift();
      }
    } else {
      comboStreak = 0;
    }
    updateComboUI();
    degradeMachine(6);
    if (stars === 3) {
      updateQuestProgress('serve_3star', 1);
      updateRealDailyProgress('real_3star', 1);
    }
    if (comboStreak > 0) updateQuestProgress('reach_combo', comboStreak, true);
    progressSpecialOrders(order, stars);
    if (stars >= 2 && order.isVip) updateRealDailyProgress('real_vip', 1);

    // Loyalty Heart update on 3 stars!
    const custId = order.customer.id;
    let heartUp = false;
    if (stars === 3 && (profile.hearts[custId] || 0) < 99) {
      profile.hearts[custId] = Math.min(99, (profile.hearts[custId] || 0) + 1);
      heartUp = true;
      if (profile.hearts[custId] === 50) applyBranchTheme();
    }
    const isLoyal = (profile.hearts[custId] || 0) >= 3;
    const loyalBonus = isLoyal && stars >= 2 ? 10 : 0;
    const favoriteBonus = gameMode === 'career' && stars === 3 && journal.likes(order, cup.snack)
      && (custId !== 'bear' || cup.cream) ? 4 : 0;
    const newCard = favoriteBonus && !profile.journal.cards.includes(custId);
    if (newCard) {
      profile.journal.cards.push(custId);
      profile.journal.cardDryStreak = 0;
      if (dayState) dayState.gotNewCard = true;
      journal.recordMilestones(profile, window.BARISTA_DATA);
    }
    const mysteryBonus = (order.isMystery && !order.mysteryRevealed && stars >= 2) ? 15 : 0;
    const snackEarned = (order.snack && cup.snack === order.snack) ? snackSellPrice(order.snack) : 0;

    let criticBonusCoins = 0;
    let criticBonusStars = 0;
    let criticHotTrendTriggered = false;
    if (order.isCritic && stars === 3) {
      criticBonusCoins = 25;
      criticBonusStars = 3;
      criticHotTrendTriggered = true;
      profile.hotTrendDays = Math.max(profile.hotTrendDays || 0, dayState.hotTrendActive ? 2 : 1);
    }

    const saleEarned = (stars === 1 ? Math.round(order.price * 0.55) : order.price) + snackEarned;
    const speedBonus = !cozyActive() && order.patience / order.maxPatience > 0.4 ? 5 : 0;
    const baseTip = stars === 3 ? (10 + speedBonus) : stars === 2 ? (4 + speedBonus) : 0;
    const vipTipMult = order.isVip ? 2 : 1;
    const gradVisitBonus = gameMode === 'career' && graduation ? graduation.visitBonus(order, stars) : 0;
    const tipEarned = Math.round(baseTip * getTipMultiplier() * vipTipMult) + loyalBonus + mysteryBonus + criticBonusCoins + favoriteBonus + gradVisitBonus;
    const race = gameMode === 'endless' ? raceReward(saleEarned + tipEarned, stars, endlessState.score) : null;
    const totalEarned = race ? race.coins : saleEarned + tipEarned;
    const xpGain = (stars === 3 ? 18 : stars === 2 ? 10 : 4)
      + ((order.isVip || order.isCritic) && stars === 3 ? 15 : 0)
      + (order.recipe.isTripleLayer && stars === 3 ? 12 : 0);
    if (gameMode === 'career') awardBaristaXp(xpGain);

    // Commit balances and progress together. Animations never mutate a wallet.
    const exprKey = stars === 3 ? 'star3' : stars === 2 ? 'star2' : 'star1';
    // Build the review while the served order is still current.
    let comment = t('review.good');
    if (stars === 3) {
      comment = comboStreak >= 3
        ? t('review.fever', { n: fmt(comboStreak) })
        : heartUp ? t('review.heart') : t('review.perfect');
    } else if (stars === 2) {
      if (shakePenalty > 0) comment = t('review.shake');
      else if (iceDiff > 0) comment = t('review.ice');
      else if (missingTops > 0) comment = t('review.topping');
      else comment = t('review.pour');
    } else {
      comment = t('review.wrong');
    }

    if (criticHotTrendTriggered) comment = t('review.trend');
    if (gradVisitBonus > 0) comment += ` 🎓 ${order.isGradPartner ? t('review.partner') : t('review.house')} +${fmt(gradVisitBonus)}🪙`;
    profile.coins += totalEarned;
    profile.stars += race ? race.stars : stars + criticBonusStars;
    if (gameMode === 'endless') {
      if (stars > 1) {
        endlessState.score++;
        profile.bestEndless = Math.max(profile.bestEndless, endlessState.score);
      }
      endlessState.bonus += race.bonus;
      endlessState.coinsEarned += totalEarned;
    } else {
      journey.served(profile.journey,stars,dayState.day);
      dayState.earnedSales += saleEarned;
      dayState.earnedTips += tipEarned;
      dayState.starsSum += stars;
      dayState.servedCount++;
      updateQuestProgress('earn_coins', totalEarned);

      const exprImg = (order.customer.expressions && order.customer.expressions[exprKey]) || order.customer.img;
      dayState.reviews.push({
        index: dayState.reviews.length + 1,
        custName: order.customer.name,
        custExprImg: exprImg,
        recipeName: order.recipe.name,
        stars,
        comment: notes.length ? comment + ' ' + notes.join(' · ') : comment,
        earned: totalEarned,
        liquidScore,
        iceScore,
        toppingScore,
        mysteryBonus,
        loyalBonus,
        favoriteBonus,
        isVip: !!order.isVip,
        isMystery: !!order.isMystery,
        walkout: false
      });
    }
    saveProfile();
    updateTopResources();

    // STEP 1: Lift the EXACT mixed glass straight off the coaster and glide it onto the customer's counter!
    const mySeq = ++serveSeqId;
    const liftDelay = motionCalm ? 45 : LID_DURATION;
    const flightTime = 405 - liftDelay; // Keep the original sip, score and next customer timings.
    setTimeout(() => {
      if (mySeq !== serveSeqId) return;
      cup.lidAnim = 1; // The last animation frame may have been skipped.
      const snap = captureCupSnapshot();
      const fx = document.getElementById('fxOverlay');
      const frameEl = document.getElementById('gameFrame');
      const custBox = document.getElementById('customerBox');
      let flyingImg = null;

      if (snap && fx && frameEl && custBox) {
        const fr = frameEl.getBoundingClientRect();
        const cvr = canvas.getBoundingClientRect();
        const cr = custBox.getBoundingClientRect();
        const sc = currentFrameScale || 1;

        const startX = (cvr.left - fr.left) / sc + snap.xInCanvas;
        const startY = (cvr.top - fr.top) / sc + snap.yInCanvas;

        // Clear the workbench cup as it lifts off to the customer!
        cup.hiddenOnBench = true;

        flyingImg = document.createElement('img');
        flyingImg.src = snap.url;
        flyingImg.className = 'served-cup-fly';
        flyingImg.style.transitionDuration = `${flightTime}ms, ${flightTime}ms, ${flightTime}ms, ${flightTime}ms, 250ms`;
        flyingImg.style.left = `${startX}px`;
        flyingImg.style.top = `${startY}px`;
        flyingImg.style.width = `${snap.w}px`;
        flyingImg.style.height = `${snap.h}px`;
        fx.appendChild(flyingImg);

        // Target position: sitting right on the counter ledge in front of the customer!
        const targetW = snap.w * 0.42;
        const targetH = snap.h * 0.42;
        const endX = (cr.left + cr.width * 0.62 - fr.left) / sc;
        const endY = (cr.bottom - fr.top) / sc - targetH + 14;

        requestAnimationFrame(() => {
          flyingImg.style.left = `${endX}px`;
          flyingImg.style.top = `${endY}px`;
          flyingImg.style.width = `${targetW}px`;
          flyingImg.style.height = `${targetH}px`;
        });
      }

      // STEP 2: Customer takes a quick sip on the counter (ticket clears cleanly, no text wall!)
      setTimeout(() => {
        if (mySeq !== serveSeqId) return;
        const box = document.getElementById('customerBox');
        showCupReport(favoriteBonus ? t(newCard ? 'score.card' : 'score.favorite') : '');
        setCustomerExpression('sip', true);
        box.classList.add('sipping');
        window.BaristaAudio.playSip();

        // STEP 3: React after the sip, before the customer leaves.
        setTimeout(() => {
          if (mySeq !== serveSeqId) return;
          box.classList.remove('sipping');
          setCustomerExpression(exprKey, true);
          showCustomerVoice(stars);
          window.BaristaAudio.playResult(stars);

          if (stars >= 2) box.classList.add('happy');
          else box.classList.add('sad');

          spawnCustomerReactions(stars);

          if (criticHotTrendTriggered) {
            popFeedback(t('play.trend', { n: fmt(totalEarned) }));
          } else if (race?.bonus) {
            popFeedback(t('play.bonus', { coins: fmt(totalEarned), bonus: fmt(race.bonus) }));
          } else if (totalEarned) {
            popFeedback(`+${fmt(totalEarned)} 🪙`);
          }

          animateCoinsToWallet(totalEarned);

          // Endless mode check
          if (gameMode === 'endless') {
            if (stars === 1) {
              setTimeout(() => { if (mySeq === serveSeqId) handleEndlessStrike(t('play.wrong')); }, 750);
            } else {
              setTimeout(() => {
                if (mySeq !== serveSeqId) return;
                window.BaristaAudio.playDoorExit();
                if (flyingImg) flyingImg.style.opacity = '0';
                box.classList.add('leaving');
              }, 680);
              setTimeout(() => {
                if (mySeq !== serveSeqId) return;
                if (endlessState && endlessState.active) loadNextCustomer();
              }, 1300);
            }
            return;
          }

          setTimeout(() => {
            if (mySeq !== serveSeqId) return;
            window.BaristaAudio.playDoorExit();
            if (flyingImg) flyingImg.style.opacity = '0';
            box.classList.add('leaving');
          }, 760);

          setTimeout(() => {
            if (mySeq !== serveSeqId) return;
            if (dayState && dayState.active) {
              dayState.index++;
              loadNextCustomer();
            }
          }, 1520);
        }, 420);
      }, flightTime);
    }, liftDelay);
  }

  function goalLabel(goal) {
    const branch = BRANCHES[profile.branch + 1];
    if (goal.id === 'branch') {
      return t(goal.ready ? 'report.open' : 'report.branch', {
        name: branch.short, stars: profile.stars, target: branch.reqStars,
        coins: profile.coins, price: branch.price
      });
    }
    if (goal.id === 'rank') {
      const rank = getNextRank();
      return t('report.rank', { id: rank.id, stars: profile.stars, target: rank.reqStars });
    }
    return goal.shortLabel;
  }

  function openDayReviewsModal() {
    if (!dayState) return;
    closeAllModals();
    document.getElementById('dayReviewsTitle').textContent = t('review.title', { n: dayState.day });
    const list = document.getElementById('dayReviewsList');
    list.innerHTML = '';

    const reviews = dayState.reviews || [];
    if (reviews.length === 0) {
      list.innerHTML = `<div style="padding:14px;font-size:12px;color:#7a4c2a;">${t('review.empty')}</div>`;
    } else {
      reviews.forEach((rv) => {
        const card = document.createElement('div');
        card.className = 'day-review-card' + (rv.walkout ? ' walkout' : '');
        const tags = (rv.isVip ? ' 👑' : '') + (rv.isMystery ? ' 🕵️' : '');
        const starHtml = rv.walkout
          ? `<span style="color:#c93b3b;">${t('review.left')}</span>`
          : `<span>${'⭐'.repeat(rv.stars)}${'☆'.repeat(3 - rv.stars)}</span>`;
        const pillsHtml = rv.walkout
          ? `<span class="review-pill warn">${t('review.timeout')}</span><span class="review-pill warn">0 🪙</span>`
          : `<span class="review-pill ${rv.liquidScore >= 40 ? 'good' : 'warn'}">💧 ${rv.liquidScore}/50</span>
             <span class="review-pill ${rv.iceScore === 25 ? 'good' : 'warn'}">🧊 ${rv.iceScore}/25</span>
             <span class="review-pill ${rv.toppingScore >= 20 ? 'good' : 'warn'}">✨ ${rv.toppingScore}/25</span>
             ${rv.mysteryBonus > 0 ? `<span class="review-pill gold">🕵️ +${rv.mysteryBonus}🪙</span>` : ''}
             ${rv.favoriteBonus ? `<span class="review-pill gold">${t('review.favorite')}</span>` : ''}
             ${rv.loyalBonus > 0 ? `<span class="review-pill gold">❤️ +${rv.loyalBonus}🪙</span>` : ''}`;

        card.innerHTML = `
          <img class="day-review-avatar" src="${rv.custExprImg}" alt="${rv.custName}" />
          <div class="day-review-body">
            <div class="day-review-top">
              <span>#${rv.index} ${rv.custName}${tags}</span>
              ${starHtml}
            </div>
            <div class="day-review-sub">
              <span>🧋 ${rv.recipeName}</span>
              <span style="color:${rv.earned > 0 ? '#2e7d3b' : '#c93b3b'};">+${rv.earned} 🪙</span>
            </div>
            <div class="day-review-quote">“${rv.comment}”</div>
            <div class="review-pills">${pillsHtml}</div>
          </div>
        `;
        list.appendChild(card);
      });
    }
    document.getElementById('dayReviewsModal').classList.add('open');
  }

  let careerReports = 0;
  let lastReminderReport = -Infinity;

  function reportTomorrow(day) {
    const items = tomorrowItems(day).slice(0, 2);
    if (!items.length && day + 1 >= paceDay('weather')) {
      const weather = WEATHERS[profile.nextWeather];
      items.push(weather.icon + ' ' + weather.name);
    }
    if (items.length === 2) return t('start.tomorrow', { items: items.join(' · ') });
    let closest;
    for (const customer of CUSTOMERS) {
      const hearts = profile.hearts?.[customer.id] || 0;
      if (!hearts || profile.stars < (customer.reqStars || 0)) continue;
      const tier = friendship?.getNextTier(hearts);
      if (!tier) continue;
      const n = tier.minHearts - hearts;
      if (!closest || n < closest.n) closest = { n, name: customer.name, tier: tier.name };
    }
    if (closest) items.push(t('report.hearts', closest));
    return items.length ? t('start.tomorrow', { items: items.join(' · ') }) : '';
  }

  function getReportGoal() {
    const offersGift = !document.getElementById('dayComeback').hidden && !document.getElementById('btnDayCheckin').hidden;
    return window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA, {
      skipDaily: !isDailyTabOpen(dayState.day) || offersGift
    });
  }

  function renderReportGoal() {
    const button = document.getElementById('btnDayNextGoal');
    const goal = getReportGoal();
    button.textContent = t(goal.ready ? 'report.ready' : 'report.next', { goal: goalLabel(goal) });
    button.classList.toggle('ready', goal.ready);
    button.style.setProperty('--goal-progress', goal.pct + '%');
    button.style.display = 'block';
  }

  function hasSaveWarning(status) {
    return status.mode === 'memory' || status.localError;
  }

  function syncSaveWarning(status = window.SaveManager.getStatus()) {
    const warning = hasSaveWarning(status);
    document.getElementById('btnSettings').classList.toggle('has-save-warning', warning);
    document.getElementById('btnStartSettings').classList.toggle('has-save-warning', warning);
    if (gameMode === 'career' && document.getElementById('dayModal').classList.contains('open')) {
      const visible = !document.getElementById('daySaveWarning').hidden;
      if (visible !== warning) {
        renderDayComeback();
        renderReportGoal();
      }
    }
  }

  document.getElementById('btnDayBackup').onclick = () => {
    closeAllModals();
    openSettingsModal({ backup: true });
  };

  function focusExportSave() {
    const details = document.getElementById('saveBackupDetails');
    if (details) details.open = true;
    const button = document.getElementById('btnExportSave');
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: 'center' });
  }

  function renderDayComeback() {
    const box = document.getElementById('dayComeback');
    box.hidden = true;
    const warning = document.getElementById('daySaveWarning');
    warning.hidden = gameMode !== 'career' || !hasSaveWarning(window.SaveManager.getStatus());
    if (!warning.hidden || gameMode !== 'career' || !dailyMeta) return;

    const text = document.getElementById('dayComebackText');
    const checkin = document.getElementById('btnDayCheckin');
    if (dayState.day === 1) {
      text.textContent = t('report.day2Preview', { label: dailyMeta.CHECKIN_REWARDS[0].label });
      checkin.hidden = true;
      box.hidden = false;
      return;
    }
    if (dayState.day < 2) return;

    if (!profile.dailyMeta) profile.dailyMeta = dailyMeta.clean();
    const meta = profile.dailyMeta;
    const today = todayIsoDate();
    dailyMeta.syncDate(meta, today);
    const canClaim = dailyMeta.canCheckin(meta, today);
    const dailyOpen = isDailyTabOpen(dayState.day);
    const reward = dailyMeta.CHECKIN_REWARDS[meta.checkinStep];
    if (!dailyOpen && (!canClaim || !reward.coins)) return;
    const sinceReminder = careerReports - lastReminderReport;
    if (!canClaim && sinceReminder > 0 && sinceReminder < 3) return;

    checkin.hidden = !canClaim;
    if (canClaim) {
      const label = !dailyOpen && reward.tickets ? `+${fmt(reward.coins)} 🪙` : reward.label;
      text.textContent = t('report.gift', { label });
    } else {
      lastReminderReport = careerReports;
      const regular = CUSTOMERS.find(c => profile.hearts?.[c.id] >= 3);
      const saveForStudio = reward.tickets && !onSale('studio', !!profile.decorStudio?.owned?.length);
      const label = reward.label + (saveForStudio ? ' ' + t('report.studio') : '');
      const parts = [t(regular ? 'report.regular' : 'report.return', { name: regular?.name, label })];
      parts.push(t('report.hot'));
      text.textContent = parts.join(' · ');
    }
    box.hidden = false;
  }

  document.getElementById('btnDayCheckin').onclick = (event) => {
    if (gameMode !== 'career' || event.currentTarget.hidden || document.getElementById('dayComeback').hidden
        || !document.getElementById('dayModal').classList.contains('open')) return;
    if (claimDailyCheckin()) {
      renderDayComeback();
      renderReportGoal();
    }
  };

  function finishDay() {
    if (!dayState?.active) return;
    dayState.active = false;
    syncDesktopPanels();
    guidedTutorialActive = false;
    hudCoachShownInShift = false;
    closeAllModals();
    journalOrigin = null;
    syncGameplay();
    window.BaristaAudio.playResult(3);

    if (dayState.servedCount > 0 && dayState.servedCount === dayState.queue.length &&
        dayState.starsSum === dayState.servedCount * 3) celebrateShift();

    const branch = getCurrentBranch();
    const rent = getDailyRent(dayState.day);
    const helperWage = getHelperDailyWage();
    const luckyBonus = hasDecor('luckycat') ? 40 : 0;

    // Evaluate end-of-day quests and auto-claim any completed unclaimed quests
    const dayLevels = {};
    let questBonusCoins = 0;
    let questBonusStars = 0;
    let questsDoneCount = 0;
    if (Array.isArray(dayState.quests)) {
      dayState.quests.forEach((q) => {
        if (q.id === 'no_walkout' && dayState.walkouts === 0 && dayState.servedCount > 0) {
          q.progress = q.target;
        }
        if (q.progress >= q.target) {
          questsDoneCount++;
          if (!q.claimed) {
            q.claimed = true;
            questBonusCoins += q.rewardCoins;
            questBonusStars += q.rewardStars;
            awardBaristaXp(25, dayLevels);
          }
        }
      });
    }
    const allQuestCoins = dayState.quests.reduce((sum,q) => sum + (q.claimed ? q.rewardCoins : 0), 0);
    const costs = rent + helperWage + (dayState.restockCost || 0) + (dayState.wasteCost || 0);
    const locked = journal.themes.filter(theme => !theme[4](profile.journal));
    const eventBonus = journal.closeDay(profile.journal, dayState, luckyBonus + allQuestCoins, costs);
    if (eventBonus > 0) awardBaristaXp(80, dayLevels);
    updateRealDailyProgress('real_shifts', 1);
    if (dayState.servedCount > 0 && dayState.walkouts === 0) updateRealDailyProgress('real_clean', 1);
    profile.stars += questBonusStars;
    addCoins(-rent - helperWage + luckyBonus + questBonusCoins + eventBonus);
    updateQuestBadgeUI();

    // Apply end-of-day shelf-life expiry (Liquids: FIFO, Toppings/Snacks: 1 day)
    // Day 1 toppings were a starter gift, not a purchase: carry them into the first restock.
    const expiry = processEndOfDayExpiry(dayState.day === 1);
    if (dayState.hotTrendActive && (profile.hotTrendDays || 0) > 0) {
      profile.hotTrendDays = Math.max(0, profile.hotTrendDays - 1);
    }
    const unlockedNow = getUnlockedRecipes();
    const hasEligibleMissingCard = getUnlockedCustomers().some(
      (c) => !profile.journal.cards.includes(c.id) && journal.favoriteRecipesFor(c.id, unlockedNow).length > 0
    );
    journal.updateCardStreak(profile.journal, !!dayState.gotNewCard, hasEligibleMissingCard);
    journal.recordDate(profile.journal, todayIsoDate());
    journal.recordMilestones(profile, window.BARISTA_DATA);
    // Commit the task together with the journal row and wallet.
    const latestShift = profile.journal.history.at(-1);
    const taleResult = tales.close(profile,latestShift);
    if (taleResult?.chapter) applyBaristaXp(CHAPTER_XP, dayLevels);
    const reward = journey.settle(profile,latestShift);
    if (reward) {
      const before = profile.baristaXp;
      awardBaristaXp(reward.xp, dayLevels);
      reward.gained = profile.baristaXp - before;
    }
    journey.observe(profile,todayIsoDate());
    if (graduation) {
      // sync() marks the graduation shift itself as already counted.
      graduation.sync(profile, dayState.day, getUnlockedRecipes());
      if (latestShift) graduation.recordPostShift(profile, latestShift.day);
    }
    profile.nextWeather = rollNextWeather(dayState.day + 1, dayState.weather);
    const showCozyHint = gameMode === 'career' && dayState.day >= 2 && dayState.day <= 5
      && dayState.patienceWalkouts >= 2 && !profile.settings.cozyMode && !profile.settings.cozyHintShown;
    document.getElementById('dayCozyHint').hidden = !showCozyHint;
    if (showCozyHint) profile.settings.cozyHintShown = true;
    profile.day = dayState.day + 1;
    profile.needsRestock = true;
    profile.career = null;
    saveProfile(true);
    // Count manual claims in the report without crediting them twice.
    questBonusCoins = allQuestCoins;
    questBonusStars = dayState.quests.reduce((sum, q) => sum + (q.claimed ? q.rewardStars : 0), 0);

    const restockSpent = dayState.restockCost || 0;
    const income = dayState.earnedSales + dayState.earnedTips + luckyBonus + questBonusCoins + eventBonus;
    const netProfit = income - costs;
    document.getElementById('dayDetails').open = false;
    const notice = document.getElementById('dayLevelNotice');
    notice.hidden = !dayLevels.level;
    notice.textContent = dayLevels.level ? levelNotice(dayLevels.before, dayLevels.level, true) : '';
    const summary = document.getElementById('daySummary');
    summary.replaceChildren();
    for (const [key, amount] of [['income', income], ['costs', -costs], ['profit', netProfit]]) {
      const row = document.createElement('div');
      row.className = 'score-line';
      const label = document.createElement('span');
      label.textContent = t('report.' + key);
      if (key === 'costs' && rent > 0) label.textContent += ' ' + t('report.includesRent', { n: rent });
      const value = document.createElement('span');
      value.textContent = (amount > 0 ? '+' : '') + fmt(amount || 0) + ' 🪙';
      value.style.color = amount < 0 ? '#c93b3b' : '#21662b';
      row.append(label, value);
      summary.append(row);
    }
    const unlocked = locked.filter(theme => theme[4](profile.journal));
    const event = journal.week(profile.journal, dayState.day);
    renderDayJourney(reward);
    updateTaleReport(taleResult);
    updateWorkshopReport();
    updateGraduationReport();
    updateProjectReport();
    document.getElementById('btnDayJournal').textContent = eventBonus
      ? t('report.won')
      : `📊 ${t('gate.journal')} · ${event.icon} ${event.title} ${Math.min(event.target, event.progress)}/${event.target}`;
    const adBonus = Math.max(35, dayState.earnedTips);

    document.getElementById('daySummaryTitle').textContent = t('report.title', { n: dayState.day });
    const nextDay = dayState.day + 1;
    const note = document.getElementById('dayUnlockNote');
    document.getElementById('dayBreakdown').before(note);
    const tomorrowNote = !isLegacyPace()
      ? (nextDay === OPENING_GRACE_DAYS + 1
        ? t('report.rentTomorrow', { n: getDailyRent(nextDay) })
        : getMachineDurability() < 45 ? t('report.repair') : '')
      : '';
    if (isLegacyPace()) {
      const noteLines = [
        dayState.day === 1
          ? t('report.first')
          : nextDay === paceDay('custom')
            ? t('report.custom')
            : nextDay === paceDay('vip')
              ? t('report.vip')
              : nextDay === paceDay('mystery')
                ? t('report.mystery')
                : getMachineDurability() < 45
                  ? t('report.repair')
                  : t('report.shop')
      ].filter(Boolean);
      note.replaceChildren(...noteLines.map((line) => {
        const chip = document.createElement('span');
        chip.className = 'note-chip';
        chip.textContent = line;
        return chip;
      }));
      note.hidden = !noteLines.length;
    } else {
      note.replaceChildren();
      note.hidden = true;
    }

    const expirySummaryParts = [];
    if (expiry.expiredLiquidCups > 0) expirySummaryParts.push(t('report.cups', { n: expiry.expiredLiquidCups }));
    if (expiry.expiredToppingCount > 0) expirySummaryParts.push(t('report.toppings', { n: expiry.expiredToppingCount }));
    if (expiry.expiredSnackCount > 0) expirySummaryParts.push(t('report.pastries', { n: expiry.expiredSnackCount }));

    document.getElementById('dayBreakdown').innerHTML = `
      <div class="score-line"><span>${t('report.sales', { n: dayState.servedCount })}</span><span style="color:#2e7d3b;">+${dayState.earnedSales} 🪙</span></div>
      <div class="score-line"><span>${t('report.tips')}</span><span style="color:#2e7d3b;">+${dayState.earnedTips} 🪙</span></div>
      ${questBonusCoins > 0 ? `<div class="score-line"><span>${t('report.quests', { n: questsDoneCount })}</span><span style="color:#2e7d3b;">+${questBonusCoins} 🪙 ${questBonusStars > 0 ? `+${questBonusStars}⭐` : ''}</span></div>` : ''}
      ${unlocked.map(([id, icon]) => `<div class="score-line"><span>${icon} ${t('report.decor')}</span><span>${t('theme.' + id)}</span></div>`).join('')}
      ${eventBonus ? `<div class="score-line"><span>${t('report.week')}</span><span>+40 🪙</span></div>` : ''}
      ${luckyBonus > 0 ? `<div class="score-line"><span>${t('report.cat')}</span><span style="color:#2e7d3b;">+${luckyBonus} 🪙</span></div>` : ''}
      ${rent > 0
        ? `<div class="score-line"><span>${t('report.rent')} (${branch.short})</span><span style="color:#c93b3b;">-${rent} 🪙</span></div>`
        : `<div class="score-line"><span>${t('report.rent')}</span><span style="color:#2e7d3b;" class="nowrap">${t('report.free')}</span></div>`}
      ${helperWage > 0 ? `<div class="score-line"><span>${t('report.wage')}</span><span style="color:#c93b3b;">-${helperWage} 🪙</span></div>` : ''}
      ${restockSpent > 0 ? `<div class="score-line"><span>${t('report.stock')}</span><span style="color:#c93b3b;">-${restockSpent} 🪙</span></div>` : ''}
      ${expirySummaryParts.length > 0 ? `<div class="score-line"><span>${t('report.expired')}</span><span style="color:#b85b00;">${expirySummaryParts.join(' • ')}</span></div>` : ''}
      ${dayState.walkouts > 0 ? `<div class="score-line"><span>${t('report.walkouts')}</span><span style="color:#c93b3b;">${t('report.lost', { n: dayState.walkouts })}</span></div>` : ''}
      <div class="score-line" style="border-top:1.5px dashed #dfc099;padding-top:5px;font-size:13px;">
        <span>${t('report.net')}</span><span style="color:${netProfit >= 0 ? '#21662b' : '#c93b3b'};">${netProfit >= 0 ? '+' : ''}${netProfit} 🪙</span>
      </div>
    `;

    const rvCount = (dayState.reviews || []).length;
    const avgStar = dayState.servedCount > 0 ? (dayState.starsSum / dayState.servedCount).toFixed(1) : '0.0';
    const rvBtn = document.getElementById('btnDayReviews');
    if (rvBtn) {
      rvBtn.textContent = t('report.reviews', { served: dayState.servedCount, total: rvCount, avg: avgStar });
      rvBtn.style.display = rvCount > 0 ? 'block' : 'none';
    }

    const adBtn = document.getElementById('btnDoubleCoinsAd');
    adBtn.innerHTML = `${t('report.ad')} <span class="nowrap">+${adBonus} 🪙</span>`;
    adBtn.dataset.bonus = adBonus;
    syncRewardButtons();

    renderTomorrow(document.getElementById('dayUnlockNews'), reportTomorrow(dayState.day), tomorrowNote);
    renderFriendMoments();
    if (gameMode === 'career') careerReports++;
    renderDayComeback();
    renderReportGoal();
    applyFeatureGates();
    document.getElementById('btnStartNextDay').textContent = t('report.tomorrow', { n: dayState.day + 1 });
    document.getElementById('dayModal').classList.add('open');
    // Refreshing the theme can trigger the one-time graduation toast.
    if (dayLevels.graduated || taleResult?.chapter) applyBranchTheme();
    const body = notice.parentElement;
    const board = body.querySelector('#dayJourney .trip-board');
    if (board && body.scrollHeight > body.clientHeight) {
      const choices = document.createElement('details');
      const heading = document.createElement('summary');
      heading.textContent = t('journal.journey');
      board.replaceWith(choices);
      choices.append(heading, board);
    }
    body.scrollTop = 0;
    if (window.CoachGuide) window.CoachGuide.syncCoach('day_report', { day: dayState.day });
  }

  /* ==========================================================================
     6. UNIFORM VIEWPORT SCALER (Unity CanvasScaler style) + 60 FPS CUP CANVAS
     ========================================================================== */
  const DESIGN_W = 430;
  const DESIGN_H = 840;
  let currentFrameScale = 1;

  function fitGameFrame() {
    const frame = document.getElementById('gameFrame');
    const vv = window.visualViewport;
    const vw = Math.floor(vv ? vv.width : window.innerWidth);
    const vh = Math.floor(vv ? vv.height : window.innerHeight);
    const isPortrait = vh > vw && !window.matchMedia?.('(min-width: 980px) and (hover: hover) and (pointer: fine)').matches;

    if (isPortrait) {
      // ANY portrait screen (360px, 390px, 430px, or even 980px mobile desktop-mode):
      // Scale uniformly from fixed 430px design width to fill 100% edge-to-edge!
      const scaleW = vw / DESIGN_W;
      const neededH = vh / scaleW;
      if (neededH >= 740) {
        currentFrameScale = scaleW;
        frame.style.width = `${DESIGN_W}px`;
        frame.style.height = `${Math.ceil(neededH)}px`;
      } else {
        currentFrameScale = Math.min(vw / DESIGN_W, vh / 740);
        frame.style.width = `${DESIGN_W}px`;
        frame.style.height = `740px`;
      }
      frame.classList.add('mobile-fit');
      frame.style.transform = `scale(${currentFrameScale})`;
    } else {
      // Landscape desktop / tablet: framed 430x840 centered nicely
      currentFrameScale = Math.min(1, (vw - 16) / DESIGN_W, (vh - 16) / 740);
      frame.style.width = `${DESIGN_W}px`;
      frame.style.height = `${Math.max(740, Math.min(DESIGN_H, Math.floor((vh - 16) / currentFrameScale)))}px`;
      frame.classList.remove('mobile-fit');
      frame.style.transform = `scale(${currentFrameScale})`;
    }
    fitHudTargets();
    resizeCanvas();
    placeGradSignboard();
  }

  function fitHudTargets() {
    // Pack from the right edge, sharing the HUD padding instead of overlapping adjacent targets.
    const actions = document.querySelector('.hud-actions');
    // Allow half a layout pixel for fractional hit-test boundaries. Cap for short desktop windows.
    const size = Math.min(44, Math.ceil(32 / currentFrameScale) + 0.5);
    document.getElementById('gameFrame').style.setProperty('--tap-size', `${size}px`);
    const bounds = actions.getBoundingClientRect();
    let edge = bounds.right / currentFrameScale
      + parseFloat(getComputedStyle(actions.parentElement).paddingRight);
    for (const button of [...actions.children].reverse()) {
      if (!button.offsetWidth) continue;
      const rect = button.getBoundingClientRect();
      const width = parseFloat(getComputedStyle(button).width);
      const right = (rect.left + rect.width / 2) / currentFrameScale + width / 2;
      edge = Math.min(edge, right + Math.max(0, size - width) + button.clientLeft);
      button.style.setProperty('--tap-right', `${right - edge - button.clientLeft}px`);
      button.style.setProperty('--tap-limit', `${Math.max(0, edge - bounds.left / currentFrameScale)}px`);
      edge -= Math.max(size, button.clientWidth);
    }
  }

  // The station art uses preserveAspectRatio "slice": tall phones crop both sides of the 440-wide scene.
  // Keep the Lv.50 signboard inside the visible part instead of its fixed spot at x=8.
  function placeDayBuffBar() {
    const bar = document.getElementById('dayBuffBar');
    const shelf = document.getElementById('studioBarShelf');
    if (!bar?.style || !shelf?.getBoundingClientRect || bar.style.display === 'none' || !bar.offsetParent) return;
    bar.style.top = '';
    const sc = currentFrameScale || 1;
    const host = bar.offsetParent.getBoundingClientRect();
    const sr = shelf.getBoundingClientRect();
    if (!sr.height) return;
    const shelfTop = (sr.top - host.top) / sc;
    const shelfBottom = (sr.bottom - host.top) / sc;
    const h = bar.offsetHeight;
    const combo = document.getElementById('comboPill');
    const comboShown = combo && getComputedStyle(combo).display !== 'none' && getComputedStyle(combo).opacity !== '0';
    bar.style.right = comboShown ? `${Math.round(combo.offsetWidth + 18)}px` : '';
    if (shelfTop >= 10 + h + 2) { bar.style.top = '10px'; return; }
    const comboBottom = 38; // the streak/FEVER pill sits above, at the same right edge
    const above = shelfTop - h - 4;
    // Below the shelf only while it stays clear of the action buttons (their key badge pokes 6px up);
    // otherwise keep the old spot under the streak pill, where a slight overlap with bottles is harmless.
    const btnTops = [...document.querySelectorAll('.side-controls > button')]
      .filter((b) => b.offsetParent && getComputedStyle(b).display !== 'none')
      .map((b) => (b.getBoundingClientRect().top - host.top) / sc - 10);
    const controlsTop = btnTops.length ? Math.min(...btnTops) : Infinity;
    const top = above >= comboBottom ? Math.min(40, above)
      : shelfBottom + 4 + h <= controlsTop - 4 ? shelfBottom + 4 : 40;
    bar.style.top = `${Math.round(top)}px`;
  }

  function placeGradSignboard() {
    placeDayBuffBar();
    const board = document.getElementById('gradSignboard');
    const svg = board?.ownerSVGElement;
    if (!svg || !svg.clientWidth || !svg.clientHeight) return;
    const scale = Math.max(svg.clientWidth / 440, svg.clientHeight / 340);
    const visibleLeft = 220 - svg.clientWidth / scale / 2;
    const menu = document.getElementById('menuStandDecor');
    if (menu) menu.setAttribute('transform', `translate(${Math.round(Math.max(16, visibleLeft + 2))}, 152)`);
    // The shelf may move left only down to x=240 so it never reaches the project emblems.
    const shelf = document.getElementById('studioBarShelf');
    if (shelf) shelf.setAttribute('transform', `translate(${Math.round(Math.max(240, Math.min(260, 440 - visibleLeft - 162)))}, 74)`);
    let y = 160;
    // Reserve the full board height plus a gap above the snack tray.
    const tray = document.getElementById('snackTrayBar');
    const ctm = svg.getScreenCTM();
    if (tray && tray.style.display !== 'none' && tray.offsetHeight && ctm) {
      const toY = (py) => new DOMPoint(0, py).matrixTransform(ctm.inverse()).y;
      const trayTop = toY(tray.getBoundingClientRect().top);
      y = Math.min(y, trayTop - 42);
    }
    // Very tall phones push the board right; shrink it so it never runs into the cup rim (drawn on the canvas).
    const x = Math.round(Math.max(8, visibleLeft + 6));
    let s = 1;
    const cv = document.getElementById('cupCanvas');
    if (ctm && cv && cv.clientWidth) {
      const g = getCupGeom(), cr = cv.getBoundingClientRect();
      const rimLeft = new DOMPoint(cr.left + (g.cx - g.topHalfW) * (cr.width / cw), 0).matrixTransform(ctm.inverse()).x;
      s = Math.max(0.6, Math.min(1, (rimLeft - 6 - x) / 94));
    }
    board.setAttribute('transform', `translate(${x}, ${Math.round(y)})${s < 1 ? ` scale(${s.toFixed(3)})` : ''}`);
  }

  const canvas = document.getElementById('cupCanvas');
  const ctx = canvas.getContext('2d');
  let cw = 406, ch = 360;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // Use unscaled internal CSS layout size so Canvas stays 1:1 aspect ratio under transform: scale()!
    const nextW = Math.max(240, Math.round(canvas.clientWidth || 406));
    const nextH = Math.max(180, Math.round(canvas.clientHeight || 300));
    const targetBufW = Math.floor(nextW * dpr);
    const targetBufH = Math.floor(nextH * dpr);
    if (nextW === cw && nextH === ch && canvas.width === targetBufW && canvas.height === targetBufH) return;
    cw = nextW;
    ch = nextH;
    canvas.width = targetBufW;
    canvas.height = targetBufH;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      resizeCanvas();
      placeGradSignboard();
    });
    ro.observe(canvas);
    ro.observe(document.getElementById('snackTrayBar'));
    new ResizeObserver(fitHudTargets).observe(document.querySelector('.hud-actions'));
  }

  function spawnSplashParticles(x, y, color, count) {
    if (motionCalm) return;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * (0.15 + Math.random() * 0.7);
      const spd = 45 + Math.random() * 85;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.2 + Math.random() * 2.5,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6
      });
    }
  }

  // Short frames (320x568, desktop 768px) leave little room above the cup: a two-part bubble used to touch
  // the rim. Narrow it to end left of the rim; the cup body slopes inward, so a taller bubble stays clear.
  function fitGuideBubble(guide) {
    if (!guide?.getBoundingClientRect || !canvas?.getBoundingClientRect || guide.hidden) return;
    guide.style.maxWidth = '';
    const g = getCupGeom();
    const sc = currentFrameScale || 1;
    const cr = canvas.getBoundingClientRect();
    if (!cr.width) return;
    const rimTop = cr.top + g.topY * sc;
    const rimLeft = cr.left + (g.cx - g.topHalfW) * sc;
    const gr = guide.getBoundingClientRect();
    if (gr.bottom > rimTop - 4 * sc && gr.right > rimLeft - 4 * sc) {
      guide.style.maxWidth = `${Math.max(104, Math.floor((rimLeft - gr.left) / sc - 10))}px`;
    }
  }

  function placeCheer(el) {
    el.style.top = el.style.left = '';
    if (el.classList.contains('long') || !el.offsetParent || !canvas?.getBoundingClientRect) return;
    const sc = currentFrameScale || 1;
    const host = el.offsetParent.getBoundingClientRect();
    const cr = canvas.getBoundingClientRect();
    if (!cr.width) return;
    const g = getCupGeom();
    const w = el.offsetWidth;
    let cx = (cr.left - host.left) / sc + g.cx;
    const guide = document.getElementById('pourGuide');
    if (guide && !guide.hidden && guide.offsetParent) {
      const gr = guide.getBoundingClientRect();
      cx = Math.max(cx, (gr.right - host.left) / sc + w / 2 + 6);
    }
    cx = Math.min(cx, host.width / sc - w / 2 - 4);
    el.style.left = `${Math.round(cx)}px`;
    el.style.top = `${Math.round((cr.top - host.top) / sc + g.topY - 34)}px`;
  }

  function getCupGeom() {
    // Cozy sturdy café glass proportions (shorter & wider) — identical 1:1 while mixing & when served!
    const cx = cw * 0.40;
    const cupH = Math.min(144, Math.max(114, ch * 0.50));
    const bottomY = ch - Math.max(26, ch * 0.11);
    const topY = bottomY - cupH;
    const topHalfW = Math.min(62, cupH * 0.415);
    const botHalfW = topHalfW * 0.74;
    return { cx, topY, bottomY, cupH, topHalfW, botHalfW };
  }

  function cupHalfWidthAtY(g, y) {
    const t = Math.max(0, Math.min(1, (y - g.topY) / g.cupH));
    return g.topHalfW + (g.botHalfW - g.topHalfW) * t;
  }

  function traceCupBodyPath(g, inset = 0) {
    const topW = g.topHalfW - inset;
    const botW = g.botHalfW - inset;
    const topY = g.topY + inset * 0.6;
    const botY = g.bottomY - inset * 0.8;
    const baseCurve = 11 - inset * 0.5;
    ctx.beginPath();
    ctx.moveTo(g.cx - topW, topY);
    ctx.lineTo(g.cx + topW, topY);
    ctx.lineTo(g.cx + botW, botY - 5);
    ctx.quadraticCurveTo(g.cx + botW, botY + baseCurve * 0.45, g.cx + botW - 10, botY + baseCurve * 0.72);
    ctx.quadraticCurveTo(g.cx, botY + baseCurve * 1.15, g.cx - botW + 10, botY + baseCurve * 0.72);
    ctx.quadraticCurveTo(g.cx - botW, botY + baseCurve * 0.45, g.cx - botW, botY - 5);
    ctx.closePath();
  }

  function clipCupInterior(g) {
    traceCupBodyPath(g, 3.8);
    ctx.clip();
  }

  const LID_DURATION = 220;
  function drawLid(g) {
    if (cup.lidAnim < 1) {
      cup.lidAnim = motionCalm ? 1 : Math.min(1, (performance.now() - cup.lidStarted) / LID_DURATION);
    }
    const drop = Math.min(1, cup.lidAnim / 0.55);
    const insert = Math.max(0, (cup.lidAnim - 0.55) / 0.45);
    ctx.save();
    ctx.translate(g.cx, g.topY);
    // Use a 100-unit rim and leave room above the straw on short canvases.
    ctx.scale(g.topHalfW / 50, Math.min(g.topHalfW / 50, g.topY / 62));
    ctx.translate(0, -22 * (1 - drop * drop));
    ctx.globalAlpha = Math.min(1, drop * 3);
    if (insert > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, insert * 3);
      ctx.translate(12, -22);
      ctx.rotate(0.38);
      ctx.translate(0, -24 * (1 - insert) ** 2);
      ctx.fillStyle = '#fff6e6';
      ctx.fillRect(-5, -37, 10, 60);
      ctx.fillStyle = '#ed5270';
      for (let y = -37; y < 18; y += 12) {
        ctx.beginPath();
        ctx.moveTo(-5, y);
        ctx.lineTo(5, y + 4);
        ctx.lineTo(5, y + 10);
        ctx.lineTo(-5, y + 6);
        ctx.fill();
      }
      ctx.strokeStyle = '#993950';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-5, -37, 10, 60);
      ctx.beginPath();
      ctx.ellipse(0, -37, 5, 1.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#832d49';
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, 51, 25, 0, Math.PI, 2 * Math.PI);
    ctx.ellipse(0, 0, 51, 8, 0, 0, Math.PI);
    ctx.fillStyle = 'rgba(217,248,255,.28)';
    ctx.strokeStyle = 'rgba(255,255,255,.82)';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 54, 9, 0, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 43, 20, 0, 1.17 * Math.PI, 1.39 * Math.PI);
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  function drawRipples(dt, zoneOnly) {
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      if (!!rp.zoneCup !== zoneOnly) continue;
      rp.life -= dt;
      if (rp.life <= 0 || (zoneOnly && (rp.zoneCup !== cup || cup.lidClosed || isReducedMotion()))) {
        ripples.splice(i, 1);
        continue;
      }
      const prog = 1 - rp.life / rp.maxLife;
      const rx = rp.rx + (rp.maxRx - rp.rx) * prog;
      ctx.save();
      ctx.globalAlpha = (1 - prog) * 0.85;
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = 2.4 * (1 - prog) + 0.6;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rx, rx * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawCupScene(dt, opts = {}) {
    const cupOnly = !!opts.cupOnly;
    if (!cupOnly) {
      if (typeof ResizeObserver === 'undefined') resizeCanvas();
      waveTime += dt * (pouringLiquid ? 11 : (cup && cup.shakeAnim > 0 ? 18 : 3.2));
    }
    ctx.clearRect(0, 0, cw, ch);
    if (!cup || !order) return;

    const g = getCupGeom();
    const totalFill = getTotalFill();
    const usableH = g.cupH - 18;
    const fillSurfaceY = g.bottomY - Math.min(1.0, totalFill) * usableH;

    // 0. Woven Rattan Coaster drawn directly under cup base (skipped during clean cup-only snapshot!)
    if (!cupOnly) {
      ctx.save();
      const coasterY = g.bottomY + 8;
      const coasterRx = g.botHalfW + 25;
      const coasterRy = 14.5;
      ctx.fillStyle = 'rgba(52, 26, 10, 0.30)';
      ctx.beginPath();
      ctx.ellipse(g.cx, coasterY + 4, coasterRx + 2, coasterRy + 1, 0, 0, Math.PI * 2);
      ctx.fill();
      const coasterGrad = ctx.createRadialGradient(g.cx - 10, coasterY - 4, 6, g.cx, coasterY, coasterRx);
      coasterGrad.addColorStop(0, '#f3d2a4');
      coasterGrad.addColorStop(1, '#d7a46c');
      ctx.fillStyle = coasterGrad;
      ctx.strokeStyle = '#7d4d27';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(g.cx, coasterY, coasterRx, coasterRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#b98348';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(g.cx, coasterY, coasterRx - 10, coasterRy - 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = '#a67139';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(g.cx, coasterY, coasterRx - 22, coasterRy - 6.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Elastic squash & stretch + shake wobble (skip drawing cup if it already lifted off to the customer!)
    if (cup.hiddenOnBench) return;
    ctx.save();
    if (cup.splashEnergy > 0) cup.splashEnergy = Math.max(0, cup.splashEnergy - dt * 2.2);
    if (cup.squashAnim > 0) {
      cup.squashAnim = Math.max(0, cup.squashAnim - dt * 4.2);
      const bump = Math.sin(cup.squashAnim * Math.PI * 2) * 0.068 * cup.squashAnim;
      ctx.translate(g.cx, g.bottomY + 4);
      ctx.scale(1 + bump, 1 - bump);
      ctx.translate(-g.cx, -(g.bottomY + 4));
    }
    if (cup.shakeAnim > 0) {
      cup.shakeAnim = Math.max(0, cup.shakeAnim - dt * 3.2);
      const wobbleX = motionCalm ? 0 : Math.sin(cup.shakeAnim * Math.PI * 6) * 14 * cup.shakeAnim;
      const wobbleRot = motionCalm ? 0 : Math.sin(cup.shakeAnim * Math.PI * 6) * 0.14 * cup.shakeAnim;
      ctx.translate(g.cx + wobbleX, g.bottomY - g.cupH / 2);
      ctx.rotate(wobbleRot);
      ctx.translate(-g.cx, -(g.bottomY - g.cupH / 2));
    }

    // 1. Dispenser Nozzle & Glossy Liquid Stream
    if (pouringLiquid) {
      const liq = LIQUIDS[pouringLiquid];
      // Metallic café nozzle
      const nozGrad = ctx.createLinearGradient(g.cx - 13, 0, g.cx + 13, 0);
      nozGrad.addColorStop(0, '#5a3a24');
      nozGrad.addColorStop(0.45, '#9b7355');
      nozGrad.addColorStop(1, '#472a17');
      ctx.fillStyle = nozGrad;
      ctx.beginPath();
      ctx.roundRect(g.cx - 12, 0, 24, 22, [0, 0, 7, 7]);
      ctx.fill();
      ctx.strokeStyle = '#3b2110';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      const streamW = 8.5 + Math.sin(waveTime * 2) * 1.4;
      const streamH = Math.max(0, fillSurfaceY - 14);
      ctx.fillStyle = liq.color;
      ctx.fillRect(g.cx - streamW / 2, 21, streamW, streamH);
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.fillRect(g.cx - streamW / 3.5, 21, streamW * 0.28, streamH);

      // Barista Level Pour FX shimmer (Lv.6 golden, Lv.15 starlight, Lv.30 rainbow)
      const pFx = baristaXp ? baristaXp.getLevelInfo(profile.baristaXp || 0).pourFx : 'classic';
      if (pFx !== 'classic' && streamH > 0) {
        const fxCol = pFx === 'rainbow'
          ? `hsl(${(waveTime * 80) % 360}, 95%, 72%)`
          : pFx === 'starlight' ? '#a5f3fc' : '#ffe066';
        ctx.save();
        ctx.globalAlpha = 0.62;
        ctx.fillStyle = fxCol;
        ctx.fillRect(g.cx - streamW * 0.14, 21, streamW * 0.28, streamH);
        ctx.restore();
      }
      if (!motionCalm && Math.random() < 0.72) {
        const side = Math.random() < 0.5 ? -1 : 1;
        particles.push({
          x: g.cx + (Math.random() - 0.5) * 12,
          y: fillSurfaceY,
          vx: side * (25 + Math.random() * 55),
          vy: -(55 + Math.random() * 65),
          r: 2 + Math.random() * 2.6,
          color: Math.random() < 0.35 ? '#ffffff' : liq.topColor,
          droplet: true,
          life: 0.32 + Math.random() * 0.2,
          maxLife: 0.52
        });
      }
      if (!motionCalm && Math.random() < 0.35) {
        bubbles.push({
          x: g.cx + (Math.random() - 0.5) * 28,
          y: fillSurfaceY + 8 + Math.random() * 22,
          vy: -(22 + Math.random() * 28),
          r: 1.8 + Math.random() * 2.4,
          life: 0.5 + Math.random() * 0.4,
          maxLife: 0.9
        });
      }
    }

    // 2. Contact Shadow right under the cup base on the coaster
    if (!cupOnly) {
      ctx.fillStyle = 'rgba(58, 30, 12, 0.35)';
      ctx.beginPath();
      ctx.ellipse(g.cx, g.bottomY + 8, g.botHalfW + 3, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Back Translucent Glass Wall + Soft Refractive Back Rim (NO dark cartoon outline!)
    ctx.save();
    traceCupBodyPath(g, 0);
    const glassBackGrad = ctx.createLinearGradient(g.cx - g.topHalfW, 0, g.cx + g.topHalfW, 0);
    glassBackGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    glassBackGrad.addColorStop(0.14, 'rgba(235, 246, 255, 0.22)');
    glassBackGrad.addColorStop(0.50, 'rgba(255, 255, 255, 0.08)');
    glassBackGrad.addColorStop(0.86, 'rgba(225, 240, 252, 0.20)');
    glassBackGrad.addColorStop(1, 'rgba(255, 255, 255, 0.40)');
    ctx.fillStyle = glassBackGrad;
    ctx.fill();
    ctx.restore();

    // Back half of clear glass rim ellipse (soft translucent glass edge)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(g.cx, g.topY, g.topHalfW + 2, 8.5, 0, Math.PI, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(130, 145, 160, 0.30)';
    ctx.lineWidth = 1.0;
    ctx.stroke();
    ctx.restore();

    // 4. Clipped Interior: Physically Blended Liquids + 3D Meniscus + Boba + 3D Ice Cubes
    ctx.save();
    clipCupInterior(g);

    if (cup.mixProgress < cup.targetMix) {
      cup.mixProgress = Math.min(cup.targetMix, cup.mixProgress + dt * 1.15);
    }

    if (cup.layers.length > 0 && totalFill > 0.002) {
      const liquidHeight = Math.min(1.02, totalFill) * usableH;
      const topSurfaceY = g.bottomY - liquidHeight;
      const blended = getCupBlendedColor();
      const surfHalfW = cupHalfWidthAtY(g, topSurfaceY) - 2;

      // Unified wavy liquid body
      ctx.beginPath();
      ctx.moveTo(g.cx - g.topHalfW - 4, g.bottomY + 12);
      ctx.lineTo(g.cx + g.topHalfW + 4, g.bottomY + 12);
      const amp = (pouringLiquid ? 4.0 : 1.2) + cup.splashEnergy * 6.0;
      for (let x = g.cx + g.topHalfW + 4; x >= g.cx - g.topHalfW - 4; x -= 5) {
        ctx.lineTo(x, topSurfaceY + Math.sin(x * 0.1 + waveTime) * amp);
      }
      ctx.closePath();

      const grad = ctx.createLinearGradient(g.cx, g.bottomY + 8, g.cx, topSurfaceY);
      let topSurfHex = blended.hex;

      if (cup.layers.length === 1 || cup.mixProgress >= 0.98) {
        const mainHex = cup.layers.length === 1 ? LIQUIDS[cup.layers[0].liquid].color : blended.hex;
        topSurfHex = mainHex;
        const lightHex = window.LiquidPhysics.lightenHex(mainHex, 0.22);
        grad.addColorStop(0, mainHex);
        grad.addColorStop(0.84, mainHex);
        grad.addColorStop(1, lightHex);
      } else {
        let acc = 0;
        const stops = [];
        const pushStop = (pos, col) => {
          const clamped = Math.max(0, Math.min(1, pos));
          if (stops.length === 0 || clamped >= stops[stops.length - 1][0]) stops.push([clamped, col]);
        };
        for (let i = 0; i < cup.layers.length; i++) {
          const liqA = LIQUIDS[cup.layers[i].liquid];
          const startPos = acc / totalFill;
          acc += cup.layers[i].amount;
          const endPos = acc / totalFill;
          const coreCol = window.LiquidPhysics.lerpHex(liqA.color, blended.hex, cup.mixProgress);
          if (i === 0) pushStop(0, coreCol);
          pushStop((startPos + endPos) * 0.5, coreCol);
          if (i < cup.layers.length - 1) {
            const liqB = LIQUIDS[cup.layers[i + 1].liquid];
            const midBlend = window.LiquidPhysics.mixColors([
              { color: liqA.color, amount: 0.5, milkiness: liqA.milkiness, tintStrength: liqA.tintStrength },
              { color: liqB.color, amount: 0.5, milkiness: liqB.milkiness, tintStrength: liqB.tintStrength }
            ]);
            const midCol = window.LiquidPhysics.lerpHex(midBlend.hex, blended.hex, cup.mixProgress);
            const band = Math.min(0.11, (endPos - startPos) * 0.45);
            pushStop(endPos - band, coreCol);
            pushStop(endPos, midCol);
          } else {
            topSurfHex = coreCol;
            pushStop(1, window.LiquidPhysics.lightenHex(coreCol, 0.2));
          }
        }
        stops.forEach(([pos, col]) => grad.addColorStop(pos, col));
      }

      ctx.fillStyle = grad;
      ctx.fill();

      // 3D Cylindrical Shading Overlay (darker curved edges, luminous translucent center!)
      const cylGrad = ctx.createLinearGradient(g.cx - g.topHalfW, 0, g.cx + g.topHalfW, 0);
      cylGrad.addColorStop(0, 'rgba(42, 18, 6, 0.28)');
      cylGrad.addColorStop(0.16, 'rgba(255, 255, 255, 0.14)');
      cylGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)');
      cylGrad.addColorStop(0.82, 'rgba(42, 18, 6, 0.08)');
      cylGrad.addColorStop(1, 'rgba(42, 18, 6, 0.30)');
      ctx.fillStyle = cylGrad;
      ctx.fill();

      // 3D Elliptical Liquid Surface Meniscus (makes the drink look truly 3D inside a round cup!)
      if (liquidHeight > 6) {
        const surfLight = window.LiquidPhysics.lightenHex(topSurfHex, 0.34);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(g.cx, topSurfaceY + 1, surfHalfW, 6.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = surfLight;
        ctx.globalAlpha = 0.85;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Frothy shaken micro-foam bubbles along the meniscus rim
        if (cup.shakes > 0) {
          ctx.fillStyle = `rgba(255, 253, 246, ${0.32 + cup.shakes * 0.16})`;
          ctx.beginPath();
          ctx.ellipse(g.cx, topSurfaceY + 1, surfHalfW * 0.94, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Boba pearls with glossy caramel brown-black highlights
    cup.boba.forEach((b) => {
      if (b.fallY < 0) b.fallY = Math.min(0, b.fallY + dt * 520);
      const bx = g.cx + b.xOff * g.botHalfW * 1.85;
      const by = g.bottomY - 3 - b.yOff + b.fallY;
      const bGrad = ctx.createRadialGradient(bx - 1.8, by - 1.8, 0.8, bx, by, 5.6);
      bGrad.addColorStop(0, '#6e4736');
      bGrad.addColorStop(0.55, '#2b1610');
      bGrad.addColorStop(1, '#170a06');
      ctx.beginPath();
      ctx.arc(bx, by, 5.4, 0, Math.PI * 2);
      ctx.fillStyle = bGrad;
      ctx.fill();
      // Glossy reflection dot
      ctx.beginPath();
      ctx.arc(bx - 1.8, by - 1.8, 1.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 240, 220, 0.72)';
      ctx.fill();
    });

    // Real 2D Physics Ice Cubes: gravity, buoyancy, cube-to-cube collisions & tapered glass walls!
    const surfRelY = fillSurfaceY - g.bottomY;
    const hasLiquid = totalFill > 0.08;

    if (!cupOnly && dt > 0 && cup.ice.length > 0) {
      const stepDt = Math.min(0.033, dt);
      const dragLin = Math.pow(0.05, stepDt);
      const dragRot = Math.pow(0.015, stepDt);

      // 1. Forces & integration
      for (let i = 0; i < cup.ice.length; i++) {
        const ic = cup.ice[i];
        const inWater = hasLiquid && ic.ry >= surfRelY + 2;

        if (!inWater) {
          // Falling freely in air or piling dry at bottom
          ic.vy += 700 * stepDt;
          if (!hasLiquid) {
            ic.vx *= Math.pow(0.35, stepDt);
            ic.vRot *= Math.pow(0.30, stepDt);
          }
        } else {
          // Real splash on the exact frame & spot each cube hits the liquid!
          if (!ic.splashed) {
            ic.splashed = true;
            cup.splashEnergy = Math.min(1.45, cup.splashEnergy + 0.42);
            spawnCrownSplash(g.cx + ic.rx, fillSurfaceY, 0.72);
          }
          // Buoyancy lifts cubes toward the top surface; crowded cubes get pushed downward by collisions!
          const floatTargetY = surfRelY + ic.size * 0.42;
          const subDepth = ic.ry - floatTargetY;
          ic.vy -= subDepth * 12.0 * stepDt;
          // Subtle natural water current & gentle bobbing
          ic.vx += Math.sin(waveTime * 0.75 + ic.phase) * 16 * stepDt;
          ic.vy += Math.cos(waveTime * 0.9 + ic.phase) * 10 * stepDt;
          ic.vx *= dragLin;
          ic.vy *= dragLin;
          ic.vRot *= dragRot;
          if (Math.abs(ic.vRot) < 0.05) ic.vRot = 0;
        }

        ic.rx += ic.vx * stepDt;
        ic.ry += ic.vy * stepDt;
        ic.rot += ic.vRot * stepDt;
      }

      // 2. Iterative 2D collision resolution (spreads scattered cubes organically & pushes excess down!)
      for (let iter = 0; iter < 4; iter++) {
        for (let i = 0; i < cup.ice.length; i++) {
          const a = cup.ice[i];
          for (let j = i + 1; j < cup.ice.length; j++) {
            const b = cup.ice[j];
            let dx = b.rx - a.rx;
            let dy = b.ry - a.ry;
            let dist = Math.hypot(dx, dy);
            const minDist = (a.size + b.size) * 0.56;
            if (dist < minDist) {
              if (dist < 0.01) {
                dx = (i % 2 === 0 ? 1 : -1) * 0.5;
                dy = 0.5;
                dist = Math.hypot(dx, dy);
              }
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = (minDist - dist) * 0.52;
              a.rx -= nx * overlap;
              a.ry -= ny * overlap;
              b.rx += nx * overlap;
              b.ry += ny * overlap;
            }
          }
        }

        // 3. Tapered glass wall, floor & water-surface containment
        for (let i = 0; i < cup.ice.length; i++) {
          const ic = cup.ice[i];
          const maxFloorY = -ic.size * 0.55;
          if (ic.ry > maxFloorY) {
            ic.ry = maxFloorY;
            if (ic.vy > 0) ic.vy *= -0.16;
            ic.vx *= 0.84;
          }
          // Keep floating ice from being pushed above the liquid meniscus -> forces crowded cubes DOWN into drink!
          if (hasLiquid && ic.splashed) {
            const minSurfY = surfRelY + ic.size * 0.34;
            if (ic.ry < minSurfY) {
              ic.ry = minSurfY;
              if (ic.vy < 0) ic.vy *= -0.15;
            }
          }
          const absY = g.bottomY + ic.ry;
          const clampedY = Math.max(g.topY, Math.min(g.bottomY, absY));
          const wallHW = Math.max(14, cupHalfWidthAtY(g, clampedY) - ic.size * 0.56 - 2.5);
          if (ic.rx < -wallHW) {
            ic.rx = -wallHW;
            if (ic.vx < 0) ic.vx *= -0.25;
          } else if (ic.rx > wallHW) {
            ic.rx = wallHW;
            if (ic.vx > 0) ic.vx *= -0.25;
          }
        }
      }
    }

    // Draw all ice cubes (subtly deeper-tinted when submerged deeper into the drink!)
    cup.ice.forEach((ic) => {
      const ix = g.cx + ic.rx;
      const iy = g.bottomY + ic.ry;
      const s = ic.size;
      const depthBelow = hasLiquid ? Math.max(0, ic.ry - surfRelY - 12) : 0;
      const depthAlpha = Math.max(0.58, 1.0 - depthBelow * 0.0045);

      ctx.save();
      ctx.globalAlpha = depthAlpha;
      ctx.translate(ix, iy);
      ctx.rotate(ic.rot);

      // Ice body translucent gradient
      const iGrad = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
      iGrad.addColorStop(0, 'rgba(255, 255, 255, 0.84)');
      iGrad.addColorStop(0.45, 'rgba(215, 244, 255, 0.48)');
      iGrad.addColorStop(1, 'rgba(170, 220, 245, 0.65)');
      ctx.fillStyle = iGrad;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-s / 2, -s / 2, s, s, 4.2);
      ctx.fill();
      ctx.stroke();

      // Inner crystal facet bevel
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.roundRect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.56, 2.2);
      ctx.stroke();

      // Crisp specular corner glint
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.22, -s * 0.26, s * 0.16, s * 0.08, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Rising internal bubbles
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const bb = bubbles[i];
      bb.y += bb.vy * dt;
      bb.x += Math.sin(waveTime + i) * 8 * dt;
      bb.life -= dt;
      if (bb.life <= 0 || bb.y < fillSurfaceY) { bubbles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(0.68, bb.life / bb.maxLife);
      ctx.strokeStyle = '#ffffff';
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Thick clear bottom glass base reflection inside cup!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.beginPath();
    ctx.ellipse(g.cx, g.bottomY + 3, g.botHalfW - 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // End clipped interior

    // Surface splash ripple rings
    drawRipples(dt, false);

    // 5. Realistic Ridged 3D Whipped Cream Swirl — ALWAYS rests physically on the liquid surface!
    const surfSupportY = totalFill > 0.03
      ? Math.max(g.topY + 4, fillSurfaceY + 3)
      : (cup.ice.length > 0 || cup.boba.length > 0
        ? g.bottomY - Math.min(54, 14 + Math.ceil(cup.ice.length / 4) * 12)
        : g.bottomY - 8);
    const surfInnerHW = Math.max(24, cupHalfWidthAtY(g, surfSupportY) - 4);
    const creamInsideGlass = surfSupportY > g.topY + 14;

    if (cup.cream) {
      cup.creamAnim = Math.min(1, cup.creamAnim + dt * 4.5);
      const t = cup.creamAnim;
      const sc = t < 1 ? (1 + Math.sin(t * Math.PI) * 0.18) * (0.45 + 0.55 * t) : 1;
      const wScale = surfInnerHW / g.topHalfW;
      const hw = surfInnerHW * 0.95;
      ctx.save();
      if (creamInsideGlass) {
        ctx.beginPath();
        ctx.moveTo(g.cx - g.topHalfW + 3, g.topY - 40);
        ctx.lineTo(g.cx + g.topHalfW - 3, g.topY - 40);
        ctx.lineTo(g.cx + g.botHalfW - 3, g.bottomY + 6);
        ctx.lineTo(g.cx - g.botHalfW + 3, g.bottomY + 6);
        ctx.closePath();
        ctx.clip();
      }
      ctx.translate(g.cx, surfSupportY + 2);
      ctx.scale(sc, sc);

      // Soft contact shadow where cream rests on the drink surface
      ctx.fillStyle = 'rgba(42, 24, 12, 0.16)';
      ctx.beginPath();
      ctx.ellipse(0, 3, hw * 0.98, 7 * wScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Helper for silky snow-white whipped cream puff (delicate soft contour so it pops cleanly off the cream wall!)
      const drawPuff = (px, py, rx, ry, shade = 0, rimLine = true) => {
        const gPuff = ctx.createRadialGradient(px - rx * 0.32, py - ry * 0.38, rx * 0.1, px, py, Math.max(rx, ry) * 1.15);
        gPuff.addColorStop(0, '#ffffff');
        gPuff.addColorStop(0.60, shade > 0 ? '#f6f1e8' : '#fdfbf7');
        gPuff.addColorStop(1, shade > 0 ? '#dfd6c8' : '#e7dfd3');
        ctx.fillStyle = gPuff;
        ctx.beginPath();
        ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        if (rimLine) {
          ctx.strokeStyle = 'rgba(148, 124, 102, 0.36)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      };

      // 1. Back rim fluffy cloud layer (gives lush 3D volume around full cup rim)
      const backPuffs = [
        [-0.72, -6.5, 0.30, 11.2],
        [-0.36, -10.5, 0.35, 13.0],
        [0.02, -12.5, 0.37, 13.8],
        [0.38, -10.0, 0.34, 12.5],
        [0.72, -6.0, 0.29, 10.8]
      ];
      backPuffs.forEach(([fx, fy, frx, fry]) => {
        drawPuff(fx * hw, fy * wScale, frx * hw, fry * wScale, 1, true);
      });

      // 2. Plump scalloped front Chantilly cream cloud hugging the drink meniscus
      const frontPuffs = [
        [-0.74, -2.0, 0.28, 9.6],
        [-0.42, -3.2, 0.33, 11.0],
        [-0.08, -4.2, 0.36, 11.8],
        [0.28, -3.4, 0.34, 11.2],
        [0.64, -2.0, 0.30, 9.8]
      ];
      frontPuffs.forEach(([fx, fy, frx, fry]) => {
        drawPuff(fx * hw, fy * wScale, frx * hw, fry * wScale, 0, false);
      });

      // 3. Soft airy upper Chantilly rosette crown (plump & cloud-like, NO pointy spire!)
      drawPuff(-0.24 * hw, -13.0 * wScale, 0.34 * hw, 11.6 * wScale, 0, true);
      drawPuff(0.22 * hw, -12.5 * wScale, 0.32 * hw, 11.0 * wScale, 0, true);
      drawPuff(0, -16.8 * wScale, 0.33 * hw, 11.0 * wScale, 0, true);

      // 4. Delicate piped star-nozzle flute grooves (whisper-soft pearl shadow + snow-white crest)
      ctx.lineCap = 'round';
      [
        [-0.48, -1.5, -0.22, -16.0],
        [-0.14, -2.0, -0.04, -20.0],
        [0.20, -2.0, 0.14, -17.5],
        [0.50, -1.5, 0.32, -14.5]
      ].forEach(([x0, y0, x1, y1]) => {
        ctx.strokeStyle = 'rgba(176, 162, 148, 0.48)';
        ctx.lineWidth = 2.0 * wScale;
        ctx.beginPath();
        ctx.moveTo(x0 * hw, y0 * wScale);
        ctx.quadraticCurveTo(((x0 + x1) * 0.5 - 0.06) * hw, ((y0 + y1) * 0.5) * wScale, x1 * hw, y1 * wScale);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.lineWidth = 1.9 * wScale;
        ctx.beginPath();
        ctx.moveTo((x0 - 0.04) * hw, (y0 - 0.5) * wScale);
        ctx.quadraticCurveTo(((x0 + x1) * 0.5 - 0.10) * hw, ((y0 + y1) * 0.5 - 0.5) * wScale, (x1 - 0.03) * hw, (y1 - 0.5) * wScale);
        ctx.stroke();
      });

      // 5. Silky glossy cloud sheen along upper-left crown
      ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
      ctx.beginPath();
      ctx.ellipse(-0.18 * hw, -17.5 * wScale, 0.16 * hw, 4.2 * wScale, -0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-0.46 * hw, -7.5 * wScale, 0.11 * hw, 3.2 * wScale, -0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // 6. Detailed Hand-Drawn Fruit Garnishes — rest physically on cream or liquid surface (NEVER floating in mid-air!)
    const garnishBaseY = cup.cream ? surfSupportY - 14 : surfSupportY - 2;
    const garnishHW = Math.max(22, cupHalfWidthAtY(g, Math.max(g.topY, garnishBaseY)) - 6);

    if (cup.berry) {
      cup.berryAnim = Math.min(1, (cup.berryAnim || 1) + dt * 5);
      const bs = 0.5 + cup.berryAnim * 0.5 + Math.sin(cup.berryAnim * Math.PI) * 0.25;
      ctx.save();
      ctx.translate(g.cx - garnishHW * 0.48, garnishBaseY);
      ctx.scale(bs, bs);
      ctx.rotate(-0.32);
      const bg = ctx.createRadialGradient(-3, -4, 2, 0, 0, 16);
      bg.addColorStop(0, '#ff758f');
      bg.addColorStop(0.6, '#e63956');
      bg.addColorStop(1, '#a41634');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#6e1b2d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.bezierCurveTo(14, -14, 15, 4, 0, 16);
      ctx.bezierCurveTo(-15, 4, -14, -14, 0, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Strawberry tiny golden seeds
      ctx.fillStyle = '#ffe599';
      [[-5,-4],[0,-5],[5,-4],[-4,2],[2,3],[0,8]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.ellipse(sx, sy, 1.1, 1.7, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      // Green calyx leaves
      ctx.fillStyle = '#52b788';
      ctx.strokeStyle = '#2d6a4f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-10, -11); ctx.quadraticCurveTo(-4, -18, 0, -12);
      ctx.quadraticCurveTo(4, -18, 10, -11); ctx.quadraticCurveTo(0, -8, -10, -11);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    if (cup.citrus) {
      cup.citrusAnim = Math.min(1, (cup.citrusAnim || 1) + dt * 5);
      const cs = 0.5 + cup.citrusAnim * 0.5 + Math.sin(cup.citrusAnim * Math.PI) * 0.25;
      ctx.save();
      ctx.translate(g.cx + garnishHW * 0.48, garnishBaseY + 1);
      ctx.scale(cs, cs);
      ctx.rotate(0.28);
      // Outer orange rind
      ctx.fillStyle = '#f77f00';
      ctx.strokeStyle = '#7a3e08';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 17, Math.PI, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // White pith
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(0, 0, 14.2, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      // Juicy segments
      ctx.fillStyle = '#ffb703';
      for (let seg = 0; seg < 4; seg++) {
        const a1 = Math.PI + seg * (Math.PI / 4) + 0.08;
        const a2 = Math.PI + (seg + 1) * (Math.PI / 4) - 0.08;
        ctx.beginPath();
        ctx.moveTo(0, -1);
        ctx.arc(0, -1, 12.2, a1, a2);
        ctx.closePath();
        ctx.fill();
      }
      // Fresh mint leaf with center vein
      ctx.fillStyle = '#40916c';
      ctx.strokeStyle = '#1b4332';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(-9, -11, 8, 4.5, -0.55, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#95d5b2';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-14, -7); ctx.lineTo(-4, -15);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Front Translucent Glass Cup Wall (Refractive Clear Edges — NO solid dark outline!)
    ctx.save();
    // Soft translucent glass wall thickness glow
    traceCupBodyPath(g, 0);
    ctx.strokeStyle = 'rgba(120, 138, 155, 0.34)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Bright frosted-clear inner glass refraction edge
    traceCupBodyPath(g, 1.8);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Subtle secondary refractive double-wall rim along left & right sides
    traceCupBodyPath(g, 4.2);
    ctx.strokeStyle = 'rgba(215, 236, 252, 0.32)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Thick translucent glass base light caustic crescent
    ctx.beginPath();
    ctx.ellipse(g.cx, g.bottomY + 4.5, g.botHalfW - 4, 5.2, 0, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 3.0;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();

    if (profile.workshop.night.show) {
      ctx.save();
      ctx.shadowColor='#5f42ff';
      ctx.shadowBlur=8;
      ctx.strokeStyle='#a2fcff';
      ctx.lineWidth=2.4;
      ctx.beginPath();
      ctx.ellipse(g.cx,g.topY,g.topHalfW+2,8.5,0,0,Math.PI);
      ctx.stroke();
      ctx.restore();
    }

    // Soft curved glass window reflections (realistic transparent PET/glass sheen!)
    ctx.save();
    const sheenGrad = ctx.createLinearGradient(0, g.topY + 12, 0, g.bottomY - 12);
    sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
    sheenGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.32)');
    sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0.58)');
    ctx.strokeStyle = sheenGrad;
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(g.cx - g.topHalfW + 11, g.topY + 18);
    ctx.lineTo(g.cx - g.botHalfW + 10, g.bottomY - 18);
    ctx.stroke();

    // Crisp hairline specular gleam on left & right curves
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(g.cx - g.topHalfW + 5.5, g.topY + 16);
    ctx.lineTo(g.cx - g.botHalfW + 5, g.bottomY - 24);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(g.cx + g.topHalfW - 8, g.topY + 22);
    ctx.lineTo(g.cx + g.botHalfW - 7, g.bottomY - 28);
    ctx.stroke();

    // Cold condensation water beads on cup exterior when drink has ice!
    if (cup.iceScoops > 0 && totalFill > 0.15) {
      const dropSpots = [[-0.55, 0.32], [-0.35, 0.62], [0.48, 0.42], [0.62, 0.68], [0.22, 0.52]];
      dropSpots.slice(0, Math.min(5, cup.iceScoops + 1)).forEach(([fx, fy]) => {
        const dy = g.topY + g.cupH * fy;
        const hw = cupHalfWidthAtY(g, dy) - 6;
        const dx = g.cx + fx * hw;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.ellipse(dx, dy, 2.0, 2.9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(120, 140, 160, 0.25)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      });
    }
    ctx.restore();

    // Front Clear Rolled Glass/Plastic Lip Rim (translucent white glow + delicate refractive edge)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(g.cx, g.topY + 1, g.topHalfW + 3.5, 8.8, 0, 0, Math.PI);
    ctx.strokeStyle = 'rgba(115, 132, 148, 0.36)';
    ctx.lineWidth = 3.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(g.cx, g.topY, g.topHalfW + 3.0, 8.4, 0, 0, Math.PI);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(g.cx, g.topY + 2.2, g.topHalfW + 1.5, 7.6, 0, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.strokeStyle = 'rgba(215, 236, 252, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Equipped Cup Skin visual ornament on live cup!
    const eqSkin = profile.equippedSkin || 'classic';
    if (eqSkin === 'cat_ears') {
      [[-1, g.cx - g.topHalfW * 0.62], [1, g.cx + g.topHalfW * 0.62]].forEach(([dir, ex]) => {
        ctx.beginPath();
        ctx.moveTo(ex - dir * 13, g.topY - 2);
        ctx.lineTo(ex + dir * 2, g.topY - 24);
        ctx.lineTo(ex + dir * 14, g.topY - 1);
        ctx.closePath();
        ctx.fillStyle = '#fff5e4';
        ctx.fill();
        ctx.strokeStyle = '#6b3f1d';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ex - dir * 7, g.topY - 4);
        ctx.lineTo(ex + dir * 2, g.topY - 17);
        ctx.lineTo(ex + dir * 8, g.topY - 3);
        ctx.closePath();
        ctx.fillStyle = '#f7a2b8';
        ctx.fill();
      });
    } else if (eqSkin === 'bear_gold') {
      ctx.beginPath();
      ctx.ellipse(g.cx, g.topY, g.topHalfW + 3.2, 8.6, 0, 0, Math.PI);
      ctx.strokeStyle = '#ffd447';
      ctx.lineWidth = 3.2;
      ctx.stroke();
      [g.cx - g.topHalfW * 0.66, g.cx + g.topHalfW * 0.66].forEach((ex) => {
        ctx.beginPath();
        ctx.arc(ex, g.topY - 11, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#a86b3a';
        ctx.fill();
        ctx.strokeStyle = '#59351d';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ex, g.topY - 11, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = '#f3c694';
        ctx.fill();
      });
    } else if (eqSkin === 'crystal_star') {
      ctx.beginPath();
      ctx.ellipse(g.cx, g.topY, g.topHalfW + 3.2, 8.6, 0, 0, Math.PI);
      ctx.strokeStyle = '#7ce8ff';
      ctx.lineWidth = 3.0;
      ctx.stroke();
      const tStar = performance.now() * 0.004;
      [[g.cx - g.topHalfW + 6, g.topY + 30], [g.cx + g.topHalfW - 8, g.topY + 62], [g.cx - g.topHalfW + 14, g.topY + 108]].forEach(([sx, sy], idx) => {
        const sc = 4 + Math.sin(tStar + idx * 2.1) * 2.2;
        ctx.fillStyle = '#e0fbff';
        ctx.beginPath();
        ctx.moveTo(sx, sy - sc);
        ctx.lineTo(sx + sc * 0.32, sy - sc * 0.32);
        ctx.lineTo(sx + sc, sy);
        ctx.lineTo(sx + sc * 0.32, sy + sc * 0.32);
        ctx.lineTo(sx, sy + sc);
        ctx.lineTo(sx - sc * 0.32, sy + sc * 0.32);
        ctx.lineTo(sx - sc, sy);
        ctx.lineTo(sx - sc * 0.32, sy - sc * 0.32);
        ctx.closePath();
        ctx.fill();
      });
    } else if (eqSkin === 'royal_crown') {
      ctx.beginPath();
      ctx.ellipse(g.cx, g.topY, g.topHalfW + 3.2, 8.6, 0, 0, Math.PI);
      ctx.strokeStyle = '#ffcf40';
      ctx.lineWidth = 3.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(g.cx - 22, g.topY - 4);
      ctx.lineTo(g.cx - 26, g.topY - 24);
      ctx.lineTo(g.cx - 10, g.topY - 14);
      ctx.lineTo(g.cx, g.topY - 29);
      ctx.lineTo(g.cx + 10, g.topY - 14);
      ctx.lineTo(g.cx + 26, g.topY - 24);
      ctx.lineTo(g.cx + 22, g.topY - 4);
      ctx.closePath();
      ctx.fillStyle = '#ffd447';
      ctx.fill();
      ctx.strokeStyle = '#8a5200';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = '#e03131';
      ctx.beginPath();
      ctx.arc(g.cx, g.topY - 12, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (profile.journey.label) tripView.draw(ctx,g,profile.journey.label);
    if (cup.lidClosed) drawLid(g);
    ctx.restore(); // End shake wobble & squash transform

    if (cupOnly) return;

    // 9. Target Pour Lines
    drawRipples(dt, true);
    if (!cup.lidClosed) {
      let cum = 0;
      const tol = getPerfectTolerance();
      const isNight = profile.branch === 2 || profile.journal.theme === 'night';
      const hidden = isMysteryHidden();
      const reduced = isReducedMotion();
      const now = performance.now();
      const active = getActiveTargetLayerIndex();
      // Non-enumerable so the day checkpoint's cup spread skips animation state.
      if (!cup.zoneHitAt) Object.defineProperty(cup, 'zoneHitAt', { value: [] });
      order.layers.forEach((req, idx) => {
        cum += req.amount;
        const lineY = g.bottomY - Math.min(1.0, cum) * usableH;
        const start = pourZoneStart(idx, cum, tol);
        const correct = hidden || (cup.layers.length === idx + 1 && cup.layers[idx].liquid === req.liquid &&
          (!pouringLiquid || pouringLiquid === req.liquid));
        const inZone = correct && totalFill >= start && totalFill <= cum + tol;
        const isDone = !hidden && idx < order.layers.length - 1 && cup.layers.length > idx + 1 && checkLayerDone(idx);
        const green = isDone || inZone;
        if (inZone && cup.zoneHitAt[idx] == null) {
          cup.zoneHitAt[idx] = now;
          if (!reduced) ripples.push({ zoneCup: cup, x: g.cx, y: fillSurfaceY, rx: 6,
            maxRx: g.topHalfW, life: 0.32, maxLife: 0.32, color: '#3be066' });
        }
        const liq = LIQUIDS[req.liquid];

        const rx = g.cx + g.topHalfW + 10;
        ctx.fillStyle = isDone
          ? 'rgba(74, 179, 89, 0.38)'
          : inZone
          ? 'rgba(74, 179, 89, 0.65)'
          : 'rgba(245, 179, 36, 0.36)';
        ctx.fillRect(rx - 4, lineY - tol * usableH, 10, (cum + tol - start) * usableH);

        ctx.save();
        const solid = green && reduced;
        ctx.setLineDash(solid ? [] : [5, 4]);
        ctx.strokeStyle = solid ? '#198342' : green ? '#3be066' : (isNight ? '#ffd464' : '#b86b14');
        ctx.beginPath();
        ctx.moveTo(g.cx - g.topHalfW + 6, lineY);
        ctx.lineTo(rx + 6, lineY);
        if (inZone && !reduced && now - cup.zoneHitAt[idx] < 320) {
          ctx.globalAlpha = 0.5 * (1 - (now - cup.zoneHitAt[idx]) / 320);
          ctx.lineWidth = 9;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        ctx.lineWidth = solid ? 3.2 : green ? 2.6 : 2;
        ctx.stroke();
        ctx.restore();

        ctx.save();
        if (active >= 0 && idx > active) ctx.globalAlpha = 0.65;
        ctx.font = 'bold 10.5px sans-serif';
        ctx.fillStyle = isDone ? '#4cd964' : (isNight ? '#fff6e0' : '#4a2810');
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const number = order.layers.length > 1 ? String.fromCodePoint(0x2460 + idx) : '';
        const label = `${number}${hidden ? '❓' : liq.icon} ${fmt(Math.round(cum * 100))}%`;
        // Reserve the controls' 78px width, 10px inset and the pill padding.
        const maxWidth = Math.max(1, cw - 88 - (rx + 9) - 6);
        if (profile.journal.theme === 'classic' && !isDone) {
          // Cream pill behind the label so it stays readable over brick, the counter edge or wood.
          const w = Math.min(maxWidth, ctx.measureText(label).width) + 8;
          ctx.save();
          ctx.fillStyle = 'rgba(255, 248, 232, 0.88)';
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(rx + 5, lineY - 8, w, 16, 8); else ctx.rect(rx + 5, lineY - 8, w, 16);
          ctx.fill();
          ctx.restore();
        }
        if (profile.journal.theme !== 'classic') {
          ctx.save();
          ctx.lineJoin = 'round';
          ctx.lineWidth = 3;
          ctx.strokeStyle = isNight || isDone ? '#372845' : '#fff6dd';
          ctx.strokeText(label, rx + 9, lineY, maxWidth);
          ctx.restore();
        }
        ctx.fillText(label, rx + 9, lineY, maxWidth);
        ctx.restore();
      });
    }

    if (isShakeTurn()) {
      const sway = motionCalm ? 0 : 3 * Math.sin(waveTime * 3);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(g.cx + side * (g.topHalfW - 4), g.topY + g.cupH * .55 + side * sway);
        ctx.scale(side, side);
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.quadraticCurveTo(15, 0, 0, 20);
        ctx.lineTo(0, 10);
        ctx.moveTo(0, 20);
        ctx.lineTo(10, 17);
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.strokeStyle = '#1265ab';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 10. Particles (liquid droplets + glossy highlight + sparkles)
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.sparkle ? 140 : 420) * dt;
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.sparkle) {
        // 4-point star sparkle
        ctx.translate(p.x, p.y);
        const s = p.r * (0.6 + alpha * 0.7);
        ctx.beginPath();
        ctx.moveTo(0, -s * 1.4); ctx.lineTo(s * 0.35, -s * 0.35);
        ctx.lineTo(s * 1.4, 0); ctx.lineTo(s * 0.35, s * 0.35);
        ctx.lineTo(0, s * 1.4); ctx.lineTo(-s * 0.35, s * 0.35);
        ctx.lineTo(-s * 1.4, 0); ctx.lineTo(-s * 0.35, -s * 0.35);
        ctx.closePath();
        ctx.fill();
      } else {
        // Glossy liquid splash droplet stretched slightly along velocity
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.35, p.r * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        ctx.arc(p.r * 0.3, -p.r * 0.2, p.r * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /* ==========================================================================
     7. MAIN LOOP
     ========================================================================== */
  let lastPourUI = '';
  let lastStockLabel = null;
  const fillLabel = document.getElementById('fillPctText');
  const patienceBar = document.getElementById('patienceBar');
  const patienceWrap = document.querySelector('.patience-wrap');
  let lastPercent = -1;

  function refreshPourUI() {
    const fill = getTotalFill();
    const percent = Math.min(100, Math.round(fill * 100));
    if (percent !== lastPercent) {
      fillLabel.textContent = t('tray.percent', { n: fmt(percent) });
      lastPercent = percent;
    }
    if (isInventoryActive()) {
      const stock = getLiquidStock(pouringLiquid);
      const label = stock <= 1e-8 ? 'empty' : stock.toFixed(1);
      if (label !== lastStockLabel) {
        refreshDispenserStockBadges();
        lastStockLabel = label;
      }
    }
    // Refresh hints exactly when a layer, release cue, shake or serve threshold changes.
    const tolerance = getPerfectTolerance();
    let target = 0;
    let flags = 0;
    order.layers.forEach((layer, i) => {
      target += layer.amount;
      flags = flags * 8 + (checkLayerDone(i) ? 1 : 0) +
        (fill >= target - tolerance ? 2 : 0) + (fill >= target - .05 ? 4 : 0);
    });
    const state = (flags * 4 + (fill >= .25 ? 1 : 0) + (fill + 1e-8 >= getMinServeFill() ? 2 : 0)) * 2 + (isCupMistaken() ? 1 : 0);
    if (state !== lastPourUI) {
      updateChecklistAndHints();
      updateShakeButton();
      updateServeButton();
      lastPourUI = state;
    }
  }

  let lastDateCheck = 0;
  let lastCheckpoint = 0;
  let lastTs = performance.now();
  let wasModalOpen = false;
  const rotateQuery = window.matchMedia?.('(any-pointer: coarse) and (orientation: landscape) and (max-height: 499px)');
  function handleRotation() {
    lastTs = performance.now();
    syncGameplay();
  }
  if (rotateQuery?.addEventListener) rotateQuery.addEventListener('change', handleRotation);
  else rotateQuery?.addListener?.(handleRotation);

  function syncGameplay() {
    const coachOpen = !!(window.CoachGuide && window.CoachGuide.isOpen());
    const paused = onStartScreen || document.hidden || rotateQuery?.matches || adBusy || coachOpen || !!document.querySelector('.modal-overlay.open');
    if (ready && !paused && isSessionActive()) window.GameSDK.gameplayStart();
    else window.GameSDK.gameplayStop();
    return paused;
  }

  function tick(ts) {
    const elapsed = Math.max(0, (ts - lastTs) / 1000);
    const timerDelta = Math.min(1, elapsed);
    const dt = Math.min(0.05, elapsed); // Physics stability is independent of game timing.
    lastTs = ts;
    // Track visible time separately from active career pours.
    if (ready && !document.hidden && !adBusy) {
      sessionBuffer += timerDelta;
      if (sessionBuffer >= 1) {
        const whole = Math.floor(sessionBuffer);
        profile.journey.metrics.sessionSec += whole;
        sessionBuffer -= whole;
      }
    }
    const modalOpen = syncGameplay();
    if (modalOpen) {
      wasModalOpen = true;
      if (currentQuestTab === 'daily' && !document.hidden && ts - lastDateCheck >= 1000) {
        lastDateCheck = ts;
        if (document.getElementById('questsModal').classList.contains('open') &&
            document.getElementById('questsList').dataset.dailyDate !== todayIsoDate()) {
          openQuestsModal('daily');
          updateQuestBadgeUI();
        }
      }
      stopPouring();
      const ptr = document.getElementById('tutPointer');
      if (ptr && ptr.style.display !== 'none') ptr.style.display = 'none';
      requestAnimationFrame(tick);
      return;
    }

    const resumed = wasModalOpen;
    wasModalOpen = false;
    if (isSessionActive() && order && !order.serving) {
      if (resumed) updateChecklistAndHints();
      if (gameMode === 'career' && profile.journal?.metrics) {
        playSecBuffer += Math.min(0.25, elapsed);
        if (playSecBuffer >= 1) {
          const whole = Math.floor(playSecBuffer);
          playSecBuffer -= whole;
          profile.journal.metrics.playSec = (profile.journal.metrics.playSec || 0) + whole;
        }
      }
      if (pouringLiquid) {
        const addAmt = 0.38 * Math.min(.25, elapsed);
        const total = getTotalFill();
        if (total < 1.0 - 1e-8) {
          let capped = Math.min(addAmt, 1.0 - total);
          if (isInventoryActive()) {
            const avail = getLiquidStock(pouringLiquid);
            if (avail <= 1e-8) {
              const emptyName = LIQUIDS[pouringLiquid]?.short || t('play.liquid');
              stopPouring();
              popFeedback(t('play.emptyTap', { name: emptyName }));
              updateOutOfStockUI();
            } else {
              capped = consumeLiquid(pouringLiquid, Math.min(capped, avail));
            }
          }
          if (pouringLiquid && capped > 0) {
            const topLayer = cup.layers[cup.layers.length - 1];
            if (topLayer && topLayer.liquid === pouringLiquid) {
              topLayer.amount += capped;
            } else {
              cup.layers.push({ liquid: pouringLiquid, amount: capped });
              checkSpontaneousMixing();
            }
            window.BaristaAudio.updatePourPitch(getTotalFill());
            refreshPourUI();
          }
        } else {
          stopPouring();
        }
      }

      if (gameMode === 'practice' && privateOrder?.speedSec) {
        const secondsLeft = Math.ceil(order.patience);
        order.patience = Math.max(0, order.patience - timerDelta);
        if (Math.ceil(order.patience) !== secondsLeft) updateTopResources();
        if (order.patience <= 0) {
          order.serving = true;
          stopPouring();
          updateServeButton();
          window.BaristaAudio.playResult(1);
          document.getElementById('practiceScore').textContent = t('practice.timeout');
          const details = document.getElementById('practiceDetails');
          details.innerHTML = '<p class="trip-reward">' + t('practice.slow') + '</p>';
          document.getElementById('practiceResult').classList.add('open');
        }
      } else if (gameMode !== 'practice') {
        if (!pouringLiquid && !cup.helperTriggered && getTotalFill() >= getMinServeFill()) maybeTriggerHelperCat();
        // Gentle 0.7x decay only on very first tutorial drink ever so new players can read calmly
        const isFirstEver = gameMode === 'career' && dayState && dayState.day === 1 && dayState.index === 0 && profile.stars === 0;
        const cozy = cozyActive();
        const decayRate = cozy ? 0.5 : isFirstEver ? 0.7 : 1.0;
        const gentleDay = cozy || (gameMode === 'career' && dayState?.day === 1 && !isLegacyPace());
        const minPatience = gentleDay ? order.maxPatience * 0.15 : 0;
        order.patience = Math.max(minPatience, order.patience - timerDelta * decayRate);
        if (gameMode === 'career' && ts - lastCheckpoint >= (pouringLiquid ? 750 : 5000)) {
          saveProfile();
          lastCheckpoint = ts;
        }
        const pct = (order.patience / order.maxPatience) * 100;
        patienceBar.style.width = Math.round(pct * 10) / 10 + '%';
        patienceBar.style.background = pct > 52 ? '#4ab359' : pct > 30 ? '#f5b324' : '#e05353';
        const isUrgent = !gentleDay && pct > 0 && pct <= 30;
        patienceWrap?.classList.toggle('urgent', isUrgent);
        if (isUrgent && currentCustomerExpr === 'idle') {
          setCustomerExpression('impatient', true);
        }

        if (order.patience <= 0) {
          if (gameMode === 'endless') {
            order.serving = true;
            stopPouring();
            updateServeButton();
            setCustomerExpression('angry', true);
            document.getElementById('customerBox')?.classList.add('sad');
            handleEndlessStrike(t('play.wait'));
          } else if (gameMode === 'challenge') {
            handleChallengeWalkout();
          } else {
            handleCareerWalkout();
          }
        }
      }
    }

    drawCupScene(dt);
    requestAnimationFrame(tick);
  }

  /* ==========================================================================
     8. DISPENSERS (PAGINATED 5-SLOT TRAYS), 3-TAB SHOP, BOOK & SETTINGS
     ========================================================================== */
  const LIQUIDS_PER_TRAY = 5;
  const TOPPINGS_PER_TRAY = 5;
  let liquidTrayPage = 0;
  let toppingTrayPage = 0;

  function getOwnedLiquidsList() {
    if (gameMode==='practice' && privateOrder) {
      return privateOrder.recipe.reqLiquids.map(id => LIQUIDS[id]);
    }
    if (gameMode === 'challenge' && challengeState) {
      const needed = new Set(profile.ownedLiquids);
      challengeState.queue.forEach((o) => o.layers.forEach((l) => needed.add(l.liquid)));
      return Object.values(LIQUIDS).filter((l) => needed.has(l.id));
    }
    return Object.values(LIQUIDS).filter((l) => profile.ownedLiquids.includes(l.id));
  }

  function getLiquidTrayIndex(liquidId) {
    const idx = getOwnedLiquidsList().findIndex((l) => l.id === liquidId);
    return idx >= 0 ? Math.floor(idx / LIQUIDS_PER_TRAY) : -1;
  }

  function getToppingTrayIndex(topId) {
    const idx = Object.values(TOPPINGS).findIndex((t) => t.id === topId);
    return idx >= 0 ? Math.floor(idx / TOPPINGS_PER_TRAY) : -1;
  }

  function triggerTraySwapAnim(rowEl) {
    if (!rowEl) return;
    rowEl.classList.remove('tray-swap');
    void rowEl.offsetWidth;
    rowEl.classList.add('tray-swap');
  }

  function renderTrayPager(pagerEl, totalPages, activePage, onSelect) {
    if (!pagerEl) return;
    pagerEl.innerHTML = '';
    pagerEl.classList.toggle('visible', totalPages > 1);
    if (totalPages <= 1) return;
    for (let p = 0; p < totalPages; p++) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'tray-tab' + (p === activePage ? ' active' : '');
      tab.dataset.trayPage = String(p);
      tab.textContent = t('tray.page', { n: fmt(p + 1) });
      tab.onclick = () => {
        if (p === activePage) return;
        window.BaristaAudio.playPop();
        onSelect(p, tab.classList.contains('has-needed'));
      };
      pagerEl.appendChild(tab);
    }
  }

  function renderDispensers(animateRow = null) {
    const ownedLiqs = getOwnedLiquidsList();
    const liqPages = Math.max(1, Math.ceil(ownedLiqs.length / LIQUIDS_PER_TRAY));
    liquidTrayPage = Math.max(0, Math.min(liquidTrayPage, liqPages - 1));

    const liqRow = document.getElementById('liquidsRow');
    liqRow.innerHTML = '';
    const liqSlice = ownedLiqs.slice(
      liquidTrayPage * LIQUIDS_PER_TRAY,
      (liquidTrayPage + 1) * LIQUIDS_PER_TRAY
    );
    liqSlice.forEach((l, i) => {
      const btn = document.createElement('button');
      btn.className = 'liquid-btn';
      btn.dataset.liquid = l.id;
      btn.dataset.kbd = String(i + 1);
      btn.title = t('tray.hold', { name: l.name });
      btn.setAttribute('aria-label', l.name);
      btn.innerHTML = window.DockArt.createLiquidDispenserHTML(l)
        + `<span class="stock-tag">4.0</span><span class="stock-bar-wrap"><span class="stock-bar-fill"></span></span>`;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        startPouring(l.id, btn, e.pointerId);
      });
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
      liqRow.appendChild(btn);
    });
    renderTrayPager(document.getElementById('liquidTrayPager'), liqPages, liquidTrayPage, (p, needed) => {
      stopPouring();
      liquidTrayPage = p;
      if (p > 0 || needed) markShiftGuideSeen('tray_pager', true);
      renderDispensers('liquids');
      updateChecklistAndHints();
    });
    if (animateRow === 'liquids') triggerTraySwapAnim(liqRow);

    const allTops = Object.values(TOPPINGS);
    const topPages = Math.max(1, Math.ceil(allTops.length / TOPPINGS_PER_TRAY));
    toppingTrayPage = Math.max(0, Math.min(toppingTrayPage, topPages - 1));

    const topRow = document.getElementById('toppingsRow');
    topRow.innerHTML = '';
    const topSlice = allTops.slice(
      toppingTrayPage * TOPPINGS_PER_TRAY,
      (toppingTrayPage + 1) * TOPPINGS_PER_TRAY
    );
    topSlice.forEach((top) => {
      const btn = document.createElement('button');
      btn.className = 'top-btn';
      btn.dataset.top = top.id;
      btn.innerHTML = window.DockArt.createToppingTrayHTML(top)
        + `<span class="stock-tag">${top.unlimited ? '∞' : '×0'}</span>`;
      btn.onclick = () => addTopping(top.id, false);
      topRow.appendChild(btn);
    });
    renderTrayPager(document.getElementById('toppingTrayPager'), topPages, toppingTrayPage, (p) => {
      toppingTrayPage = p;
      renderDispensers('toppings');
      updateChecklistAndHints();
    });
    if (animateRow === 'toppings') triggerTraySwapAnim(topRow);
    refreshDispenserStockBadges();
  }

  function updateDecorVisuals() {
    DECORS.forEach((d) => {
      const el = document.getElementById(`decor-${d.id}`);
      if (el) el.classList.toggle('owned', hasDecor(d.id));
    });
  }

  function closeAllModals() {
    lastTs = performance.now();
    armedProjectKey = '';
    if (window.CoachGuide) window.CoachGuide.hideCoach();
    if (projectPreview) { projectPreview = null; renderProjectWall(); }
    document.querySelectorAll('.modal-overlay').forEach((m) => m.classList.remove('open'));
    const gf = document.getElementById('gameFrame');
    if (gf) gf.scrollTop = 0;
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  let journalOrigin = null;
  let journalRange = 7;
  function journalLink(tab, text) {
    const button = document.createElement('button');
    button.className = 'journal-link';
    button.textContent = text;
    button.onclick = () => openJournal(tab);
    return button;
  }

  function updateTaleReport(event) {
    const btn = document.getElementById('dayTale');
    const active = profile.tales.active;
    const id = event?.chapter ? event.id : active
      ? (tales.ready(profile.tales.records[active], active) ? active : null)
      : CUSTOMERS.find(c => tales.available(profile, c.id))?.id;
    btn.hidden = !id;
    if (!id) return;
    btn.dataset.owner = id;
    btn.textContent = event?.chapter ? t('late.taleBadge', { title: tales.catalog[id].title, xp: CHAPTER_XP })
      : profile.tales.active ? talesView.pin(profile) + ' →' : t('late.taleOpen');
  }

  function updateWorkshopReport() {
    const btn = document.getElementById('dayWorkshop');
    if (!btn || !workshop) return;
    const next = workshop.nextOpen(profile);
    btn.hidden = !next;
    if (!next) return;
    btn.textContent = t('late.workshop', { title: next.series.title, n: next.done, total: next.total });
  }

  function updateProjectReport() {
    document.getElementById('dayProject').hidden = !projects?.readySteps(profile).length;
  }

  function updateGraduationReport() {
    const btn = document.getElementById('dayGraduation');
    if (!btn || !graduation || !baristaXp) return;
    const lv = baristaXp.getLevelInfo(profile.baristaXp || 0).level;
    btn.hidden = lv < graduation.PREVIEW_LV || (profile.graduation.graduated && profile.tutorials.c_grad_card);
    if (btn.hidden) return;
    graduation.sync(profile, 0, getUnlockedRecipes());
    const g = profile.graduation;
    if (g.graduated) btn.textContent = t('late.gradDone');
    else if (lv >= graduation.DRINK_LV && !g.drinkPicked) btn.textContent = t('late.gradPickDrink');
    else if (lv >= graduation.PARTNER_LV && !g.partnerPicked) btn.textContent = t('late.gradPickPartner');
    else btn.textContent = t('late.gradPrep', { lv });
  }

  function showTale(id) {
    const box = document.getElementById('journalContent');
    box.innerHTML = talesView.detail(profile,id);
    box.scrollTop = 0;
  }

  function openTale(id) {
    if (!ready || adBusy || gameMode === 'practice' || !Object.hasOwn(tales.catalog,id)) return;
    if (openJournal('tales')) showTale(id);
  }

  function workshopAction(btn) {
    const {workshop:key,round,choice}=btn.dataset;
    if (!ready || adBusy || !btn.isConnected || privateOrder || !Object.hasOwn(workshop.series,key)) return;
    const progress=profile.workshop[key];
    if (btn.hasAttribute('data-replay') || btn.hasAttribute('data-stop-replay')) {
      if (btn.hasAttribute('data-replay')) workshop.startReplay(profile,key);
      else workshop.stopReplay(profile);
      return renderJournal('workshop');
    }
    if (btn.hasAttribute('data-display')) {
      if (progress.done.length!==workshop.series[key].rounds.length) return;
      progress.show=!progress.show;
      saveProfile(true);
      applyBranchTheme();
      renderJournal('workshop');
      return;
    }
    const feedback=btn.parentElement.querySelector('[role=status]');
    if (gameMode!=='career' || (dayState?.active && order?.serving)) {
      feedback.textContent=t('late.finishFirst');
      return;
    }
    const req=workshop.ticket(profile,key,round,Number(choice));
    if (!req) {
      feedback.textContent=t('late.wrongPick');
      return;
    }
    if (profile.workshop?.metrics) profile.workshop.metrics.starts++;
    privateOrder={...req,finished:dayState && !dayState.active ? dayState : null,settled:false};
    startPractice(req.recipe);
  }

  function taleAction(btn) {
    const {tale:id,op,value} = btn.dataset;
    if (!btn.isConnected || !Object.hasOwn(tales.catalog,id)) return;
    if (op==='list') return renderJournal('tales');
    if (op==='read') return showTale(id);
    if (!tales.eligible(profile,id)) return;
    const t = profile.tales;
    if (op==='brew') {
      const req=tales.ticket(profile,id);
      if (!req || privateOrder) return;
      if (gameMode!=='career' || (dayState?.active && order?.serving)) {
        popFeedback(window.I18N.t('late.finishPrivate'));
        return;
      }
      if (profile.tales?.metrics) profile.tales.metrics.starts++;
      privateOrder = {...req,finished:dayState && !dayState.active ? dayState : null,settled:false};
      startPractice(req.recipe);
      return;
    }
    if (op==='display' && t.records[id]?.chapter) {
      t.equipped = t.equipped===id ? null : id;
      applyBranchTheme();
    } else if (op==='pin' && t.active===id) {
      t.pinned=!t.pinned;
    } else if (['follow','style','guest'].includes(op)) {
      const shift = dayState?.active ? dayState : profile.career;
      if (!tales.start(profile,id,op==='style'?Number(value):value,!!shift?.reviews?.length)) return;
    } else return;
    saveProfile(true);
    updateJourneyPin();
    updateTaleReport();
    window.BaristaAudio.playPop();
    showTale(id);
  }

  function renderDayJourney(reward) {
    const box = document.getElementById('dayJourney');
    box.hidden = !journey.unlocked(profile) || !!profile.journey.active;
    box.replaceChildren();
    if (box.hidden) return;
    if (reward) {
      const note = document.createElement('div');
      note.className = 'trip-reward';
      const stamps = profile.journey.stamps;
      note.textContent = t('late.stamp', { xp: reward.gained }) +
        (stamps%4===0 ? t('late.label', { n: stamps/4 }) : '');
      box.appendChild(note);
    }
    box.insertAdjacentHTML('beforeend',tripView.choices(profile,true));
  }

  // Same layout as renderJournal('journey'): the 5E card stays above the 5A album.
  function journeyTabHtml(page) {
    return (graduation ? graduation.render(profile, getUnlockedRecipes()) : '') + tripView.album(profile, page);
  }

  function changeJourney(button) {
    if (!button?.isConnected || button.disabled || !journey.unlocked(profile)) return;
    const j = profile.journey;
    if (button.hasAttribute('data-album')) return openJournal('journey');
    const content = document.getElementById('journalContent');
    if (button.hasAttribute('data-trip-page')) {
      content.innerHTML = journeyTabHtml(Number(button.dataset.tripPage));
      return;
    }
    if (button.hasAttribute('data-label')) {
      const n = Number(button.dataset.label);
      if (!Number.isInteger(n) || n<0 || n>Math.floor(j.stamps/4) || n===j.label) return;
      j.label = n;
      content.innerHTML = journeyTabHtml(n ? Math.floor((n-1)/8) : undefined);
      if (cup) drawCupScene(0);
    } else {
      const shift = dayState?.active ? dayState : profile.career;
      if (!journey.choose(profile,button.dataset.trip,!!shift?.reviews?.length)) return;
      profile.tales.pinned = false;
      const box = document.querySelector('#dayJourney .trip-board');
      if (box) box.outerHTML = tripView.choices(profile,true);
      if (content.contains(button)) content.innerHTML = journeyTabHtml();
      updateJourneyPin();
    }
    saveProfile(true);
    window.BaristaAudio.playPop();
  }

  // Re-render the projects tab without jumping back to the top between the two confirm taps.
  function rerenderProjects() {
    const content = document.getElementById('journalContent');
    const top = content ? content.scrollTop : 0;
    renderJournal('projects');
    if (content) content.scrollTop = top;
  }

  // Fade the bottom edge of the journal list only while more content is hidden below.
  function updateJournalScrollHint() {
    const box = document.getElementById('journalContent');
    if (box) box.classList.toggle('more-below', box.scrollTop + box.clientHeight < box.scrollHeight - 4);
  }
  const journalScrollBox = document.getElementById('journalContent');
  if (journalScrollBox) journalScrollBox.onscroll = updateJournalScrollHint;

  function renderProjectWall() {
    const wall = document.getElementById('projWallSvg');
    if (wall && projects && profile.projects) wall.innerHTML = projects.wallSvg(profile, projectPreview);
  }

  function projectAction(btn) {
    if (!projects || !btn?.isConnected) return;
    if (!profile.projects) profile.projects = projects.clean();
    if (btn.dataset.projPreview) {
      const id = btn.dataset.projPreview;
      if (!projects.BY_ID[id]) return;
      const next = { id, stage: Number(btn.dataset.previewStage) || 1, tint: btn.dataset.previewTint || '' };
      const same = projectPreview && projectPreview.id === next.id && projectPreview.stage === next.stage && projectPreview.tint === next.tint;
      projectPreview = same ? null : next; // tap again to stop previewing
      renderProjectWall();
      window.BaristaAudio.playPop();
      return rerenderProjects();
    }
    if (projectPreview) { projectPreview = null; renderProjectWall(); }
    if (btn.dataset.projBuild) {
      const id = btn.dataset.projBuild;
      const expectedStage = Number(btn.dataset.projStage);
      const curStage = profile.projects.items?.[id]?.stage || 0;
      if (curStage !== expectedStage) return rerenderProjects();
      const key = `${id}:${curStage}`;
      const check = projects.canBuildNext(profile, id);
      if (!check.ok) {
        window.BaristaAudio.playTrash();
        popFeedback(check.reason);
        armedProjectKey = '';
        return rerenderProjects();
      }
      if (armedProjectKey !== key) {
        armedProjectKey = key;
        window.BaristaAudio.playPop();
        return rerenderProjects();
      }
      armedProjectKey = '';
      const res = projects.buildNext(profile, id);
      if (!res.ok) return rerenderProjects();
      saveProfile(true);
      updateTopResources();
      applyBranchTheme();
      window.BaristaAudio.playResult(3);
      popFeedback(t('late.built', { icon: res.proj.icon, n: res.stage, name: res.step.name }));
      return rerenderProjects();
    }
    if (btn.dataset.projTint) {
      armedProjectKey = '';
      const res = projects.selectOrBuyTint(profile, btn.dataset.projTint, btn.dataset.tintId);
      if (!res.ok) {
        window.BaristaAudio.playTrash();
        popFeedback(res.reason);
        return rerenderProjects(); // drops any stale "Bấm lần nữa…" label
      }
      saveProfile(true);
      applyBranchTheme();
      window.BaristaAudio.playPop();
      popFeedback(res.purchased ? t('late.tintBought', { name: res.tint.name, cost: res.cost }) : t('late.tintSet', { name: res.tint.name }));
      return rerenderProjects();
    }
    if (btn.dataset.projToggle) {
      armedProjectKey = '';
      if (!projects.toggleDisplay(profile, btn.dataset.projToggle)) return;
      saveProfile(true);
      applyBranchTheme();
      window.BaristaAudio.playPop();
      return rerenderProjects();
    }
  }

  function graduationAction(btn) {
    if (!graduation || !btn?.isConnected) return;
    if (btn.dataset.gradDrink) {
      if (!graduation.setSignatureDrink(profile, btn.dataset.gradDrink, getUnlockedRecipes())) return;
      saveProfile(true);
      applyBranchTheme();
      window.BaristaAudio.playPop();
      return renderJournal('journey');
    }
    if (btn.dataset.gradPartner) {
      if (!graduation.setPartner(profile, btn.dataset.gradPartner)) return;
      saveProfile(true);
      window.BaristaAudio.playPop();
      return renderJournal('journey');
    }
    if (btn.dataset.gradTrophy) {
      if (!graduation.toggleTrophy(profile)) return;
      saveProfile(true);
      applyBranchTheme();
      window.BaristaAudio.playPop();
      return renderJournal('journey');
    }
    if (btn.dataset.gradReplay) {
      const target = btn.dataset.gradReplay;
      window.BaristaAudio.playPop();
      if (target === 'challenges') return openChallengesModal();
      return renderJournal(target);
    }
  }

  function renderJournal(tab) {
    if (tab !== 'projects') armedProjectKey = '';
    if (tab==='journey' && journey.unlocked(profile)) {
      journey.viewed(profile.journey,profile.needsRestock ? Math.max(1,profile.day-1) : profile.day);
    }
    const shift = dayState?.active ? dayState : profile.career;
    if (tab !== 'projects' && projectPreview) { projectPreview = null; renderProjectWall(); }
    window.JournalView.render(tab, profile, Array.isArray(shift?.reviews) ? shift : null, journalRange, getUnlockedRecipes(), { armedProject: armedProjectKey, projectPreview });
    if (tab === 'journey' && profile.graduation.graduated && !profile.tutorials.c_grad_card
        && document.querySelector('#journalModal.open .grad-card.graduated')) {
      profile.tutorials.c_grad_card = true;
      updateGraduationReport();
      saveProfile();
    }
    updateJournalScrollHint();
    requestAnimationFrame(updateJournalScrollHint); // the modal may only become visible after this render
    if (window.CoachGuide && document.getElementById('journalModal')?.classList.contains('open')) {
      window.CoachGuide.syncCoach('journal', { tab });
    }
  }

  function openJournal(tab) {
    if (!ready || adBusy || gameMode === 'practice') return;
    if (!requireFeature('journal')) return;
    stopPouring();
    journalOrigin = document.querySelector('.modal-overlay.open');
    closeAllModals();
    if (gameMode === 'career' && window.CoachGuide) window.CoachGuide.dismissCoach('journal');
    document.getElementById('journalModal').classList.add('open');
    renderJournal(tab);
    return true;
  }

  function showShortfall(btn, price, balance = profile.coins, currency = '🪙') {
    if (balance >= price) return;
    btn.title = t('shop.short', { n: price - balance, currency });
    btn.setAttribute('aria-label', btn.textContent + ' · ' + btn.title);
  }

  function openShopModal(tab = currentShopTab) {
    if (!requireFeature('shop')) return;
    stopPouring();
    closeAllModals();
    const tabOpen = name => name === 'ingredients' || (Object.hasOwn(SHOP_TAB_KEYS, name) && isFeatureOpen(SHOP_TAB_KEYS[name]));
    if (!tabOpen(tab)) tab = 'ingredients';
    currentShopTab = tab;
    updateTopResources();
    document.querySelectorAll('.shop-tab[data-shop-tab]').forEach((t) => {
      t.hidden = !tabOpen(t.dataset.shopTab);
      t.classList.toggle('active', t.dataset.shopTab === tab);
    });

    const list = document.getElementById('shopList');
    list.innerHTML = '';

    if (tab === 'ingredients') {
      Object.values(LIQUIDS)
        .filter((l) => !l.defaultOwned)
        .forEach((l) => {
          const owned = profile.ownedLiquids.includes(l.id);
          if (!onSale(l.id, owned)) { list.appendChild(saleLockRow(l.icon, l.name, l.id)); return; }
          const row = document.createElement('div');
          row.className = 'shop-item';
          row.innerHTML = `
            <div class="shop-ico">${l.icon}</div>
            <div class="shop-info">
              <div class="t">${l.name}</div>
              <div class="d">${l.desc}</div>
            </div>
          `;
          const btn = document.createElement('button');
          btn.className = 'shop-buy' + (owned ? ' owned' : '');
          btn.textContent = owned ? t('shop.owned') : `${l.price} 🪙`;
          btn.disabled = !owned && profile.coins < l.price;
          if (!owned) {
            showShortfall(btn, l.price);
            btn.onclick = () => {
              if (!btn.isConnected || profile.ownedLiquids.includes(l.id) || profile.coins < l.price) return;
              addCoins(-l.price);
              profile.ownedLiquids.push(l.id);
              addLiquidBatch(l.id, l.packSize || 4, getLiquidShelfLifeDays());
              journal.recordMilestones(profile, window.BARISTA_DATA);
              saveProfile();
              const newPage = getLiquidTrayIndex(l.id);
              if (newPage >= 0) liquidTrayPage = newPage;
              renderDispensers('liquids');
              updateChecklistAndHints();
              window.BaristaAudio.playPerfect();
              popFeedback(t('shop.bought', { name: l.name }));
              openShopModal('ingredients');
            };
          }
          row.appendChild(btn);
          list.appendChild(row);
        });
    } else if (tab === 'equipment') {
      list.appendChild(createMaintenanceCardHTML(() => openShopModal('equipment')));
      const lvInfo = baristaXp ? baristaXp.getLevelInfo(profile.baristaXp || 0) : { level: 1, masterUnlocked: false };
      const masterUnlockLv = baristaXp ? baristaXp.MASTER_UNLOCK_LEVEL : 12;
      EQUIPMENT.forEach((eq) => {
        const curLv = getEquipLvl(eq.id);
        if (eq.id === 'helper' && !onSale('helper', curLv > 0)) { list.appendChild(saleLockRow(eq.icon, eq.name, 'helper')); return; }
        const allPrices = [...eq.prices, ...(eq.masterPrices || [])];
        const allBuffs = [...eq.buffs, ...(eq.masterBuffs || [])];
        const baseCap = eq.prices.length;
        const maxCap = allPrices.length;
        const showMaster = isLegacyPace() || lvInfo.level >= masterUnlockLv - 2 || curLv > baseCap;
        const visibleCap = showMaster ? maxCap : baseCap;
        const visiblePrices = showMaster ? allPrices : eq.prices;
        const isMasterStep = showMaster && curLv >= baseCap && curLv < maxCap;
        const lockedByMaster = isMasterStep && !lvInfo.masterUnlocked;
        const maxed = curLv >= visibleCap;
        const nextPrice = maxed ? 0 : allPrices[curLv];
        const desc = maxed
          ? t('gear.max', { buff: allBuffs[curLv - 1] })
          : lockedByMaster
            ? t('gear.masterLock', { level: masterUnlockLv, next: curLv + 1, buff: allBuffs[curLv] })
            : `Lv.${curLv + 1}: ${allBuffs[curLv]}`;

        const row = document.createElement('div');
        row.className = 'shop-item';
        row.dataset.equipId = eq.id;
        row.innerHTML = `
          <div class="shop-ico">${eq.icon}</div>
          <div class="shop-info">
            <div class="t">${eq.name}</div>
            <div class="equip-progress">
              <span class="equip-pips${showMaster && !lvInfo.masterUnlocked ? ' locked' : ''}" role="img" aria-label="Lv.${curLv}/${visibleCap}">
                ${visiblePrices.map((_, i) => `<i class="equip-pip${i >= baseCap ? ' master' : ''}${i < curLv ? ' lit' : ''}"></i>`).join('')}
              </span>
              ${isMasterStep ? `<span class="master-tag">${t('gear.master')}</span>` : ''}
            </div>
            <div class="d">${desc}</div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.className = 'shop-buy' + (maxed ? ' owned' : '');
        btn.textContent = maxed ? 'MAX ✓' : lockedByMaster ? `🔒 Lv.${masterUnlockLv}` : `${nextPrice} 🪙`;
        btn.disabled = maxed || lockedByMaster || profile.coins < nextPrice;
        if (!lockedByMaster) showShortfall(btn, nextPrice);
        if (!maxed && !lockedByMaster) {
          btn.onclick = () => {
            if (!btn.isConnected || getEquipLvl(eq.id) !== curLv || profile.coins < nextPrice) return;
            addCoins(-nextPrice);
            profile.equip[eq.id] = curLv + 1;
            journal.recordMilestones(profile, window.BARISTA_DATA);
            saveProfile();
            updateHelperBadge();
            window.BaristaAudio.playPerfect();
            popFeedback(t('shop.bought', { name: eq.name }));
            openShopModal('equipment');
          };
        }
        row.appendChild(btn);
        list.appendChild(row);
      });
    } else if (tab === 'decors') {
      if (isFeatureOpen('journal')) list.appendChild(journalLink('themes', t('shop.themes')));
      const studioOpen = onSale('studio', !!profile.decorStudio?.owned?.length);
      if (decorStudio && !studioOpen) list.appendChild(saleLockRow('🎨', t('pace.studioName').replace(/^🎨\s*/, ''), 'studio'));
      if (decorStudio && studioOpen) {
        if (!profile.decorStudio) profile.decorStudio = decorStudio.clean();
        const ticketsNow = profile.dailyMeta?.tickets || 0;
        const studioHdr = document.createElement('div');
        studioHdr.className = 'restock-section-hdr';
        studioHdr.textContent = t('studio.title', { owned: profile.decorStudio.owned.length, total: decorStudio.ITEMS.length, tickets: ticketsNow });
        list.appendChild(studioHdr);

        const setBonus = decorStudio.getActiveSetBonus(profile.decorStudio);
        if (setBonus) {
          const sb = document.createElement('div');
          sb.className = 'studio-set-banner';
          sb.textContent = t('studio.setBonus', { icon: setBonus.set.icon, name: setBonus.set.name, count: setBonus.count });
          list.appendChild(sb);
        }

        const slotTabs = document.createElement('div');
        slotTabs.className = 'studio-slot-tabs';
        decorStudio.SLOTS.forEach((sl) => {
          const sb = document.createElement('button');
          sb.className = 'studio-slot-btn' + (currentStudioSlot === sl.id ? ' active' : '');
          sb.dataset.studioSlot = sl.id;
          sb.textContent = `${sl.icon} ${sl.name}`;
          sb.onclick = () => {
            currentStudioSlot = sl.id;
            window.BaristaAudio.playPop();
            openShopModal('decors');
          };
          slotTabs.appendChild(sb);
        });
        list.appendChild(slotTabs);

        const equippedInSlot = profile.decorStudio.equipped[currentStudioSlot] || 'default';
        if (equippedInSlot !== 'default') {
          const resetRow = document.createElement('div');
          resetRow.className = 'shop-item';
          resetRow.innerHTML = `<div class="shop-ico">↩️</div><div class="shop-info"><div class="t">${t('studio.default')}</div><div class="d">${t('studio.remove')}</div></div>`;
          const rBtn = document.createElement('button');
          rBtn.className = 'shop-buy';
          rBtn.textContent = t('studio.reset');
          rBtn.onclick = () => {
            profile.decorStudio.equipped[currentStudioSlot] = 'default';
            applyBranchTheme();
            saveProfile(true);
            window.BaristaAudio.playPop();
            openShopModal('decors');
          };
          resetRow.appendChild(rBtn);
          list.appendChild(resetRow);
        }

        decorStudio.ITEMS.filter((it) => it.slotId === currentStudioSlot).forEach((it) => {
          const owned = profile.decorStudio.owned.includes(it.id);
          const equipped = equippedInSlot === it.id;
          const isTicket = it.currency === 'tickets';
          const canAfford = isTicket ? ticketsNow >= it.price : profile.coins >= it.price;
          const setName = decorStudio.SET_BY_ID[it.setId].name;
          const itemName = it.name;
          const row = document.createElement('div');
          row.className = 'shop-item';
          row.innerHTML = `
            <div class="shop-ico">${it.icon}</div>
            <div class="shop-info">
              <div class="t">${itemName}</div>
              <div class="d">${t('studio.set', { name: setName })} · ${isTicket ? t('studio.stamps') : t('studio.coins')}</div>
            </div>
          `;
          const btn = document.createElement('button');
          btn.className = 'shop-buy' + (equipped ? ' owned' : '');
          btn.dataset.studioItem = it.id;
          btn.textContent = equipped ? t('studio.active') : owned ? t('studio.use') : `${it.price} ${isTicket ? '🎟️' : '🪙'}`;
          btn.disabled = equipped || (!owned && !canAfford);
          if (!owned) showShortfall(btn, it.price, isTicket ? ticketsNow : profile.coins, isTicket ? '🎟️' : '🪙');
          if (!equipped) {
            btn.onclick = () => {
              if (!btn.isConnected) return;
              const nowOwned = profile.decorStudio.owned.includes(it.id);
              if (!nowOwned) {
                if (isTicket) {
                  if ((profile.dailyMeta?.tickets || 0) < it.price) return;
                  profile.dailyMeta.tickets -= it.price;
                } else {
                  if (profile.coins < it.price) return;
                  addCoins(-it.price);
                }
                profile.decorStudio.owned.push(it.id);
                journal.recordMilestones(profile, window.BARISTA_DATA);
              }
              profile.decorStudio.equipped[currentStudioSlot] = it.id;
              if (window.CoachGuide) window.CoachGuide.dismissCoach('studio');
              applyBranchTheme();
              saveProfile(true);
              window.BaristaAudio.playResult(3);
              popFeedback(t('studio.equipped', { itemName }));
              openShopModal('decors');
            };
          }
          row.appendChild(btn);
          list.appendChild(row);
        });

        const baseDecHdr = document.createElement('div');
        baseDecHdr.className = 'restock-section-hdr';
        baseDecHdr.textContent = t('shop.tipDecor');
        list.appendChild(baseDecHdr);
      }
      DECORS.forEach((d) => {
        const owned = hasDecor(d.id);
        const row = document.createElement('div');
        row.className = 'shop-item';
        row.innerHTML = `
          <div class="shop-ico">${d.icon}</div>
          <div class="shop-info">
            <div class="t">${d.name}</div>
            <div class="d">${d.buff}</div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.className = 'shop-buy' + (owned ? ' owned' : '');
        btn.textContent = owned ? t('shop.placed') : `${d.price} 🪙`;
        btn.disabled = !owned && profile.coins < d.price;
        if (!owned) {
          showShortfall(btn, d.price);
          btn.onclick = () => {
            if (!btn.isConnected || hasDecor(d.id) || profile.coins < d.price) return;
            addCoins(-d.price);
            profile.decors.push(d.id);
            journal.recordMilestones(profile, window.BARISTA_DATA);
            saveProfile();
            updateDecorVisuals();
            window.BaristaAudio.playPerfect();
            popFeedback(t('shop.bought', { name: d.name }));
            openShopModal('decors');
          };
        }
        row.appendChild(btn);
        list.appendChild(row);
      });

      const ownedSkins = profile.ownedSkins || ['classic'];
      const skinsOpen = onSale('skins', ownedSkins.length > 1);
      const skinHdr = document.createElement('div');
      skinHdr.className = 'restock-section-hdr' + (skinsOpen ? ' shop-skins-hdr' : '');
      skinHdr.textContent = t('shop.skins');
      list.appendChild(skinHdr);

      const visibleSkins = skinsOpen ? CUP_SKINS : CUP_SKINS.filter((sk) => ownedSkins.includes(sk.id));
      visibleSkins.forEach((sk) => {
        const owned = ownedSkins.includes(sk.id);
        const equipped = (profile.equippedSkin || 'classic') === sk.id;
        const row = document.createElement('div');
        row.className = 'shop-item';
        row.innerHTML = `
          <div class="shop-ico">${sk.icon}</div>
          <div class="shop-info">
            <div class="t">${sk.name}</div>
            <div class="d">${sk.desc}</div>
          </div>
        `;
        const btn = document.createElement('button');
        btn.className = 'shop-buy' + (equipped ? ' owned' : '');
        btn.textContent = equipped ? t('shop.wearing') : owned ? t('shop.equip') : `${sk.price} 🪙`;
        btn.disabled = equipped || (!owned && profile.coins < sk.price);
        if (!owned) showShortfall(btn, sk.price);
        if (!equipped) {
          btn.onclick = () => {
            if (!btn.isConnected) return;
            const nowOwned = (profile.ownedSkins || []).includes(sk.id);
            if (!nowOwned) {
              if (profile.coins < sk.price) return;
              addCoins(-sk.price);
              if (!Array.isArray(profile.ownedSkins)) profile.ownedSkins = ['classic'];
              profile.ownedSkins.push(sk.id);
            }
            profile.equippedSkin = sk.id;
            if (skinsOpen && window.CoachGuide) window.CoachGuide.dismissCoach('skins');
            journal.recordMilestones(profile, window.BARISTA_DATA);
            saveProfile();
            window.BaristaAudio.playResult(3);
            popFeedback(t('shop.equipped', { name: sk.name }));
            openShopModal('decors');
          };
        }
        row.appendChild(btn);
        list.appendChild(row);
      });
      if (!skinsOpen) list.appendChild(saleLockRow('✨', t('pace.skinsName'), 'skins'));
    } else if (tab === 'branches') {
      BRANCHES.slice(1).forEach((b) => {
        const owned = profile.branch >= b.id;
        const unlockedPrev = profile.branch >= b.id - 1;
        const canAfford = profile.coins >= b.price && profile.stars >= b.reqStars && unlockedPrev;
        const card = document.createElement('div');
        card.className = 'branch-card' + (owned ? ' active-branch' : '');
        card.innerHTML = `
          <div class="bh">
            <span class="bt">🏪 ${b.name}</span>
            <span style="font-size:11px;font-weight:800;color:#b7740c;">${t('shop.requires', { n: b.reqStars })}</span>
          </div>
          <div class="bd">${b.desc} <span class="nowrap">· ${t('shop.rent', { n: b.rent })}</span></div>
        `;
        const btn = document.createElement('button');
        btn.className = 'shop-buy' + (owned ? ' owned' : '');
        btn.style.width = '100%';
        btn.textContent = owned ? t('shop.open') : t('shop.expand', { price: b.price, stars: b.reqStars });
        btn.disabled = !owned && !canAfford;
        if (!owned) {
          showShortfall(btn, b.price);
          btn.onclick = () => {
            if (!btn.isConnected || profile.branch !== b.id - 1 || profile.coins < b.price || profile.stars < b.reqStars) return;
            addCoins(-b.price);
            profile.branch = b.id;
            journal.recordMilestones(profile, window.BARISTA_DATA);
            saveProfile(true);
            applyBranchTheme();
            updateTopResources();
            window.BaristaAudio.playResult(3);
            popFeedback(t('shop.bought', { name: b.name }));
            openShopModal('branches');
          };
        }
        card.appendChild(btn);
        list.appendChild(card);
      });
    }

    syncRewardButtons();
    document.getElementById('shopModal').classList.add('open');
    list.scrollTop = 0;
    if (window.CoachGuide) window.CoachGuide.syncCoach('shop', { tab });
  }

  function openRecipesModal(tab = currentBookTab) {
    if (tab === 'rnd' && !requireFeature('rnd')) return;
    if (tab === 'rnd') markUnlockSeen('rnd');
    stopPouring();
    closeAllModals();
    currentBookTab = tab;
    const rndOpen = isFeatureOpen('rnd');
    document.querySelectorAll('.shop-tab[data-book-tab]').forEach((t) => {
      if (t.dataset.bookTab === 'rnd') t.hidden = !rndOpen;
      t.classList.toggle('active', t.dataset.bookTab === tab);
    });

    const list = document.getElementById('recipesList');
    list.innerHTML = '';

    if (tab === 'recipes') {
      const branch = getCurrentBranch();
      const unlockedSigs = new Set(profile.unlockedSignatures || []);
      // Friend recipes appear at 25 ❤️ even before their liquids are bought (shown locked, like 3-layer drinks).
      const unlockedChars = friendship ? CHARACTER_RECIPES.filter((r) => (profile.hearts[r.ownerCustId] || 0) >= 25) : [];
      const unlockedTriples = profile.branch >= 2 ? TRIPLE_LAYER_RECIPES : [];
      const allMenu = [...RECIPES, ...SIGNATURE_RECIPES.filter((s) => unlockedSigs.has(s.id)), ...unlockedChars, ...unlockedTriples];
      allMenu.forEach((r) => {
        const unlocked = r.reqLiquids.every((l) => profile.ownedLiquids.includes(l));
        const priceNow = Math.round((r.basePrice + getEspressoPriceBonus()) * branch.priceMult);
        const stepsTxt = r.layers.map((l) => `${LIQUIDS[l.liquid].icon} ${LIQUIDS[l.liquid].short}`).join(' + ')
          + (r.ice ? ` + 🧊×${r.ice}` : '')
          + (r.needsShake ? t('book.shake') : '')
          + (r.toppings.length ? ' + ' + r.toppings.map((t) => TOPPINGS[t].icon).join(' ') : '');
        const badgeHtml = r.isTripleLayer
          ? `<span class="triple-badge">${t('order.triple')}</span>`
          : r.isCharacterRecipe
            ? `<span class="char-badge">${t('order.friend')}</span>`
            : r.isSignature ? `<span class="sig-badge">${t('order.signatureBadge')}</span>` : '';
        const row = document.createElement('div');
        row.className = 'recipe-item' + (unlocked ? '' : ' locked');
        row.innerHTML = `
          <img src="${r.img}" alt="${r.name}"/>
          <div class="shop-info">
            <div class="t">${badgeHtml}${r.name} <span class="nowrap" style="color:#b7740c;">(${priceNow} 🪙)</span></div>
            <div class="d">${unlocked ? stepsTxt : t('book.buy', { items: r.reqLiquids.filter((l) => !profile.ownedLiquids.includes(l)).map((l) => LIQUIDS[l].name).join(', ') })}</div>
          </div>
        `;
        if (unlocked && gameMode === 'career' && dayState?.active && !order?.serving && isFeatureOpen('practice')) {
          const train = document.createElement('button');
          train.className = 'shop-buy practice-small';
          train.textContent = t('book.train');
          train.onclick = () => startPractice(r);
          row.appendChild(train);
        }
        list.appendChild(row);
      });
    } else if (tab === 'rnd') {
      const unlockedSigs = new Set(profile.unlockedSignatures || []);
      const allSigsFound = SIGNATURE_RECIPES.every((r) => unlockedSigs.has(r.id));
      const box = document.createElement('div');
      box.className = 'rnd-box';
      box.innerHTML = `
        <div class="rnd-title">${t('lab.title', { found: unlockedSigs.size, total: SIGNATURE_RECIPES.length })}</div>
        <div class="rnd-sub">${allSigsFound
          ? t('lab.complete')
          : t('lab.how', { n: RND_COST })}</div>
      `;
      const grid = document.createElement('div');
      grid.className = 'rnd-liq-grid';
      profile.ownedLiquids.forEach((liqId) => {
        const l = LIQUIDS[liqId];
        if (!l) return;
        const b = document.createElement('button');
        b.className = 'rnd-liq-btn' + (rndSelection.includes(liqId) ? ' selected' : '');
        b.textContent = `${l.icon} ${l.short}`;
        b.onclick = () => {
          if (rndSelection.includes(liqId)) {
            rndSelection = rndSelection.filter((x) => x !== liqId);
          } else {
            if (rndSelection.length >= 2) rndSelection.shift();
            rndSelection.push(liqId);
          }
          openRecipesModal('rnd');
        };
        grid.appendChild(b);
      });
      box.appendChild(grid);

      const testBtn = document.createElement('button');
      testBtn.className = 'btn-main';
      testBtn.style.margin = '0';
      testBtn.style.padding = '8px';
      testBtn.style.fontSize = '12px';
      testBtn.textContent = allSigsFound ? t('lab.all')
        : rndSelection.length !== 2
          ? t('lab.pick')
          : profile.coins < RND_COST
            ? t('lab.need', { cost: RND_COST, coins: profile.coins })
            : t('lab.test', { a: LIQUIDS[rndSelection[0]].short, b: LIQUIDS[rndSelection[1]].short, cost: RND_COST });
      testBtn.disabled = allSigsFound || rndSelection.length !== 2 || profile.coins < RND_COST;
      testBtn.onclick = () => {
        if (allSigsFound || !testBtn.isConnected || rndSelection.length !== 2 || profile.coins < RND_COST) return;
        const pairKey = [...rndSelection].sort().join('+');
        const match = SIGNATURE_RECIPES.find((s) => [...s.reqLiquids].sort().join('+') === pairKey);
        if (match && (profile.unlockedSignatures || []).includes(match.id)) {
          rndLastMsg = t('lab.known', { name: match.name });
          window.BaristaAudio.playPop();
          openRecipesModal('rnd');
          return;
        }
        addCoins(-RND_COST);
        if (match) {
          if (!Array.isArray(profile.unlockedSignatures)) profile.unlockedSignatures = [];
          profile.unlockedSignatures.push(match.id);
          saveProfile(true);
          rndSelection = [];
          rndLastMsg = t('lab.success', { name: match.name, price: match.basePrice });
          window.BaristaAudio.playResult(3);
          popFeedback(t('lab.unlock', { name: match.name }));
        } else {
          addCoins(Math.round(RND_COST / 2));
          saveProfile();
          const nextHint = SIGNATURE_RECIPES.find(
            (s) => !unlockedSigs.has(s.id) && s.reqLiquids.every((l) => profile.ownedLiquids.includes(l))
          );
          rndLastMsg = nextHint
            ? t('lab.retry', { refund: Math.round(RND_COST / 2), icon: LIQUIDS[nextHint.reqLiquids[0]].icon, name: LIQUIDS[nextHint.reqLiquids[0]].short })
            : t('lab.more', { n: Math.round(RND_COST / 2) });
          window.BaristaAudio.playTrash();
        }
        openRecipesModal('rnd');
      };
      box.appendChild(testBtn);

      if (rndLastMsg) {
        const res = document.createElement('div');
        res.className = 'rnd-result';
        res.textContent = rndLastMsg;
        box.appendChild(res);
      }
      list.appendChild(box);

      SIGNATURE_RECIPES.forEach((s, idx) => {
        const found = unlockedSigs.has(s.id);
        const row = document.createElement('div');
        row.className = 'recipe-item' + (found ? '' : ' locked');
        row.innerHTML = `
          <img src="${s.img}" alt="${found ? s.name : t('lab.secret')}"/>
          <div class="shop-info">
            <div class="t">${found ? `<span class="sig-badge">${t('order.signatureBadge')}</span>${s.name} (${s.basePrice}🪙)` : t('lab.number', { n: idx + 1 })}</div>
            <div class="d">${found
              ? s.reqLiquids.map((l) => `${LIQUIDS[l].icon} ${LIQUIDS[l].short}`).join(' + ')
              : t('lab.hint', { items: s.reqLiquids.map((l) => LIQUIDS[l].icon).join(' + ') })}</div>
          </div>
        `;
        list.appendChild(row);
      });
    } else {
      if (isFeatureOpen('journal')) list.appendChild(journalLink('cards', t('friend.cards')));
      CUSTOMERS.forEach((c) => {
        const unlocked = !c.reqStars || profile.stars >= c.reqStars;
        const h = profile.hearts[c.id] || 0;
        const tier = friendship ? friendship.getTier(h) : { level: h >= 3 ? 1 : 0, icon: '❤️' };
        const nextTier = friendship ? friendship.getNextTier(h) : null;
        const story = unlocked && friendship ? friendship.getStory(c.id, h) : '';
        const row = document.createElement('div');
        row.className = 'heart-row' + (unlocked ? '' : ' locked');
        const perk = c.tipBonus ? t('friend.tip', { n: Math.round(c.tipBonus * 100) }) : '';
        const charRec = CHARACTER_RECIPES.find((r) => r.ownerCustId === c.id);
        const nextLine = !unlocked
          ? t('friend.rare', { target: c.reqStars, stars: profile.stars, perk })
          : nextTier
            ? t('friend.next', { icon: nextTier.icon, name: nextTier.name, h, min: nextTier.minHearts, perk: nextTier.perk })
            : `${t('friend.max')}${charRec ? t('friend.recipe', { name: charRec.name }) : ''}`;
        row.innerHTML = `
          <img src="${unlocked ? c.img : CUSTOMERS[0].img}" alt="${unlocked ? c.name : t('friend.hidden')}"/>
          <div class="shop-info">
            <div class="t">${unlocked ? c.name : '❓ ???'} ${unlocked
              ? `<span class="heart-tag">❤️ ${h}</span><span class="friend-tier-pill">${tier.icon} ${tier.name || t('friend.tier.' + tier.level)}</span>`
              : `<span class="heart-tag">🔒 ${c.reqStars} ⭐</span>`}</div>
            ${unlocked ? `<div class="d">💌 ${c.fav}${perk}</div>` : ''}
            <div class="d">${nextLine}</div>
            ${story ? `<div class="friend-story">“${story}”</div>` : ''}
          </div>
        `;
        if (h >= 50 && isFeatureOpen('journal')) {
          const btn = document.createElement('button');
          btn.className = 'journal-link';
          btn.textContent = t('friend.tales');
          btn.onclick = () => openTale(c.id);
          row.querySelector('.shop-info').appendChild(btn);
        }
        if (unlocked && friendship && h >= 10) {
          const check = friendship.canGift(profile, c.id, CUSTOMERS);
          const wrap = document.createElement('div');
          wrap.className = 'gift-btn-group';

          const commitGift = (viaSnack, btnEl) => {
            if (btnEl && !btnEl.isConnected) return;
            const recheck = friendship.canGift(profile, c.id, CUSTOMERS);
            if (!recheck.ok) return;
            if (viaSnack) {
              if (!recheck.canUseSnack || !recheck.snackId) return;
              ensureInventoryMaps();
              profile.snackStock[recheck.snackId] = Math.max(0, (profile.snackStock[recheck.snackId] || 0) - 1);
            } else {
              if (!recheck.canUseCoins) return;
              addCoins(-recheck.cost);
            }
            profile.hearts[c.id] = Math.min(99, (profile.hearts[c.id] || 0) + recheck.heartsGain);
            if (profile.giftedCustDay !== profile.day) {
              profile.giftedCustDay = profile.day;
              profile.giftedCustIds = [];
            }
            profile.giftedCustIds.push(c.id);
            awardBaristaXp(15);
            updateTopResources();
            applyBranchTheme();
            refreshDispenserStockBadges();
            renderSnackTrayBar();
            if (window.CoachGuide) window.CoachGuide.dismissCoach('gift');
            saveProfile(true);
            window.BaristaAudio.playResult(3);
            const snackLabel = viaSnack ? (SNACKS[recheck.snackId]?.name || t('friend.pastry')) : t('friend.gift');
            popFeedback(t('friend.sent', { snackLabel, name: c.name, n: recheck.heartsGain }));
            openRecipesModal('customers');
          };

          const gBtn = document.createElement('button');
          gBtn.className = 'gift-btn';
          gBtn.dataset.giftCust = c.id;
          gBtn.textContent = check.ok
            ? (check.canUseCoins ? `🎁 +2❤️ (${check.cost}🪙)` : t('friend.short', { n: check.cost - profile.coins }))
            : h >= 99 ? t('friend.full')
            : profile.giftedCustDay === profile.day && profile.giftedCustIds?.includes(c.id) ? t('friend.given')
            : t('friend.missing', { n: friendship.GIFT_COST - profile.coins });
          gBtn.disabled = !check.ok || !check.canUseCoins;
          if (check.ok && check.canUseCoins) {
            gBtn.onclick = () => commitGift(false, gBtn);
          }
          wrap.appendChild(gBtn);

          if (check.ok && check.canUseSnack && check.snackId) {
            const sInfo = SNACKS[check.snackId];
            const sBtn = document.createElement('button');
            sBtn.className = 'gift-btn snack-gift';
            sBtn.dataset.giftSnackCust = c.id;
            sBtn.textContent = t('friend.snack', { icon: sInfo?.icon || '🥐' });
            sBtn.onclick = () => commitGift(true, sBtn);
            wrap.appendChild(sBtn);
          }

          row.appendChild(wrap);
        }
        list.appendChild(row);
      });
    }
    document.getElementById('recipesModal').classList.add('open');
    list.scrollTop = 0;
    if (window.CoachGuide) window.CoachGuide.syncCoach('recipes', { tab });
  }

  let resetArmed = false;

  function refreshAudioLabels() {
    const sfxOn = window.BaristaAudio.isEnabled();
    const musOn = window.BaristaAudio.isMusicEnabled();
    const bSfx = document.getElementById('btnToggleSound');
    const bMus = document.getElementById('btnToggleMusic');
    if (bSfx) bSfx.textContent = t(sfxOn ? 'sound.on' : 'sound.off');
    if (bMus) bMus.textContent = t(musOn ? 'music.on' : 'music.off');
  }

  // The report, quests tab and title card share one claim and one save.
  function claimDailyCheckin() {
    if (!dailyMeta) return null;
    if (!profile.dailyMeta) profile.dailyMeta = dailyMeta.clean();
    const now = todayIsoDate();
    dailyMeta.syncDate(profile.dailyMeta, now);
    const wasDailyOpen = isDailyTabOpen(dayState?.day ?? profile.day);
    const r = dailyMeta.claimCheckin(profile.dailyMeta, now);
    if (!r) return null;
    if (r.coins) addCoins(r.coins);
    if (r.xp) awardBaristaXp(r.xp);
    if (window.CoachGuide) window.CoachGuide.dismissCoach('checkin');
    saveProfile(true);
    updateQuestBadgeUI();
    window.BaristaAudio.playResult(3);
    const toastLabel = !wasDailyOpen && r.tickets && r.coins ? `+${fmt(r.coins)} 🪙` : r.label;
    popFeedback(t('daily.checked', { label: toastLabel }));
    return r;
  }

  // Title card once the daily milestone opens: today's gift (one tap), tomorrow's gift and today's quests,
  // so a returning player sees why coming back paid off before opening the café.
  function renderStartToday() {
    const box = document.getElementById('startToday');
    if (!box) return;
    if (!dailyMeta || profile.day < 2 || !isDailyTabOpen()) { box.hidden = true; box.replaceChildren(); return; }
    if (!profile.dailyMeta) profile.dailyMeta = dailyMeta.clean();
    const today = todayIsoDate();
    dailyMeta.syncDate(profile.dailyMeta, today);
    const meta = profile.dailyMeta;
    const rewards = dailyMeta.CHECKIN_REWARDS;
    const canCi = dailyMeta.canCheckin(meta, today);
    const step = meta.checkinStep || 0;
    box.className = 'start-today';
    box.hidden = false;
    box.replaceChildren();

    const gift = document.createElement('div');
    gift.className = 'start-today-row';
    const label = document.createElement('span');
    if (canCi) {
      const r = rewards[step] || rewards[0];
      label.textContent = t('today.gift', { day: r.day, label: r.label });
      gift.appendChild(label);
      const btn = document.createElement('button');
      btn.className = 'btn-main start-today-claim';
      btn.id = 'btnStartCheckin';
      btn.textContent = t('today.claim');
      btn.onclick = () => {
        if (!btn.isConnected || !onStartScreen) return;
        if (claimDailyCheckin()) renderStartLabels();
      };
      gift.appendChild(btn);
    } else {
      const next = rewards[step] || rewards[0];
      label.textContent = t('today.next', { label: next.label });
      gift.appendChild(label);
    }
    box.appendChild(gift);

    const hot = dailyHotRecipe(today);
    if (hot) {
      const line = document.createElement('div');
      line.className = 'start-today-hot';
      line.textContent = t('today.hot', { name: hot.name });
      box.appendChild(line);
    }

    const quests = document.createElement('button');
    quests.className = 'start-today-quests';
    quests.id = 'btnStartDailyQuests';
    const done = meta.quests.filter((q) => q.progress >= q.target).length;
    quests.textContent = t('today.quests', { n: done, total: meta.quests.length });
    quests.onclick = () => { window.BaristaAudio.playPop(); openQuestsModal('daily'); };
    box.appendChild(quests);
    const special = dailyChallengeCard(true);
    if (special) box.appendChild(special);
  }

  function showStartScreen() {
    clearPractice();
    serveSeqId++;
    stopPouring();
    if (gameMode === 'career' && dayState?.active) saveProfile(true);
    challengeState = dayState = endlessState = order = cup = null;
    gameMode = 'career';
    onStartScreen = true;
    syncDesktopPanels();
    guidedTutorialActive = false;
    hudCoachShownInShift = false;
    closeAllModals();
    const ptr = document.getElementById('tutPointer');
    if (ptr) ptr.style.display = 'none';
    syncGameplay();

    applyBranchTheme();
    document.getElementById('startScreen').classList.remove('hidden');
    renderStartLabels();
  }

  function renderStartLabels() {
    document.getElementById('startBranchTag').textContent = t('branch.' + getCurrentBranch().id);
    document.getElementById('startSaveSummary').textContent = isBaristaXpVisible()
      ? t('start.summary', {
          n: profile.day, lv: baristaXp?.getLevelInfo(profile.baristaXp || 0).level || 1, coins: fmt(profile.coins)
        })
      : `${t('start.day', { n: profile.day })} · ${fmt(profile.coins)} 🪙`;

    const titleWeek = journal.week(profile.journal, profile.day);
    document.getElementById('btnStartJournal').title =
      t('start.week', { n: titleWeek.index + 1, name: titleWeek.title }) + (titleWeek.won ? ' ✓' : '');
    const chBtn = document.getElementById('btnStartChallenges');
    if (chBtn && challenges) {
      chBtn.textContent = t('start.stages', { n: challenges.totalStars(profile.challenges) });
    }
    const status = window.SaveManager.getStatus();
    syncSaveWarning(status);
    if (status.cloudError || status.localError || status.mode === 'memory') {
      document.getElementById('startSaveSummary').textContent =
        '⚠️ ' + (status.cloudError ? t('start.cloud') : '') +
        (status.localError || status.mode === 'memory' ? t('start.local') : '') +
        t('start.backup');
    }
    refreshAudioLabels();
    applyFeatureGates();
    renderStartToday();
    if (window.CoachGuide && onStartScreen
      && !document.getElementById('startScreen').classList.contains('hidden')
      && !document.querySelector('.modal-overlay.open')) {
      window.CoachGuide.syncCoach('start', { day: profile.day });
    }
  }

  function hideStartScreen() {
    onStartScreen = false;
    if (window.CoachGuide) window.CoachGuide.hideCoach();
    document.getElementById('startScreen').classList.add('hidden');
    if (profile.settings.music) {
      window.BaristaAudio.startMusic();
    }
    updateChecklistAndHints();
  }

  function shouldOpenBackupDetails(backup, st) {
    if (backup || hasSaveWarning(st) || st.cloudError) return true;
    return !!(window.CoachGuide && gameMode === 'career'
      && profile?.tutorials?.pace !== 'legacy'
      && !profile?.tutorials?.c_backup
      && (profile?.day || 1) >= 2);
  }

  function openSettingsModal({ backup = false } = {}) {
    stopPouring();
    if (window.CoachGuide) window.CoachGuide.hideCoach();
    disarmImport();
    refreshSettingsLabels();
    const details = document.getElementById('saveBackupDetails');
    if (details) details.open = shouldOpenBackupDetails(backup, window.SaveManager.getStatus());
    document.getElementById('saveCodeBox').value = '';
    document.getElementById('saveMsg').textContent = '';
    document.getElementById('saveMsg').className = 'save-msg';
    document.getElementById('settingsModal').classList.add('open');
    const settingsBox = document.querySelector('#settingsModal .modal-box');
    if (settingsBox) settingsBox.scrollTop = 0;
    if (backup) focusExportSave();
    else if (window.CoachGuide) window.CoachGuide.syncCoach('settings', { day: profile.day });
  }

  function refreshSettingsLabels() {
    refreshCozyLabel();
    resetArmed = false;
    const st = window.SaveManager.getStatus();
    const statusBox = document.getElementById('saveStatusBox');
    const statusText = document.getElementById('saveStatusText');
    const isWarn = !!(st.localError || st.cloudError || st.mode === 'memory');
    if (statusBox) statusBox.classList.toggle('is-warning', isWarn);
    if (statusText) {
      if (st.localError || st.cloudError) {
        const name = t(st.localError && st.cloudError ? 'save.both' : st.localError ? 'save.device' : 'save.online');
        statusText.textContent = t('save.error', { name });
      } else if (st.mode === 'memory') {
        statusText.textContent = t('save.ram');
      } else if (st.lastSavedAt) {
        const time = new Date(st.lastSavedAt).toLocaleTimeString(window.I18N.locale, {
          hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
        });
        statusText.textContent = t('save.autoAt', { time });
      } else {
        statusText.textContent = `💾 ${t('save.never')}`;
      }
    }
    refreshAudioLabels();
    document.getElementById('btnResetSave').textContent = t('save.reset');
  }

  document.getElementById('btnToggleLang').onclick = () => {
    disarmImport();
    profile.settings.lang = window.I18N.lang === 'vi' ? 'en' : 'vi';
    window.I18N.setLang(profile.settings.lang);
    document.getElementById('saveMsg').textContent = '';
    rndLastMsg = '';
    saveProfile();
    applyMotionPreference();
    refreshSettingsLabels();
    if (window.CoachGuide) window.CoachGuide.refreshText();
    if (onStartScreen) renderStartLabels();
    else {
      if (gameMode === 'career' && dayState?.active) {
        renderDayLabel(dayState.day, dayState.isRushDay, dayState.weather);
        document.getElementById('btnEndless').textContent = t('hud.rush');
        updateDayBuffBar();
      }
      if (gameMode === 'practice') renderPracticeLabels();
      if (gameMode === 'challenge' || gameMode === 'endless') {
        document.getElementById('btnEndless').textContent = t('meta.exit');
        document.getElementById('dayText').textContent = gameMode === 'challenge'
          ? (challengeState.stage.daily ? t('dailyc.day') : t('challenge.day', { id: challengeState.stage.id })) : t('rush.day');
      }
      updateTopResources();
      if (order && cup && !order.serving && isSessionActive()) {
        renderOrderTicket();
        renderDispensers();
        renderSnackTrayBar();
        updateHelperBadge();
        updateComboUI();
        updateChecklistAndHints();
        updateShakeButton();
        updateServeButton();
        fitOrderTicket();
      }
    }
  };

  function setSaveMsg(text, isOk) {
    const el = document.getElementById('saveMsg');
    el.textContent = text;
    el.className = 'save-msg ' + (isOk ? 'ok' : 'err');
  }

  /* ==========================================================================
     9. EVENTS & BOOT
     ========================================================================== */
  // Block mobile long-press context menu & accidental text selection everywhere except Save input
  document.addEventListener('contextmenu', (e) => {
    if (!e.target || !e.target.closest('textarea, input')) e.preventDefault();
  });
  document.addEventListener('selectstart', (e) => {
    if (!e.target || !e.target.closest('textarea, input')) e.preventDefault();
  });
  document.addEventListener('dragstart', (e) => e.preventDefault());

  function endPourGesture(e) {
    if (pouringPointer === null || e.pointerId === pouringPointer) stopPouring();
  }
  window.addEventListener('pointerup', endPourGesture);
  window.addEventListener('pointercancel', endPourGesture);
  if (!window.PointerEvent) {
    window.addEventListener('touchend', stopPouring);
    window.addEventListener('touchcancel', stopPouring);
  }
  window.addEventListener('blur', stopPouring);
  window.addEventListener('focus', () => { lastTs = performance.now(); });
  window.addEventListener('resize', () => {
    fitGameFrame();
    updateChecklistAndHints();
    if (window.CoachGuide) window.CoachGuide.positionCoach();
  });
  window.addEventListener('orientationchange', () => {
    setTimeout(() => { fitGameFrame(); updateChecklistAndHints(); if (window.CoachGuide) window.CoachGuide.positionCoach(); }, 120);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      fitGameFrame();
      updateChecklistAndHints();
      if (window.CoachGuide) window.CoachGuide.positionCoach();
    });
  }

  if (window.CoachGuide) {
    window.CoachGuide.init({
      getProfile: () => profile,
      save: () => saveProfile(),
      isSandboxMode: () => gameMode !== 'career',
      t,
      getFrameScale: () => currentFrameScale || 1,
      onHide: () => { lastTs = performance.now(); }
    });
  }

  // Fit immediately synchronously BEFORE async SDK/Save init so mobile browser never sees an oversized 430px box!
  fitGameFrame();

  // Clicking directly on the cup also shakes it when shake is needed!
  canvas.addEventListener('pointerdown', () => {
    if (order && !order.serving && getTotalFill() >= 0.25 && (order.needsShake || isMysteryHidden())) {
      shakeCup();
    }
  });

  if (typeof ResizeObserver === 'function') {
    const side = document.querySelector('.side-controls');
    if (side) new ResizeObserver(() => placeDayBuffBar()).observe(side);
  }

  // Clear the "just unlocked" glow the first time a newly opened mode is used.
  Object.entries(FEATURE_BUTTONS).forEach(([key, ids]) => ids.forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => {
      if (id !== 'btnEndless' || gameMode === 'career') markUnlockSeen(key);
    });
  }));

  document.getElementById('btnEndless').onclick = () => {
    window.BaristaAudio.playPop();
    if (gameMode === 'practice') exitPractice();
    else if (gameMode === 'challenge') exitChallenge();
    else if (gameMode === 'endless') leaveEndless();
    else startEndlessMode();
  };

  function handleGoalClick() {
    if (document.querySelector('.modal-overlay.open')) return;
    if (gameMode === 'practice') return practicePicker();
    if (gameMode === 'challenge') return openChallengesModal();
    if (gameMode === 'endless') return;
    if (!isFeatureOpen('shop')) return;
    window.BaristaAudio.playPop();
    if (window.BaristaGoals) {
      const goal = window.BaristaGoals.getNextGoal(profile, window.BARISTA_DATA);
      runGoalAction(goal.action);
    } else {
      openShopModal('branches');
    }
  }
  document.getElementById('goalStrip').onclick = handleGoalClick;
  document.getElementById('desktopGoal').onclick = handleGoalClick;

  document.getElementById('btnDayNextGoal').onclick = () => {
    window.BaristaAudio.playPop();
    if (window.BaristaGoals) {
      runGoalAction(getReportGoal().action);
    } else {
      openShopModal('branches');
    }
  };

  document.getElementById('btnShake').onclick = shakeCup;

  // Keyboard: 1-5 hold to pour, Q-T toppings, Z-C snacks, Space shake, Enter serve, H hint, [ ] switch tray.
  // Ignored while typing in a field, with modifier keys, on the title screen or when any modal is open.
  const fieldSelector = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';
  function clickIfEnabled(btn) {
    if (btn && !btn.disabled && btn.offsetParent !== null) btn.click();
  }
  function gameKeysActive() {
    return ready && !onStartScreen && !adBusy && !document.querySelector('.modal-overlay.open') && !(window.CoachGuide && window.CoachGuide.isOpen());
  }
  function isFieldKey(e, selector = fieldSelector) {
    return document.activeElement?.closest(selector) || e.target?.closest?.(selector);
  }
  function keyCode(e) {
    return e.code || (e.key === ' ' ? 'Space' : e.key);
  }
  function isScrollKey(code) {
    return code === 'Space' || code?.startsWith('Arrow');
  }
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || isFieldKey(e, 'input, textarea')) return;
    const code = keyCode(e);
    const playing = gameKeysActive();
    if (isScrollKey(code)) {
      e.preventDefault();
      if (!playing && !adBusy && code === 'Space' && !e.repeat) {
        document.activeElement?.closest('button')?.click();
      }
    }
    if (isFieldKey(e) || ((e.ctrlKey || e.metaKey || e.altKey) && !isScrollKey(code))) return;
    if (code === 'Escape') {
      if (e.repeat || adBusy) return;
      if (window.CoachGuide && window.CoachGuide.isOpen()) {
        e.preventDefault();
        window.CoachGuide.dismissCoach();
        return;
      }
      const modal = [...document.querySelectorAll('.modal-overlay.open')].at(-1);
      if (!modal || modal.matches('#restockModal, #dayModal, #challengeResultModal, #endlessModal')) return;
      const close = modal.querySelector('[data-close-modal], #btnClosePractice, #btnCloseChallenges, #btnCloseJournal, #btnCancelPlan, #btnHelpGotIt');
      if (close && !close.disabled) {
        e.preventDefault();
        close.click();
      }
      return;
    }
    if (!playing) return;
    const digit = /^(Digit|Numpad)([1-5])$/.exec(code);
    if (digit) {
      e.preventDefault();
      if (e.repeat || pouringLiquid) return;
      const btn = document.querySelectorAll('#liquidsRow .liquid-btn')[Number(digit[2]) - 1];
      if (!btn) return;
      startPouring(btn.dataset.liquid, btn, null);
      if (pouringLiquid) pouringKey = code;
      return;
    }
    if (e.repeat) return;
    const letter = /^Key([A-Z])$/.exec(code)?.[1];
    let handled = true;
    if (letter && KEY_TOPPINGS.includes(letter)) clickIfEnabled(document.querySelectorAll('#toppingsRow .top-btn')[KEY_TOPPINGS.indexOf(letter)]);
    else if (letter && KEY_SNACKS.includes(letter)) clickIfEnabled(document.querySelectorAll('#snackTrayBar .snack-btn')[KEY_SNACKS.indexOf(letter)]);
    else if (letter === 'H') clickIfEnabled(document.querySelector('.hint-reveal-btn'));
    else if (code === 'Space') clickIfEnabled(document.getElementById('btnShake'));
    else if (code === 'Enter' || code === 'NumpadEnter') clickIfEnabled(document.getElementById('btnServe'));
    else if (code === 'BracketLeft' || code === 'BracketRight') {
      const tabs = [...document.querySelectorAll('#liquidTrayPager .tray-tab')];
      const cur = tabs.findIndex((t) => t.classList.contains('active'));
      if (tabs.length > 1) tabs[(cur + (code === 'BracketRight' ? 1 : tabs.length - 1)) % tabs.length].click();
    } else handled = false;
    if (handled) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    if (isScrollKey(keyCode(e)) && !isFieldKey(e, 'input, textarea')) e.preventDefault();
    if (pouringKey && e.code === pouringKey) stopPouring();
  });
  document.getElementById('btnServe').onclick = serveDrink;
  document.getElementById('btnTrash').onclick = resetCurrentCup;
  document.getElementById('btnOutOfStock').onclick = refuseOutOfStockOrder;
  // The red dot opens the tab that actually has something to claim.
  document.getElementById('btnQuests').onclick = (e) => {
    window.BaristaAudio.playPop();
    if (profile.day >= 2 && gameMode === 'career' && window.CoachGuide) window.CoachGuide.dismissCoach('quests');
    openQuestsModal(e.currentTarget.dataset.claimTab || currentQuestTab);
  };
  document.getElementById('btnShop').onclick = () => {
    window.BaristaAudio.playPop();
    if (window.CoachGuide) window.CoachGuide.dismissCoach('shop');
    openShopModal(currentShopTab);
  };
  document.getElementById('btnRecipes').onclick = () => {
    window.BaristaAudio.playPop();
    if (gameMode === 'practice') practicePicker();
    else {
      if (profile.day >= 3 && gameMode === 'career' && window.CoachGuide) window.CoachGuide.dismissCoach('recipes');
      openRecipesModal(currentBookTab === 'rnd' && !isFeatureOpen('rnd') ? 'recipes' : currentBookTab);
    }
  };
  document.getElementById('btnPractice').onclick = practicePicker;
  document.getElementById('btnStartChallenges').onclick = openChallengesModal;
  function restoreUnderlyingModal() {
    if (pendingRestockDay) {
      openRestockModal(pendingRestockDay);
    } else if (gameMode === 'career' && dayState && !dayState.active) {
      renderDayComeback();
      renderReportGoal();
      document.getElementById('dayModal').classList.add('open');
      syncSaveWarning();
      if (window.CoachGuide) window.CoachGuide.syncCoach('day_report', { day: dayState.day });
    } else if (gameMode === 'endless' && endlessState && !endlessState.active) {
      document.getElementById('endlessModal').classList.add('open');
    } else if (gameMode === 'challenge' && challengeState && !challengeState.active) {
      document.getElementById('challengeResultModal').classList.add('open');
    }
    if (onStartScreen && !document.querySelector('.modal-overlay.open')) renderStartLabels();
    else if (!onStartScreen && !document.querySelector('.modal-overlay.open') && gameMode === 'career' && dayState?.active) {
      updateChecklistAndHints();
      syncHudCoach();
    }
  }

  document.getElementById('btnCloseChallenges').onclick = () => {
    window.BaristaAudio.playPop();
    closeAllModals();
    restoreUnderlyingModal();
  };
  document.getElementById('btnNextChallenge').onclick = async (e) => {
    const id = Number(e.currentTarget.dataset.nextStage);
    if (!id || adBusy) return;
    await runAd(false);
    startChallenge(id);
  };
  document.getElementById('btnRetryChallenge').onclick = async (e) => {
    const v = e.currentTarget.dataset.retryStage;
    const id = v === 'daily' ? 'daily' : Number(v);
    if (!id || adBusy) return;
    await runAd(false);
    startChallenge(id);
  };
  document.getElementById('btnExitChallengeResult').onclick = exitChallenge;
  document.getElementById('btnBackChallenges').onclick = () => {
    window.BaristaAudio.playPop();
    openChallengesModal();
  };
  document.getElementById('btnRepeatPractice').onclick = () => {
    if (privateOrder?.key && profile.workshop?.metrics) profile.workshop.metrics.retries++;
    else if (privateOrder && profile.tales?.metrics) profile.tales.metrics.retries++;
    startPractice(practiceRecipe);
  };
  document.getElementById('btnChangePractice').onclick = practicePicker;
  document.getElementById('btnFinishPractice').onclick = exitPractice;
  document.getElementById('btnClosePractice').onclick = () => {
    closeAllModals();
    if (gameMode === 'practice' && order?.serving) document.getElementById('practiceResult').classList.add('open');
    else updateChecklistAndHints();
  };
  document.getElementById('btnSettings').onclick = () => { window.BaristaAudio.playPop(); openSettingsModal(); };

  document.querySelectorAll('.shop-tab[data-shop-tab]').forEach((t) => {
    t.onclick = () => { window.BaristaAudio.playPop(); openShopModal(t.dataset.shopTab); };
  });
  document.querySelectorAll('.shop-tab[data-quest-tab]').forEach((t) => {
    t.onclick = () => { window.BaristaAudio.playPop(); openQuestsModal(t.dataset.questTab); };
  });
  document.querySelectorAll('.shop-tab[data-book-tab]').forEach((t) => {
    t.onclick = () => { window.BaristaAudio.playPop(); openRecipesModal(t.dataset.bookTab); };
  });

  document.getElementById('btnToggleSound').onclick = () => {
    const next = !window.BaristaAudio.isEnabled();
    window.BaristaAudio.setEnabled(next);
    profile.settings.sound = next;
    saveProfile();
    refreshAudioLabels();
    if (next) window.BaristaAudio.playPop();
  };

  function toggleMusicSetting() {
    const next = !window.BaristaAudio.isMusicEnabled();
    window.BaristaAudio.setMusicEnabled(next);
    profile.settings.music = next;
    saveProfile();
    refreshAudioLabels();
    window.BaristaAudio.playPop();
  }

  document.getElementById('btnToggleMusic').onclick = toggleMusicSetting;
  function refreshCozyLabel() {
    const button = document.getElementById('btnToggleCozy');
    button.textContent = t(profile.settings.cozyMode ? 'settings.cozyOn' : 'settings.cozyOff');
    button.setAttribute('aria-pressed', String(profile.settings.cozyMode));
  }

  function setCozyMode(enabled) {
    profile.settings.cozyMode = enabled;
    if (cozyActive()) {
      document.getElementById('dayCozyHint').hidden = true;
      patienceWrap?.classList.remove('urgent');
      if (currentCustomerExpr === 'impatient') setCustomerExpression('idle', false);
    }
    refreshCozyLabel();
    saveProfile();
    window.BaristaAudio.playPop();
  }

  document.getElementById('btnToggleCozy').onclick = () => setCozyMode(!profile.settings.cozyMode);
  document.getElementById('btnEnableCozy').onclick = () => {
    if (!document.getElementById('dayCozyHint').hidden && document.getElementById('dayModal').classList.contains('open')) {
      setCozyMode(true);
    }
  };
  document.getElementById('btnToggleMotion').onclick = () => {
    const v = profile.settings.reducedMotion;
    profile.settings.reducedMotion = v === 'auto' ? true : v === true ? false : 'auto';
    applyMotionPreference();
    saveProfile();
    window.BaristaAudio.playPop();
  };
  if (motionQuery?.addEventListener) motionQuery.addEventListener('change', applyMotionPreference);

  document.getElementById('btnSwapGoal').onclick = e => {
    e.stopPropagation();
    if (gameMode === 'career' && window.CoachGuide) window.CoachGuide.dismissCoach('swap_goal');
    showMainGoal = !showMainGoal;
    updateJourneyPin();
  };
  document.getElementById('journeyPin').onclick = e => {
    e.stopPropagation();
    if (gameMode==='career' && journey.unlocked(profile)) {
      if (profile.tales.pinned) openTale(profile.tales.active);
      else openJournal('journey');
    }
  };
  document.getElementById('dayTale').onclick = e => openTale(e.currentTarget.dataset.owner);
  document.getElementById('dayWorkshop').onclick = () => openJournal('workshop');
  document.getElementById('dayProject').onclick = () => openJournal('projects');
  document.getElementById('dayGraduation').onclick = () => openJournal('journey');
  document.getElementById('dayJourney').onclick = e => changeJourney(e.target.closest('button'));
  document.getElementById('btnStartJournal').onclick = () => openJournal('week');
  document.getElementById('btnDayJournal').onclick = () => openJournal('stats');
  document.getElementById('btnQuestJournal').onclick = () => openJournal('week');
  document.querySelectorAll('[data-journal]').forEach(button => {
    button.onclick = () => renderJournal(button.dataset.journal);
  });
  document.getElementById('journalContent').onclick = e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.workshopPace) {
      profile.workshop.pace = button.dataset.workshopPace === 'speed' ? 'speed' : 'chill';
      saveProfile(true);
      window.BaristaAudio.playPop();
      renderJournal('workshop');
      return;
    }
    if (button.hasAttribute('data-lab-sign')) {
      const input = button.parentElement?.querySelector('[data-lab-sign-input]');
      if (!input || !workshop.setLabSign(profile, input.value)) return;
      saveProfile(true);
      window.BaristaAudio.playPop();
      popFeedback(t('late.signed'));
      renderJournal('workshop');
      return;
    }
    if (button.dataset.workshop) return workshopAction(button);
    if (button.dataset.projBuild || button.dataset.projTint || button.dataset.projToggle || button.dataset.projPreview) return projectAction(button);
    if (button.dataset.gradDrink || button.dataset.gradPartner || button.dataset.gradTrophy || button.dataset.gradReplay) return graduationAction(button);
    if (button.dataset.tale) return taleAction(button);
    if (button.matches('[data-trip],[data-label],[data-trip-page]')) return changeJourney(button);
    if (button.dataset.range) {
      journalRange = Number(button.dataset.range);
      renderJournal('stats');
    } else if (button.dataset.theme) {
      const theme = journal.themes.find(([id]) => id === button.dataset.theme);
      if (!theme || !theme[4](profile.journal)) return;
      profile.journal.theme = theme[0];
      applyBranchTheme();
      saveProfile(true);
      window.BaristaAudio.playPop();
      renderJournal('themes');
    } else if (button.dataset.invite) {
      const custId = button.dataset.invite;
      const check = journal.canInvite(profile, custId, getUnlockedRecipes(), CUSTOMERS);
      if (!check.ok) {
        window.BaristaAudio.playTrash();
        popFeedback(check.reason);
        return;
      }
      addCoins(-check.cost);
      profile.pendingInviteCustId = custId;
      saveProfile(true);
      window.BaristaAudio.playPerfect();
      const cust = CUSTOMERS.find((c) => c.id === custId);
      popFeedback(t('invite.done', { name: cust?.name || t('invite.guest') }));
      updateTopResources();
      renderJournal('cards');
    } else if (button.dataset.copyMetrics) {
      const payload = JSON.stringify({
        day: profile.day,
        stars: profile.stars,
        coins: profile.coins,
        cards: profile.journal.cards.length,
        metrics: profile.journal.metrics,
        journey: profile.journey.metrics,
        tales: profile.tales.metrics,
        workshop: profile.workshop.metrics,
        projects: profile.projects,
        graduation: profile.graduation
      });
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(payload).catch(() => {});
      }
      window.BaristaAudio.playPop();
      popFeedback(t('stats.copied'));
    }
  };
  document.getElementById('btnCloseJournal').onclick = () => {
    const origin = journalOrigin;
    journalOrigin = null;
    closeAllModals();
    if (origin) {
      if (origin.id === 'dayModal') updateProjectReport();
      origin.classList.add('open');
      if (window.CoachGuide) {
        if (origin.id === 'dayModal') window.CoachGuide.syncCoach('day_report', { day: dayState?.day });
        else if (origin.id === 'questsModal') window.CoachGuide.syncCoach('quests', { tab: currentQuestTab });
        else if (origin.id === 'recipesModal') window.CoachGuide.syncCoach('recipes', { tab: currentBookTab });
      }
    } else if (onStartScreen) {
      renderStartLabels();
    } else if (gameMode === 'career' && dayState?.active) {
      updateChecklistAndHints();
      syncHudCoach();
    }
  };

  document.getElementById('btnStartPlay').onclick = () => {
    enterCareer();
  };

  document.getElementById('btnModes').onclick = () => {
    window.BaristaAudio.playPop();
    if (window.CoachGuide) window.CoachGuide.dismissCoach('modes');
    document.getElementById('modesModal').classList.add('open');
    if (window.CoachGuide) window.CoachGuide.syncCoach('modes', { day: profile.day });
  };
  document.getElementById('btnStartEndless').onclick = () => {
    window.BaristaAudio.playPop();
    startEndlessMode(true);
  };

  document.getElementById('btnStartSettings').onclick = () => {
    window.BaristaAudio.playPop();
    openSettingsModal();
  };

  function openHelpModal() {
    window.BaristaAudio.playPop();
    closeAllModals();
    document.getElementById('tutPointer').style.display = 'none';
    document.getElementById('btnHelpPractice').textContent = guidedTutorialActive
      ? t('guide.handOn')
      : t('guide.handOff');
    document.getElementById('helpGuests').textContent = t('help.guests', {
      vip: paceDay('vip'), mystery: paceDay('mystery')
    });
    document.getElementById('helpModal').classList.add('open');
  }

  document.getElementById('btnSettingsHelp').onclick = openHelpModal;
  document.getElementById('btnHelpPractice').onclick = () => {
    if (guidedTutorialActive) {
      window.BaristaAudio.playPop();
      guidedTutorialActive = false;
      closeAllModals();
      updateChecklistAndHints();
      popFeedback(t('guide.disabled'));
      return;
    }
    window.BaristaAudio.playPerfect();
    guidedTutorialActive = true;
    closeAllModals();
    if (onStartScreen) {
      enterCareer();
    } else {
      updateChecklistAndHints();
    }
    popFeedback(t('guide.enabled'));
  };
  document.getElementById('btnHelpGotIt').onclick = () => {
    window.BaristaAudio.playPop();
    closeAllModals();
    updateChecklistAndHints();
    syncHudCoach();
  };

  document.getElementById('btnStartSettings').addEventListener('click', () => {
    document.getElementById('btnBackToTitle').hidden = true;
  });
  document.getElementById('btnSettings').addEventListener('click', () => {
    document.getElementById('btnBackToTitle').hidden = false;
  });
  document.getElementById('btnBackToTitle').onclick = () => {
    window.BaristaAudio.playPop();
    showStartScreen();
  };

  document.addEventListener('visibilitychange', () => {
    lastTs = performance.now();
    window.BaristaAudio.setMasterMuted(document.hidden || adBusy);
    syncGameplay();
    if (document.hidden) checkpointOnLeave();
  });

  function checkpointOnLeave() {
    stopPouring();
    if (ready && gameMode === 'career' && dayState?.active) saveProfile(true);
    window.SaveManager.flushCloud();
  }
  window.addEventListener('pagehide', checkpointOnLeave);

  document.getElementById('btnExportSave').onclick = async () => {
    disarmImport();
    if (window.CoachGuide) window.CoachGuide.dismissCoach('backup');
    if (gameMode === 'career' && dayState?.active) saveProfile();
    const code = window.SaveManager.exportCode(profile);
    const box = document.getElementById('saveCodeBox');
    box.value = code;
    box.select();
    try {
      await navigator.clipboard.writeText(code);
      setSaveMsg(t('save.copied'), true);
    } catch (_) {
      setSaveMsg(t('save.manual'), true);
    }
    window.BaristaAudio.playPerfect();
  };

  // Restoring a code replaces the whole save: the first tap shows what changes, the second confirms.
  let importArmedCode = '';
  function disarmImport() {
    importArmedCode = '';
    document.getElementById('btnImportSave').textContent = t('save.import');
  }
  document.getElementById('saveCodeBox').addEventListener('input', disarmImport);
  document.getElementById('saveBackupDetails')?.addEventListener('toggle', () => {
    if (window.CoachGuide) window.CoachGuide.positionCoach();
  });
  document.getElementById('btnImportSave').onclick = () => {
    const code = document.getElementById('saveCodeBox').value;
    const validateCareer = state => !state.career || !!restoreCareer(state.career, state.day);
    if (!importArmedCode || importArmedCode !== code.trim()) {
      const pre = window.SaveManager.previewCode(code, validateCareer);
      if (!pre.ok) {
        setSaveMsg(`❌ ${pre.error}`, false);
        window.BaristaAudio.playTrash();
        return;
      }
      const lv = (xp) => baristaXp ? baristaXp.getLevelInfo(xp || 0).level : 1;
      importArmedCode = code.trim();
      document.getElementById('btnImportSave').textContent = t('save.importConfirm');
      setSaveMsg(t('save.preview', {
        day: profile.day, coins: fmt(profile.coins), lv: lv(profile.baristaXp),
        newDay: pre.summary.day, newCoins: fmt(pre.summary.coins), newLv: lv(pre.summary.baristaXp)
      }), true);
      window.BaristaAudio.playPop();
      return;
    }
    disarmImport();
    const res = window.SaveManager.importCode(code, validateCareer);
    if (res.ok) shiftHearts = null;
    if (!res.ok) {
      setSaveMsg(`❌ ${res.error}`, false);
      window.BaristaAudio.playTrash();
      return;
    }
    clearPractice();
    serveSeqId++;
    challengeState = dayState = endlessState = order = cup = pouringLiquid = null;
    challengeFromTitle = false;
    profile = res.state;
    window.I18N.setLang(window.I18N.resolveLang(profile.settings.lang));
    armedProjectKey = '';
    applyMotionPreference();
    if (graduation) graduation.sync(profile, 0, getUnlockedRecipes());
    journal.recordMilestones(profile, window.BARISTA_DATA);
    beginSession(true);
    pendingRestockDay = null;
    pendingRestockCost = 0;
    pendingMarketingId = 'none';
    restockDraft = null;
    liquidTrayPage = 0;
    toppingTrayPage = 0;
    window.BaristaAudio.setEnabled(profile.settings.sound);
    window.BaristaAudio.setMusicEnabled(profile.settings.music !== false);
    window.BaristaAudio.playResult(3);
    setSaveMsg(t('save.restored'), true);
    closeAllModals();
    enterCareer();
  };

  document.getElementById('btnResetSave').onclick = (e) => {
    if (!resetArmed) {
      resetArmed = true;
      e.currentTarget.textContent = t('save.confirm');
      window.BaristaAudio.playTrash();
      return;
    }
    resetArmed = false;
    armedProjectKey = '';
    comboStreak = 0;
    pendingRestockDay = null;
    pendingRestockCost = 0;
    pendingMarketingId = 'none';
    restockDraft = null;
    liquidTrayPage = 0;
    toppingTrayPage = 0;
    clearPractice();
    serveSeqId++;
    challengeState = dayState = endlessState = order = cup = pouringLiquid = null;
    challengeFromTitle = false;
    shiftHearts = null;
    profile = window.SaveManager.reset();
    window.I18N.setLang(window.I18N.resolveLang(profile.settings.lang));
    applyMotionPreference();
    beginSession(false);
    window.BaristaAudio.setEnabled(profile.settings.sound);
    window.BaristaAudio.setMusicEnabled(profile.settings.music !== false);
    closeAllModals();
    enterCareer();
    popFeedback(t('save.fresh'));
  };

  document.querySelectorAll('[data-close-modal]').forEach((b) => {
    b.onclick = () => {
      window.BaristaAudio.playPop();
      closeAllModals();
      restoreUnderlyingModal();
    };
  });

  document.getElementById('btnStartNextDay').onclick = async () => {
    if (adBusy || !dayState || dayState.active || pendingRestockDay) return;
    const finished = dayState;
    window.BaristaAudio.playPop();
    closeAllModals();
    if (dayState.day >= 2) await runAd(false);
    if (finished === dayState) openRestockModal(dayState.day + 1);
  };

  document.getElementById('btnForecast').onclick = showForecast;
  document.getElementById('stockBudget').oninput = renderPlan;
  document.getElementById('btnBuyPlan').onclick = buyPlan;
  document.getElementById('btnCancelPlan').onclick = () => openRestockModal(pendingRestockDay);
  document.getElementById('btnResetRestockDraft').onclick = resetRestockDraft;

  document.getElementById('btnDismissRestockTut').onclick = () => {
    ensureInventoryMaps();
    profile.tutorials.restock = true;
    saveProfile();
    setHelpOpen(document.getElementById('btnRestockHelp'), false);
    if (window.CoachGuide) window.CoachGuide.positionCoach();
    window.BaristaAudio.playPop();
  };

  // p18: one shared "?" toggle. A .help-q button names the block it opens with aria-controls;
  // delegated so buttons rendered later by other modules (journal, workshop, projects) work too.
  document.addEventListener('click', (e) => {
    const btn = e.target.closest?.('.help-q[aria-controls]');
    if (!btn) return;
    setHelpOpen(btn, btn.getAttribute('aria-expanded') !== 'true');
    window.BaristaAudio?.playPop?.();
  });

  document.getElementById('btnConfirmOpenDay').onclick = () => {
    if (!pendingRestockDay || !profile.needsRestock) return;
    const targetDay = pendingRestockDay;
    if (!commitRestockDraft(targetDay)) return;
    ensureInventoryMaps();
    if (targetDay >= 2) profile.tutorials.restock = true;
    if (targetDay >= 5 && targetDay % 5 === 0) profile.tutorials.rushDay = true;
    profile.needsRestock = false;
    window.BaristaAudio.playPop();
    closeAllModals();
    hideStartScreen();
    window.scrollTo(0, 0);
    startDay(targetDay);
    saveProfile(true);
  };

  document.getElementById('btnRestockOpenShop').onclick = () => {
    window.BaristaAudio.playPop();
    openShopModal('ingredients');
  };

  document.getElementById('btnDayReviews').onclick = () => {
    window.BaristaAudio.playPop();
    openDayReviewsModal();
  };

  document.getElementById('dayDetails').addEventListener('toggle', () => {
    if (window.CoachGuide) window.CoachGuide.positionCoach();
  });

  document.getElementById('btnDayOpenShop').onclick = () => {
    window.BaristaAudio.playPop();
    if (window.CoachGuide) window.CoachGuide.dismissCoach('shop');
    openShopModal('ingredients');
  };

  document.getElementById('btnRetryEndless').onclick = async () => {
    if (adBusy) return;
    window.BaristaAudio.playPop();
    await runAd(false);
    startEndlessMode();
  };
  document.getElementById('btnExitEndless').onclick = () => {
    window.BaristaAudio.playPop();
    leaveEndless();
  };

  function sponsorReward() {
    return Math.max(45, Math.round(getDailyRent(profile.day) * 2.5));
  }

  function canRevive() {
    return profile.day >= 2 && !window.GameSDK.adBlocked && gameMode === 'endless'
      && endlessState?.lives === 0 && !endlessState.active && !endlessState.reviveUsed;
  }

  document.getElementById('btnReviveAd').onclick = async () => {
    if (adBusy || !canRevive()) return;
    const run = endlessState;
    run.reviveUsed = true;
    syncRewardButtons();
    if (!await runAd(true) || gameMode !== 'endless' || endlessState !== run) return;
    run.lives = 1;
    run.active = true;
    closeAllModals();
    loadNextCustomer();
    syncGameplay();
  };

  function syncRewardButtons() {
    const blocked = window.GameSDK.adBlocked;
    document.getElementById('btnDoubleCoinsAd').style.display = blocked || doubleAdClaimed || dayState?.day === 1 ? 'none' : 'block';
    document.getElementById('btnReviveAd').style.display = canRevive() ? 'block' : 'none';
    const sponsor = document.getElementById('btnSponsorAd');
    sponsor.textContent = t('shop.ad', { n: sponsorReward() });
    sponsor.style.display = blocked || profile.day < 2 || profile.sponsorUsedDay === profile.day ? 'none' : 'block';
  }

  let adBusy = false;
  async function runAd(rewarded) {
    if (adBusy || window.GameSDK.adBlocked) return false;
    adBusy = true;
    syncGameplay();
    window.BaristaAudio.setMasterMuted(true);
    const modal = document.querySelector('.modal-overlay.open');
    if (modal) modal.inert = true;
    const overlay = document.getElementById('adOverlay');
    if (window.GameSDK.getPlatform() !== 'poki') overlay.classList.add('open');
    let timer;
    try {
      const ad = rewarded ? window.GameSDK.showRewardedAd() : window.GameSDK.showCommercialBreak();
      if (window.GameSDK.getPlatform() === 'poki') return await ad;
      const timeout = new Promise(resolve => { timer = setTimeout(() => resolve(false), 90000); });
      return await Promise.race([ad, timeout]);
    } catch (err) {
      console.warn('Quảng cáo không khả dụng', err);
      return false;
    } finally {
      clearTimeout(timer);
      overlay.classList.remove('open');
      if (modal) modal.inert = false;
      adBusy = false;
      window.BaristaAudio.setMasterMuted(document.hidden);
      syncGameplay();
    }
  }

  document.getElementById('btnDoubleCoinsAd').onclick = async () => {
    const finished = dayState;
    if (adBusy || doubleAdClaimed || !finished || finished.day === 1 || finished.active || pendingRestockDay) return;
    if (!await runAd(true) || finished !== dayState || doubleAdClaimed) return;
    doubleAdClaimed = true;
    addCoins(Math.max(35, finished.earnedTips));
    saveProfile(true);
    window.BaristaAudio.playPerfect();
    syncRewardButtons();
  };

  document.getElementById('btnSponsorAd').onclick = async () => {
    const owner = profile;
    const day = profile.day;
    if (adBusy || day < 2 || owner.sponsorUsedDay === day) return;
    const reward = sponsorReward();
    if (!await runAd(true) || owner !== profile || day !== profile.day || owner.sponsorUsedDay === day) return;
    profile.sponsorUsedDay = day;
    addCoins(reward);
    saveProfile(true);
    window.BaristaAudio.playPerfect();
    openShopModal(currentShopTab);
  };

  async function waitForTitleImages() {
    const images = [...document.querySelectorAll('#startScreen img')];
    let timer;
    try {
      await Promise.race([
        Promise.allSettled(images.map(async img => img.decode?.())),
        new Promise(resolve => { timer = setTimeout(resolve, 1500); })
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  document.getElementById('startScreen').inert = true;
  window.GameSDK.init().then(async () => {
    profile = await window.SaveManager.init();
    window.I18N.setLang(window.I18N.resolveLang(profile.settings.lang));
    applyMotionPreference();
    if (graduation) graduation.sync(profile, 0, getUnlockedRecipes());
    // Milestones first so legacy Full Shop saves are observed as existing in beginSession().
    journal.recordMilestones(profile, window.BARISTA_DATA);
    beginSession(true);
    journal.recordDate(profile.journal, todayIsoDate());
    preloadCustomerExpressions();
    window.DockArt?.preload?.(profile);
    window.BaristaAudio.setEnabled(profile.settings.sound);
    window.BaristaAudio.setMusicEnabled(profile.settings.music !== false);
    window.BaristaAudio.setMasterMuted(document.hidden);
    await waitForTitleImages();
    ready = true;
    document.getElementById('startScreen').inert = false;
    fitGameFrame();
    syncRewardButtons();
    document.getElementById('adSimulation').hidden = window.GameSDK.getPlatform() !== 'local';
    showStartScreen();
    window.GameSDK.gameLoadingFinished();
    requestAnimationFrame(tick);
  });
})();
