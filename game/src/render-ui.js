// SECOND LOOK — everything around the two panels: HUD (counter, timer bar,
// score, streak, witness clues), buttons, the 16-scene map with its mode bar
// (campaign / Blitz / Daily Forgery / Zen), the forger's dossier journal,
// pause/win/lose/ending screens, found markers, hint pulses and particles.
// Button rectangles are exported so input.js clicks exactly what is drawn.

import { SCENES, TOTAL_DIFFS } from './data-scenes.js';
import { ENDINGS, remaining, journalKnown } from './engine.js';
import { originalObjects, TRICK_FAMILIES, TRICKS, witnessClues } from './mutations.js';
import { drawScene, PANEL_L, PANEL_R, PANEL_W, PANEL_H, VIEW_W, VIEW_H } from './render.js';

export const INK = '#f4ecd8';
const BG = '#191426', PANEL = '#241b38', ACCENT = '#f2a03d', GOOD = '#7fb069', BAD = '#ef476f';

export function buttonsFor(screen) {
  if (screen === 'play' || screen === 'pause') return [
    { id: 'hint', x: 24, y: 640, w: 182, h: 56, label: 'HINT  (H)' },
    { id: 'lens', x: 218, y: 640, w: 208, h: 56, label: 'MAGNIFIER  (M)' },
    { id: 'pause', x: 438, y: 640, w: 160, h: 56, label: 'PAUSE  (P)' },
    { id: 'restart', x: 610, y: 640, w: 186, h: 56, label: 'RESTART  (R)' },
    { id: 'journal', x: 808, y: 640, w: 214, h: 56, label: 'DOSSIER  (J)' },
    { id: 'map', x: 1034, y: 640, w: 222, h: 56, label: 'MAP  (Esc)' },
  ];
  if (screen === 'journal') return [
    { id: 'back', x: 545, y: 652, w: 190, h: 54, label: '← BACK' },
  ];
  if (screen === 'blitzover') return [
    { id: 'blitz', x: 460, y: 500, w: 210, h: 60, label: 'BLITZ AGAIN' },
    { id: 'map', x: 690, y: 500, w: 170, h: 60, label: 'MAP' },
  ];
  if (screen === 'win') return [
    { id: 'next', x: 440, y: 540, w: 190, h: 60, label: 'NEXT NIGHT →' },
    { id: 'replay', x: 650, y: 540, w: 170, h: 60, label: 'REPLAY' },
    { id: 'map', x: 840, y: 540, w: 150, h: 60, label: 'MAP' },
  ];
  if (screen === 'lose') return [
    { id: 'replay', x: 480, y: 500, w: 190, h: 60, label: 'TRY AGAIN' },
    { id: 'map', x: 690, y: 500, w: 170, h: 60, label: 'MAP' },
  ];
  if (screen === 'ending') return [
    { id: 'map', x: 545, y: 540, w: 190, h: 60, label: 'THE MAP' },
  ];
  return [];
}

export function mapCardRect(i) {
  const col = i % 4, row = Math.floor(i / 4);
  return { x: 36 + col * 308, y: 150 + row * 128, w: 296, h: 118 };
}

// The mode bar above the scene cards. Campaign/Zen select a mode, then a
// scene card starts it; Blitz and Daily start at once; Dossier opens the
// trick journal. Rectangles are shared with input.js.
export function modeButtonRects() {
  return [
    { id: 'mode-campaign', x: 36, y: 90, w: 252, h: 50 },
    { id: 'mode-blitz', x: 300, y: 90, w: 252, h: 50 },
    { id: 'mode-daily', x: 564, y: 90, w: 252, h: 50 },
    { id: 'mode-zen', x: 828, y: 90, w: 196, h: 50 },
    { id: 'journal', x: 1036, y: 90, w: 208, h: 50 },
  ];
}

function text(ctx, str, x, y, size, colour = INK, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = colour; ctx.fillText(str, x, y);
}

function button(ctx, b, view, labelOverride) {
  const hover = view.mouse.x >= b.x && view.mouse.x <= b.x + b.w && view.mouse.y >= b.y && view.mouse.y <= b.y + b.h;
  const active = (b.id === 'lens' && view.lens) || (b.id === 'hint' && view.run?.hintStage > 0);
  ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 14);
  ctx.fillStyle = active ? ACCENT : hover ? '#3a2c58' : PANEL; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = active ? '#ffd9a0' : '#57457e'; ctx.stroke();
  text(ctx, labelOverride ?? b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 19,
    active ? '#2a1a08' : INK, 'center');
}

