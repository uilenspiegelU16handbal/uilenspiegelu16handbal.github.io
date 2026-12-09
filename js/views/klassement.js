// Klassement uit Clubee (U16): de reeks waarin onze ploeg speelt, per competitie. Staat bij de matchen.
import { esc } from '../ui.js';
import { korteNaam } from '../lib/clubee.js';
import { formatDatum } from '../lib/voortgang.js';
import { DATA_MAP, DATA_BESTAND, IS_TEST } from '../omgeving.js';
import { PLOEG } from '../config.js';
import { heeftFunctie } from '../lib/ploeg.js';

export async function klassementHtml() {
  if (!heeftFunctie(PLOEG, 'klassement')) return '';
  const lees = pad => fetch(`${pad}${DATA_BESTAND}?t=${Date.now()}`, { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null);
  // Testversie: eerst haar eigen kopie (test/data/), zodat een nieuw klassement te zien is voor het live staat
  const test = IS_TEST ? await lees('/test/data/') : null;
  const data = test?.klassementen?.length ? test : await lees(DATA_MAP);
  const lijst = data?.klassementen || [];
  if (!lijst.length) return '';
  return lijst.map(k => {
    const ik = k.rijen.find(r => r.eigen);
    return `<section class="kaart klassement">
      <div class="rij tussen"><h2>Klassement${k.competitie ? ` ${esc(k.competitie)}` : ''}</h2>
        ${ik ? `<span class="label ok">${ik.plaats}e · ${ik.punten} ptn</span>` : ''}</div>
      <p class="zacht">${esc(k.reeks)}${data.bijgewerkt ? ` · bijgewerkt ${formatDatum(data.bijgewerkt)}` : ''}</p>
      <div class="tabel-scroll"><table class="tabel klassement-tabel">
        <thead><tr><th>#</th><th>Ploeg</th><th title="Gespeeld">M</th><th title="Gewonnen">W</th><th title="Gelijk">G</th><th title="Verloren">V</th>
<th title="Doelsaldo">+/-</th><th title="Punten">Ptn</th></tr></thead>
        <tbody>${k.rijen.map(r => `<tr${r.eigen ? ' class="eigen-rij"' : ''}>
          <td>${r.plaats}</td><td translate="no">${esc(korteNaam(r.ploeg))}</td><td>${r.gespeeld}</td><td>${r.gewonnen}</td><td>${r.gelijk}</td><td>${r.verloren}</td>
          <td title="${r.voor}–${r.tegen}">${r.saldo > 0 ? '+' : ''}${r.saldo}</td><td><b>${r.punten}</b></td></tr>`).join('')}</tbody>
      </table></div>
      ${k.url ? `<p class="zacht" style="font-size:.85rem;margin-top:.5rem"><a href="${esc(k.url)}" target="_blank" rel="noopener">Volledig klassement op Clubee</a></p>` : ''}
    </section>`;
  }).join('');
}
