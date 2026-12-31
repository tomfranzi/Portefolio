import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateContact } from '../src/components/contactValidation.ts';

const valid = { name: 'Tom', email: 'test@example.com', message: 'Bonjour' };

test('normalise et accepte les champs valides', () => {
  assert.deepEqual(validateContact({ ...valid, name: ' Tom ', message: ' Bonjour ' }), { ok: true, data: valid });
  assert.equal(validateContact({ ...valid, message: 'ligne 1\nligne 2' }).ok, true);
});

test('refuse les champs vides, trop longs ou les caractères de contrôle', () => {
  for (const change of [
    { name: '' }, { name: 'a'.repeat(101) }, { name: 'X\nBcc:' },
    { email: 'invalide' }, { email: 'a@example.com\r\nBcc:x@y.fr' }, { email: 'x'.repeat(250) + '@x.fr' },
    { message: '' }, { message: 'x'.repeat(3001) }, { message: 'abc\0' },
  ]) assert.equal(validateContact({ ...valid, ...change }).ok, false);
});
