import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wisselSelectie, spelersVoorMatch, MAX_SELECTIE } from '../js/lib/live.js';

test('wisselSelectie: aan/uit, maximum 16', () => {
  assert.equal(MAX_SELECTIE, 16);
  assert.deepEqual(wisselSelectie([], 'a'), { selectie: ['a'], vol: false });
  assert.deepEqual(wisselSelectie(['a', 'b'], 'a'), { selectie: ['b'], vol: false });
  const zestien = Array.from({ length: 16 }, (_, i) => 's' + i);
  assert.deepEqual(wisselSelectie(zestien, 'x'), { selectie: zestien, vol: true });
  assert.deepEqual(wisselSelectie(zestien, 's3').selectie.length, 15);
});

test('spelersVoorMatch: enkel de selectie, zonder selectie iedereen', () => {
  const spelers = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.deepEqual(spelersVoorMatch(spelers, ['c', 'a']).map(s => s.id), ['a', 'c']);
  assert.equal(spelersVoorMatch(spelers, null).length, 3);
  assert.equal(spelersVoorMatch(spelers, []).length, 3);
});
