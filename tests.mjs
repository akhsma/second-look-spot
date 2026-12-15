// SECOND LOOK — engine tests. Run: node tests.mjs
import assert from 'node:assert';
import { SCENES, TOTAL_DIFFS, TOTAL_OBJECTS } from './game/src/data-scenes.js';
import { KINDS, KIND_NAMES, normalizeObject } from './game/src/data-objects.js';
import { TRICKS, trickById, trickFits, chooseDifferences, applyDifferences, originalObjects } from './game/src/mutations.js';
import {
  createRun, guess, useHint, tick, remaining, hitTest, quadrantOf,
  createCampaign, applyRunToCampaign, campaignComplete, endingFor, ENDINGS, starsFor,
} from './game/src/engine.js';

let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; console.log('ok', n, '-', msg); };
const eq = (a, b, msg) => { assert.equal(a, b, msg); n++; console.log('ok', n, '-', msg); };

// ---- claimed counts are true counts ----
eq(SCENES.length, 12, '12 scenes');
eq(TOTAL_DIFFS, 108, '108 differences across the campaign');
eq(TRICKS.length, 36, '36 forgery tricks');
eq(ENDINGS.length, 4, '4 endings');
eq(KIND_NAMES.length, 40, '40 drawable object kinds');
ok(TOTAL_OBJECTS >= 300, `323 placed objects (${TOTAL_OBJECTS})`);
eq(new Set(TRICKS.map((t) => t.id)).size, 36, 'trick ids unique');
eq(new Set(SCENES.map((s) => s.id)).size, 12, 'scene ids unique');
ok(SCENES.every((s, i) => i === 0 || s.diffs >= SCENES[i - 1].diffs), 'differences ramp up, never down');
for (const scene of SCENES) {
  ok(scene.objects.length >= 23, `${scene.id}: ${scene.objects.length} objects to search among`);
  eq(new Set(scene.objects.map((o) => o.id)).size, scene.objects.length, `${scene.id}: object ids unique`);
  for (const o of scene.objects) {
    assert.ok(KINDS[o.kind], `${scene.id}: kind ${o.kind} exists`);
    assert.ok(o.x > 0 && o.x < 600 && o.y > 0 && o.y < 520, `${scene.id}/${o.id} inside panel`);
  }
}
ok(true, 'every object kind exists and sits inside the 600x520 panel');

// ---- choosing differences: exact count, distinct, spaced, deterministic ----
for (const [i, scene] of SCENES.entries()) {
  for (const seed of [1, 7, 42, 1234]) {
    const diffs = chooseDifferences(scene, i, seed);
    eq(diffs.length, scene.diffs, `${scene.id} seed ${seed}: exactly ${scene.diffs} differences`);
    eq(new Set(diffs.map((d) => d.objId)).size, diffs.length, `${scene.id} seed ${seed}: distinct objects`);
    for (const d of diffs) {
      const obj = normalizeObject(scene.objects.find((o) => o.id === d.objId));
      assert.ok(trickFits(trickById(d.trickId), obj), `${scene.id}: ${d.trickId} fits ${obj.kind}`);
      assert.ok(d.r >= 30, 'click radius at least 30px');
    }
  }
}
ok(true, 'every chosen trick fairly fits its object, radius >= 30px');
{
  const a = chooseDifferences(SCENES[11], 11, 7).map((d) => d.objId + d.trickId).join(',');
  const b = chooseDifferences(SCENES[11], 11, 7).map((d) => d.objId + d.trickId).join(',');
  const c = chooseDifferences(SCENES[11], 11, 8).map((d) => d.objId + d.trickId).join(',');
  eq(a, b, 'same seed, same forgery (deterministic)');
  assert.notEqual(a, c); ok(true, 'different seed, different forgery');
  // late scenes use quieter tricks than early scenes
  const subtle = (i) => chooseDifferences(SCENES[i], i, 7)
    .reduce((sum, d) => sum + trickById(d.trickId).subtlety, 0) / SCENES[i].diffs;
  ok(subtle(11) > subtle(0), `tricks get subtler (scene1 avg ${subtle(0).toFixed(2)} -> scene12 avg ${subtle(11).toFixed(2)})`);
}

