// Pure Next-Goal Director: determines the most actionable next milestone for HUD & end-of-day UI.
window.BaristaGoals = (() => {
  function pctOf(cur, target) {
    if (!target || target <= 0) return 100;
    return Math.max(0, Math.min(100, Math.round((cur / target) * 100)));
  }

  function getNextGoal(profile, data) {
    const { LIQUIDS, CUSTOMERS, EQUIPMENT, DECORS, BRANCHES, SHOP_RANKS, SIGNATURE_RECIPES, CUP_SKINS } = data;
    const book = window.BaristaJournal;

    // 1. Next Branch
    const nextBranch = BRANCHES[profile.branch + 1];
    let curRank = SHOP_RANKS[0];
    for (const r of SHOP_RANKS) {
      if (profile.stars >= r.reqStars) curRank = r;
    }
    const nextRank = SHOP_RANKS.find((r) => profile.stars < r.reqStars) || null;

    if (nextBranch) {
      const coinPct = Math.min(1, profile.coins / nextBranch.price);
      const starPct = Math.min(1, profile.stars / nextBranch.reqStars);
      const pct = Math.round(((coinPct + starPct) / 2) * 100);
      const ready = profile.coins >= nextBranch.price && profile.stars >= nextBranch.reqStars;
      return {
        id: 'branch',
        text: ready
          ? `🎉 Đủ điều kiện mở ${nextBranch.short}! Bấm vào đây!`
          : `${curRank.icon} Hạng ${curRank.id} • Lên ${nextBranch.short}: ${profile.stars}/${nextBranch.reqStars} ⭐ • ${profile.coins}/${nextBranch.price} 🪙`,
        shortLabel: ready
          ? `Mở chi nhánh ${nextBranch.short} ngay!`
          : `Lên ${nextBranch.short} (${profile.stars}/${nextBranch.reqStars}⭐ · ${profile.coins}/${nextBranch.price}🪙)`,
        pct,
        ready,
        action: { type: 'shop', tab: 'branches' }
      };
    }

    // 2. Next Shop Rank (up to S)
    if (nextRank) {
      const pct = pctOf(profile.stars - curRank.reqStars, nextRank.reqStars - curRank.reqStars);
      return {
        id: 'rank',
        text: `${curRank.icon} Hạng ${curRank.id} → ${nextRank.icon} Hạng ${nextRank.id}: ${profile.stars}/${nextRank.reqStars} ⭐ (+${Math.round(nextRank.priceBonus * 100)}% giá)`,
        shortLabel: `Lên Hạng ${nextRank.id} (${profile.stars}/${nextRank.reqStars} ⭐)`,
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
    if (readySig) {
      const done = unlockedSigs.size;
      const total = SIGNATURE_RECIPES.length;
      return {
        id: 'rnd',
        text: `🧪 R&D món Signature (${done}/${total}) · Thử ghép vị mới lấy món giá cao!`,
        shortLabel: `Nghiên cứu R&D Signature (${done}/${total})`,
        pct: pctOf(done, total),
        ready: profile.coins >= 80,
        action: { type: 'recipes', tab: 'rnd' }
      };
    }

    // 4. Missing Postcards (unlocked customers without postcard)
    const cards = profile.journal?.cards || [];
    const missingCust = CUSTOMERS.find(c => c.id === profile.pendingInviteCustId) ||
      CUSTOMERS.find(c => !cards.includes(c.id) && profile.stars >= (c.reqStars || 0));
    if (missingCust) {
      const invited = profile.pendingInviteCustId === missingCust.id;
      return {
        id: 'card',
        text: invited
          ? `💌 Đã mời ${missingCust.name} ghé ca sau (${cards.length}/${CUSTOMERS.length} bưu thiếp)`
          : `💌 Sưu tập bưu thiếp ${missingCust.name} (${cards.length}/${CUSTOMERS.length}) · Chạm để mời!`,
        shortLabel: invited
          ? `Đợi ${missingCust.name} ghé ca sau (${cards.length}/${CUSTOMERS.length} 💌)`
          : `Sưu tập bưu thiếp ${missingCust.name} (${cards.length}/${CUSTOMERS.length} 💌)`,
        pct: pctOf(cards.length, CUSTOMERS.length),
        ready: !invited && profile.coins >= (book?.INVITE_COST || 70),
        action: { type: 'journal', tab: 'cards' }
      };
    }

    // 5. Unowned Shop items (Liquids -> Equipment -> Decors -> Skins)
    const missingLiq = Object.values(LIQUIDS).find((l) => !profile.ownedLiquids.includes(l.id));
    if (missingLiq) {
      return {
        id: 'liquid',
        text: `${missingLiq.icon} Mở vị ${missingLiq.name}: ${profile.coins}/${missingLiq.price} 🪙`,
        shortLabel: `Mở khóa vị ${missingLiq.name} (${missingLiq.price} 🪙)`,
        pct: pctOf(profile.coins, missingLiq.price),
        ready: profile.coins >= missingLiq.price,
        action: { type: 'shop', tab: 'ingredients' }
      };
    }

    for (const eq of EQUIPMENT) {
      const lv = profile.equip?.[eq.id] || 0;
      if (lv < eq.prices.length) {
        const price = eq.prices[lv];
        return {
          id: 'equip',
          text: `${eq.icon} Nâng ${eq.name} Lv.${lv + 1}: ${profile.coins}/${price} 🪙`,
          shortLabel: `Nâng ${eq.name} Lv.${lv + 1} (${price} 🪙)`,
          pct: pctOf(profile.coins, price),
          ready: profile.coins >= price,
          action: { type: 'shop', tab: 'equipment' }
        };
      }
    }

    const missingDecor = DECORS.find((d) => !(profile.decors || []).includes(d.id));
    if (missingDecor) {
      return {
        id: 'decor',
        text: `${missingDecor.icon} Mua trang trí ${missingDecor.name}: ${profile.coins}/${missingDecor.price} 🪙`,
        shortLabel: `Mua trang trí ${missingDecor.name} (${missingDecor.price} 🪙)`,
        pct: pctOf(profile.coins, missingDecor.price),
        ready: profile.coins >= missingDecor.price,
        action: { type: 'shop', tab: 'decors' }
      };
    }

    const missingSkin = CUP_SKINS.find((s) => !(profile.ownedSkins || []).includes(s.id));
    if (missingSkin) {
      return {
        id: 'skin',
        text: `${missingSkin.icon} Sưu tập ${missingSkin.name}: ${profile.coins}/${missingSkin.price} 🪙`,
        shortLabel: `Mua ${missingSkin.name} (${missingSkin.price} 🪙)`,
        pct: pctOf(profile.coins, missingSkin.price),
        ready: profile.coins >= missingSkin.price,
        action: { type: 'shop', tab: 'decors' }
      };
    }

    // 5.5 Daily Meta (Pending real-day check-in or completed daily quest)
    const dailyMetaMod = window.BaristaDailyMeta;
    if (dailyMetaMod && profile.dailyMeta) {
      const now = new Date();
      const isoToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      if (dailyMetaMod.hasPendingClaims(profile.dailyMeta, isoToday)) {
        return {
          id: 'daily_meta',
          text: '🎟️ Có quà Điểm danh / Nhiệm vụ hôm nay chờ nhận! Chạm để mở',
          shortLabel: 'Nhận quà Điểm danh & Tem hôm nay (🎟️)',
          pct: 100,
          ready: true,
          action: { type: 'quests', tab: 'daily' }
        };
      }
    }

    // 6. Master Upgrades (Barista Lv.12+) or Barista XP milestone
    const xpMod = window.BaristaXP;
    if (xpMod) {
      const lvInfo = xpMod.getLevelInfo(profile.baristaXp || 0);
      if (lvInfo.masterUnlocked) {
        for (const eq of EQUIPMENT) {
          const lv = profile.equip?.[eq.id] || 0;
          const totalCap = eq.prices.length + (eq.masterPrices?.length || 0);
          if (lv >= eq.prices.length && lv < totalCap) {
            const mPrice = eq.masterPrices[lv - eq.prices.length];
            return {
              id: 'master_equip',
              text: `🏅 Bậc Thầy ${eq.name} Lv.${lv + 1}: ${profile.coins}/${mPrice} 🪙`,
              shortLabel: `Nâng Bậc Thầy ${eq.name} Lv.${lv + 1} (${mPrice} 🪙)`,
              pct: pctOf(profile.coins, mPrice),
              ready: profile.coins >= mPrice,
              action: { type: 'shop', tab: 'equipment' }
            };
          }
        }
      } else if (lvInfo.level < xpMod.MASTER_UNLOCK_LEVEL) {
        return {
          id: 'barista_lv',
          text: `${lvInfo.icon} Barista Lv.${lvInfo.level} → Lv.${xpMod.MASTER_UNLOCK_LEVEL} để mở Nâng Cấp Bậc Thầy!`,
          shortLabel: `Lên Barista Lv.${xpMod.MASTER_UNLOCK_LEVEL} (hiện Lv.${lvInfo.level})`,
          pct: pctOf(lvInfo.level, xpMod.MASTER_UNLOCK_LEVEL),
          ready: false,
          action: { type: 'quests', tab: 'shift' }
        };
      }
    }

    // 6.4 Stage 5 content that can be played right now (short, story-driven wins first).
    const phase5Now = stageFiveNow(profile, data);
    if (phase5Now) return phase5Now;

    // 6.5 30 Challenge Stages
    const chMod = window.BaristaChallenges;
    if (chMod && profile.challenges) {
      const totalChStars = chMod.totalStars(profile.challenges);
      const maxChStars = chMod.STAGES.length * 3;
      if (totalChStars < maxChStars) {
        const nextStage = chMod.STAGES.find((s) => (profile.challenges.stars?.[String(s.id)] || 0) < 3) || chMod.STAGES[0];
        return {
          id: 'challenges',
          text: `🏆 Thử Thách ${nextStage.title} (${totalChStars}/${maxChStars} ⭐) · Chạm để chơi!`,
          shortLabel: `Chinh phục ${nextStage.title} (${totalChStars}/${maxChStars} ⭐)`,
          pct: pctOf(totalChStars, maxChStars),
          ready: true,
          action: { type: 'challenges' }
        };
      }
    }

    // 6.8 Decor Studio Collection (36 items)
    const studioMod = window.BaristaDecorStudio;
    if (studioMod && profile.decorStudio) {
      const ownedCount = (profile.decorStudio.owned || []).length;
      const totalStudio = studioMod.ITEMS.length;
      if (ownedCount < totalStudio) {
        return {
          id: 'studio',
          text: `🎨 Studio Trang Trí: ${ownedCount}/${totalStudio} món (4/6 cùng bộ +8% XP)`,
          shortLabel: `Sưu tập Studio Trang Trí (${ownedCount}/${totalStudio})`,
          pct: pctOf(ownedCount, totalStudio),
          ready: false,
          action: { type: 'shop', tab: 'decors' }
        };
      }
    }

    // 7. Closest unfinished Badge
    if (book && typeof book.badges === 'function') {
      const unfinished = book.badges(profile)
        .filter(([,,, n, t]) => n < t)
        .sort((a, b) => (b[3] / b[4]) - (a[3] / a[4]));
      if (unfinished.length > 0) {
        const [icon, name, unit, n, t] = unfinished[0];
        return {
          id: 'badge',
          text: `${icon} Huy hiệu ${name}: ${n}/${t} ${unit}`,
          shortLabel: `Huy hiệu ${name} (${n}/${t} ${unit})`,
          pct: pctOf(n, t),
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
        const reward = target === 25 ? 'Mở món riêng' : 'Đạt Tri kỷ';
        const label = `${reward} · ${next.name} (${hearts(next)}/${target} ❤️)`;
        return {
          id: 'friendship', text: label, shortLabel: label,
          pct: pctOf(hearts(next), target), ready: false,
          action: { type: 'recipes', tab: 'customers' }
        };
      }
    }
    if (xpMod) {
      const info = xpMod.getLevelInfo(profile.baristaXp || 0);
      if (info.level < xpMod.MAX_LEVEL) {
        const next = xpMod.nextMilestone ? xpMod.nextMilestone(info.level).level : xpMod.MAX_LEVEL;
        const reward = xpMod.nextMilestoneReward(info.level);
        return {
          id: 'barista_lv', text: `Barista Lv.${info.level} → ${reward}`,
          shortLabel: reward, pct: pctOf(info.level, next), ready: false,
          // Lv.45+: the graduation card in the journey tab shows every 5E step.
          action: info.level >= 45 ? { type: 'journal', tab: 'journey' } : { type: 'quests', tab: 'shift' }
        };
      }
    }

    // After Lv.50: keep guiding towards the unfinished long-term projects before declaring 100%.
    const projGoal = projectGoal(profile, false);
    if (projGoal) return projGoal;

    // 8. 100% Complete
    return {
      id: 'complete',
      text: `👑 Hạng S (${BRANCHES[profile.branch]?.short || 'Quán'}) • Kỷ lục Đua: ${profile.bestEndless} 🏆`,
      shortLabel: `Phá kỷ lục Đua Điểm (${profile.bestEndless} ly 🏆)`,
      pct: 100,
      ready: false,
      action: { type: 'journal', tab: 'stats' }
    };
  }

  // Stage 5B/5C/5D actions that are available immediately. Returns null when nothing is playable now.
  function stageFiveNow(profile, data) {
    const tales = window.BaristaTales, ws = window.BaristaWorkshop;
    const custName = (id) => (data.CUSTOMERS || []).find((c) => c.id === id)?.name || id;
    if (tales && profile.tales?.records) {
      const t = profile.tales;
      // A private soulmate order is waiting (skip when the pin already shows it).
      if (t.active && !t.pinned && tales.ticket(profile, t.active)) {
        const label = `💌 Đơn riêng của ${custName(t.active)} đã sẵn sàng!`;
        return { id: 'tale_ready', text: label, shortLabel: label, pct: 100, ready: true,
          action: { type: 'tale', custId: t.active } };
      }
      if (!t.active) {
        const id = Object.keys(tales.catalog).find((k) => tales.available(profile, k));
        if (id) {
          const ch = t.records[id]?.chapter || 0;
          const label = `📖 ${ch ? 'Chương ' + (ch + 1) : 'Mở truyện'} Tri kỷ · ${custName(id)}: “${tales.catalog[id].title}”`;
          return { id: 'tale_start', text: label, shortLabel: label, pct: Math.round((ch / 3) * 100), ready: true,
            action: { type: 'tale', custId: id } };
        }
      }
    }
    if (ws && profile.workshop && typeof ws.nextOpen === 'function') {
      const next = ws.nextOpen(profile);
      if (next) {
        const label = `${next.series.title} · Ca ${next.done + 1}/${next.total} → ${next.series.reward}`;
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
        const label = `🏗️ Xây ${proj.icon} ${proj.name} · Bước ${st.stage + 1}/3`;
        return { id: 'project', text: label, shortLabel: label, pct: 100, ready: true,
          action: { type: 'journal', tab: 'projects' } };
      }
      if (buildableOnly) continue;
      const gated = !step.check(profile) || (pm.waitLeft && pm.waitLeft(profile, proj.id) > 0);
      const pct = gated ? 0 : pctOf(profile.coins || 0, step.cost);
      if (!best || pct > best.pct) {
        const label = `🏗️ ${proj.icon} Bước ${st.stage + 1}/3: ${chk.reason}`;
        best = { id: 'project', text: label, shortLabel: label, pct, ready: false,
          action: { type: 'journal', tab: 'projects' } };
      }
    }
    return best;
  }

  return { getNextGoal };
})();
