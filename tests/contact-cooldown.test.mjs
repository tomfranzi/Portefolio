import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTACT_COOLDOWN_MS, remainingContactCooldown } from '../src/components/contactCooldown.ts';

test('délai de cinq minutes, puis formulaire disponible', () => {
  const sent = 1000000;
  assert.equal(CONTACT_COOLDOWN_MS, 300000);
  assert.equal(remainingContactCooldown(sent, sent), 300000);
  assert.equal(remainingContactCooldown(sent, sent + 299999), 1);
  assert.equal(remainingContactCooldown(sent, sent + 300000), 0);
  assert.equal(remainingContactCooldown(0, sent), 0);
  assert.equal(remainingContactCooldown(NaN, sent), 0);
  assert.equal(remainingContactCooldown(sent, sent - 1000), 300000);
});
