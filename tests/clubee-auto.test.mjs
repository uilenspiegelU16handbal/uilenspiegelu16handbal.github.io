import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planAutoImport } from '../js/lib/clubee.js';

const sp = (nr, initialen, goals = 0) => ({ nr, initialen, goals, zeven_m: 0, twee_min: 0 });
const data = {
  ploeg: 'Uilenspiegel',
  wedstrijden: [
    { clubee_id: 1, datum: '2026-11-01', thuis: 'Uilenspiegel D1', uit: 'Izegem D1 M', score_thuis: 20, score_uit: 18, spelers: [sp(9, 'N Y', 4)] },
    { clubee_id: 2, datum: '2026-11-08', thuis: 'Aalst D1 M', uit: 'Uilenspiegel D1', score_thuis: 25, score_uit: 27, spelers: [sp(9, 'N Y', 6), sp(77, 'L L', 2), sp(5, 'X Z', 1)] },
    { clubee_id: 3, datum: '2026-11-15', thuis: 'Uilenspiegel D1', uit: 'Gent D1 M', score_thuis: 30, score_uit: 21, spelers: [] },
  ],
};
const spelers = [{ id: 'nyo', naam: 'Nyo Yilmaz', rugnummer: 9 }, { id: 'liam', naam: 'Liam Luyten', rugnummer: 77 }];

test('planAutoImport: alleen nieuwe wedstrijden, met goals; al geïmporteerde blijven onaangeroerd', () => {
  const p = planAutoImport(data, spelers, [{ id: 'm1', clubee_id: 1, datum: '2026-11-01', tegenstander: 'Izegem' }]);
  assert.deepEqual(p.nieuw.map(w => w.clubee_id), [2, 3]);
  assert.deepEqual(p.koppel, []);
  assert.deepEqual(p.goals.map(g => [g.clubee_id, g.player_id, g.aantal]), [[2, 'nyo', 6], [2, 'liam', 2]]);
  assert.deepEqual(p.overgeslagen, [{ clubee_id: 2, nr: 5, initialen: 'X Z' }]);
});

test('planAutoImport: handmatig/live aangemaakte match op dezelfde dag tegen dezelfde ploeg wordt gekoppeld', () => {
  const p = planAutoImport(data, spelers, [{ id: 'live', clubee_id: null, datum: '2026-11-08', tegenstander: 'aalst' }, { id: 'm1', clubee_id: 1 }]);
  assert.deepEqual(p.koppel, [{ id: 'live', clubee_id: 2 }]);
  assert.deepEqual(p.nieuw.map(w => w.clubee_id), [2, 3]);
});

test('planAutoImport: niets nieuw -> leeg plan', () => {
  const p = planAutoImport(data, spelers, [1, 2, 3].map(i => ({ id: 'm' + i, clubee_id: String(i) })));
  assert.equal(p.nieuw.length + p.goals.length + p.koppel.length, 0);
});
