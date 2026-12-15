// SECOND LOOK — the forger redraws the harbour every night: every scene you
// clear, one object you trusted moves, vanishes or changes colour in the next.
// 12 scenes, 108 differences, 36 forgery tricks, 4 endings — find them all
// before the tide bell.
//
// This file wires the pieces together: campaign state (saved locally), the
// run loop (timer, particles, shake), and the actions input.js can trigger.
// Rules live in engine.js, scenes in data-scenes.js, tricks in mutations.js.

import { SCENES } from './data-scenes.js';
import {
  createRun, createCampaign, guess, useHint, tick, remaining,
  applyRunToCampaign, campaignComplete, endingFor,
} from './engine.js';
import { VIEW_W, VIEW_H } from './render.js';
import { drawMap, drawPlay, drawOverlay } from './render-ui.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const baseSeed = Number(params.get('seed')) || 7;

function loadCampaign() {
  try {
    const saved = JSON.parse(localStorage.getItem('second-look-campaign'));
    if (saved && Array.isArray(saved.stars) && saved.stars.length === SCENES.length) return saved;
  } catch { /* private mode etc: play unsaved */ }
  return createCampaign();
}
function saveCampaign() {
  try { localStorage.setItem('second-look-campaign', JSON.stringify(view.campaign)); } catch { /* unsaved */ }
}

export const view = {
  screen: 'map', // map | play | pause | win | lose | ending
  campaign: loadCampaign(),
  run: null, ending: null, attempt: 0,
  mouse: { x: -100, y: -100 }, mousePanel: null, lens: false,
  crosshair: { on: false, panel: 0, x: 300, y: 260 },
  particles: [], floaters: [], wrongMark: null, shake: 0,
  message: '', messageUntil: 0, frozen: false,
};

const canvas = document.getElementById('game');
canvas.width = VIEW_W; canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const announce = (str) => { if (status) status.textContent = str; };

function say(str, now) { view.message = str; view.messageUntil = now + 2.6; }

const actions = {
  startScene(index) {
    view.attempt++;
    view.run = createRun(index, baseSeed + view.attempt * 101 + index * 7);
    view.screen = 'play';
    view.particles = []; view.floaters = []; view.wrongMark = null;
    say(`${view.run.diffs.length} differences hide in the forgery.`, performance.now() / 1000);
    announce(`${view.run.scene.name}: find ${view.run.diffs.length} differences.`);
    sfx.click();
  },
  guess(panel, px, py) {
    if (view.screen !== 'play' || !view.run) return;
    const now = performance.now() / 1000;
    const result = guess(view.run, px, py);
    if (result === 'found') {
      const d = view.run.lastEvent.diff;
      d.foundAt = now;
      sfx.found(view.run.streak);
      for (const p of [{ x: 24 }, { x: 656 }])
        for (let i = 0; i < 14; i++)
          view.particles.push({
            x: p.x + d.x, y: 104 + d.y, at: now, r: 2.5 + Math.random() * 3,
            vx: (Math.random() - 0.5) * 190, vy: -40 - Math.random() * 130,
            colour: ['#7fb069', '#f6d743', '#f2a03d', '#fff8ec'][i % 4],
          });
      view.floaters.push({ str: `+${view.run.lastEvent.gained}`, x: panel.x + px, y: panel.y + py - 34, at: now, colour: '#a7e08b' });
      say(remaining(view.run) ? `Found: it ${d.trickName}. ${remaining(view.run)} left.` : 'Every difference found!', now);
      announce(`Found one. ${remaining(view.run)} left.`);
      if (view.run.over) endRun();
    } else if (result === 'wrong') {
      sfx.wrong();
      view.shake = 1;
      view.wrongMark = { panel, x: px, y: py, at: now };
      view.floaters.push({ str: '−5s', x: panel.x + px, y: panel.y + py - 30, at: now, colour: '#ef476f' });
      say('Nothing changed there. −5 seconds.', now);
      if (view.run.over) endRun();
    }
  },
  button(id) {
    const now = performance.now() / 1000;
    if (id === 'hint' && view.screen === 'play') {
      const target = useHint(view.run);
      if (target) {
        sfx.hint();
        say(view.run.hintStage === 1 ? 'A difference hides in the glowing quarter. Press H again to ring it.'
          : 'There — the amber ring. Click it!', now);
      } else say('No hints left this scene.', now);
    } else if (id === 'lens') {
      view.lens = !view.lens;
      say(view.lens ? 'Magnifier on (M).' : 'Magnifier off.', now);
      sfx.click();
    } else if (id === 'pause' && (view.screen === 'play' || view.screen === 'pause')) {
      view.screen = view.screen === 'play' ? 'pause' : 'play';
      sfx.click();
    } else if (id === 'restart' && view.run) {
      actions.startScene(view.run.sceneIndex);
    } else if (id === 'replay' && view.run) {
      actions.startScene(view.run.sceneIndex);
    } else if (id === 'next' && view.run) {
      if (view.run.sceneIndex + 1 < SCENES.length) actions.startScene(view.run.sceneIndex + 1);
      else { view.screen = 'ending'; }
    } else if (id === 'map') {
      view.screen = 'map';
      sfx.click();
    }
  },
};

function endRun() {
  const run = view.run;
  if (run.won) {
    applyRunToCampaign(view.campaign, run);
    saveCampaign();
    sfx.win();
    if (run.sceneIndex === SCENES.length - 1 && campaignComplete(view.campaign)) {
      view.ending = endingFor(view.campaign);
      view.screen = 'ending';
    } else view.screen = 'win';
    announce(`${run.scene.name} restored with ${run.stars} stars.`);
  } else {
    sfx.bell(); sfx.lose();
    view.screen = 'lose';
    announce(`Time up. ${remaining(run)} differences remained.`);
  }
}

attachInput(canvas, view, actions);
applyShot(view, actions, params); // ?shot=cover|scene2|map|finale for screenshots

let last = performance.now() / 1000;
function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - last);
  last = now;
  if (view.screen === 'play' && view.run && !view.frozen) {
    if (tick(view.run, dt)) endRun();
    if (view.run.timeLeft <= 10.2 && view.run.timeLeft > 10 && !view.run.over) sfx.bell();
  }
  view.shake = Math.max(0, view.shake - dt * 4);
  view.particles = view.particles.filter((p) => now - p.at < 0.8);
  view.floaters = view.floaters.filter((f) => now - f.at < 1.1);
  if (now > view.messageUntil) view.message = '';

  if (view.screen === 'map') drawMap(ctx, view);
  else if (view.screen === 'ending') drawOverlay(ctx, view, now);
  else {
    drawPlay(ctx, view, now);
    if (view.screen !== 'play') drawOverlay(ctx, view, now);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for local smoke tests; harmless in play.
window.__secondLook = { view, actions };