const thumbCache = new Map();
function thumbnail(scene) {
  if (!thumbCache.has(scene.id)) {
    const c = document.createElement('canvas');
    c.width = PANEL_W; c.height = PANEL_H;
    drawScene(c.getContext('2d'), scene, originalObjects(scene), 0);
    thumbCache.set(scene.id, c);
  }
  return thumbCache.get(scene.id);
}

export function drawMap(ctx, view) {
  ctx.fillStyle = BG; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'SECOND LOOK', 36, 40, 48, ACCENT);
  text(ctx, 'The forger redraws the harbour every night. Click every object that moved, vanished or changed — before the tide bell.',
    38, 74, 18, '#cfc4e8', 'left', 600);
  const stars = view.campaign.stars.reduce((a, b) => a + b, 0);
  text(ctx, `★ ${stars}/48    SCORE ${view.campaign.totalScore}    ${TOTAL_DIFFS} differences · 16 scenes · 4 modes`,
    1244, 40, 20, INK, 'right');
  // mode bar
  const dailyDone = view.campaign.daily?.date === view.today;
  const modeInfo = {
    'mode-campaign': ['CAMPAIGN', '16 nights · stars · 4 endings'],
    'mode-blitz': ['⚡ BLITZ 60s', view.campaign.blitzBest ? `best ${view.campaign.blitzBest} · 5 per scene` : 'scene after scene · 5 each'],
    'mode-daily': ['DAILY FORGERY', dailyDone ? `${view.today} · ✓ done` : `${view.today} · one forgery today`],
    'mode-zen': ['ZEN', 'no timer · no penalties'],
    journal: [`DOSSIER ${journalKnown(view.campaign)}/36`, 'tricks you have caught (J)'],
  };
  for (const b of modeButtonRects()) {
    const selected = (b.id === 'mode-campaign' && view.mode === 'campaign')
      || (b.id === 'mode-zen' && view.mode === 'zen');
    const hover = view.mouse.x >= b.x && view.mouse.x <= b.x + b.w
      && view.mouse.y >= b.y && view.mouse.y <= b.y + b.h;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 13);
    ctx.fillStyle = selected ? ACCENT : hover ? '#3a2c58' : PANEL; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = selected ? '#ffd9a0' : '#57457e'; ctx.stroke();
    const [label, sub] = modeInfo[b.id];
    text(ctx, label, b.x + b.w / 2, b.y + 17, 19, selected ? '#2a1a08' : INK, 'center');
    text(ctx, sub, b.x + b.w / 2, b.y + 37, 13.5, selected ? '#5a3a10' : '#b7a8dc', 'center', 600);
  }
  SCENES.forEach((scene, i) => {
    const r = mapCardRect(i);
    const locked = view.mode !== 'zen' && i >= view.campaign.unlocked;
    const hover = !locked && view.mouse.x >= r.x && view.mouse.x <= r.x + r.w
      && view.mouse.y >= r.y && view.mouse.y <= r.y + r.h;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 15); ctx.clip();
    // thumbnail fills the whole card; the label sits over its foot
    ctx.drawImage(thumbnail(scene), 0, 56, PANEL_W, 330, r.x, r.y, r.w, r.h);
    if (locked) { ctx.fillStyle = 'rgba(16,12,28,0.74)'; ctx.fillRect(r.x, r.y, r.w, r.h); }
    ctx.fillStyle = 'rgba(16,12,28,0.86)'; ctx.fillRect(r.x, r.y + r.h - 42, r.w, 42);
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 15);
    ctx.lineWidth = hover ? 4 : 2.5; ctx.strokeStyle = hover ? ACCENT : '#57457e'; ctx.stroke();
    text(ctx, `${i + 1}. ${scene.name}`, r.x + 13, r.y + r.h - 29, 18, INK);
    text(ctx, locked ? '🔒 locked — clear the night before'
      : view.mode === 'zen' ? `${scene.diffs} differences · untimed`
        : `${scene.diffs} differences · ${scene.seconds}s`,
    r.x + 13, r.y + r.h - 11, 14, '#cfc4e8', 'left', 600);
    const st = view.campaign.stars[i];
    ctx.beginPath(); ctx.roundRect(r.x + r.w - 86, r.y + 9, 76, 29, 9);
    ctx.fillStyle = 'rgba(16,12,28,0.72)'; ctx.fill();
    text(ctx, '★'.repeat(st) + '☆'.repeat(3 - st), r.x + r.w - 48, r.y + 24, 18,
      st ? '#f6d743' : '#9d8fc4', 'center');
  });
  text(ctx, view.mode === 'zen'
    ? 'Zen: pick any scene — no tide bell, wrong clicks cost nothing, hints are endless.'
    : 'Click either picture at a difference · H hint · M magnifier · J dossier · P pause · R restart · arrows + Enter for keyboard play',
  640, 688, 16.5, '#9d8fc4', 'center', 600);
}

