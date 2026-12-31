import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterStudies, filters, linkedStudy, studies } from '../src/cases.ts';

test('chaque fiche a un lien distinct et un filtre', () => {
  for (const study of studies) {
    assert.match(study.slug, /^[a-z-]+$/);
    assert.equal(linkedStudy('#cas/' + study.slug), study);
    assert.equal(study.steps.length, 3);
    assert.ok(filters.includes(study.type));
    if (study.source) assert.equal(new URL(study.source[1]).protocol, 'https:');
  }
  assert.equal(linkedStudy('#cas/inconnu'), undefined);
  assert.equal(linkedStudy('#projets'), undefined);
});

test('les filtres répartissent toutes les fiches', () => {
  assert.deepEqual(filterStudies('Tous'), studies);
  assert.deepEqual(new Set(filters.slice(1).flatMap(filterStudies)), new Set(studies));
  assert.deepEqual(
    filterStudies('Réseaux & sécurité').map((s) => s.slug),
    ['fortigate', 'veille'],
  );
});
