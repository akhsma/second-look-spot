// SECOND LOOK — the forger redraws the harbour every night: every scene you
// clear, one object you trusted moves, vanishes or changes colour in the next.
// 16 scenes, 149 differences, 36 forgery tricks, 4 modes (campaign, Blitz,
// Daily Forgery, Zen), 4 endings — find them all before the tide bell.
//
// This file wires the pieces together: campaign state (saved locally), the
// run loop (timer, particles, shake), and the actions input.js can trigger.
// Rules live in engine.js, scenes in data-scenes.js, tricks in mutations.js.

import { SCENES } from './data-scenes.js';
import {
  createRun, guess, useHint, tick, remaining, migrateCampaign, recordTrick,
  applyRunToCampaign, campaignComplete, endingFor, dailyForDate,
  BLITZ_SECONDS, BLITZ_DIFFS,
} from './engine.js';
import { rng } from './mutations.js';
import { VIEW_W, VIEW_H } from './render.js';
import { drawMap, drawPlay, drawOverlay, drawJournal } from './render-ui.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const baseSeed = Number(params.get('seed')) || 7;

function loadCampaign() {
  try {
    return migrateCampaign(JSON.parse(localStorage.getItem('second-look-campaign')));
  } catch { /* private mode etc: play unsaved */ }
  return migrateCampaign(null);
}
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
function saveCampaign() {
  try { localStorage.setItem('second-look-campaign', JSON.stringify(view.campaign)); } catch { /* unsaved */ }
}

export const view = {
  screen: 'map', // map | play | pause | win | lose | ending | journal | blitzover
  mode: 'campaign', // campaign | zen (blitz/daily start from their buttons)
  today: todayStr(),
  blitz: { cleared: 0, queue: [], newBest: false },
  journalFrom: 'map',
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

function beginRun(run, message) {
  view.run = run;
  view.screen = 'play';
  view.particles = []; view.floaters = []; view.wrongMark = null;
  say(message, performance.now() / 1000);
  announce(`${run.scene.name}: find ${run.diffs.length} differences.`);
  sfx.click();
}

const actions = {
  startScene(index) { // campaign or zen, per the map's selected mode
    view.attempt++;
    const run = createRun(index, baseSeed + view.attempt * 101 + index * 7, { mode: view.mode });
    beginRun(run, view.mode === 'zen'
      ? `${run.diffs.length} differences, no tide bell. Take your time.`
      : `${run.diffs.length} differences hide in the forgery.`);
  },
  startBlitz() {
    view.attempt++;
    const r = rng(baseSeed * 31 + view.attempt * 977 + Date.now() % 100000);
    const queue = SCENES.map((_, i) => i).sort(() => r() - 0.5);
    view.blitz = { cleared: 0, queue, newBest: false, seed: Math.floor(r() * 100000) };
    actions.nextBlitzScene(BLITZ_SECONDS, 0);
  },
  nextBlitzScene(timeLeft, score) {
    if (!view.blitz.queue.length) { // chain outlasted the map: reshuffle
      const r = rng(view.blitz.seed + view.blitz.cleared * 131);
      view.blitz.queue = SCENES.map((_, i) => i).sort(() => r() - 0.5);
    }
    const index = view.blitz.queue.shift();
    const run = createRun(index, view.blitz.seed + view.blitz.cleared * 101,
      { mode: 'blitz', diffCount: BLITZ_DIFFS, seconds: timeLeft, score });
    beginRun(run, view.blitz.cleared === 0
      ? `Blitz! ${BLITZ_DIFFS} differences a scene, ${BLITZ_SECONDS} seconds for the chain.`
      : `Cleared! Next: ${run.scene.name} — ${Math.ceil(timeLeft)}s left.`);
  },
  startDaily() {
    const daily = dailyForDate(view.today);
    const practice = view.campaign.daily?.date === view.today;
    const run = createRun(daily.sceneIndex, daily.seed, { mode: 'daily' });
    beginRun(run, practice
      ? `Today's forgery again — practice run, your ${view.campaign.daily.score} stands.`
      : `The Daily Forgery for ${view.today}: ${run.diffs.length} differences, same for everyone.`);
  },
  modeButton(id) {
    if (id === 'mode-campaign') { view.mode = 'campaign'; sfx.click(); }
    else if (id === 'mode-zen') { view.mode = 'zen'; sfx.click(); }
    else if (id === 'mode-blitz') actions.startBlitz();
    else if (id === 'mode-daily') actions.startDaily();
    else if (id === 'journal') actions.button('journal');
  },
  guess(panel, px, py) {
    if (view.screen !== 'play' || !view.run) return;
    const now = performance.now() / 1000;
    const result = guess(view.run, px, py);
    if (result === 'found') {
      const d = view.run.lastEvent.diff;
      d.foundAt = now;
      recordTrick(view.campaign, d.trickId); // dossier journal, every mode
      saveCampaign();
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
      const penalty = view.run.mode === 'zen' ? null : view.run.mode === 'blitz' ? '−3s' : '−5s';
      if (penalty) view.floaters.push({ str: penalty, x: panel.x + px, y: panel.y + py - 30, at: now, colour: '#ef476f' });
      say(penalty ? `Nothing changed there. ${penalty === '−3s' ? 'Minus 3' : 'Minus 5'} seconds.` : 'Nothing changed there — no penalty in Zen.', now);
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
      } else say(view.run.mode === 'zen' ? 'Already ringed exactly — click it!' : 'No hints left this scene.', now);
    } else if (id === 'lens') {
      view.lens = !view.lens;
      say(view.lens ? 'Magnifier on (M).' : 'Magnifier off.', now);
      sfx.click();
    } else if (id === 'pause' && (view.screen === 'play' || view.screen === 'pause')) {
      view.screen = view.screen === 'play' ? 'pause' : 'play';
      sfx.click();
    } else if (id === 'journal') {
      view.journalFrom = view.screen === 'journal' ? view.journalFrom : view.screen;
      view.screen = 'journal';
      sfx.click();
    } else if (id === 'back') {
      view.screen = view.journalFrom === 'journal' ? 'map' : view.journalFrom;
      sfx.click();
    } else if (id === 'blitz') {
      actions.startBlitz();
    } else if (id === 'restart' && view.run) {
      if (view.run.mode === 'blitz') actions.startBlitz();
      else if (view.run.mode === 'daily') actions.startDaily();
      else { view.mode = view.run.mode; actions.startScene(view.run.sceneIndex); }
    } else if (id === 'replay' && view.run) {
      actions.button('restart');
    } else if (id === 'next' && view.run) {
      if (view.run.mode !== 'campaign') { view.screen = 'map'; sfx.click(); }
      else if (view.run.sceneIndex + 1 < SCENES.length) actions.startScene(view.run.sceneIndex + 1);
      else { view.screen = 'ending'; }
    } else if (id === 'map') {
      // on a daily/zen win screen the third button reads DOSSIER
      if (view.screen === 'win' && view.run && view.run.mode !== 'campaign') actions.button('journal');
      else { view.screen = 'map'; sfx.click(); }
    }
  },
};

