/**
 * SaveManager — Production-Ready Persistence Layer for Web & Mobile Casual Games
 *
 * Features:
 * - Storage Adapter: CrazyGames Cloud Data (auto-detected) + localStorage fallback + in-memory fallback (safe in strict iframes)
 * - Schema Versioning & Migration (safe upgrades across game versions)
 * - Lightweight Integrity Checksum (FNV-1a) for Export/Import backup codes
 * - Debounced cloud writes to avoid API rate limits
 */
window.SaveManager = (() => {
  const { t } = window.I18N;
  const SCHEMA_VERSION = 9;
  const STORAGE_KEY = 'boba_paws_barista_save_v3';
  const LEGACY_KEYS = ['boba_paws_barista_save_v1'];
  const EXPORT_PREFIX = 'BP3.';

  let storageMode = 'local'; // 'cloud' | 'local' | 'memory'
  let memoryFallback = null;
  let lastSavedAt = 0;
  let cloudTimer = null;
  let cloudBlocked = false;
  let cloudBusy = false;
  let queuedWrite = null;
  let cloudError = false;
  let localError = false;
  let localBlocked = false;

  function defaultCoachFlags() {
    const marks = window.CoachGuide && Array.isArray(window.CoachGuide.MARKS) ? window.CoachGuide.MARKS : [];
    const out = {};
    for (const m of marks) out['c_' + m.id] = false;
    return out;
  }

  function migrateCoachFlags(raw, rawTutorials) {
    const guide = window.CoachGuide;
    const marks = guide && Array.isArray(guide.MARKS) ? guide.MARKS : [];
    const out = {};
    for (const [k, v] of Object.entries(rawTutorials)) {
      if (k.startsWith('c_') && typeof v === 'boolean') out[k] = v;
    }
    for (const m of marks) {
      const key = 'c_' + m.id;
      out[key] = typeof rawTutorials[key] === 'boolean'
        ? rawTutorials[key]
        : (typeof guide.seenByDefault === 'function' ? !!guide.seenByDefault(raw, m.id) : false);
    }
    return out;
  }

  function createDefaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      updatedAt: Date.now(),
      day: 1,
      coins: 30,
      stars: 0,
      ownedLiquids: ['coffee', 'milk', 'matcha'],
      liquidBatches: {
        coffee: [{ amount: 4, daysLeft: 3 }],
        milk: [{ amount: 4, daysLeft: 3 }],
        matcha: [{ amount: 4, daysLeft: 3 }]
      },
      toppingStock: { boba: 3, cream: 3, berry: 0, citrus: 0 },
      snackStock: { croissant: 0, mochi: 0, macaron: 0 },
      hotTrendDays: 0,
      nextWeather: 'sunny',
      needsRestock: false,
      career: null,
      pendingRestockCost: 0,
      pendingMarketingId: 'none',
      pendingInviteCustId: null,
      baristaXp: 0,
      giftedCustDay: 0,
      giftedCustIds: [],
      machineDurability: 100,
      tutorials: { restock: false, outOfStock: false, rushDay: false, layer: false, shake: false, topping: false, custom: false, favorite: false,
        u_shop: false, u_rnd: false, u_practice: false, u_journal: false, u_endless: false, u_challenges: false, pace: 'v2',
        c_grad_card: false, ...defaultCoachFlags() },
      equip: { nozzle: 0, espresso_lvl: 0, speaker: 0, fridge: 0, helper: 0 },
      decors: [],
      ownedSkins: ['classic'],
      equippedSkin: 'classic',
      unlockedSignatures: [],
      branch: 0,
      sponsorUsedDay: 0,
      hearts: { cat: 0, bear: 0, fox: 0, bunny: 0, corgi: 0, capybara: 0, platypus: 0 },
      journal: window.BaristaJournal.clean(),
      journey: window.BaristaJourney.clean(),
      tales: window.BaristaTales.clean(),
      workshop: window.BaristaWorkshop.clean(),
      projects: window.BaristaProjects ? window.BaristaProjects.clean() : { items: {} },
      graduation: window.BaristaGraduation ? window.BaristaGraduation.clean() : { graduated: false, graduatedDay: 0, celebrated: false, showTrophy: false, sigDrinkId: 'iced_coffee', partnerId: 'cat', postShifts: 0, lastPostDay: 0 },
      dailyMeta: window.BaristaDailyMeta ? window.BaristaDailyMeta.clean() : { tickets: 0, lastCheckinDate: '', checkinStep: 0, checkinCycles: 0, questDate: '', quests: [], exchangeDate: '', exchangeCount: 0 },
      decorStudio: window.BaristaDecorStudio ? window.BaristaDecorStudio.clean() : { owned: [], equipped: { wall:'default', window:'default', lights:'default', counter:'default', shelf:'default', mascot:'default' } },
      challenges: window.BaristaChallenges ? window.BaristaChallenges.clean() : { stars: {}, claimed1: [], claimed3: [] },
      bestEndless: 0,
      settings: { sound: true, music: true, reducedMotion: 'auto', cozyMode: false, cozyHintShown: false }
    };
  }

  /* ==========================================================================
     CHECKSUM & BASE64 UTF-8 HELPERS
     ========================================================================== */
  function fnv1aHex(str) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
  }

  function toBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function fromBase64(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  /* ==========================================================================
     SCHEMA MIGRATION & SANITIZATION (Like Flyway for Player Save Data)
     ========================================================================== */
  function clampInt(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.floor(n)));
  }

  function sanitizeCupDebits(cup, ownedLiquids, toppingStock, snackStock) {
    const used = cup.debits;
    const liquids = [];
    const remaining = new Map();
    for (const layer of Array.isArray(cup.layers) ? cup.layers : []) {
      if (ownedLiquids.includes(layer?.liquid) && Number.isFinite(layer.amount) && layer.amount > 0) {
        remaining.set(layer.liquid, (remaining.get(layer.liquid) || 0) + layer.amount);
      }
    }
    let capacity = 1;
    for (const batch of Array.isArray(used?.liquids) ? used.liquids : []) {
      if (!Number.isInteger(batch?.daysLeft) || batch.daysLeft < 1 || batch.daysLeft > 8 ||
          !Number.isFinite(batch.amount) || batch.amount <= 0 || !remaining.has(batch.id)) continue;
      const { id, daysLeft } = batch;
      const amount = Math.min(batch.amount, remaining.get(id), capacity);
      if (amount <= 0) continue;
      liquids.push({ id, daysLeft, amount });
      remaining.set(id, remaining.get(id) - amount);
      capacity -= amount;
    }
    const toppings = Object.keys(toppingStock).filter(id =>
      Array.isArray(used?.toppings) && used.toppings.includes(id) &&
      (id === 'boba' ? cup.boba?.length > 0 : cup[id] === true));
    const snack = used?.snack === cup.snack && Object.hasOwn(snackStock, cup.snack) ? cup.snack : null;
    return { liquids, toppings, snack };
  }

  function migrateAndSanitize(raw) {
    const def = createDefaultState();
    if (!raw || typeof raw !== 'object') return def;

    const validLiquids = new Set(['coffee', 'milk', 'matcha', 'strawberry', 'mango', 'taro', 'soda']);
    const validDecors = new Set(['plant', 'lights', 'espresso', 'pastry', 'luckycat']);
    const validSkins = new Set(['classic', 'cat_ears', 'bear_gold', 'crystal_star', 'royal_crown']);
    const validSigs = new Set(['sig_royal_matcha', 'sig_berry_cheese', 'sig_emerald_tropics', 'sig_taro_berry', 'sig_taro_espresso', 'sig_galaxy_taro']);

    // Handle v1 legacy save (which had `upgrades` instead of `decors`)
    let decors = Array.isArray(raw.decors)
      ? raw.decors
      : Array.isArray(raw.upgrades)
      ? raw.upgrades
      : def.decors;
    decors = [...new Set(decors.filter((d) => validDecors.has(d)))];

    let ownedLiquids = Array.isArray(raw.ownedLiquids) ? raw.ownedLiquids : def.ownedLiquids;
    ownedLiquids = [...new Set(['coffee', 'milk', 'matcha', ...ownedLiquids.filter((l) => validLiquids.has(l))])];

    const rawEq = (raw.equip && typeof raw.equip === 'object') ? raw.equip : {};
    const rawHearts = (raw.hearts && typeof raw.hearts === 'object') ? raw.hearts : {};
    const rawSettings = (raw.settings && typeof raw.settings === 'object') ? raw.settings : {};
    const rawBatches = (raw.liquidBatches && typeof raw.liquidBatches === 'object') ? raw.liquidBatches : null;
    const rawTopStock = (raw.toppingStock && typeof raw.toppingStock === 'object') ? raw.toppingStock : null;
    const rawSnackStock = (raw.snackStock && typeof raw.snackStock === 'object') ? raw.snackStock : null;
    const rawTutorials = (raw.tutorials && typeof raw.tutorials === 'object') ? raw.tutorials : {};
    const validWeathers = new Set(['sunny', 'hot', 'rainy', 'festival']);

    // Sanitize FIFO liquid batches (or seed starter stock when migrating from v4 or older)
    const liquidBatches = {};
    ownedLiquids.forEach((liqId) => {
      if (rawBatches && Array.isArray(rawBatches[liqId])) {
        const cleaned = rawBatches[liqId]
          .map((b) => ({
            amount: Math.max(0, Math.min(30, Number(b?.amount) || 0)),
            daysLeft: clampInt(b?.daysLeft, 1, 8, 3)
          }))
          .filter((b) => b.amount > 1e-8);
        liquidBatches[liqId] = cleaned;
      } else if (!rawBatches) {
        // Legacy save migration: grant 1 fresh 4-cup jar per unlocked liquid
        liquidBatches[liqId] = [{ amount: 4, daysLeft: 3 }];
      } else {
        liquidBatches[liqId] = [];
      }
    });

    const toppingStock = rawTopStock
      ? {
          boba: clampInt(rawTopStock.boba, 0, 9, 0),
          cream: clampInt(rawTopStock.cream, 0, 9, 0),
          berry: clampInt(rawTopStock.berry, 0, 9, 0),
          citrus: clampInt(rawTopStock.citrus, 0, 9, 0)
        }
      : {
          boba: raw.day > 1 ? 3 : 0,
          cream: 3,
          berry: raw.day > 1 ? 3 : 0,
          citrus: raw.day > 1 ? 3 : 0
        };

    const snackStock = rawSnackStock
      ? {
          croissant: clampInt(rawSnackStock.croissant, 0, 6, 0),
          mochi: clampInt(rawSnackStock.mochi, 0, 6, 0),
          macaron: clampInt(rawSnackStock.macaron, 0, 6, 0)
        }
      : { croissant: 0, mochi: 0, macaron: 0 };

    let career = !raw.needsRestock && raw.career?.day === raw.day ? raw.career : null;
    if (career?.day === 1 && career.cup) {
      const debits = sanitizeCupDebits(career.cup, ownedLiquids, toppingStock, snackStock);
      career = { ...career, cup: { ...career.cup, debits } };
    }

    return {
      schemaVersion: SCHEMA_VERSION,
      updatedAt: Number.isFinite(Number(raw.updatedAt)) ? Number(raw.updatedAt) : Date.now(),
      day: clampInt(raw.day, 1, 9999, def.day),
      coins: clampInt(raw.coins, 0, 9999999, def.coins),
      stars: clampInt(raw.stars, 0, 999999, def.stars),
      ownedLiquids,
      liquidBatches,
      toppingStock,
      snackStock,
      hotTrendDays: clampInt(raw.hotTrendDays, 0, 5, 0),
      nextWeather: validWeathers.has(raw.nextWeather) ? raw.nextWeather : 'sunny',
      needsRestock: !!raw.needsRestock,
      career,
      pendingRestockCost: raw.needsRestock ? clampInt(raw.pendingRestockCost, 0, 9999999, 0) : 0,
      pendingMarketingId: raw.needsRestock && ['flyer','ads','influencer'].includes(raw.pendingMarketingId)
        ? raw.pendingMarketingId : 'none',
      pendingInviteCustId: ['cat','bear','fox','bunny','corgi','capybara','platypus'].includes(raw.pendingInviteCustId)
        ? raw.pendingInviteCustId : null,
      baristaXp: raw.baristaXp !== undefined
        ? clampInt(raw.baristaXp, 0, 99999999, 0)
        : (window.BaristaXP ? window.BaristaXP.estimateLegacyXp(raw) : 0),
      giftedCustDay: clampInt(raw.giftedCustDay, 0, 9999, 0),
      giftedCustIds: Array.isArray(raw.giftedCustIds)
        ? [...new Set(raw.giftedCustIds.filter(id => ['cat','bear','fox','bunny','corgi','capybara','platypus'].includes(id)))]
        : [],
      machineDurability: clampInt(raw.machineDurability, 0, 100, 100),
      tutorials: {
        restock: !!rawTutorials.restock,
        outOfStock: !!rawTutorials.outOfStock,
        rushDay: !!rawTutorials.rushDay,
        // First-encounter hand tutorials. Saves from before they existed and already past Day 2 skip them.
        layer: typeof rawTutorials.layer === 'boolean' ? rawTutorials.layer : clampInt(raw.day, 1, 9999, 1) > 2,
        shake: typeof rawTutorials.shake === 'boolean' ? rawTutorials.shake : clampInt(raw.day, 1, 9999, 1) > 2,
        topping: typeof rawTutorials.topping === 'boolean' ? rawTutorials.topping : clampInt(raw.day, 1, 9999, 1) > 2,
        custom: typeof rawTutorials.custom === 'boolean' ? rawTutorials.custom : clampInt(raw.day, 1, 9999, 1) > 2,
        favorite: typeof rawTutorials.favorite === 'boolean' ? rawTutorials.favorite : clampInt(raw.day, 1, 9999, 1) > 2,
        // Day-by-day unlock schedule: saves already past Day 1 when it shipped keep the older, faster one.
        ...(() => {
          const day = clampInt(raw.day, 1, 9999, 1);
          const pace = rawTutorials.pace === 'v2' || rawTutorials.pace === 'legacy'
            ? rawTutorials.pace : (day > 1 ? 'legacy' : 'v2');
          const unlockDays = pace === 'legacy'
            ? { shop: 2, rnd: 2, practice: 2, journal: 2, endless: 3, challenges: 4 }
            : { shop: 2, rnd: 6, practice: 3, journal: 7, endless: 6, challenges: 12 };
          return {
            // "Just unlocked" glow on newly opened modes; older saves past the opening day count as seen.
            ...Object.fromEntries(Object.entries(unlockDays).map(([k, d]) =>
              ['u_' + k, typeof rawTutorials['u_' + k] === 'boolean' ? rawTutorials['u_' + k] : day > d])),
            pace
          };
        })(),
        ...migrateCoachFlags(raw, rawTutorials),
        // Existing graduates had no card reminder before this flag was introduced.
        c_grad_card: !!raw.graduation?.graduated && rawTutorials.c_grad_card !== false
      },
      equip: {
        nozzle: clampInt(rawEq.nozzle, 0, 5, 0),
        espresso_lvl: clampInt(rawEq.espresso_lvl, 0, 5, 0),
        speaker: clampInt(rawEq.speaker, 0, 5, 0),
        fridge: clampInt(rawEq.fridge, 0, 5, 0),
        helper: clampInt(rawEq.helper, 0, 5, 0)
      },
      decors,
      ownedSkins: [...new Set(['classic', ...(Array.isArray(raw.ownedSkins) ? raw.ownedSkins.filter((s) => validSkins.has(s)) : [])])],
      equippedSkin: validSkins.has(raw.equippedSkin) && (raw.equippedSkin === 'classic' || (Array.isArray(raw.ownedSkins) && raw.ownedSkins.includes(raw.equippedSkin))) ? raw.equippedSkin : 'classic',
      unlockedSignatures: [...new Set(Array.isArray(raw.unlockedSignatures) ? raw.unlockedSignatures.filter((s) => validSigs.has(s)) : [])],
      branch: clampInt(raw.branch, 0, 2, 0),
      sponsorUsedDay: clampInt(raw.sponsorUsedDay, 0, 9999, 0),
      hearts: {
        cat: clampInt(rawHearts.cat, 0, 99, 0),
        bear: clampInt(rawHearts.bear, 0, 99, 0),
        fox: clampInt(rawHearts.fox, 0, 99, 0),
        bunny: clampInt(rawHearts.bunny, 0, 99, 0),
        corgi: clampInt(rawHearts.corgi, 0, 99, 0),
        capybara: clampInt(rawHearts.capybara, 0, 99, 0),
        platypus: clampInt(rawHearts.platypus, 0, 99, 0)
      },
      journal: window.BaristaJournal.clean(raw.journal),
      journey: window.BaristaJourney.clean(raw.journey),
      tales: window.BaristaTales.clean(raw.tales),
      workshop: window.BaristaWorkshop.clean(raw.workshop),
      projects: window.BaristaProjects ? window.BaristaProjects.clean(raw.projects) : def.projects,
      graduation: window.BaristaGraduation ? window.BaristaGraduation.clean(raw.graduation) : def.graduation,
      dailyMeta: window.BaristaDailyMeta ? window.BaristaDailyMeta.clean(raw.dailyMeta) : def.dailyMeta,
      decorStudio: window.BaristaDecorStudio ? window.BaristaDecorStudio.clean(raw.decorStudio) : def.decorStudio,
      challenges: window.BaristaChallenges ? window.BaristaChallenges.clean(raw.challenges) : def.challenges,
      bestEndless: clampInt(raw.bestEndless, 0, 99999, 0),
      settings: {
        // Omitted on legacy saves so the browser language still determines the default.
        ...(['vi', 'en'].includes(rawSettings.lang) ? { lang: rawSettings.lang } : {}),
        sound: typeof rawSettings.sound === 'boolean' ? rawSettings.sound : true,
        music: typeof rawSettings.music === 'boolean' ? rawSettings.music : true,
        cozyMode: rawSettings.cozyMode === true,
        cozyHintShown: rawSettings.cozyHintShown === true,
        reducedMotion: typeof rawSettings.reducedMotion === 'boolean' ? rawSettings.reducedMotion : 'auto'
      }
    };
  }

  /* ==========================================================================
     ENVELOPE PACKAGING (JSON + Checksum)
     ========================================================================== */
  function packEnvelope(state) {
    const clean = migrateAndSanitize(state);
    const dataJson = JSON.stringify(clean);
    const hash = fnv1aHex(dataJson);
    return JSON.stringify({ v: SCHEMA_VERSION, h: hash, d: clean });
  }

  function unpackEnvelope(rawStr, requireChecksum = false) {
    if (!rawStr || typeof rawStr !== 'string') return { ok: false, error: t('save.fail.empty') };
    let parsed;
    try {
      parsed = JSON.parse(rawStr);
    } catch (_) {
      return { ok: false, error: t('save.fail.json') };
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) ||
        parsed.v > SCHEMA_VERSION || parsed.schemaVersion > SCHEMA_VERSION) {
      return { ok: false, error: t('save.fail.invalid') };
    }
    // Envelope format { v, h, d }
    if (parsed && typeof parsed === 'object' && parsed.d && typeof parsed.h === 'string') {
      const checkHash = fnv1aHex(JSON.stringify(parsed.d));
      if (checkHash !== parsed.h || typeof parsed.d !== 'object' || Array.isArray(parsed.d) || parsed.d.schemaVersion > SCHEMA_VERSION) {
        return { ok: false, error: t('save.fail.checksum') };
      }
      return { ok: true, state: migrateAndSanitize(parsed.d) };
    }

    // Plain legacy JSON object (allowed for local migration, rejected if strict export import)
    if (requireChecksum || 'd' in parsed || 'h' in parsed || !('day' in parsed || 'coins' in parsed || 'upgrades' in parsed)) {
      return { ok: false, error: t('save.fail.signature') };
    }
    return { ok: true, state: migrateAndSanitize(parsed) };
  }

  /* ==========================================================================
     LOW-LEVEL ADAPTERS (CrazyGames Cloud + localStorage + Memory)
     ========================================================================== */
  function hasCrazyCloud() {
    return !!(typeof window !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.data);
  }

  function readLocal(key) {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return key === STORAGE_KEY ? memoryFallback : null;
    }
  }

  function writeLocal(key, value) {
    if (key === STORAGE_KEY) memoryFallback = value;
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (_) {
      return false;
    }
  }

  function removeLocal(key) {
    if (key === STORAGE_KEY) memoryFallback = null;
    try {
      localStorage.removeItem(key);
    } catch (_) {}
  }

  async function readCloud(key) {
    if (!hasCrazyCloud()) return null;
    try {
      const val = window.CrazyGames.SDK.data.getItem(key);
      return (val && typeof val.then === 'function') ? await val : val;
    } catch (e) {
      cloudBlocked = true;
      console.warn('[SaveManager] Cloud read failed, using local', e);
      return null;
    }
  }

  // One write in flight. A newer snapshot supersedes any not yet dispatched.
  async function flushCloud() {
    clearTimeout(cloudTimer);
    cloudTimer = null;
    if (cloudBusy || cloudBlocked || !queuedWrite) return;
    const value = queuedWrite;
    queuedWrite = null;
    cloudBusy = true;
    try {
      await window.CrazyGames.SDK.data.setItem(STORAGE_KEY, value);
      cloudError = false;
    } catch (e) {
      cloudError = true;
      console.warn('[SaveManager] Cloud write failed', e);
    } finally {
      cloudBusy = false;
      if (queuedWrite && !cloudTimer) flushCloud();
    }
  }

  /* ==========================================================================
     PUBLIC API
     ========================================================================== */
  const backupKey = suffix => 'poki_ignore_' + STORAGE_KEY + suffix;

  function migrateBackups() {
    for (const suffix of ['_pre_v9', '_pre_journal', '_before_import', '_offline_backup']) {
      const legacy = STORAGE_KEY + suffix;
      const raw = readLocal(legacy);
      if (raw === null) continue;
      const key = backupKey(suffix);
      if (readLocal(key) === null && !writeLocal(key, raw)) continue;
      // Preserve a distinct legacy copy if both keys already exist.
      if (readLocal(key) === raw) removeLocal(legacy);
    }
  }

  async function init() {
    const localOk = writeLocal('poki_ignore_bp_test', '1');
    if (localOk) {
      removeLocal('poki_ignore_bp_test');
      migrateBackups();
    }

    if (hasCrazyCloud()) storageMode = 'cloud';
    else if (localOk) storageMode = 'local';
    else storageMode = 'memory';

    // Load from both local & cloud, pick the newest valid save!
    const localRaw = readLocal(STORAGE_KEY);
    const cloudRaw = await readCloud(STORAGE_KEY);

    const localRes = localRaw ? unpackEnvelope(localRaw, false) : { ok: false };
    const cloudRes = cloudRaw ? unpackEnvelope(cloudRaw, false) : { ok: false };
    // After an offline session, never let a new local game silently overwrite
    // an existing remote career that we could not read at the time.
    if (cloudBlocked && !localRes.ok && localOk) {
      try { localStorage.setItem(STORAGE_KEY + '_offline', '1'); } catch (_) {}
    }
    if (!cloudBlocked && localOk) {
      try {
        const offlineKey = STORAGE_KEY + '_offline';
        if (localStorage.getItem(offlineKey) && cloudRes.ok && localRes.ok) {
          // The cloud career wins even when there is no room left for the backup copy.
          localRes.ok = false;
          try { localStorage.setItem(backupKey('_offline_backup'), localRaw); } catch (_) {}
        }
        if (!cloudRaw || cloudRes.ok) localStorage.removeItem(offlineKey);
      } catch (_) { cloudBlocked = true; }
    }

    // Never overwrite an unreadable or newer-format save automatically.
    if (cloudRaw && !cloudRes.ok) cloudBlocked = true;
    if (localRaw && !localRes.ok && !localRes.state) localBlocked = true;
    const prior = localRes.ok ? JSON.parse(localRaw) : null;
    if (prior && (prior.v !== SCHEMA_VERSION || !prior.d?.journal)) {
      try {
        const key = backupKey(prior.v === SCHEMA_VERSION ? '_pre_journal' : '_pre_v9');
        if (localStorage.getItem(key) === null) localStorage.setItem(key, localRaw);
      } catch (_) { localBlocked = true; }
    }
    let chosen = null;
    if (localRes.ok && cloudRes.ok) {
      chosen = (cloudRes.state.updatedAt >= localRes.state.updatedAt) ? cloudRes.state : localRes.state;
    } else if (cloudRes.ok) {
      chosen = cloudRes.state;
    } else if (localRes.ok) {
      chosen = localRes.state;
    } else {
      // Try migrating legacy keys
      for (const legKey of LEGACY_KEYS) {
        const legRaw = readLocal(legKey);
        if (legRaw) {
          const legRes = unpackEnvelope(legRaw, false);
          if (legRes.ok) {
            chosen = legRes.state;
            break;
          }
        }
      }
    }

    if (!chosen) chosen = createDefaultState();
    // Merely opening the title screen must not advance the save timestamp.
    lastSavedAt = localRes.ok || cloudRes.ok ? chosen.updatedAt : 0;
    if (cloudRes.ok && chosen === cloudRes.state && !localBlocked) {
      localError = !writeLocal(STORAGE_KEY, cloudRaw);
    }
    return chosen;
  }

  function save(state, immediateCloud = false) {
    state.updatedAt = Date.now();
    state.schemaVersion = SCHEMA_VERSION;
    const packed = packEnvelope(state);
    localError = localBlocked || !writeLocal(STORAGE_KEY, packed);
    if (!localError) lastSavedAt = state.updatedAt;
    if (hasCrazyCloud() && !cloudBlocked) {
      clearTimeout(cloudTimer);
      queuedWrite = packed;
      if (immediateCloud) flushCloud();
      else cloudTimer = setTimeout(flushCloud, 350);
    }
    return state;
  }

  function exportCode(state) {
    const packed = packEnvelope(state);
    return EXPORT_PREFIX + toBase64(packed);
  }

  // Decodes and validates a BP3 code without writing anything.
  function decodeCode(code, validate) {
    if (!code || typeof code !== 'string') {
      return { ok: false, error: t('save.fail.paste') };
    }
    const trimmed = code.trim();
    if (!trimmed.startsWith(EXPORT_PREFIX)) {
      return { ok: false, error: t('save.fail.prefix') };
    }
    let decoded;
    try {
      decoded = fromBase64(trimmed.slice(EXPORT_PREFIX.length));
    } catch (_) {
      return { ok: false, error: t('save.fail.base64') };
    }
    const res = unpackEnvelope(decoded, true);
    if (!res.ok) return res;
    if (validate && !validate(res.state)) {
      return { ok: false, error: t('save.fail.shift') };
    }
    return res;
  }

  // What a code would restore (day, coins, stars, XP), for a confirm step before replacing the save.
  function previewCode(code, validate) {
    const res = decodeCode(code, validate);
    if (!res.ok) return res;
    const s = res.state;
    return { ok: true, summary: { day: s.day, coins: s.coins, stars: s.stars, baristaXp: s.baristaXp || 0 } };
  }

  function importCode(code, validate) {
    const res = decodeCode(code, validate);
    if (!res.ok) return res;
    try {
      const previous = localStorage.getItem(STORAGE_KEY);
      if (previous) localStorage.setItem(backupKey('_before_import'), previous);
      localBlocked = false;
    } catch (_) {
      if (storageMode !== 'memory' && !localError) {
        return { ok: false, error: t('save.fail.space') };
      }
    }
    save(res.state, true);
    return { ok: true, state: res.state };
  }

  function reset() {
    // Replace in a single write so a failed reset never deletes the old save first.
    localBlocked = false;
    const fresh = createDefaultState();
    save(fresh, true);
    return fresh;
  }

  function getStatus() {
    return {
      mode: storageMode,
      cloudError: cloudBlocked || cloudError,
      localError: localBlocked || localError,
      schemaVersion: SCHEMA_VERSION,
      lastSavedAt
    };
  }

  return {
    init,
    save,
    flushCloud,
    exportCode,
    importCode,
    previewCode,
    reset,
    getStatus,
    createDefaultState,
    migrateAndSanitize
  };
})();
