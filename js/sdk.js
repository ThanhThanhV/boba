/**
 * GameSDK — Unified Publishing SDK Wrapper (Poki / CrazyGames / Local Dev)
 *
 * Khi nộp lên Poki:
 *   1. Thêm <script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script> vào index.html
 *   2. Lớp này tự phát hiện window.PokiSDK và gọi chuẩn các hàm của Poki.
 *
 * Khi nộp lên CrazyGames:
 *   1. Thêm <script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script> vào index.html
 *   2. Lớp này tự phát hiện window.CrazyGames và gọi chuẩn các hàm của CrazyGames.
 */
window.GameSDK = (() => {
  let platform = 'local';
  let lastCommercialTs = 0;

  async function init() {
    if (window.PokiSDK) {
      platform = 'poki';
      try {
        await window.PokiSDK.init();
      } catch (e) {
        console.warn('[SDK] Poki init fallback', e);
      }
    } else if (window.CrazyGames && window.CrazyGames.SDK) {
      platform = 'crazygames';
      try {
        await window.CrazyGames.SDK.init();
      } catch (e) {
        console.warn('[SDK] CrazyGames init fallback', e);
      }
    }
    return platform;
  }

  function gameplayStart() {
    if (platform === 'poki' && window.PokiSDK) {
      window.PokiSDK.gameplayStart();
    } else if (platform === 'crazygames' && window.CrazyGames?.SDK?.game) {
      window.CrazyGames.SDK.game.gameplayStart();
    }
  }

  function gameplayStop() {
    if (platform === 'poki' && window.PokiSDK) {
      window.PokiSDK.gameplayStop();
    } else if (platform === 'crazygames' && window.CrazyGames?.SDK?.game) {
      window.CrazyGames.SDK.game.gameplayStop();
    }
  }

  function happyTime() {
    if (platform === 'crazygames' && window.CrazyGames?.SDK?.game) {
      window.CrazyGames.SDK.game.happytime();
    }
  }

  async function showCommercialBreak() {
    const now = Date.now();
    // Respect Poki/CrazyGames guideline: at most 1 midgame ad per 3 minutes
    if (now - lastCommercialTs < 180000) return;
    lastCommercialTs = now;

    if (window.BaristaAudio) window.BaristaAudio.setMasterMuted(true);
    try {
      if (platform === 'poki' && window.PokiSDK) {
        gameplayStop();
        await window.PokiSDK.commercialBreak();
        gameplayStart();
      } else if (platform === 'crazygames' && window.CrazyGames?.SDK?.ad) {
        gameplayStop();
        await new Promise((resolve) => {
          window.CrazyGames.SDK.ad.requestAd('midgame', {
            adFinished: resolve,
            adError: resolve
          });
        });
        gameplayStart();
      }
    } finally {
      if (window.BaristaAudio) window.BaristaAudio.setMasterMuted(false);
    }
  }

  async function showRewardedAd(onLoadingStart, onLoadingEnd) {
    if (window.BaristaAudio) window.BaristaAudio.setMasterMuted(true);
    try {
      if (platform === 'poki' && window.PokiSDK) {
        gameplayStop();
        const rewarded = await window.PokiSDK.rewardedBreak();
        gameplayStart();
        return !!rewarded;
      }
      if (platform === 'crazygames' && window.CrazyGames?.SDK?.ad) {
        gameplayStop();
        return await new Promise((resolve) => {
          window.CrazyGames.SDK.ad.requestAd('rewarded', {
            adFinished: () => { gameplayStart(); resolve(true); },
            adError: () => { gameplayStart(); resolve(false); }
          });
        });
      }
      // Local dev mock so you can test the rewarded flow smoothly
      if (onLoadingStart) onLoadingStart();
      await new Promise((r) => setTimeout(r, 950));
      if (onLoadingEnd) onLoadingEnd();
      return true;
    } finally {
      if (window.BaristaAudio) window.BaristaAudio.setMasterMuted(false);
    }
  }

  return {
    init,
    gameplayStart,
    gameplayStop,
    happyTime,
    showCommercialBreak,
    showRewardedAd,
    getPlatform: () => platform
  };
})();
