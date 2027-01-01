/**
 * Barista ASMR Web Audio Synth
 * Continuous realistic pouring sound (rising pitch as cup fills), ice clinks, boba plops, cream swoosh, bell
 */
window.BaristaAudio = (() => {
  let ctx = null;
  let enabled = true;
  let musicEnabled = true;
  let masterMuted = false; // auto-muted during ads or hidden browser tab
  let pourNodes = null;
  let musicTimer = null;
  let musicRequested = false;
  let musicMasterGain = null;
  let musicStep = 0;

  function ensureCtx(onRunning) {
    if (masterMuted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ctx = new AC();
        ctx.onstatechange = syncMusic;
      }
      if (!onRunning) return ctx;
    }
    if (ctx && (ctx.state === 'suspended' || ctx.state === 'interrupted')) {
      ctx.resume()?.then(onRunning).catch(() => {});
    } else if (ctx?.state === 'running') {
      onRunning?.();
    }
    return ctx;
  }

  const unlockEvents = ['pointerdown', 'touchend', 'keydown'];
  function removeUnlockListeners() {
    if (ctx.state !== 'running') return;
    for (const type of unlockEvents) window.removeEventListener(type, unlockAudio, { capture: true });
  }
  function unlockAudio() {
    ensureCtx(removeUnlockListeners);
  }
  for (const type of unlockEvents) window.addEventListener(type, unlockAudio, true);

  function ensureSfxCtx() {
    if (!enabled || masterMuted) return null;
    return ensureCtx();
  }

  /* ==========================================================================
     WARM LOFI CAFÉ BGM SYNTH (Fmaj7 -> Em7 -> Dm7 -> Cmaj7 Rhodes + Soft Groove)
     ========================================================================== */
  const CHORDS = [
    [174.61, 220.00, 261.63, 329.63], // Fmaj7
    [164.81, 196.00, 246.94, 293.66], // Em7
    [146.83, 174.61, 220.00, 261.63], // Dm7
    [130.81, 164.81, 196.00, 246.94]  // Cmaj7
  ];
  const MELODY_NOTES = [
    523.25, 0, 587.33, 659.25, 0, 523.25, 440.00, 0,
    493.88, 0, 587.33, 523.25, 0, 392.00, 440.00, 0,
    440.00, 0, 523.25, 587.33, 0, 440.00, 349.23, 0,
    392.00, 440.00, 523.25, 0, 659.25, 0, 523.25, 0
  ];

  function playRhodesNote(c, dest, freq, startTime, dur, vol) {
    const osc = c.createOscillator();
    const osc2 = c.createOscillator();
    const filter = c.createBiquadFilter();
    const gain = c.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1150, startTime);
    filter.frequency.exponentialRampToValueAtTime(480, startTime + dur);

    const g2 = c.createGain();
    g2.gain.value = 0.14;

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    osc2.start(startTime);
    osc.stop(startTime + dur + 0.04);
    osc2.stop(startTime + dur + 0.04);
  }

  function playSoftTick(c, dest, startTime, accent) {
    const len = Math.floor(c.sampleRate * 0.035);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = accent ? 4800 : 6500;
    const g = c.createGain();
    g.gain.setValueAtTime(accent ? 0.035 : 0.018, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + 0.035);
    src.connect(hp); hp.connect(g); g.connect(dest);
    src.start(startTime); src.stop(startTime + 0.04);
  }

  function scheduleMusicBeat() {
    if (!musicEnabled || masterMuted || !ctx || !musicMasterGain) return;
    if (ctx.state === 'suspended') return;
    const now = ctx.currentTime + 0.02;
    const stepInBar = musicStep % 8;
    const barIdx = Math.floor(musicStep / 8) % CHORDS.length;

    // Warm chord strums on beat 0 of every bar
    if (stepInBar === 0) {
      const chord = CHORDS[barIdx];
      chord.forEach((f, idx) => {
        playRhodesNote(ctx, musicMasterGain, f, now + idx * 0.028, 2.4, 0.055);
      });
      // Soft sub-bass root
      playRhodesNote(ctx, musicMasterGain, chord[0] * 0.5, now, 2.2, 0.08);
    }

    // Gentle lofi bell melody
    const melFreq = MELODY_NOTES[musicStep % MELODY_NOTES.length];
    if (melFreq > 0) {
      playRhodesNote(ctx, musicMasterGain, melFreq, now, 0.55, 0.038);
    }

    // Cozy brushed shaker groove
    if (stepInBar % 2 === 0) {
      playSoftTick(ctx, musicMasterGain, now, stepInBar === 2 || stepInBar === 6);
    }

    musicStep = (musicStep + 1) % 32;
  }

  function startMusic() {
    if (!musicEnabled) return;
    musicRequested = true;
    ensureCtx();
    syncMusic();
  }

  function syncMusic() {
    const c = ctx;
    if (!musicRequested || masterMuted || c?.state !== 'running') {
      if (musicTimer) clearInterval(musicTimer);
      musicTimer = null;
      return;
    }
    if (!musicMasterGain) {
      musicMasterGain = c.createGain();
      musicMasterGain.gain.value = 0.72;
      musicMasterGain.connect(c.destination);
    } else {
      musicMasterGain.gain.setTargetAtTime(0.72, c.currentTime, 0.08);
    }
    if (!musicTimer) {
      scheduleMusicBeat();
      musicTimer = setInterval(scheduleMusicBeat, 330); // ~90 BPM eighth-note lofi groove
    }
  }

  function stopMusic() {
    musicRequested = false;
    syncMusic();
    if (musicMasterGain && ctx) {
      musicMasterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
    }
  }

  function setMasterMuted(muted) {
    if (masterMuted === !!muted) return;
    masterMuted = !!muted;
    if (masterMuted) {
      syncMusic();
      stopPour();
      if (musicMasterGain && ctx) musicMasterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);
      ctx?.suspend();
    } else {
      if (musicRequested && !ctx) ensureCtx();
      ctx?.resume();
      syncMusic();
    }
  }

  function startPour(fillRatio = 0) {
    const c = ensureSfxCtx();
    if (!c || pourNodes) return;

    // Create looping noise buffer for liquid stream
    const bufferSize = c.sampleRate * 1.5;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.08 * white) / 1.08;
      data[i] = last * 3.2;
    }

    const src = c.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 3.2;
    filter.frequency.value = 420 + fillRatio * 780;

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.001, c.currentTime);
    gain.gain.linearRampToValueAtTime(0.24, c.currentTime + 0.05);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();

    pourNodes = { src, filter, gain };
  }

  function updatePourPitch(fillRatio) {
    if (!pourNodes || !ctx) return;
    // Pitch rises naturally as liquid fills the cup!
    const targetFreq = 420 + Math.min(1, Math.max(0, fillRatio)) * 880;
    pourNodes.filter.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.03);
  }

  function stopPour() {
    if (!pourNodes || !ctx) return;
    const { src, gain } = pourNodes;
    pourNodes = null;
    try {
      const t = ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      src.stop(t + 0.07);
    } catch (_) {}
  }

  function playIceClink() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    // High glass clink + water plop
    [1680, 2240].forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f + Math.random() * 140, t + i * 0.03);
      g.gain.setValueAtTime(0.11, t + i * 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.03 + 0.09);
      o.connect(g); g.connect(c.destination);
      o.start(t + i * 0.03); o.stop(t + i * 0.03 + 0.1);
    });
    const plop = c.createOscillator();
    const pg = c.createGain();
    plop.type = 'sine';
    plop.frequency.setValueAtTime(220, t + 0.02);
    plop.frequency.exponentialRampToValueAtTime(480, t + 0.09);
    pg.gain.setValueAtTime(0.12, t + 0.02);
    pg.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    plop.connect(pg); pg.connect(c.destination);
    plop.start(t + 0.02); plop.stop(t + 0.11);
  }

  function playBobaDrop() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    for (let i = 0; i < 4; i++) {
      const st = t + i * 0.045;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      const base = 260 + i * 45 + Math.random() * 30;
      o.frequency.setValueAtTime(base, st);
      o.frequency.exponentialRampToValueAtTime(base * 1.55, st + 0.055);
      g.gain.setValueAtTime(0.11, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.065);
      o.connect(g); g.connect(c.destination);
      o.start(st); o.stop(st + 0.07);
    }
  }

  function playCreamSpray() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.25), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2200, t);
    hp.frequency.exponentialRampToValueAtTime(900, t + 0.22);
    const g = c.createGain();
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.23);
    src.connect(hp); hp.connect(g); g.connect(c.destination);
    src.start(t); src.stop(t + 0.25);
  }

  function playPop() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(760, t + 0.06);
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.08);
  }

  function playLidSnap() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * 0.035), c.sampleRate);
    const samples = buf.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const snap = c.createBufferSource();
    snap.buffer = buf;
    const click = c.createGain();
    click.gain.setValueAtTime(0.16, t);
    click.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
    snap.connect(click);
    click.connect(c.destination);
    snap.start(t);

    const hit = t + 0.105;
    const straw = c.createOscillator();
    straw.type = 'sine';
    straw.frequency.setValueAtTime(330, hit);
    straw.frequency.exponentialRampToValueAtTime(86, hit + 0.085);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0, hit);
    gain.gain.linearRampToValueAtTime(0.18, hit + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, hit + 0.11);
    straw.connect(gain);
    gain.connect(c.destination);
    straw.start(hit);
    straw.stop(hit + 0.115);
  }

  function playPerfect() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    [659.25, 987.77].forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t + i * 0.055);
      g.gain.setValueAtTime(0.13, t + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.22);
      o.connect(g); g.connect(c.destination);
      o.start(t + i * 0.055); o.stop(t + i * 0.055 + 0.24);
    });
  }

  function playDoorCreak(c, t, up = true) {
    // Subtle warm wooden door latch + soft slide creak
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(up ? 155 : 210, t);
    o.frequency.exponentialRampToValueAtTime(up ? 235 : 130, t + 0.14);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.085, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.17);

    // Tiny wooden latch click
    const len = Math.floor(c.sampleRate * 0.035);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    const src = c.createBufferSource();
    src.buffer = buf;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1100;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.14, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
    src.connect(lp); lp.connect(ng); ng.connect(c.destination);
    src.start(t); src.stop(t + 0.04);
  }

  function playDoorEnter() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    playDoorCreak(c, t, true);
    // Warm café brass door chime ("Leng-keng!" with gentle harmonic shimmer)
    const chime = [
      { f: 1046.5, at: 0.12, dur: 0.55, vol: 0.11 },
      { f: 1318.5, at: 0.24, dur: 0.65, vol: 0.12 },
      { f: 2093.0, at: 0.24, dur: 0.35, vol: 0.035 }
    ];
    chime.forEach((n) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(n.f, t + n.at);
      g.gain.setValueAtTime(0.001, t + n.at);
      g.gain.linearRampToValueAtTime(n.vol, t + n.at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + n.at + n.dur);
      o.connect(g); g.connect(c.destination);
      o.start(t + n.at); o.stop(t + n.at + n.dur + 0.02);
    });
  }

  function playDoorExit() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    playDoorCreak(c, t, false);
    // Soft single farewell chime as customer steps out
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(880, t + 0.10);
    g.gain.setValueAtTime(0.001, t + 0.10);
    g.gain.linearRampToValueAtTime(0.075, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    o.connect(g); g.connect(c.destination);
    o.start(t + 0.10); o.stop(t + 0.48);
  }

  function playBell() {
    playDoorEnter();
  }

  function playResult(stars) {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    const notes = stars >= 3 ? [523.25, 659.25, 783.99, 1046.5]
      : stars === 2 ? [523.25, 659.25, 783.99]
      : [349.23, 311.13];
    notes.forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t + i * 0.09);
      g.gain.setValueAtTime(0.14, t + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 0.28);
      o.connect(g); g.connect(c.destination);
      o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.3);
    });
  }

  function playFlawless() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    for (const frequency of [1046.5, 1318.51, 1567.98, 2093]) {
      const tone = c.createOscillator();
      const gain = c.createGain();
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.045, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      tone.connect(gain);
      gain.connect(c.destination);
      tone.start(t);
      tone.stop(t + 0.33);
    }
  }

  function playShake() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    // Crisp cocktail shaker ice rattle (short filtered burst + 2 ice clinks)
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * 0.14), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const env = Math.sin((i / d.length) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env * 0.85;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2800, t);
    bp.Q.value = 1.6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    src.connect(bp); bp.connect(g); g.connect(c.destination);
    src.start(t); src.stop(t + 0.15);

    // Subtle ice rattle ping
    const o = c.createOscillator();
    const og = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1950 + Math.random() * 450, t + 0.02);
    og.gain.setValueAtTime(0.07, t + 0.02);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(og); og.connect(c.destination);
    o.start(t + 0.02); o.stop(t + 0.09);
  }

  function playFever() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t + i * 0.055);
      g.gain.setValueAtTime(0.13, t + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.25);
      o.connect(g); g.connect(c.destination);
      o.start(t + i * 0.055); o.stop(t + i * 0.055 + 0.27);
    });
  }

  function playSip() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    // Cute straw sip sound (short filtered noise + gentle rising bubble tone)
    const len = Math.floor(c.sampleRate * 0.28);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env * 0.55;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, t);
    bp.frequency.exponentialRampToValueAtTime(2100, t + 0.26);
    bp.Q.value = 3.0;
    const g = c.createGain();
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.27);
    src.connect(bp); bp.connect(g); g.connect(c.destination);
    src.start(t); src.stop(t + 0.28);
  }

  function playCoinDing(step = 0) {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    const f = 987.77 + step * 110;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.25, t + 0.08);
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.15);
  }

  function playTrash() {
    const c = ensureSfxCtx();
    if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(95, t + 0.14);
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.16);
  }

  return {
    setEnabled(v) { enabled = !!v; if (!enabled) stopPour(); },
    isEnabled() { return enabled; },
    setMusicEnabled(v) {
      musicEnabled = !!v;
      if (musicEnabled) startMusic();
      else stopMusic();
    },
    isMusicEnabled() { return musicEnabled; },
    setMasterMuted,
    startMusic,
    stopMusic,
    startPour,
    updatePourPitch,
    stopPour,
    playIceClink,
    playBobaDrop,
    playCreamSpray,
    playPop,
    playLidSnap,
    playPerfect,
    playBell,
    playDoorEnter,
    playDoorExit,
    playResult,
    playFlawless,
    playShake,
    playFever,
    playSip,
    playCoinDing,
    playTrash
  };
})();
