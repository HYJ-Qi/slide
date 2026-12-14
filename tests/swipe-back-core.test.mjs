import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clampIndicatorY,
  computeClassicProgress,
  computeDirectionalDrag,
  computeIndicatorProgress,
  computePredictiveCardTransform,
  computeRubberBandOffset,
  detectSwipeEdge,
  shouldCommitClassicSwipe,
  shouldCommitIndicatorSwipe,
} from '../src/swipe-back-kit/core/physics.ts';
import { ManagedStackAdapter } from '../src/swipe-back-kit/adapters/navigation/NavigationAdapter.ts';

test('detectSwipeEdge handles both, left-only, right-only, and Android inset offset', () => {
  const width = 400;
  // 0dp true edge
  assert.equal(detectSwipeEdge(12, width, 'both', 36, 0), 'left');
  assert.equal(detectSwipeEdge(388, width, 'both', 36, 0), 'right');
  assert.equal(detectSwipeEdge(200, width, 'both', 36, 0), null);

  // 24dp Android OS gesture avoidance inset -> band [24..60] and [340..376]
  assert.equal(detectSwipeEdge(10, width, 'both', 36, 24), null);
  assert.equal(detectSwipeEdge(30, width, 'both', 36, 24), 'left');
  assert.equal(detectSwipeEdge(355, width, 'both', 36, 24), 'right');
  assert.equal(detectSwipeEdge(390, width, 'both', 36, 24), null);

  // Edge restrictions
  assert.equal(detectSwipeEdge(355, width, 'left', 36, 24), null);
  assert.equal(detectSwipeEdge(30, width, 'right', 36, 24), null);
});

test('computeDirectionalDrag & progress behave symmetrically for left and right edges', () => {
  assert.equal(computeDirectionalDrag('left', 60), 60);
  assert.equal(computeDirectionalDrag('left', -20), 0);
  assert.equal(computeDirectionalDrag('right', -60), 60);
  assert.equal(computeDirectionalDrag('right', 25), 0);
  assert.equal(computeDirectionalDrag(null, 100), 0);

  assert.equal(computeIndicatorProgress(44, 88), 0.5);
  assert.equal(computeIndicatorProgress(88, 88), 1);
  assert.equal(computeIndicatorProgress(300, 88), 1.5);

  assert.equal(computeClassicProgress(200, 400), 0.5);
  assert.equal(computeClassicProgress(600, 400), 1);
});

test('computeRubberBandOffset is monotonically increasing and bounded by maxDistance', () => {
  const max = 140;
  const r1 = computeRubberBandOffset(30, max);
  const r2 = computeRubberBandOffset(90, max);
  const r3 = computeRubberBandOffset(300, max);

  assert.ok(r1 > 0 && r1 < r2 && r2 < r3);
  assert.ok(r3 < max);
  assert.equal(computeRubberBandOffset(0, max), 0);
});

test('clampIndicatorY respects safe area and padding', () => {
  assert.equal(clampIndicatorY(10, 800, 44, 34, 64), 108);
  assert.equal(clampIndicatorY(790, 800, 44, 34, 64), 702);
  assert.equal(clampIndicatorY(400, 800, 44, 34, 64), 400);
});

test('commit thresholds evaluate distance and inward velocity properly', () => {
  // Indicator distance commit
  assert.equal(shouldCommitIndicatorSwipe(90, 0, 'left', 88, 650), true);
  assert.equal(shouldCommitIndicatorSwipe(50, 100, 'left', 88, 650), false);

  // Indicator flick velocity commit (must exceed 28dp guard and move inward)
  assert.equal(shouldCommitIndicatorSwipe(35, 700, 'left', 88, 650), true);
  assert.equal(shouldCommitIndicatorSwipe(15, 900, 'left', 88, 650), false);
  assert.equal(shouldCommitIndicatorSwipe(40, -800, 'right', 88, 650), true);
  assert.equal(shouldCommitIndicatorSwipe(40, 800, 'right', 88, 650), false);

  // Classic slide commit
  assert.equal(shouldCommitClassicSwipe(0.4, 0, 'left', 0.38, 650), true);
  assert.equal(shouldCommitClassicSwipe(0.15, -700, 'right', 0.38, 650), true);
  assert.equal(shouldCommitClassicSwipe(0.15, 200, 'right', 0.38, 650), false);
});

test('computePredictiveCardTransform produces bounded transforms with directional sign', () => {
  const rest = computePredictiveCardTransform(0, 'left', 0, 400);
  assert.equal(rest.scale, 1);
  assert.equal(rest.borderRadius, 0);
  assert.equal(rest.translateX, 0);

  const leftFull = computePredictiveCardTransform(1, 'left', 50, 400);
  assert.ok(Math.abs(leftFull.scale - 0.9) < 1e-6);
  assert.equal(leftFull.borderRadius, 28);
  assert.equal(leftFull.translateX, 22);
  assert.equal(leftFull.prevScale, 1);

  const rightFull = computePredictiveCardTransform(1, 'right', -50, 400);
  assert.equal(rightFull.translateX, -22);
});

test('ManagedStackAdapter manages push, pop, replace, subscribers, and beforePop guards', async () => {
  const nav = new ManagedStackAdapter({ name: 'home', title: 'Home' });
  let notifications = 0;
  const unsub = nav.subscribe(() => {
    notifications += 1;
  });

  assert.equal(nav.canGoBack(), false);
  assert.equal(await nav.pop('gesture'), false);

  nav.push('detail', 'Detail', { id: 1 });
  assert.equal(nav.canGoBack(), true);
  assert.equal(nav.getStack().length, 2);

  const detailKey = nav.getStack()[1].key;
  let allowLeave = false;
  nav.setBeforePopGuard(detailKey, () => allowLeave);

  assert.equal(await nav.pop('gesture'), false);
  assert.equal(nav.getStack().length, 2);

  allowLeave = true;
  assert.equal(await nav.pop('gesture'), true);
  assert.equal(nav.getStack().length, 1);

  nav.push('temp', 'Temp');
  nav.replace('final', 'Final');
  assert.equal(nav.getStack()[1].name, 'final');
  assert.ok(notifications >= 4);

  unsub();
});
