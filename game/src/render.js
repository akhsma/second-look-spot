// SECOND LOOK — scene backdrops and panel rendering. Both panels share the
// exact same backdrop (the forger only redraws objects), drawn procedurally
// per theme: sky, far silhouette, ground texture, and dense set dressing —
// string lights, shelf clutter, foam, foliage, skate marks, pinned sketches.
// Decoration is seeded by scene id, so it is pixel-identical in both panels
// and can never be a difference; it sits behind the objects (plus a thin
// foreground strip along the bottom edge) so it never hides one.

import { drawObject } from './render-objects.js';
import { rng } from './mutations.js';

export const VIEW_W = 1280, VIEW_H = 720;
export const PANEL_W = 600, PANEL_H = 520;
export const PANEL_L = { x: 24, y: 104 };
export const PANEL_R = { x: 656, y: 104 };

const INDOOR = new Set(['lighthouse', 'bakery', 'library', 'clockshop', 'toyshop', 'studio']);
const NIGHT = new Set(['market', 'observatory']);
const BUNTING = ['#e4572e', '#f6d743', '#2a9d8f', '#ef476f', '#4361ee', '#f2a03d'];

const seedOf = (str) => [...str].reduce((a, ch) => (a * 31 + ch.codePointAt(0)) >>> 0, 7);

function stringLights(ctx, r, rows, bulbs = true) {
  for (const [y0, sag] of rows) {
    ctx.strokeStyle = 'rgba(30,22,48,0.75)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-6, y0); ctx.quadraticCurveTo(300, y0 + sag * 2, 606, y0); ctx.stroke();
    const n = 17;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, x = u * 600, y = y0 + sag * 4 * u * (1 - u);
      if (bulbs) {
        ctx.fillStyle = 'rgba(255,233,163,0.35)';
        ctx.beginPath(); ctx.arc(x, y + 9, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = BUNTING[(i + Math.floor(r() * 3)) % BUNTING.length];
        ctx.beginPath(); ctx.arc(x, y + 9, 5.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = BUNTING[i % BUNTING.length];
        ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 25);
        ctx.closePath(); ctx.fill();
      }
    }
  }
}

