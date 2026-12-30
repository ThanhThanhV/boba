/**
 * LiquidPhysics — Physically-Based Drink Color Mixing & Density Layering Engine
 *
 * Optical Model:
 *   1. Convert sRGB -> Linear light (gamma 2.2)
 *   2. Subtractive Beer-Lambert light absorption: C_abs = prod((c_i + eps)^w_i)
 *      (e.g. Yellow Mango + Blue Soda -> Tropical Emerald/Teal, NOT muddy gray!)
 *   3. Milk/Emulsion Scattering: C_scat = sum(w_i * c_i)
 *   4. Blend absorption & scattering by combined milkiness m:
 *      C_lin = (1 - m) * C_abs + m * C_scat
 *   5. Convert Linear -> sRGB
 *
 * Density Model:
 *   - Heavier liquid (Milk 1.06, Taro 1.05, Strawberry 1.04) under lighter liquid (Coffee/Matcha/Mango 1.01, Soda 1.00)
 *     stays layered with a soft diffusion gradient until shaken.
 *   - Heavy poured ON TOP of light, or two equal-density liquids, spontaneously diffuse & mix color!
 */
window.LiquidPhysics = (() => {
  const GAMMA = 2.2;
  const EPS = 0.015;

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return [
      ((num >> 16) & 255) / 255,
      ((num >> 8) & 255) / 255,
      (num & 255) / 255
    ];
  }

  function rgbToHex(r, g, b) {
    const toByte = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
    return '#' + [toByte(r), toByte(g), toByte(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('');
  }

  function srgbToLinear(c) {
    return Math.pow(Math.max(0, Math.min(1, c)), GAMMA);
  }

  function linearToSrgb(c) {
    return Math.pow(Math.max(0, Math.min(1, c)), 1 / GAMMA);
  }

  function lightenHex(hex, factor = 0.22) {
    const [r, g, b] = hexToRgb(hex);
    return rgbToHex(
      r + (1 - r) * factor,
      g + (1 - g) * factor,
      b + (1 - b) * factor
    );
  }

  /**
   * Linear-space interpolation between two hex colors
   */
  function lerpHex(hexA, hexB, t) {
    const k = Math.max(0, Math.min(1, t));
    const a = hexToRgb(hexA).map(srgbToLinear);
    const b = hexToRgb(hexB).map(srgbToLinear);
    return rgbToHex(
      linearToSrgb(a[0] + (b[0] - a[0]) * k),
      linearToSrgb(a[1] + (b[1] - a[1]) * k),
      linearToSrgb(a[2] + (b[2] - a[2]) * k)
    );
  }

  /**
   * Physically mix an array of liquid entries:
   * entries: [{ color: '#hex', amount: number, milkiness: 0..1, tintStrength: number }]
   * Returns { hex, topHex }
   */
  function mixColors(entries) {
    if (!entries || entries.length === 0) return { hex: '#ffffff', topHex: '#ffffff' };
    if (entries.length === 1) {
      return { hex: entries[0].color, topHex: lightenHex(entries[0].color, 0.2) };
    }

    let totalVol = 0;
    let totalOpticalWeight = 0;
    let milkWeighted = 0;

    const prepared = entries.map((e) => {
      const vol = Math.max(0.0001, e.amount || 0.0001);
      const tint = e.tintStrength ?? 1.0;
      const milk = e.milkiness ?? 0.1;
      const lin = hexToRgb(e.color).map(srgbToLinear);
      totalVol += vol;
      totalOpticalWeight += vol * tint;
      milkWeighted += vol * milk;
      return { lin, vol, weight: vol * tint };
    });

    // Combined milkiness determines scattering vs Beer-Lambert absorption
    const m = Math.min(0.76, milkWeighted / totalVol);

    const absorb = [1, 1, 1];
    const scatter = [0, 0, 0];

    for (const p of prepared) {
      const w = p.weight / totalOpticalWeight;
      for (let ch = 0; ch < 3; ch++) {
        // Beer-Lambert subtractive transmittance
        absorb[ch] *= Math.pow(Math.max(EPS, p.lin[ch]), w);
        // Emulsion additive scattering
        scatter[ch] += p.lin[ch] * w;
      }
    }

    const outLin = [0, 0, 0];
    for (let ch = 0; ch < 3; ch++) {
      outLin[ch] = (1 - m) * absorb[ch] + m * scatter[ch];
    }

    const hex = rgbToHex(
      linearToSrgb(outLin[0]),
      linearToSrgb(outLin[1]),
      linearToSrgb(outLin[2])
    );
    return { hex, topHex: lightenHex(hex, 0.22) };
  }

  /**
   * Density check: can topLiq float cleanly above bottomLiq without spontaneous mixing?
   * Only when bottom liquid is noticeably denser than top liquid (e.g. Milk under Coffee/Matcha).
   */
  function canStayLayered(bottomLiq, topLiq) {
    if (!bottomLiq || !topLiq) return true;
    const dBot = bottomLiq.density ?? 1.01;
    const dTop = topLiq.density ?? 1.01;
    return (dBot - dTop) >= 0.025;
  }

  return {
    mixColors,
    lerpHex,
    lightenHex,
    canStayLayered
  };
})();
