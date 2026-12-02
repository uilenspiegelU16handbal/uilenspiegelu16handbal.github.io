import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseKlassement, standingsLink } from '../js/lib/clubee.js';

// Zelfde opbouw als de Clubee-pagina "Standings": per reeks een kop, dan rijen
const rij = (p, naam, ...n) => `<tr><td>${p}.</td><td><a>${naam}</a></td>${n.map(x => `<td>${x}</td>`).join('')}<td>0</td></tr>`;
const kop = t => `<h3>${t}</h3><table><tr><th>#</th><th>Club</th><th>MP</th><th>W</th><th>D</th><th>L</th><th>GS</th><th>GA</th><th>GD</th><th>Pts</th></tr>`;
const html = `<nav>Overview Results Standings</nav><div>Season</div><div>2026/2027</div><div>Season</div>
  ${kop('Zone 1, JM16 C')}${rij(1, 'HK Waasmunster U16 VHV R (U16 M)', 8, 7, 0, 1, 288, 208, 80, 14)}${rij(2, 'Lebbeke U16 VHV R (U16 M)', 8, 2, 2, 4, 205, 223, -18, 6)}</table>
  ${kop('Zone 1, JM16 D')}${rij(1, 'Biobest Sasja U16 VHV R (U16 M/F)', 10, 10, 0, 0, 371, 141, 230, 20)}${rij(3, 'Uilenspiegel U16 VHV R (U16 M)', 9, 4, 1, 4, 277, 251, 26, 9)}</table>`;

test('parseKlassement: enkel de reeks met onze ploeg, alle kolommen', () => {
  const k = parseKlassement(html, 'Uilenspiegel U16 VHV R');
  assert.equal(k.reeks, 'Zone 1, JM16 D');
  assert.equal(k.rijen.length, 2);
  assert.deepEqual(k.rijen[1], { plaats: 3, ploeg: 'Uilenspiegel U16 VHV R (U16 M)', gespeeld: 9, gewonnen: 4, gelijk: 1, verloren: 4, voor: 277, tegen: 251, saldo: 26, punten: 9, eigen: true });
  assert.equal(k.rijen[0].eigen, false);
});

test('parseKlassement: ploeg niet gevonden -> null', () => {
  assert.equal(parseKlassement(html, 'Onbekend VHV'), null);
});

test('standingsLink: link naar de klassementpagina uit de competitiepagina', () => {
  const p = '<a href="/handballbelgium/standings-371073v4/leagues/18720/seasons/220">Standings</a>';
  assert.equal(standingsLink(p, 'https://www.clubee.com/handballbelgium/u16-j--982071v4'),
    'https://www.clubee.com/handballbelgium/standings-371073v4/leagues/18720/seasons/220');
  assert.equal(standingsLink('<p>niets</p>', 'https://www.clubee.com/x'), null);
});