// ---- applying tricks changes exactly the intended objects ----
for (const [i, scene] of SCENES.entries()) {
  const diffs = chooseDifferences(scene, i, 7);
  const forged = applyDifferences(scene, diffs, 7);
  const original = originalObjects(scene);
  eq(forged.length, original.length, `${scene.id}: forged panel has same object count`);
  const changed = forged.filter((o, j) => JSON.stringify(o) !== JSON.stringify(original[j]));
  eq(changed.length, diffs.length, `${scene.id}: exactly ${diffs.length} objects changed, no more`);
  eq(changed.map((o) => o.id).sort().join(), diffs.map((d) => d.objId).sort().join(),
    `${scene.id}: changed objects are the chosen ones`);
}
// every one of the 36 tricks visibly changes its object
{
  const base = normalizeObject({ id: 'x', kind: 'sign', x: 300, y: 260, s: 70, c: '#e4572e', c2: '#277da1', label: '7', count: 3 });
  for (const trick of TRICKS) {
    const mutated = { ...base };
    trick.apply(mutated, () => 0.42);
    assert.notEqual(JSON.stringify(mutated), JSON.stringify(base), `${trick.id} changes the object`);
  }
  ok(true, 'all 36 tricks change their object when applied');
  const hero = normalizeObject({ id: 'h', kind: 'boat', x: 300, y: 260, s: 90, c: '#e4572e', c2: '#277da1', hero: true });
  eq(trickFits(trickById('vanish'), hero), false, 'heroes never vanish');
  eq(trickFits(trickById('count-down'), { ...base, count: 1 }), false, 'count-down needs at least 2');
  eq(trickFits(trickById('slide-left'), { ...base, x: 50 }), false, 'no sliding off the panel');
}

// ---- a run: guessing, scoring, streaks, penalties ----
{
  const run = createRun(0, 7);
  eq(remaining(run), 6, 'scene 1 starts with 6 to find');
  eq(run.timeLeft, SCENES[0].seconds, 'timer starts at the scene allowance');
  const d0 = run.diffs[0];
  eq(hitTest(run, d0.x, d0.y), d0, 'hit test finds the difference at its centre');
  eq(guess(run, d0.x, d0.y), 'found', 'clicking a difference finds it');
  eq(run.score, 100, 'first find scores 100');
  eq(remaining(run), 5, 'counter decrements');
  eq(guess(run, d0.x, d0.y), 'wrong', 're-clicking a found ring is a mistake, not a second find');
  eq(run.mistakes, 1, 'mistake counted');
  eq(run.score, 50, 'wrong click costs 50 score');
  eq(run.timeLeft, SCENES[0].seconds - 5, 'wrong click costs 5 seconds');
  eq(run.streak, 0, 'wrong click breaks the streak');
  // streak scoring: 100, 125, 150...
  const run2 = createRun(0, 7);
  for (const d of run2.diffs.slice(0, 3)) guess(run2, d.x, d.y);
  eq(run2.score, 375, 'streak scoring 100+125+150');
  eq(run2.bestStreak, 3, 'best streak tracked');
  for (const d of run2.diffs.slice(3)) guess(run2, d.x, d.y);
  ok(run2.over && run2.won, 'finding all differences wins the scene');
  ok(run2.score > 375 + 175 + 200 + 225, 'time bonus added on the win');
  eq(run2.stars, 3, 'clean quick clear earns 3 stars');
  eq(guess(run2, 10, 10), 'ignored', 'guesses after the win are ignored');
}

