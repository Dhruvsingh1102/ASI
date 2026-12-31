"use client";

import { useEffect, useRef } from "react";

/**
 * High-craft hero canvas:
 * - Clean, silky Polsia silver-grey paper backdrop with ultra-fine 1:1 stipple grain
 *   (bright luminous off-white behind the left headline for effortless readability).
 * - Sculpted 3D-folded colorful stipple ribbon waves (crimson -> magenta -> violet -> cyan)
 *   entering boldly from the right side and smoothly desaturating/dissolving into neutral grey.
 */
export default function ParticleWave() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // 1:1 ultra-fine stipple grain tile (never chunky or pixelated!)
    const tileSz = 256;
    const grainTile = document.createElement("canvas");
    grainTile.width = tileSz;
    grainTile.height = tileSz;
    const gCtx = grainTile.getContext("2d");
    if (gCtx) {
      const img = gCtx.createImageData(tileSz, tileSz);
      const d = img.data;
      let seed = 4242;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < d.length; i += 4) {
        const r = rand();
        if (r < 0.34) {
          d[i] = 40;
          d[i + 1] = 40;
          d[i + 2] = 44;
          d[i + 3] = Math.floor(14 + rand() * 34); // silky delicate monochrome stipple
        } else if (r > 0.78) {
          d[i] = 255;
          d[i + 1] = 255;
          d[i + 2] = 255;
          d[i + 3] = Math.floor(18 + rand() * 30);
        } else {
          d[i + 3] = 0;
        }
      }
      gCtx.putImageData(img, 0, 0);
    }

    // 4 layered sculptural ribbon sheets (Matters.AI undulating 3D topography)
    const layers = [
      { rows: 16, cols: 120, yOff: -0.18, amp: 52, freq: 4.4, speed: 0.75, phase: 0.0, hueBase: 0 },   // crimson / rose
      { rows: 18, cols: 130, yOff: -0.02, amp: 60, freq: 5.1, speed: -0.6, phase: 1.7, hueBase: 1 },  // magenta / violet
      { rows: 18, cols: 132, yOff: 0.14,  amp: 56, freq: 4.8, speed: 0.85, phase: 3.1, hueBase: 2 },  // electric cyan / teal
      { rows: 12, cols: 95,  yOff: 0.28,  amp: 36, freq: 3.9, speed: -0.5, phase: 4.5, hueBase: 1.5 }, // deep slate-blue mist
    ];

    const layerParticles = layers.map((L, li) => {
      const arr = new Float32Array(L.rows * L.cols * 2);
      for (let i = 0; i < arr.length; i += 2) {
        const s1 = Math.sin((i + li * 997) * 12.9898) * 43758.5453;
        const s2 = Math.sin((i + li * 571) * 78.233) * 24634.6345;
        arr[i] = s1 - Math.floor(s1);
        arr[i + 1] = s2 - Math.floor(s2);
      }
      return arr;
    });

    let grainPattern: CanvasPattern | null = null;

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(320, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      grainPattern = ctx.createPattern(grainTile, "repeat");
    }

    resize();
    window.addEventListener("resize", resize);

    const start = performance.now();

    function draw(now: number) {
      if (!ctx) return;
      const t = (now - start) * 0.00095;

      // 1. Clean Polsia paper gradient (bright luminous left, smooth silver-grey right)
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0.0, "#f5f5f4");
      bgGrad.addColorStop(0.36, "#ebebea");
      bgGrad.addColorStop(0.72, "#dededf");
      bgGrad.addColorStop(1.0, "#d4d4d8");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Soft top-left paper spotlight
      const spot = ctx.createRadialGradient(width * 0.14, height * 0.22, 10, width * 0.18, height * 0.28, width * 0.5);
      spot.addColorStop(0, "rgba(255, 255, 255, 0.85)");
      spot.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, width, height);

      // Soft delicate atmospheric glow strictly on the right behind the wave source
      const g1 = ctx.createRadialGradient(width * 0.96, height * 0.26, 20, width * 0.86, height * 0.30, width * 0.42);
      g1.addColorStop(0, "rgba(225, 29, 72, 0.18)");
      g1.addColorStop(1, "rgba(225, 29, 72, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(width * 0.94, height * 0.68, 20, width * 0.84, height * 0.66, width * 0.42);
      g2.addColorStop(0, "rgba(6, 182, 212, 0.20)");
      g2.addColorStop(1, "rgba(6, 182, 212, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // 2. Crisp 3D-folded colorful stipple ribbon waves coming from RIGHT -> dissolving into GREY left
      const waveLeft = width * 0.24;
      const waveSpan = width * 0.82;

      layers.forEach((L, li) => {
        const randData = layerParticles[li];
        for (let r = 0; r < L.rows; r++) {
          const rn = r / (L.rows - 1);
          const ribbonSpread = Math.sin(rn * Math.PI); // dense bright ridge center

          for (let c = 0; c < L.cols; c++) {
            const cn = c / (L.cols - 1); // 0 = grey dissolve edge (left), 1 = colorful source (right)
            const pIdx = (r * L.cols + c) * 2;
            const s1 = randData[pIdx];
            const s2 = randData[pIdx + 1];

            // Taper waves smoothly into grey dust left-of-center
            const fadeIn = Math.pow(Math.min(1, cn / 0.44), 1.55);
            if (s1 > 0.24 + fadeIn * 0.76) continue;

            // Undulating folded topographic silk shape
            const primaryWave = Math.sin(cn * L.freq - t * L.speed + L.phase + rn * 1.45) * L.amp * (0.45 + 0.65 * cn);
            const crossFold = Math.cos(cn * 9.2 + t * 0.55 - rn * 3.8 + L.phase) * 18 * (0.4 + 0.6 * cn);
            const ribbonThickness = (rn - 0.5) * (66 + 46 * Math.sin(cn * 3.5 + t * 0.4 + L.phase));

            const scatterX = (s1 - 0.5) * (24 * (1 - cn) + 4);
            const scatterY = (s2 - 0.5) * (26 * (1 - cn) + 4);

            const x = waveLeft + cn * waveSpan + scatterX;
            const y = height * (0.50 + L.yOff) + primaryWave + crossFold + ribbonThickness + scatterY;

            // Smooth vibrant colors on right -> desaturating gracefully into Polsia neutral grey (#9CA3AF) on left
            let cr: number, cg: number, cb: number;
            if (L.hueBase < 0.5) {
              // Crimson -> Coral Rose
              cr = 222 - rn * 30;
              cg = 24 + rn * 48;
              cb = 68 + rn * 58;
            } else if (L.hueBase < 1.3) {
              // Violet -> Magenta
              cr = 148 - rn * 66;
              cg = 36 + rn * 50;
              cb = 176 + rn * 48;
            } else if (L.hueBase < 1.8) {
              // Deep Indigo -> Steel Blue
              cr = 64 - rn * 28;
              cg = 86 + rn * 74;
              cb = 204;
            } else {
              // Electric Cyan -> Teal
              cr = 6 + rn * 28;
              cg = 148 + rn * 58;
              cb = 188 + rn * 38;
            }

            // Key transition: colorful on right edge -> dissolves completely into neutral Polsia grey toward left!
            const colorMix = Math.pow(Math.min(1, Math.max(0, (cn - 0.14) / 0.58)), 1.15);
            const greyTone = 132 + s2 * 38;
            const fr = Math.round(greyTone * (1 - colorMix) + cr * colorMix);
            const fg = Math.round(greyTone * (1 - colorMix) + cg * colorMix);
            const fb = Math.round((greyTone + 4) * (1 - colorMix) + cb * colorMix);

            // Crests catch light, troughs read deeper & richer
            const alpha = Math.min(0.95, fadeIn * (0.34 + 0.66 * ribbonSpread) * (0.48 + s1 * 0.52));
            if (alpha < 0.06) continue;
            const rad = 0.85 + s2 * (0.85 + cn * 1.15);

            ctx.fillStyle = `rgba(${fr},${fg},${fb},${alpha.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(x, y, rad, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });

      // 3. Overlay silky 1:1 Polsia paper stipple grain across the whole canvas
      if (grainPattern) {
        ctx.fillStyle = grainPattern;
        ctx.fillRect(0, 0, width, height);
      }

      rafId = requestAnimationFrame(draw);
    }

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: "block",
        pointerEvents: "none",
      }}
      aria-hidden="true"
    />
  );
}
