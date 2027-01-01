window.GameSDK = (() => {
  let platform = 'local';
  let game = null;
  let requestAd = null;
  let adBlocked = false;
  let loaded = false;
  let isPlaying = false;
  let lastCommercialTs = -Infinity;

  async function initWithTimeout(sdk) {
    let timer;
    try {
      await Promise.race([
        sdk.init(),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(Error('SDK init timed out')), 6000);
        })
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  async function init() {
    try {
      // A failed CDN load must never enable simulated rewards in the release.
      if (window.PokiSDK || window.document?.querySelector('script[src$="/poki-sdk.js"]')) {
        platform = 'poki';
        game = window.PokiSDK;
        if (!game) throw Error('Poki SDK unavailable');
        requestAd = rewarded => rewarded ? game.rewardedBreak() : game.commercialBreak();
        await initWithTimeout(game);
      }
      // BEGIN alternate platform
      else if (window.CrazyGames?.SDK) {
        platform = 'crazygames';
        const sdk = window.CrazyGames.SDK;
        await initWithTimeout(sdk);
        game = sdk.game;
        requestAd = rewarded => new Promise(resolve => {
          sdk.ad.requestAd(rewarded ? 'rewarded' : 'midgame', {
            adFinished: () => resolve(true),
            adError: () => resolve(false)
          });
        });
      }
      // END alternate platform
    } catch (e) {
      adBlocked = true;
      console.warn('[SDK] init fallback', e);
    }
    return platform;
  }

  function gameLoadingFinished() {
    if (loaded) return;
    loaded = true;
    if (platform === 'poki') game?.gameLoadingFinished();
  }

  function gameplayStart() {
    if (isPlaying) return;
    isPlaying = true;
    game?.gameplayStart();
  }

  function gameplayStop() {
    if (!isPlaying) return;
    isPlaying = false;
    game?.gameplayStop();
  }

  async function showAd(rewarded, onLoadingStart, onLoadingEnd) {
    if (adBlocked) return false;
    if (!rewarded && platform !== 'poki') {
      const now = Date.now();
      if (now - lastCommercialTs < 180000) return false;
      lastCommercialTs = now;
    }
    const wasPlaying = isPlaying;
    gameplayStop();
    try {
      if (requestAd) return !!(await requestAd(rewarded));
      if (!rewarded) return false;
      onLoadingStart?.();
      await new Promise(resolve => setTimeout(resolve, 950));
      onLoadingEnd?.();
      return true;
    } finally {
      if (wasPlaying) gameplayStart();
    }
  }

  return {
    init,
    gameLoadingFinished,
    gameplayStart,
    gameplayStop,
    happyTime() { game?.happytime?.(); },
    showCommercialBreak: () => showAd(false),
    showRewardedAd: (start, end) => showAd(true, start, end),
    get adBlocked() { return adBlocked; },
    getPlatform: () => platform
  };
})();
