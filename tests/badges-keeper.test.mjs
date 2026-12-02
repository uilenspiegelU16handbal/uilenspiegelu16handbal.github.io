import { test } from 'node:test';
import assert from 'node:assert/strict';
import { berekenBadges, isDoelman } from '../js/lib/badges.js';

const r = (datum, resultaat, doelzone, positie = 'LO') => ({ datum, resultaat, doelzone, positie });
const badge = (lijst, id) => lijst.find(b => b.id === id);

test('isDoelman: positie bevat Doelman', () => {
  assert.equal(isDoelman({ positie: 'Doelman' }), true);
  assert.equal(isDoelman({ positie: 'Linkerhoek, Doelman' }), true);
  assert.equal(isDoelman({ positie: 'Linkerhoek' }), false);
  assert.equal(isDoelman({}), false);
});

test('doelman krijgt keeper-badges in plaats van schiet- en matchbadges', () => {
  const b = berekenBadges({}, { doelman: true });
  const ids = b.map(x => x.id);
  for (const id of ['eerste-redding', 'muur', 'topdag', 'midden-dicht', 'dertig', 'spinnenweb', 'zeven-stopper', 'paraat', 'volhouder', 'eerlijk', 'groeier']) assert.ok(ids.includes(id), id);
  for (const id of ['eerste-schot', 'hattrick', 'honderd']) assert.ok(!ids.includes(id), id);
  assert.ok(berekenBadges({}).some(x => x.id === 'hattrick'));
});

test('keeper-badges uit de schoten op de doelman', () => {
  const tegen = [
    // dag 1: 11 op doel, 7 gestopt, midden dicht (3 middenschoten gered), 4 hoeken gered
    ...[1, 3, 7, 9, 2, 5, 8].map(z => r('2026-10-01', 'redding', z)),
    ...[4, 6, 1, 3].map(z => r('2026-10-01', 'goal', z)),
    r('2026-10-01', 'mis', null),
    // 7 m
    r('2026-10-02', 'redding', 8, '7M'), r('2026-10-02', 'redding', 1, '7M'), r('2026-10-02', 'redding', 3, '7M'),
  ];
  const b = berekenBadges({ tegen }, { doelman: true });
  assert.equal(badge(b, 'eerste-redding').behaald, true);
  assert.equal(badge(b, 'topdag').behaald, true);
  assert.equal(badge(b, 'spinnenweb').behaald, true);
  assert.equal(badge(b, 'zeven-stopper').behaald, true);
  assert.deepEqual(badge(b, 'muur').voortgang, { huidig: 10, doel: 100 });
  assert.deepEqual(badge(b, 'midden-dicht').voortgang, { huidig: 1, doel: 5 });
  assert.deepEqual(badge(b, 'dertig').voortgang, { huidig: 1, doel: 5 });
  assert.equal(badge(b, 'muur').telt, 'honderd');
});
