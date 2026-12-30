/**
 * Boba Paws: Barista — 3/4 Perspective Cozy Barista Dock Art
 * Uses pre-rendered high-DPI 3/4 perspective glass tea dispensers (assets/jar_*.png)
 * and recessed stainless countertop topping trays (assets/tray_*.png),
 * with preloading & live pouring drop/glow FX.
 */
window.DockArt = (() => {
  const JAR_IDS = ['coffee', 'milk', 'matcha', 'strawberry', 'mango', 'taro', 'soda'];
  const TRAY_IDS = ['ice', 'boba', 'cream', 'berry', 'citrus'];
  const VER = 'barista28';

  function preload() {
    JAR_IDS.forEach((id) => {
      const im = new Image();
      im.src = `assets/jar_${id}.png?v=${VER}`;
    });
    TRAY_IDS.forEach((id) => {
      const im = new Image();
      im.src = `assets/tray_${id}.png?v=${VER}`;
    });
  }

  function createLiquidDispenserHTML(liq) {
    const label = liq.short || liq.name;
    return `
      <div class="dispenser-wrap">
        <img class="dispenser-img" src="assets/jar_${liq.id}.png?v=${VER}" alt="${label}" draggable="false" />
        <span class="jar-pour-stream" style="--drop-col:${liq.color}"></span>
      </div>`;
  }

  function createToppingTrayHTML(top) {
    return `
      <div class="tray-wrap">
        <img class="tray-img" src="assets/tray_${top.id}.png?v=${VER}" alt="${top.name}" draggable="false" />
      </div>`;
  }

  return {
    preload,
    createLiquidDispenserHTML,
    createToppingTrayHTML
  };
})();