function endRun() {
  const run = view.run;
  if (run.mode === 'blitz') {
    if (run.won && run.timeLeft > 0) { // chain on with the shared clock
      view.blitz.cleared++;
      sfx.win();
      actions.nextBlitzScene(run.timeLeft, run.score);
      return;
    }
    view.blitz.newBest = run.score > view.campaign.blitzBest;
    if (view.blitz.newBest) view.campaign.blitzBest = run.score;
    saveCampaign();
    sfx.bell(); sfx.lose();
    view.screen = 'blitzover';
    announce(`Blitz over. ${view.blitz.cleared} scenes cleared, score ${run.score}.`);
    return;
  }
  if (run.won) {
    if (run.mode === 'campaign') applyRunToCampaign(view.campaign, run);
    if (run.mode === 'daily' && view.campaign.daily?.date !== view.today)
      view.campaign.daily = { date: view.today, score: run.score, stars: run.stars };
    saveCampaign();
    sfx.win();
    if (run.mode === 'campaign' && run.sceneIndex === SCENES.length - 1 && campaignComplete(view.campaign)) {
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
applyShot(view, actions, params); // ?shot=cover|studio|map|journal for screenshots

let last = performance.now() / 1000;
function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - last);
  last = now;
  // the tide bell keeps ringing while the dossier is open mid-scene
  if ((view.screen === 'play' || (view.screen === 'journal' && view.journalFrom === 'play'))
    && view.run && !view.frozen) {
    if (tick(view.run, dt)) endRun();
    if (view.run.timeLeft <= 10.2 && view.run.timeLeft > 10 && !view.run.over) sfx.bell();
  }
  view.shake = Math.max(0, view.shake - dt * 4);
  view.particles = view.particles.filter((p) => now - p.at < 0.8);
  view.floaters = view.floaters.filter((f) => now - f.at < 1.1);
  if (now > view.messageUntil) view.message = '';

  if (view.screen === 'map') drawMap(ctx, view);
  else if (view.screen === 'journal') drawJournal(ctx, view);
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
