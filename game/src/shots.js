// SECOND LOOK — deterministic screenshot states (?shot=cover|studio|map|
// journal &seed=7). Each sets up a real mid-game moment: some differences
// already found (rings on both panels), several still hiding, timer
// part-spent, witness clues in the HUD. Normal play never passes ?shot=,
// so this never affects a real run.

import { createRun, createCampaign, guess, recordTrick } from './engine.js';
import { TRICKS } from './mutations.js';

export function applyShot(view, actions, params) {
  const shot = params.get('shot');
  if (!shot) return;
  const seed = Number(params.get('seed')) || 7;
  view.frozen = true; // timer holds still for the camera

  const setup = (sceneIndex, foundCount, timeFrac, score) => {
    view.run = createRun(sceneIndex, seed);
    view.screen = 'play';
    const now = performance.now() / 1000;
    for (let i = 0; i < foundCount; i++) {
      const d = view.run.diffs[i];
      guess(view.run, d.x, d.y);
      recordTrick(view.campaign, d.trickId);
      d.foundAt = now - 2; // settled rings, no pulse mid-shot
    }
    view.run.timeLeft = Math.round(view.run.timeTotal * timeFrac);
    view.run.score = score;
    view.message = '';
  };

  if (shot === 'cover') {
    setup(13, 5, 0.62, 750); // Festival Street, dense and mid-hunt
    view.message = 'Found: it gained stripes. 7 left.';
    view.messageUntil = Infinity;
  } else if (shot === 'studio') {
    setup(15, 6, 0.58, 975); // The Forger's Studio, the 14-difference finale
    view.lens = true;
    view.mouse = { x: 1090, y: 500 };
    view.mousePanel = { panel: { x: 656, y: 104 }, px: 434, py: 396, objects: view.run.forged };
    view.message = 'Magnifier on (M). The forger signed this one.';
    view.messageUntil = Infinity;
  } else if (shot === 'map') {
    view.campaign = createCampaign();
    view.campaign.unlocked = 11;
    view.campaign.stars = [3, 3, 2, 3, 2, 3, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0];
    view.campaign.best = [820, 760, 690, 880, 720, 810, 640, 700, 0, 0, 0, 0, 0, 0, 0, 0];
    view.campaign.totalScore = 6020;
    view.campaign.blitzBest = 1450;
    TRICKS.slice(0, 23).forEach((t, i) => { view.campaign.journal[t.id] = 1 + (i % 4); });
    view.mode = 'campaign';
    view.screen = 'map';
  } else if (shot === 'journal') {
    view.campaign = createCampaign();
    TRICKS.slice(0, 23).forEach((t, i) => { view.campaign.journal[t.id] = 1 + (i % 4); });
    view.campaign.blitzBest = 1450;
    setup(15, 4, 0.7, 550); // witness cards for the studio forgery
    view.journalFrom = 'play';
    view.screen = 'journal';
  }
  void actions;
}
