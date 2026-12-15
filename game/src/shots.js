// SECOND LOOK — deterministic screenshot states (?shot=cover|scene2|map|finale
// &seed=7). Each sets up a real mid-game moment: some differences already
// found (rings on both panels), several still hiding, timer part-spent.
// Normal play never passes ?shot=, so this never affects a real run.

import { createRun, createCampaign, guess } from './engine.js';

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
      d.foundAt = now - 2; // settled rings, no pulse mid-shot
    }
    view.run.timeLeft = Math.round(view.run.timeTotal * timeFrac);
    view.run.score = score;
    view.message = '';
  };

  if (shot === 'cover') {
    setup(0, 3, 0.68, 375); // Harbour Dawn, 3 found, 3 still hiding
    view.message = 'Found: it recoloured. 3 left.';
    view.messageUntil = Infinity;
  } else if (shot === 'scene2') {
    setup(5, 4, 0.55, 550); // Observatory, mid-campaign difficulty
    view.lens = true;
    view.mouse = { x: 1090, y: 500 };
    view.mousePanel = { panel: { x: 656, y: 104 }, px: 434, py: 396, objects: view.run.forged };
    view.message = 'Magnifier on (M).';
    view.messageUntil = Infinity;
  } else if (shot === 'map') {
    view.campaign = createCampaign();
    view.campaign.unlocked = 7;
    view.campaign.stars = [3, 3, 2, 3, 2, 1, 0, 0, 0, 0, 0, 0];
    view.campaign.best = [820, 760, 690, 880, 720, 640, 0, 0, 0, 0, 0, 0];
    view.campaign.totalScore = 4510;
    view.screen = 'map';
  } else if (shot === 'finale') {
    setup(11, 8, 0.34, 1075); // Tide Pools at Dusk, 8 found, 4 to go
    view.message = 'Found: it vanished. 4 left.';
    view.messageUntil = Infinity;
  }
  void actions;
}