// The forger's dossier: witness clues for the current forgery, then the
// journal of all 36 tricks in their 6 families — caught ones lit with a
// catch count, the rest still silhouetted.
export function drawJournal(ctx, view) {
  ctx.fillStyle = BG; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const known = journalKnown(view.campaign);
  text(ctx, "THE FORGER'S DOSSIER", 36, 42, 42, ACCENT);
  text(ctx, `${known} of 36 tricks caught`, 1244, 42, 24, '#f6d743', 'right');
  // progress bar
  ctx.beginPath(); ctx.roundRect(36, 66, VIEW_W - 72, 12, 6);
  ctx.fillStyle = '#33264f'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(36, 66, (VIEW_W - 72) * known / 36, 12, 6);
  ctx.fillStyle = GOOD; ctx.fill();
  if (view.run && !view.run.over) {
    const clues = witnessClues(view.run.diffs);
    text(ctx, `Witnesses in ${view.run.scene.name}:`, 36, 104, 18, INK);
    clues.forEach((clue, i) => {
      const x = 36 + i * 408;
      ctx.beginPath(); ctx.roundRect(x, 120, 392, 56, 13);
      ctx.fillStyle = PANEL; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = ACCENT; ctx.stroke();
      text(ctx, `${clue.icon}  ${clue.name} ×${clue.count}`, x + 18, 138, 19, '#f6d743');
      text(ctx, clue.witness, x + 18, 160, 14.5, '#cfc4e8', 'left', 600);
    });
  } else {
    text(ctx, 'Every trick you catch — in campaign, Blitz, Daily or Zen — is recorded here. Witnesses name the families hiding in each scene.',
      36, 104, 17, '#cfc4e8', 'left', 600);
    text(ctx, `Blitz best ${view.campaign.blitzBest || '—'}   ·   Daily ${view.campaign.daily ? `${view.campaign.daily.date} · score ${view.campaign.daily.score}` : 'not played yet'}`,
      36, 140, 17, '#f6d743', 'left', 700);
  }
  TRICK_FAMILIES.forEach((fam, col) => {
    const x = 36 + col * 204;
    text(ctx, `${fam.icon} ${fam.name}`, x + 4, 202, 16.5, ACCENT);
    fam.tricks.forEach((trickId, row) => {
      const y = 220 + row * 42;
      const count = view.campaign.journal[trickId] ?? 0;
      const trick = TRICKS.find((t) => t.id === trickId);
      ctx.beginPath(); ctx.roundRect(x, y, 192, 36, 10);
      ctx.fillStyle = count ? '#2e2450' : '#1d1730'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = count ? GOOD : '#3d315e'; ctx.stroke();
      text(ctx, count ? trick.name : '???', x + 12, y + 18, trick.name.length > 16 ? 13 : 15.5,
        count ? INK : '#6f619e', 'left', count ? 750 : 600);
      if (count) text(ctx, `×${count}`, x + 180, y + 18, 15, '#a7e08b', 'right', 750);
    });
  });
  for (const b of buttonsFor('journal')) button(ctx, b, view);
}

