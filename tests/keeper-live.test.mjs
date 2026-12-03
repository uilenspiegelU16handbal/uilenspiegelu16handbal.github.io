import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keeperStats, huidigeKeeper, scoreUitEvents } from '../js/lib/live.js';

const ev = [
  { soort: 'redding_keeper', player_id: 'cas', helft: 1, seconde: 10 },
  { soort: 'redding_keeper', player_id: 'cas', helft: 1, seconde: 50 },
  { soort: 'tegengoal', player_id: 'cas', helft: 1, seconde: 90 },
  { soort: 'tegengoal', player_id: 'seppe', helft: 2, seconde: 5 },
  { soort: 'tegengoal', helft: 2, seconde: 9 },
  { soort: 'schot', player_id: 'nils', resultaat: 'goal', helft: 1, seconde: 20 },
];

test('keeperStats: reddingen, tegengoals en % per keeper', () => {
  const s = keeperStats(ev);
  assert.deepEqual(s.find(r => r.player_id === 'cas'), { player_id: 'cas', reddingen: 2, tegen: 1, schoten: 3, pct: 67 });
  assert.deepEqual(s.find(r => r.player_id === 'seppe'), { player_id: 'seppe', reddingen: 0, tegen: 1, schoten: 1, pct: 0 });
  assert.equal(s.find(r => r.player_id === null).tegen, 1);
  assert.equal(s[0].player_id, 'cas');
});

test('keeper-reddingen tellen niet mee in de score', () => {
  assert.deepEqual(scoreUitEvents(ev), { voor: 1, tegen: 3 });
});

test('huidigeKeeper: bewaarde keuze, anders laatste keeper-actie', () => {
  assert.equal(huidigeKeeper(ev, 'x'), 'x');
  assert.equal(huidigeKeeper(ev, null), 'seppe');
  assert.equal(huidigeKeeper([], null), null);
});

import { zetKlok, klokSeconden, startKlok } from '../js/lib/live.js';
test('zetKlok: gepauzeerd en lopend naar een gekozen tijd', () => {
  const k = { helft: 1, basis: 100, sinds: null, helftDuur: 1800 };
  assert.equal(klokSeconden(zetKlok(k, 600, 5000), 9000), 600);
  const loopt = startKlok(k, 1000);
  const gezet = zetKlok(loopt, 900, 20000);
  assert.equal(klokSeconden(gezet, 20000), 900);
  assert.equal(klokSeconden(gezet, 30000), 910);
  assert.equal(klokSeconden(zetKlok(k, -5, 0), 0), 0);
});

import { eindeHelft, helftVoorbij } from '../js/lib/live.js';
test('eindeHelft: lopende klok stopt precies op het einde van de helft', () => {
  const k = { helft: 1, basis: 1790, sinds: 0, helftDuur: 1800 };
  assert.equal(eindeHelft(k, 5000), null);                 // 1795 s: nog bezig
  const gestopt = eindeHelft(k, 12000);                     // 1802 s: voorbij
  assert.deepEqual(gestopt, { helft: 1, basis: 1800, sinds: null, helftDuur: 1800 });
  assert.equal(helftVoorbij(gestopt, 99999), true);
  assert.equal(helftVoorbij({ ...k, sinds: null, basis: 600 }, 0), false);
  assert.equal(eindeHelft({ ...k, sinds: null }, 99999), null);   // gepauzeerd: niets doen
});