// ---- hints: quadrant first, exact ring second, limited and priced ----
{
  const run = createRun(2, 7);
  run.score = 500;
  const target = useHint(run);
  ok(target && run.hintStage === 1, 'first hint pulses a quadrant');
  eq(run.hintsLeft, 2, 'hint spent');
  eq(run.score, 425, 'hint costs 75 score');
  ok(quadrantOf(target) >= 0 && quadrantOf(target) <= 3, 'quadrant computed');
  eq(useHint(run), target, 'second hint rings the same difference exactly');
  eq(run.hintStage, 2, 'hint stage 2 = exact ring');
  eq(run.hintsLeft, 2, 'exact ring does not spend another hint');
  eq(run.score, 350, 'exact ring costs another 75');
  guess(run, target.x, target.y);
  eq(run.hintTarget, null, 'finding the hinted difference clears the hint');
  useHint(run); guess(run, run.hintTarget.x, run.hintTarget.y);
  useHint(run); guess(run, run.hintTarget.x, run.hintTarget.y);
  eq(run.hintsLeft, 0, 'hints run out after 3');
  eq(useHint(run), null, 'no hint when none left');
}

// ---- timer and losing ----
{
  const run = createRun(0, 7);
  eq(tick(run, 10), false, 'ticking inside the allowance keeps playing');
  eq(run.timeLeft, SCENES[0].seconds - 10, 'timer counts down');
  eq(tick(run, 9999), true, 'timer expiry ends the run');
  ok(run.over && !run.won, 'expiry is a loss');
  eq(run.stars, 0, 'a loss earns no stars');
  const run2 = createRun(0, 7);
  run2.timeLeft = 3;
  eq(guess(run2, 5, 5), 'wrong', 'wrong click near the bell');
  ok(run2.over && !run2.won, 'wrong-click penalty can ring the bell');
}

// ---- stars, campaign progression, endings ----
{
  eq(starsFor({ won: true, mistakes: 0, hintsUsed: 0, diffs: [], foundCount: 0 }), 3, 'flawless = 3 stars');
  eq(starsFor({ won: true, mistakes: 2, hintsUsed: 1, diffs: [], foundCount: 0 }), 2, 'tidy = 2 stars');
  eq(starsFor({ won: true, mistakes: 9, hintsUsed: 3, diffs: [], foundCount: 0 }), 1, 'messy win = 1 star');

  const campaign = createCampaign();
  eq(campaign.unlocked, 1, 'campaign starts with scene 1 unlocked');
  const run = createRun(0, 7);
  for (const d of run.diffs) guess(run, d.x, d.y);
  applyRunToCampaign(campaign, run);
  eq(campaign.unlocked, 2, 'clearing scene 1 unlocks scene 2');
  eq(campaign.stars[0], 3, 'stars recorded');
  ok(campaign.totalScore > 0, 'score banked');
  const banked = campaign.totalScore;
  applyRunToCampaign(campaign, run);
  eq(campaign.totalScore, banked, 'replaying at the same score does not double-bank');
  eq(endingFor(campaign), null, 'no ending before all 12 scenes clear');

  const endingsSeen = new Set();
  for (const starTotal of [36, 27, 19, 12]) {
    const c = createCampaign();
    c.stars = Array.from({ length: 12 }, (_, i) => Math.min(3, Math.max(1, starTotal - i * 3 > 0 ? Math.ceil((starTotal - i * 3) / 1) : 1)));
    // simpler: distribute exactly
    c.stars = Array(12).fill(1);
    let extra = starTotal - 12;
    for (let i = 0; extra > 0; i = (i + 1) % 12) { if (c.stars[i] < 3) { c.stars[i]++; extra--; } }
    eq(c.stars.reduce((a, b) => a + b, 0), starTotal, `fixture: ${starTotal} stars`);
    ok(campaignComplete(c), 'all scenes cleared = campaign complete');
    endingsSeen.add(endingFor(c).id);
  }
  eq(endingsSeen.size, 4, 'four star totals reach four different endings');
  eq(endingFor({ stars: Array(12).fill(3) }).id, 'master', '36 stars = Master of the Second Look');
}

console.log(`\nall ${n} tests passed`);
