// SECOND LOOK — scene backdrops and panel rendering. Both panels share the
// exact same backdrop (the forger only redraws objects), drawn procedurally
// per theme: sky, far silhouette, ground texture, and small set dressing.

import { drawObject } from './render-objects.js';
import { rng } from './mutations.js';

export const VIEW_W = 1280, VIEW_H = 720;
export const PANEL_W = 600, PANEL_H = 520;
export const PANEL_L = { x: 24, y: 104 };
export const PANEL_R = { x: 656, y: 104 };

const INDOOR = new Set(['lighthouse', 'bakery', 'library', 'clockshop']);

function skyAndGround(ctx, scene, t) {
  const { pal, theme } = scene;
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, pal.sky[0]); g.addColorStop(0.62, pal.sky[1]); g.addColorStop(0.63, pal.ground);
  g.addColorStop(1, pal.ground2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  const r = rng(theme.length * 977 + 41); // same dressing in both panels
  if (INDOOR.has(theme)) {
    // wall panels, shelf lines, plank floor
    ctx.fillStyle = pal.far; ctx.globalAlpha = 0.35;
    for (let x = 0; x < PANEL_W; x += 75) ctx.fillRect(x, 0, 3, 330);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(60,40,25,0.55)';
    for (const y of [168, 292, 416]) ctx.fillRect(14, y, PANEL_W - 28, 9);
    ctx.strokeStyle = 'rgba(40,26,16,0.35)'; ctx.lineWidth = 3;
    for (let x = -80; x < PANEL_W; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, PANEL_H); ctx.lineTo(x + 120, 330); ctx.stroke();
    }
    // arched window glow, top centre
    ctx.fillStyle = 'rgba(255,244,200,0.38)';
    ctx.beginPath(); ctx.roundRect(258, 12, 84, 104, 42); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,25,0.45)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(300, 12); ctx.lineTo(300, 116); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(258, 64); ctx.lineTo(342, 64); ctx.stroke();
    return;
  }

  const night = theme === 'market' || theme === 'observatory';
  // sun or moon
  ctx.fillStyle = night ? '#f4ecd8' : '#fff3b0';
  ctx.beginPath(); ctx.arc(theme === 'tidepools' ? 110 : 512, 66, night ? 26 : 34, 0, Math.PI * 2); ctx.fill();
  if (night) { ctx.fillStyle = pal.sky[0]; ctx.beginPath(); ctx.arc(524, 56, 22, 0, Math.PI * 2); ctx.fill(); }
  // stars / clouds
  for (let i = 0; i < 46; i++) {
    const x = r() * PANEL_W, y = r() * 190;
    if (night) { ctx.fillStyle = `rgba(255,248,220,${0.35 + r() * 0.6})`; ctx.fillRect(x, y, 3, 3); }
    else if (i < 7) {
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (const [dx, dy, rad] of [[0, 0, 22], [24, 4, 17], [-24, 5, 16]]) {
        ctx.beginPath(); ctx.arc(x + dx, y * 0.7 + dy, rad, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // far silhouette: rooftops / hills / headland
  ctx.fillStyle = pal.far;
  ctx.beginPath(); ctx.moveTo(0, 330);
  for (let x = 0; x <= PANEL_W; x += 60) ctx.lineTo(x, 268 + Math.sin(x * 0.021 + theme.length) * 34 + r() * 14);
  ctx.lineTo(PANEL_W, 330); ctx.closePath(); ctx.fill();
  if (theme === 'festival' || theme === 'market') { // lit windows in the far row
    ctx.fillStyle = 'rgba(255,233,163,0.9)';
    for (let i = 0; i < 26; i++) ctx.fillRect(18 + r() * 560, 262 + r() * 52, 9, 12);
  }
  // ground texture: waves, cobbles, grass, rails, deck planks
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  if (theme === 'harbour' || theme === 'tidepools') {
    for (let i = 0; i < 30; i++) {
      const x = (r() * PANEL_W + t * 14) % PANEL_W, y = 348 + r() * 155;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 16, y - 7, x + 34, y); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(90,64,44,0.9)'; ctx.fillRect(0, 428, PANEL_W, 16); // pier
    ctx.fillStyle = 'rgba(60,40,26,0.9)';
    for (let x = 22; x < PANEL_W; x += 92) ctx.fillRect(x, 428, 12, 66);
  } else if (theme === 'boatdeck') {
    ctx.strokeStyle = 'rgba(60,40,24,0.5)';
    for (let y = 344; y < PANEL_H; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke(); }
    ctx.fillStyle = '#5e4630'; ctx.fillRect(294, 30, 12, 320); // mast
    ctx.strokeStyle = 'rgba(38,48,61,0.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(300, 34); ctx.lineTo(26, 330); ctx.moveTo(300, 34); ctx.lineTo(574, 330); ctx.stroke();
  } else if (theme === 'station') {
    ctx.fillStyle = 'rgba(38,48,61,0.85)';
    ctx.fillRect(0, 392, PANEL_W, 7); ctx.fillRect(0, 414, PANEL_W, 7);
    for (let x = 8; x < PANEL_W; x += 46) ctx.fillRect(x, 388, 22, 36);
  } else if (theme === 'greenhouse') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4;
    for (let x = 0; x <= PANEL_W; x += 100) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 60, 330); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(36,72,36,0.5)';
    for (let i = 0; i < 60; i++) {
      const x = r() * PANEL_W, y = 400 + r() * 110;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4, y - 14); ctx.stroke();
    }
  } else { // cobbled street
    ctx.strokeStyle = 'rgba(20,16,40,0.28)';
    for (let y = 356; y < PANEL_H; y += 38)
      for (let x = (y % 76 === 0 ? 0 : 34); x < PANEL_W; x += 68) {
        ctx.beginPath(); ctx.ellipse(x + 30, y, 30, 15, 0, 0, Math.PI * 2); ctx.stroke();
      }
  }
  if (theme === 'festival') { // bunting strings
    for (const [y0, sag] of [[26, 44], [64, 38]]) {
      ctx.strokeStyle = 'rgba(51,40,77,0.8)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, y0); ctx.quadraticCurveTo(300, y0 + sag * 2, 600, y0); ctx.stroke();
      const cols = ['#e4572e', '#f6d743', '#2a9d8f', '#ef476f', '#4361ee'];
      for (let i = 0; i < 15; i++) {
        const u = (i + 0.5) / 15, x = u * 600, y = y0 + sag * 2 * 2 * u * (1 - u);
        ctx.fillStyle = cols[i % 5];
        ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 24); ctx.closePath(); ctx.fill();
      }
    }
  }
}

// Draw one panel (backdrop + objects) with its top-left at the current origin.
export function drawScene(ctx, scene, objects, t = 0) {
  ctx.save();
  ctx.beginPath(); ctx.roundRect(0, 0, PANEL_W, PANEL_H, 14); ctx.clip();
  skyAndGround(ctx, scene, t);
  const sorted = [...objects].sort((a, b) => a.y - b.y);
  for (const o of sorted) drawObject(ctx, o, t);
  ctx.restore();
}
