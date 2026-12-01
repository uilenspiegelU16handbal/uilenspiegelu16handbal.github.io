import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vertaal } from '../js/lib/vertaal.js';

test('vertaal: vaste teksten, spaties blijven behouden', () => {
  assert.equal(vertaal('Ploegstats'), 'Stats équipe');
  assert.equal(vertaal('  Topschutters \n'), '  Meilleurs buteurs \n');
  assert.equal(vertaal('Inloggen'), 'Se connecter');
});

test('vertaal: dynamische teksten', () => {
  assert.equal(vertaal('Hoi Nyo 👋'), 'Salut Nyo 👋');
  assert.equal(vertaal('Seizoen 2026-2027'), 'Saison 2026-2027');
  assert.equal(vertaal('zaterdag 6 december'), 'samedi 6 décembre');
  assert.equal(vertaal('november 2026'), 'novembre 2026');
  assert.equal(vertaal('Geen matchen in maart'), 'Pas de matchs en mars');
  assert.equal(vertaal('Thuis tegen Besox Izegem'), 'À domicile contre Besox Izegem');
  assert.equal(vertaal('12/09/2026 · uit'), '12/09/2026 · extérieur');
  assert.equal(vertaal('3 gelijk · 2 verloren'), '3 nuls · 2 perdus');
  assert.equal(vertaal('25.4 per match'), '25.4 par match');
  assert.equal(vertaal('za'), 'sa');
  assert.equal(vertaal('Schot'), 'But');
  assert.equal(vertaal('GOAL'), 'BUT');
  assert.equal(vertaal('Do'), 'Je');
  assert.equal(vertaal('Seizoen 2026-27'), 'Saison 2026-27');
  assert.equal(vertaal('Donderdag 3 Dec'), 'Jeudi 3 Déc.');
});

test('vertaal: namen en onbekende tekst blijven ongewijzigd', () => {
  for (const t of ['Cas', 'Ilias Kiebooms', '#13 Nils Meyvis', '28 – 22', '', 'FR']) assert.equal(vertaal(t), t);
});