function drawHud(ctx, view) {
  const run = view.run;
  ctx.fillStyle = BG; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const modeTag = run.mode === 'blitz' ? `⚡ BLITZ · SCENE ${view.blitz.cleared + 1}`
    : run.mode === 'daily' ? `DAILY ${view.today}`
      : run.mode === 'zen' ? 'ZEN' : `NIGHT ${run.sceneIndex + 1}`;
  text(ctx, `${modeTag} · ${run.scene.name.toUpperCase()}`, 24, 30, 26, ACCENT);
  text(ctx, run.scene.sub, 24, 57, 15.5, '#cfc4e8', 'left', 600);
  // witness clue cards, condensed: the trick families hiding in this scene
  const clues = witnessClues(run.diffs);
  text(ctx, `Witnesses: ${clues.map((c) => `${c.icon} ${c.name}`).join('  ·  ')}`,
    24, 79, 14.5, '#f6d743', 'left', 700);
  // the counter: the heart of the game, readable at thumbnail size
  const left = remaining(run);
  ctx.beginPath(); ctx.roundRect(500, 8, 280, 66, 16);
  ctx.fillStyle = left <= 2 ? BAD : PANEL; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = ACCENT; ctx.stroke();
  const clock = run.mode === 'zen' ? '∞' : `${Math.ceil(run.timeLeft)}s`;
  text(ctx, `${left} LEFT · ${clock}`, 640, 42, 36, '#fff8ec', 'center');
  text(ctx, `SCORE ${run.score}`, 1256, 30, 26, INK, 'right');
  text(ctx, run.streak >= 2 ? `STREAK ×${run.streak}  ·  mistakes ${run.mistakes}` : `mistakes ${run.mistakes}`,
    1256, 62, 17, run.streak >= 2 ? '#f6d743' : '#cfc4e8', 'right', 700);
  // tide-bell timer bar (zen: a calm full bar, no bell)
  const frac = run.mode === 'zen' ? 1 : Math.max(0, run.timeLeft / run.timeTotal);
  ctx.beginPath(); ctx.roundRect(24, 86, VIEW_W - 48, 10, 5);
  ctx.fillStyle = '#33264f'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(24, 86, (VIEW_W - 48) * frac, 10, 5);
  ctx.fillStyle = frac < 0.22 ? BAD : frac < 0.45 ? ACCENT : GOOD; ctx.fill();
  // panel frames + labels
  for (const panel of [PANEL_L, PANEL_R]) {
    ctx.beginPath(); ctx.roundRect(panel.x - 3, panel.y - 3, PANEL_W + 6, PANEL_H + 6, 16);
    ctx.lineWidth = 3; ctx.strokeStyle = '#57457e'; ctx.stroke();
  }
  // bottom bar
  for (const b of buttonsFor('play')) {
    const label = b.id === 'hint'
      ? (run.mode === 'zen' ? 'HINT ∞  (H)' : `HINT ×${run.hintsLeft}  (H)`) : undefined;
    button(ctx, b, view, label);
  }
}

