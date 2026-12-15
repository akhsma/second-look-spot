// SECOND LOOK — game rules, pure and testable: a run of one scene (timer,
// score, streak, mistakes, hints), campaign progression, stars and the
// 4 endings. Rendering and input live elsewhere; nothing here touches the DOM.

import { SCENES } from './data-scenes.js';
import { chooseDifferences, applyDifferences, originalObjects, trickById } from './mutations.js';

export const WRONG_TIME_PENALTY = 5;    // seconds lost per wrong click
export const WRONG_SCORE_PENALTY = 50;
export const HINT_SCORE_COST = 75;      // per hint stage
export const HINTS_PER_SCENE = 3;

export function createRun(sceneIndex, seed = 7) {
  const scene = SCENES[sceneIndex];
  const diffs = chooseDifferences(scene, sceneIndex, seed)
    .map((d) => ({ ...d, found: false, trickName: trickById(d.trickId).name }));
  return {
    sceneIndex, scene, seed, diffs,
    original: originalObjects(scene),
    forged: applyDifferences(scene, diffs, seed),
    foundCount: 0, mistakes: 0, hintsLeft: HINTS_PER_SCENE, hintsUsed: 0,
    hintTarget: null, hintStage: 0, // 1 = quadrant pulse, 2 = exact ring
    score: 0, streak: 0, bestStreak: 0,
    timeLeft: scene.seconds, timeTotal: scene.seconds,
    over: false, won: false, lastEvent: null,
  };
}

export function remaining(run) { return run.diffs.length - run.foundCount; }

// Which unfound difference (if any) does a panel-space point hit? Nearest wins.
export function hitTest(run, x, y) {
  let best = null;
  for (const d of run.diffs) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && (!best || dist < best.dist)) best = { diff: d, dist };
  }
  return best?.diff ?? null;
}

// A guess at panel coordinates. Returns 'found' | 'wrong' | 'ignored'.
export function guess(run, x, y) {
  if (run.over) return 'ignored';
  const diff = hitTest(run, x, y);
  if (!diff) {
    run.mistakes++;
    run.streak = 0;
    run.score = Math.max(0, run.score - WRONG_SCORE_PENALTY);
    run.timeLeft = Math.max(0, run.timeLeft - WRONG_TIME_PENALTY);
    run.lastEvent = { type: 'wrong', x, y };
    if (run.timeLeft <= 0) finish(run, false);
    return 'wrong';
  }
  diff.found = true;
  run.foundCount++;
  run.streak++;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  const gained = 100 + (run.streak - 1) * 25;
  run.score += gained;
  if (run.hintTarget === diff) { run.hintTarget = null; run.hintStage = 0; }
  run.lastEvent = { type: 'found', diff, gained };
  if (remaining(run) === 0) finish(run, true);
  return 'found';
}

// Hint: first press pulses the quadrant holding an unfound difference,
// second press rings it exactly. Each stage costs score; 3 hints per scene.
export function useHint(run) {
  if (run.over || run.hintsLeft <= 0) return null;
  if (!run.hintTarget || run.hintTarget.found) {
    const open = run.diffs.filter((d) => !d.found);
    if (!open.length) return null;
    run.hintTarget = open[0];
    run.hintStage = 1;
    run.hintsLeft--;
    run.hintsUsed++;
  } else if (run.hintStage === 1) {
    run.hintStage = 2;
  } else {
    return run.hintTarget; // already exact; no extra charge
  }
  run.score = Math.max(0, run.score - HINT_SCORE_COST);
  run.lastEvent = { type: 'hint', diff: run.hintTarget, stage: run.hintStage };
  return run.hintTarget;
}

export function quadrantOf(diff) { // 0..3, for the first-stage hint pulse
  return (diff.x >= 300 ? 1 : 0) + (diff.y >= 260 ? 2 : 0);
}

// Advance the tide bell. Returns true when the run just ended.
export function tick(run, dtSeconds) {
  if (run.over) return false;
  run.timeLeft = Math.max(0, run.timeLeft - dtSeconds);
  if (run.timeLeft <= 0) { finish(run, false); return true; }
  return false;
}

function finish(run, won) {
  run.over = true;
  run.won = won;
  if (won) run.score += Math.round(run.timeLeft) * 10; // time bonus
  run.stars = won ? starsFor(run) : 0;
}

// 3 stars: clean and quick. Mistakes and hints each cost ground.
export function starsFor(run) {
  if (!run.won && remaining(run) > 0) return 0;
  const clean = run.mistakes === 0 && run.hintsUsed === 0;
  const tidy = run.mistakes <= 2 && run.hintsUsed <= 1;
  return clean ? 3 : tidy ? 2 : 1;
}

// ---- campaign -------------------------------------------------------------
export function createCampaign() {
  return { unlocked: 1, stars: Array(SCENES.length).fill(0), best: Array(SCENES.length).fill(0), totalScore: 0 };
}

export function applyRunToCampaign(campaign, run) {
  if (!run.won) return campaign;
  const i = run.sceneIndex;
  campaign.stars[i] = Math.max(campaign.stars[i], run.stars ?? starsFor(run));
  if (run.score > campaign.best[i]) {
    campaign.totalScore += run.score - campaign.best[i];
    campaign.best[i] = run.score;
  }
  campaign.unlocked = Math.max(campaign.unlocked, Math.min(SCENES.length, i + 2));
  return campaign;
}

export function campaignComplete(campaign) {
  return campaign.stars.every((s) => s > 0);
}

export const ENDINGS = [
  { id: 'master', title: 'Master of the Second Look', text: 'Thirty-six stars. The forger leaves a note on the pier: "Teach me." The harbour is yours, object by object.' },
  { id: 'keeper', title: 'Keeper of the Harbour', text: 'Every scene restored. The tide bell rings true, and the forger rows away to redraw some other town.' },
  { id: 'watch', title: 'Night Watch, Second Class', text: 'The scenes are whole again — mostly. Somewhere a cat still wears a star it did not earn.' },
  { id: 'apprentice', title: 'The Forger\'s Apprentice', text: 'You found them all, slowly. The forger approves of your pace and offers you the spare brush.' },
];

// The ending is graded on total stars once all 12 scenes are cleared.
export function endingFor(campaign) {
  const total = campaign.stars.reduce((a, b) => a + b, 0);
  if (!campaignComplete(campaign)) return null;
  if (total >= 32) return ENDINGS[0];
  if (total >= 24) return ENDINGS[1];
  if (total >= 16) return ENDINGS[2];
  return ENDINGS[3];
}