function indoor(ctx, scene, r) {
  const { pal, theme } = scene;
  ctx.strokeStyle = 'rgba(90,60,35,0.13)'; ctx.lineWidth = 2;
  for (let x = -PANEL_H; x < PANEL_W; x += 46) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 330, 330); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 330, 0); ctx.lineTo(x, 330); ctx.stroke();
  }
  ctx.fillStyle = pal.far; ctx.globalAlpha = 0.4;
  for (let x = 0; x < PANEL_W; x += 75) ctx.fillRect(x, 0, 3, 330);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(60,40,25,0.35)'; ctx.fillRect(0, 322, PANEL_W, 8);
  for (const y of [168, 292, 416]) {
    ctx.fillStyle = 'rgba(70,45,28,0.28)';
    let x = 18 + r() * 20;
    while (x < PANEL_W - 40) {
      const w = 12 + r() * 22, h = 26 + r() * 34;
      if (r() < 0.3) { ctx.beginPath(); ctx.arc(x + w / 2, y - h / 2, w / 2, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(x, y - h, w, h);
      x += w + 14 + r() * 30;
    }
    ctx.fillStyle = 'rgba(60,40,25,0.6)'; ctx.fillRect(14, y, PANEL_W - 28, 9);
  }
  ctx.strokeStyle = 'rgba(40,26,16,0.4)'; ctx.lineWidth = 3;
  for (let x = -80; x < PANEL_W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, PANEL_H); ctx.lineTo(x + 120, 330); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(40,26,16,0.22)'; ctx.lineWidth = 2;
  for (const y of [372, 416, 462]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke(); }
  ctx.fillStyle = theme === 'studio' ? 'rgba(123,44,191,0.3)' : 'rgba(228,87,46,0.26)';
  ctx.beginPath(); ctx.ellipse(300, 486, 230, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,248,236,0.4)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(300, 486, 196, 22, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,244,200,0.4)';
  ctx.beginPath(); ctx.roundRect(258, 12, 84, 104, 42); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,25,0.5)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(300, 12); ctx.lineTo(300, 116); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(258, 64); ctx.lineTo(342, 64); ctx.stroke();
  for (const fx of [34, 500]) {
    ctx.fillStyle = 'rgba(255,248,236,0.75)'; ctx.fillRect(fx, 26, 66, 52);
    ctx.strokeStyle = 'rgba(60,40,25,0.65)'; ctx.lineWidth = 5; ctx.strokeRect(fx, 26, 66, 52);
    ctx.fillStyle = 'rgba(242,160,61,0.8)';
    ctx.beginPath(); ctx.arc(fx + 20, 44, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(42,157,143,0.75)';
    ctx.beginPath(); ctx.moveTo(fx + 4, 74); ctx.lineTo(fx + 30, 50); ctx.lineTo(fx + 48, 66);
    ctx.lineTo(fx + 60, 56); ctx.lineTo(fx + 62, 74); ctx.closePath(); ctx.fill();
  }
  if (theme === 'toyshop' || theme === 'bakery') stringLights(ctx, r, [[8, 30]], false);
  if (theme === 'studio') {
    for (let i = 0; i < 9; i++) {
      const x = 26 + r() * 548, y = 120 + r() * 170;
      ctx.save(); ctx.translate(x, y); ctx.rotate((r() - 0.5) * 0.24);
      ctx.fillStyle = 'rgba(255,252,244,0.82)'; ctx.fillRect(-19, -14, 38, 28);
      ctx.strokeStyle = 'rgba(70,50,35,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-13, 8); ctx.lineTo(-3, -6); ctx.lineTo(6, 4); ctx.lineTo(13, -4); ctx.stroke();
      ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(0, -14, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = BUNTING[i % BUNTING.length] + '55';
      ctx.beginPath(); ctx.arc(r() * PANEL_W, 428 + r() * 84, 2 + r() * 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (theme === 'library') {
    ctx.strokeStyle = 'rgba(60,40,25,0.55)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(540, 330); ctx.lineTo(576, 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(574, 330); ctx.lineTo(600, 90); ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const y = 300 - i * 46;
      ctx.beginPath(); ctx.moveTo(544 + i * 5, y); ctx.lineTo(578 + i * 4, y - 8); ctx.stroke();
    }
  }
}

function outdoor(ctx, scene, r, t) {
  const { pal, theme } = scene;
  const night = NIGHT.has(theme);
  const sx = theme === 'tidepools' ? 110 : 512, sy = 66;
  ctx.fillStyle = night ? 'rgba(244,236,216,0.18)' : 'rgba(255,243,176,0.35)';
  ctx.beginPath(); ctx.arc(sx, sy, night ? 44 : 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = night ? '#f4ecd8' : '#fff3b0';
  ctx.beginPath(); ctx.arc(sx, sy, night ? 26 : 34, 0, Math.PI * 2); ctx.fill();
  if (night) { ctx.fillStyle = pal.sky[0]; ctx.beginPath(); ctx.arc(sx + 12, sy - 10, 22, 0, Math.PI * 2); ctx.fill(); }
  for (let i = 0; i < (night ? 130 : 30); i++) {
    const x = r() * PANEL_W, y = r() * 210;
    if (night) {
      ctx.fillStyle = `rgba(255,248,220,${0.3 + r() * 0.65})`;
      const s = r() < 0.12 ? 4.5 : 2.6;
      ctx.fillRect(x, y, s, s);
    } else if (i < 11) {
      ctx.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.35})`;
      for (const [dx, dy, rad] of [[0, 0, 24], [27, 5, 18], [-27, 6, 17], [8, -9, 16]]) {
        ctx.beginPath(); ctx.arc(x + dx, y * 0.62 + dy, rad, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  if (theme === 'observatory') {
    for (let i = 0; i < 90; i++) {
      const u = r(), x = u * PANEL_W, y = 26 + u * 150 + (r() - 0.5) * 46;
      ctx.fillStyle = `rgba(210,222,255,${0.25 + r() * 0.5})`;
      ctx.beginPath(); ctx.arc(x, y, 1.4 + r() * 1.8, 0, Math.PI * 2); ctx.fill();
    }
    const pts = [[70, 60], [130, 96], [205, 78], [262, 122], [330, 96]];
    ctx.strokeStyle = 'rgba(246,215,67,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    ctx.setLineDash([]);
    for (const [x, y] of pts) { ctx.fillStyle = '#f6d743'; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
  }
  if (!night) {
    ctx.strokeStyle = 'rgba(38,48,61,0.5)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x = 40 + r() * 520, y = 36 + r() * 120, w = 7 + r() * 6;
      ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w / 2, y - w * 0.7, x, y);
      ctx.quadraticCurveTo(x + w / 2, y - w * 0.7, x + w, y); ctx.stroke();
    }
  }
  ctx.fillStyle = pal.far; ctx.globalAlpha = 0.45;
  ctx.beginPath(); ctx.moveTo(0, 330);
  for (let x = 0; x <= PANEL_W; x += 50) ctx.lineTo(x, 232 + Math.sin(x * 0.013 + theme.length * 2) * 30 + r() * 12);
  ctx.lineTo(PANEL_W, 330); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(0, 330);
  for (let x = 0; x <= PANEL_W; x += 60) ctx.lineTo(x, 268 + Math.sin(x * 0.021 + theme.length) * 34 + r() * 14);
  ctx.lineTo(PANEL_W, 330); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 14; i++) {
    const x = 14 + r() * 560, y = 282 + r() * 34;
    ctx.fillStyle = 'rgba(20,18,36,0.35)';
    if (r() < 0.5) {
      ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x + 11, y); ctx.lineTo(x - 11, y); ctx.closePath(); ctx.fill();
      ctx.fillRect(x - 2.5, y, 5, 9);
    } else {
      ctx.fillRect(x - 13, y - 16, 26, 18);
      ctx.beginPath(); ctx.moveTo(x - 16, y - 16); ctx.lineTo(x, y - 30); ctx.lineTo(x + 16, y - 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,233,163,0.85)'; ctx.fillRect(x - 4, y - 11, 7, 8);
    }
  }
  if (theme === 'festival') { // ferris wheel silhouette behind the stalls
    ctx.strokeStyle = 'rgba(90,50,90,0.4)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(300, 238, 118, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      ctx.beginPath(); ctx.moveTo(300, 238);
      ctx.lineTo(300 + Math.cos(a) * 118, 238 + Math.sin(a) * 118); ctx.stroke();
      ctx.fillStyle = BUNTING[i % BUNTING.length] + '99';
      ctx.beginPath(); ctx.arc(300 + Math.cos(a) * 118, 238 + Math.sin(a) * 118, 13, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(90,50,90,0.5)'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(300, 238); ctx.lineTo(238, 360); ctx.moveTo(300, 238); ctx.lineTo(362, 360); ctx.stroke();
  }
  if (theme === 'festival' || theme === 'market') {
    ctx.fillStyle = 'rgba(255,233,163,0.9)';
    for (let i = 0; i < 34; i++) ctx.fillRect(18 + r() * 560, 262 + r() * 52, 9, 12);
    stringLights(ctx, r, theme === 'festival' ? [[24, 46], [66, 38]] : [[16, 40], [54, 34]],
      theme === 'market');
  }
  groundTexture(ctx, scene, r, t);
}

function groundTexture(ctx, scene, r, t) {
  const { theme } = scene;
  ctx.lineCap = 'round';
  if (theme === 'harbour' || theme === 'tidepools') {
    for (let i = 0; i < 5; i++) {
      const x = 50 + r() * 500, y = 338 + r() * 22, s = 12 + r() * 12;
      ctx.fillStyle = 'rgba(255,248,236,0.75)';
      ctx.beginPath(); ctx.moveTo(x, y - s * 1.7); ctx.lineTo(x, y); ctx.lineTo(x + s, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(38,48,61,0.7)'; ctx.fillRect(x - s * 0.7, y, s * 1.9, 4);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3;
    for (let i = 0; i < 74; i++) {
      const x = (r() * PANEL_W + t * 14) % PANEL_W, y = 344 + r() * 162, w = 18 + r() * 26;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 8, x + w, y); ctx.stroke();
    }
    if (theme === 'tidepools') {
      for (let i = 0; i < 8; i++) {
        const x = 46 + r() * 508, y = 392 + r() * 104;
        ctx.fillStyle = 'rgba(160,216,234,0.5)';
        ctx.beginPath(); ctx.ellipse(x, y, 34 + r() * 30, 11 + r() * 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,248,236,0.65)'; ctx.lineWidth = 2.5; ctx.stroke();
      }
      ctx.fillStyle = 'rgba(70,58,66,0.55)';
      for (let i = 0; i < 16; i++) {
        ctx.beginPath(); ctx.ellipse(r() * PANEL_W, 368 + r() * 140, 10 + r() * 20, 6 + r() * 8, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(90,64,44,0.92)'; ctx.fillRect(0, 428, PANEL_W, 16);
    ctx.strokeStyle = 'rgba(50,34,20,0.6)'; ctx.lineWidth = 2;
    for (let x = 0; x < PANEL_W; x += 42) { ctx.beginPath(); ctx.moveTo(x, 428); ctx.lineTo(x, 444); ctx.stroke(); }
    ctx.fillStyle = 'rgba(60,40,26,0.92)';
    for (let x = 22; x < PANEL_W; x += 92) ctx.fillRect(x, 428, 12, 66);
    ctx.strokeStyle = 'rgba(240,225,190,0.8)'; ctx.lineWidth = 3;
    for (let x = 28; x < PANEL_W; x += 92) {
      ctx.beginPath(); ctx.moveTo(x, 436); ctx.quadraticCurveTo(x + 46, 456, x + 92, 436); ctx.stroke();
    }
  } else if (theme === 'boatdeck') {
    ctx.fillStyle = 'rgba(70,130,165,0.85)'; ctx.fillRect(0, 300, PANEL_W, 34);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 22; i++) {
      const x = (r() * PANEL_W + t * 10) % PANEL_W, y = 306 + r() * 24;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 12, y - 5, x + 24, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(60,40,24,0.55)'; ctx.lineWidth = 3;
    for (let y = 344; y < PANEL_H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke(); }
    for (let x = 26; x < PANEL_W; x += 74) for (let y = 358; y < PANEL_H; y += 30) {
      ctx.fillStyle = 'rgba(40,28,16,0.7)'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(222,200,160,0.85)'; ctx.lineWidth = 4;
    for (const [x, y] of [[96, 384], [504, 396], [300, 492]]) {
      for (const rad of [20, 13, 7]) { ctx.beginPath(); ctx.ellipse(x, y, rad, rad * 0.55, 0, 0, Math.PI * 2); ctx.stroke(); }
    }
    ctx.fillStyle = '#5e4630'; ctx.fillRect(294, 30, 12, 320);
    ctx.strokeStyle = 'rgba(38,48,61,0.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(300, 34); ctx.lineTo(26, 330); ctx.moveTo(300, 34); ctx.lineTo(574, 330); ctx.stroke();
    stringLights(ctx, r, [[120, 30]], false);
  } else if (theme === 'station') {
    ctx.fillStyle = 'rgba(240,200,60,0.85)'; ctx.fillRect(0, 372, PANEL_W, 8);
    ctx.fillStyle = 'rgba(38,48,61,0.9)';
    ctx.fillRect(0, 402, PANEL_W, 7); ctx.fillRect(0, 426, PANEL_W, 7);
    for (let x = 8; x < PANEL_W; x += 46) ctx.fillRect(x, 398, 22, 38);
    ctx.strokeStyle = 'rgba(20,28,38,0.3)'; ctx.lineWidth = 2.5;
    for (let x = 0; x < PANEL_W; x += 76) { ctx.beginPath(); ctx.moveTo(x, 330); ctx.lineTo(x - 26, 372); ctx.stroke(); }
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.16})`;
      ctx.beginPath(); ctx.arc(60 + r() * 480, 150 + r() * 90, 14 + r() * 26, 0, Math.PI * 2); ctx.fill();
    }
  } else if (theme === 'greenhouse' || theme === 'orchard') {
    if (theme === 'greenhouse') {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4;
      for (let x = 0; x <= PANEL_W; x += 100) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 60, 330); ctx.stroke(); }
      for (const y of [84, 168, 252]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y - 30); ctx.stroke(); }
      for (let i = 0; i < 12; i++) {
        const x = 24 + r() * 552, len = 44 + r() * 80;
        ctx.strokeStyle = 'rgba(58,110,52,0.75)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + 10, len / 2, x - 4, len); ctx.stroke();
        ctx.fillStyle = 'rgba(90,160,80,0.85)';
        for (let j = 1; j <= 4; j++) {
          ctx.beginPath(); ctx.ellipse(x + (j % 2 ? 8 : -8), (len / 5) * j, 9, 5, j, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else {
      ctx.fillStyle = 'rgba(110,78,48,0.8)';
      ctx.fillRect(0, 300, PANEL_W, 7); ctx.fillRect(0, 326, PANEL_W, 7);
      for (let x = 18; x < PANEL_W; x += 68) ctx.fillRect(x, 288, 9, 58);
      for (let i = 0; i < 46; i++) {
        ctx.fillStyle = i % 3 ? 'rgba(228,87,46,0.8)' : 'rgba(246,215,67,0.85)';
        ctx.beginPath(); ctx.arc(r() * PANEL_W, 356 + r() * 152, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(30,70,30,0.55)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 150; i++) {
      const x = r() * PANEL_W, y = 352 + r() * 160;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 13 - r() * 8);
      ctx.moveTo(x + 6, y); ctx.lineTo(x + 11, y - 10 - r() * 7); ctx.stroke();
    }
    for (let i = 0; i < 34; i++) {
      ctx.fillStyle = BUNTING[i % BUNTING.length] + 'cc';
      ctx.beginPath(); ctx.arc(r() * PANEL_W, 366 + r() * 140, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (theme === 'icerink') {
    ctx.strokeStyle = 'rgba(120,170,210,0.55)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 26; i++) {
      const x = r() * PANEL_W, y = 356 + r() * 148, rad = 26 + r() * 70;
      ctx.beginPath(); ctx.ellipse(x, y, rad, rad * 0.3, (r() - 0.5) * 0.6, r() * 3, r() * 3 + 2.2); ctx.stroke();
    }
    for (let i = 0; i < 110; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`;
      ctx.beginPath(); ctx.arc(r() * PANEL_W, r() * PANEL_H, 1.8 + r() * 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let x = -20; x < PANEL_W + 40; x += 74) {
      ctx.beginPath(); ctx.ellipse(x, 344, 52, 15, 0, Math.PI, Math.PI * 2); ctx.fill();
    }
    stringLights(ctx, r, [[18, 34]], true);
  } else {
    ctx.strokeStyle = theme === 'observatory' ? 'rgba(160,180,240,0.3)' : 'rgba(20,16,40,0.3)';
    ctx.lineWidth = 2.5;
    for (let y = 356; y < PANEL_H; y += 36)
      for (let x = (y % 72 === 0 ? 0 : 32); x < PANEL_W; x += 64) {
        ctx.beginPath(); ctx.ellipse(x + 30, y, 29, 14, 0, 0, Math.PI * 2); ctx.stroke();
      }
    if (theme === 'observatory') {
      ctx.strokeStyle = 'rgba(246,215,67,0.5)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(300, 472, 210, 36, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(300, 472, 140, 23, 0, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = 'rgba(246,215,67,0.75)';
        ctx.beginPath(); ctx.arc(110 + r() * 380, 448 + r() * 46, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (theme === 'festival') {
      for (let i = 0; i < 90; i++) {
        ctx.save(); ctx.translate(r() * PANEL_W, 346 + r() * 164); ctx.rotate(r() * 3);
        ctx.fillStyle = BUNTING[i % BUNTING.length] + 'bb'; ctx.fillRect(-5, -2, 10, 4);
        ctx.restore();
      }
    }
    if (theme === 'market') {
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = 'rgba(255,205,110,0.13)';
        ctx.beginPath(); ctx.ellipse(40 + r() * 520, 380 + r() * 120, 62, 17, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

// Thin foreground strip along the bottom edge, drawn over object bases for
// depth. Identical in both panels; never reaches an object's centre.
function foreground(ctx, scene, r) {
  const { theme } = scene;
  ctx.lineCap = 'round';
  if (INDOOR.has(theme)) {
    ctx.strokeStyle = 'rgba(255,240,210,0.5)'; ctx.lineWidth = 3;
    for (let x = 84; x < 520; x += 16) { ctx.beginPath(); ctx.moveTo(x, 512); ctx.lineTo(x - 4, 520); ctx.stroke(); }
    return;
  }
  if (theme === 'harbour' || theme === 'tidepools' || theme === 'boatdeck') {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 4;
    for (let x = -10; x < PANEL_W; x += 46) {
      ctx.beginPath(); ctx.arc(x + (r() * 10), 522, 24, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
  } else if (theme === 'icerink') {
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (let x = -16; x < PANEL_W + 32; x += 64) {
      ctx.beginPath(); ctx.ellipse(x, 526, 46, 17, 0, Math.PI, Math.PI * 2); ctx.fill();
    }
  } else if (theme === 'greenhouse' || theme === 'orchard') {
    ctx.strokeStyle = 'rgba(34,84,36,0.85)'; ctx.lineWidth = 3.5;
    for (let i = 0; i < 70; i++) {
      const x = r() * PANEL_W;
      ctx.beginPath(); ctx.moveTo(x, 520); ctx.quadraticCurveTo(x + 4, 504, x + 10 + r() * 8, 496 + r() * 8); ctx.stroke();
    }
  } else {
    for (let i = 0; i < 40; i++) {
      ctx.save(); ctx.translate(r() * PANEL_W, 502 + r() * 16); ctx.rotate(r() * 3);
      ctx.fillStyle = BUNTING[i % BUNTING.length] + '99'; ctx.fillRect(-6, -2.5, 12, 5);
      ctx.restore();
    }
  }
}

function skyAndGround(ctx, scene, t) {
  const { pal, theme } = scene;
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, pal.sky[0]); g.addColorStop(0.62, pal.sky[1]); g.addColorStop(0.63, pal.ground);
  g.addColorStop(1, pal.ground2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const r = rng(seedOf(scene.id) + theme.length * 977);
  if (INDOOR.has(theme)) indoor(ctx, scene, r);
  else outdoor(ctx, scene, r, t);
}

// Draw one panel (backdrop + objects) with its top-left at the current origin.
export function drawScene(ctx, scene, objects, t = 0) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(0, 0, PANEL_W, PANEL_H, 14); ctx.clip();
  skyAndGround(ctx, scene, t);
  const sorted = [...objects].sort((a, b) => a.y - b.y);
  for (const o of sorted) drawObject(ctx, o, t);
  foreground(ctx, scene, rng(seedOf(scene.id) ^ 0x5eed));
  ctx.restore();
}