function ring(ctx, x, y, r, colour, width, dash = []) {
  ctx.save();
  ctx.setLineDash(dash);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = width; ctx.strokeStyle = colour; ctx.stroke();
  ctx.lineWidth = width * 0.45; ctx.strokeStyle = 'rgba(255,248,236,0.9)';
  ctx.beginPath(); ctx.arc(x, y, r - width * 0.7, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export function drawPlay(ctx, view, t) {
  const run = view.run;
  drawHud(ctx, view);
  const shakeX = view.shake > 0 ? Math.sin(t * 90) * 7 * view.shake : 0;
  for (const [panel, objects] of [[PANEL_L, run.original], [PANEL_R, run.forged]]) {
    ctx.save();
    ctx.translate(panel.x + shakeX, panel.y);
    drawScene(ctx, run.scene, objects, t);
    // hint quadrant pulse (stage 1) under the markers
    if (run.hintTarget && !run.hintTarget.found && run.hintStage === 1) {
      const qx = run.hintTarget.x >= 300 ? 300 : 0, qy = run.hintTarget.y >= 260 ? 260 : 0;
      ctx.fillStyle = `rgba(246,215,67,${0.16 + 0.12 * Math.sin(t * 6)})`;
      ctx.beginPath(); ctx.roundRect(qx + 6, qy + 6, 288, 248, 14); ctx.fill();
    }
    for (const d of run.diffs) {
      if (d.found) {
        const age = Math.min(1, (t - (d.foundAt ?? 0)) * 3);
        ring(ctx, d.x, d.y, d.r * (1.25 - 0.25 * age), GOOD, 6);
        ctx.beginPath(); ctx.arc(d.x + d.r * 0.72, d.y - d.r * 0.72, 13, 0, Math.PI * 2);
        ctx.fillStyle = GOOD; ctx.fill();
        text(ctx, '✓', d.x + d.r * 0.72, d.y - d.r * 0.72 + 1, 17, '#fff', 'center');
      }
    }
    if (run.hintTarget && !run.hintTarget.found && run.hintStage === 2)
      ring(ctx, run.hintTarget.x, run.hintTarget.y, run.hintTarget.r * (1 + 0.1 * Math.sin(t * 7)), '#f6d743', 5, [10, 8]);
    if (view.wrongMark && t - view.wrongMark.at < 0.7 && view.wrongMark.panel === panel) {
      const { x, y } = view.wrongMark;
      ctx.strokeStyle = BAD; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
      ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16);
      ctx.stroke();
    }
    ctx.restore();
  }
  for (const [panel, label] of [[PANEL_L, 'THE HARBOUR'], [PANEL_R, 'THE FORGERY']]) {
    ctx.beginPath(); ctx.roundRect(panel.x + 12, panel.y + 10, 150, 30, 9);
    ctx.fillStyle = 'rgba(16,12,28,0.72)'; ctx.fill();
    text(ctx, label, panel.x + 87, panel.y + 26, 16, '#fff8ec', 'center');
  }
  // keyboard crosshair
  if (view.crosshair.on) {
    const panel = view.crosshair.panel === 0 ? PANEL_L : PANEL_R;
    const x = panel.x + view.crosshair.x, y = panel.y + view.crosshair.y;
    ctx.strokeStyle = '#f6d743'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 34, y); ctx.lineTo(x - 12, y); ctx.moveTo(x + 12, y); ctx.lineTo(x + 34, y);
    ctx.moveTo(x, y - 34); ctx.lineTo(x, y - 12); ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 34);
    ctx.stroke();
  }
  // magnifier lens: the same panel, zoomed, following the mouse
  if (view.lens && view.mousePanel) {
    const { panel, objects, px, py } = view.mousePanel;
    const R = 96, zoom = 1.9;
    ctx.save();
    ctx.beginPath(); ctx.arc(view.mouse.x, view.mouse.y, R, 0, Math.PI * 2); ctx.clip();
    ctx.translate(view.mouse.x - px * zoom, view.mouse.y - py * zoom);
    ctx.scale(zoom, zoom);
    drawScene(ctx, run.scene, objects, t);
    for (const d of run.diffs) if (d.found) ring(ctx, d.x, d.y, d.r, GOOD, 4);
    ctx.restore();
    ctx.beginPath(); ctx.arc(view.mouse.x, view.mouse.y, R, 0, Math.PI * 2);
    ctx.lineWidth = 6; ctx.strokeStyle = ACCENT; ctx.stroke();
    ctx.lineWidth = 10; ctx.strokeStyle = '#8d6e63'; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(view.mouse.x + R * 0.72, view.mouse.y + R * 0.72);
    ctx.lineTo(view.mouse.x + R * 1.25, view.mouse.y + R * 1.25);
    ctx.stroke();
    void panel;
  }
  // particles + score floaters
  for (const p of view.particles) {
    ctx.globalAlpha = Math.max(0, 1 - (t - p.at) * 1.6);
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.arc(p.x + p.vx * (t - p.at), p.y + p.vy * (t - p.at) + 90 * (t - p.at) ** 2, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of view.floaters)
    text(ctx, f.str, f.x, f.y - (t - f.at) * 46, 24, f.colour, 'center');
  if (view.message) { // message pill floating over the panels' foot
    const w = Math.min(760, view.message.length * 9.2 + 44);
    ctx.beginPath(); ctx.roundRect(640 - w / 2, 600, w, 34, 17);
    ctx.fillStyle = 'rgba(16,12,28,0.88)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = ACCENT; ctx.stroke();
    text(ctx, view.message, 640, 618, 16.5, '#f6d743', 'center', 700);
  }
}

function overlay(ctx, title, lines, view, screen) {
  ctx.fillStyle = 'rgba(13,9,24,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.beginPath(); ctx.roundRect(330, 120, 620, 470, 24);
  ctx.fillStyle = PANEL; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = ACCENT; ctx.stroke();
  text(ctx, title, 640, 182, 44, ACCENT, 'center');
  lines.forEach((line, i) => text(ctx, line, 640, 238 + i * 34, line.size ?? 21,
    line.colour ?? INK, 'center', line.weight ?? 650));
  for (const b of buttonsFor(screen)) button(ctx, b, view);
}

