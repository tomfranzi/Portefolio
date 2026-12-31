import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clamp01, smoothstep, stickyProgress, viewportProgress, revealProgress } from '../src/hooks/scrollMath.ts';

test('la scène épinglée suit le défilement dans les deux sens', () => {
  assert.equal(stickyProgress(82, 2400, 900, 82), 0);
  const mid = stickyProgress(-700, 2400, 900, 82);
  assert.ok(mid > 0 && mid < 1);
  assert.equal(stickyProgress(-2000, 2400, 900, 82), 1);
  assert.equal(stickyProgress(-700, 2400, 900, 82), mid);
});

test('la progression d’une scène reste bornée et continue', () => {
  assert.equal(viewportProgress(844, 470, 844), 0);
  assert.equal(viewportProgress(-470, 470, 844), 1);
  assert.equal(viewportProgress(187, 470, 844), 0.5);
  assert.equal(clamp01(-10), 0);
  assert.equal(clamp01(4), 1);
  assert.equal(smoothstep(.5), .5);
});

test('les masques de mouvement sont réversibles et décalables', () => {
  const first = revealProgress(650, 900, 0);
  assert.ok(first > 0 && first < 1);
  assert.ok(revealProgress(650, 900, 2) < first);
  assert.equal(revealProgress(0, 900, 0), 1);
  assert.equal(revealProgress(950, 900, 0), 0);
  assert.equal(revealProgress(650, 900, 0), first);
});