export function drawOverlay(ctx, view, t) {
  const run = view.run;
  if (view.screen === 'pause') {
    overlay(ctx, 'PAUSED', [
      'The tide bell waits.',
      'H hint · M magnifier · J dossier · R restart · Esc map',
      'Press P or PAUSE to keep looking.',
    ], view, 'pause');
    // pause reuses the play buttons instead of overlay buttons
    ctx.fillStyle = BG; ctx.fillRect(0, 628, VIEW_W, 92);
    for (const b of buttonsFor('play')) button(ctx, b, view);
  } else if (view.screen === 'win') {
    const tricks = run.diffs.map((d) => d.trickName);
    const title = run.mode === 'daily' ? `Daily Forgery ${view.today} solved!`
      : run.mode === 'zen' ? `${run.scene.name}, in your own time`
        : `${run.scene.name} restored!`;
    overlay(ctx, title, [
      '',
      run.mode === 'zen'
        ? `Score ${run.score}  ·  mistakes ${run.mistakes}  ·  hints ${run.hintsUsed}  ·  no tide bell`
        : `Score ${run.score}  ·  time bonus ${Math.round(run.timeLeft) * 10}  ·  mistakes ${run.mistakes}  ·  hints ${run.hintsUsed}`,
      'The forger\'s tricks you caught (dossier updated):',
      tricks.slice(0, 6).join(' · '),
      tricks.length > 6 ? tricks.slice(6, 12).join(' · ') : '',
      tricks.length > 12 ? tricks.slice(12).join(' · ') : '',
    ], view, 'win');
    text(ctx, '★'.repeat(run.stars) + '☆'.repeat(3 - run.stars), 640, 238, 54, '#f6d743', 'center');
    // relabel the win buttons for the mode
    ctx.fillStyle = BG; ctx.fillRect(420, 532, 640, 76);
    const labels = run.mode === 'daily' ? ['THE MAP →', 'PRACTICE', 'DOSSIER']
      : run.mode === 'zen' ? ['ANOTHER SCENE →', 'REPLAY', 'DOSSIER']
        : undefined;
    buttonsFor('win').forEach((b, i) => button(ctx, b, view, labels?.[i]));
  } else if (view.screen === 'blitzover') {
    overlay(ctx, '⚡ Blitz over!', [
      `${view.blitz.cleared} scene${view.blitz.cleared === 1 ? '' : 's'} cleared in 60 seconds`,
      `Score ${run.score}  ·  best ${view.campaign.blitzBest}`,
      view.blitz.newBest ? 'A new Blitz best — the forger is impressed.' : 'The forger redraws faster than that. Again?',
    ], view, 'blitzover');
  } else if (view.screen === 'lose') {
    overlay(ctx, 'The tide bell rings…', [
      `${remaining(run)} difference${remaining(run) === 1 ? '' : 's'} still hide${remaining(run) === 1 ? 's' : ''} in ${run.scene.name}.`,
      `Found ${run.foundCount} of ${run.diffs.length} · score ${run.score}`,
      'The forger redraws it tonight. Look again.',
    ], view, 'lose');
    // reveal the missed ones, pulsing, behind the panel edges
    for (const panel of [PANEL_L, PANEL_R])
      for (const d of run.diffs) if (!d.found)
        ring(ctx, panel.x + d.x, panel.y + d.y, d.r * (1 + 0.12 * Math.sin(t * 6)), BAD, 5, [9, 7]);
  } else if (view.screen === 'ending') {
    const ending = view.ending ?? ENDINGS[1];
    const stars = view.campaign.stars.reduce((a, b) => a + b, 0);
    ctx.fillStyle = BG; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    text(ctx, 'THE HARBOUR, RESTORED', 640, 130, 30, '#cfc4e8', 'center');
    text(ctx, ending.title, 640, 205, 56, ACCENT, 'center');
    text(ctx, `★ ${stars}/48 stars · total score ${view.campaign.totalScore}`, 640, 275, 28, '#f6d743', 'center');
    // wrap the ending text by hand into two lines
    const words = ending.text.split(' ');
    const mid = Math.ceil(words.length / 2);
    text(ctx, words.slice(0, mid).join(' '), 640, 345, 22, INK, 'center', 600);
    text(ctx, words.slice(mid).join(' '), 640, 382, 22, INK, 'center', 600);
    text(ctx, 'Replay any night from the map to chase a better ending — there are 4.', 640, 455, 19, '#9d8fc4', 'center', 600);
    for (const b of buttonsFor('ending')) button(ctx, b, view);
  }
}
