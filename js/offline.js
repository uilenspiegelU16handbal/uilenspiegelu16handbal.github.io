// Werken zonder wifi (sporthal): wat de app nodig heeft om een match live te volgen, staat ook op het toestel.
// Acties zelf gaan al via de wachtrij (opslag.js); hier: inloggen/rol, matchgegevens, selectie en klok.
import { sb, q } from './supabase.js';
import { SUPABASE_URL, PLOEG } from './config.js';
import { esc, toon, naamNV } from './ui.js';
import { formatDatum } from './lib/voortgang.js';

const lees = (k, standaard = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? standaard; } catch { return standaard; } };
const schrijf = (k, v) => localStorage.setItem(k, JSON.stringify(v));

// Geen verbinding (of de server is niet bereikbaar)?
export const isNetwerkFout = e => !navigator.onLine || /fetch|network|load failed|offline|timeout/i.test(String(e?.message || e || ''));

// Ingelogde gebruiker uit de bewaarde sessie (ook als het token verlopen is en niet ververst kan worden zonder wifi)
export function bewaardeGebruiker() {
  const ref = (SUPABASE_URL.match(/https?:\/\/([^.]+)\./) || [])[1];
  const sessie = lees(PLOEG.opslagSleutel || `sb-${ref}-auth-token`);
  return sessie?.user || sessie?.currentSession?.user || null;
}

// Rol (trainer/speler/watcher) bewaren, zodat de app ook offline weet wat je mag
export const bewaarProfiel = (userId, p) => schrijf(`offline:profiel:${userId}`, p);
export const leesProfiel = userId => lees(`offline:profiel:${userId}`);

// Matchgegevens voor het live-scherm
export const bewaarMatch = m => m && schrijf(`live:${m.id}:match`, m);
export const leesMatch = id => lees(`live:${id}:match`);
export const bewaarSpelers = s => s && schrijf('offline:spelers', s);
export const leesSpelers = () => lees('offline:spelers');

// Klaarzetten terwijl er nog wifi is (bv. op de startpagina): de matchen van vandaag en alle spelers
export async function bereidOfflineVoor(matchIds) {
  const ids = [...new Set(matchIds.filter(Boolean))];
  if (!ids.length || !navigator.onLine) return;
  try {
    const [matches, spelers] = await Promise.all([
      q(sb.from('matches').select('*').in('id', ids)),
      q(sb.from('players').select('id, naam, rugnummer, positie').order('rugnummer', { nullsFirst: false }).order('naam')),
    ]);
    matches.forEach(bewaarMatch);
    bewaarSpelers(spelers);
  } catch { /* geen verbinding: dan maar niet */ }
}

// Selectie en klok die nog niet naar de server konden
export const selectieTeSturen = id => lees(`live:${id}:selectieTeSturen`);
export const zetSelectieTeSturen = (id, spelers) => schrijf(`live:${id}:selectieTeSturen`, spelers);
export const klokTeSturen = id => !!lees(`live:${id}:klokTeSturen`);
export const zetKlokTeSturen = (id, aan) => (aan ? schrijf(`live:${id}:klokTeSturen`, true) : localStorage.removeItem(`live:${id}:klokTeSturen`));

// Alles wat nog wacht voor deze match doorsturen (selectie, klok); geeft true als alles verstuurd is
export async function stuurOpenstaande(matchId, klok) {
  let ok = true;
  const sel = selectieTeSturen(matchId);
  if (sel) {
    try { await q(sb.rpc('zet_selectie', { wedstrijd: matchId, spelers: sel })); localStorage.removeItem(`live:${matchId}:selectieTeSturen`); } catch { ok = false; }
  }
  if (klokTeSturen(matchId) && klok) {
    try { await q(sb.rpc('zet_klok', { wedstrijd: matchId, klok })); zetKlokTeSturen(matchId, false); } catch { ok = false; }
  }
  return ok;
}

// Pagina als er geen verbinding is: de matchen die op dit toestel klaarstaan
export function toonOffline() {
  const matchen = Object.keys(localStorage).filter(k => /^live:[^:]+:match$/.test(k)).map(k => lees(k)).filter(Boolean)
    .sort((a, b) => String(b.datum).localeCompare(String(a.datum)));
  const wachtend = id => (lees(`live:${id}:wachtrij`, []) || []).length;
  toon(`<section class="kaart">
    <h2>📴 Geen verbinding</h2>
    <p>Geen wifi of mobiele data. Een match volgen kan gewoon verder: alles wordt op dit toestel bewaard
      en vanzelf doorgestuurd zodra er weer verbinding is.</p>
    ${matchen.length ? `<div class="match-lijst">${matchen.map(m => `<a class="uitslag-rij" href="#/live/${esc(m.id)}">
        <span><b>${naamNV(m.tegenstander)}</b><br><small class="zacht">${formatDatum(m.datum)} · ${m.thuis ? 'thuis' : 'uit'}</small></span>
        <span class="uitslag-score">${wachtend(m.id) ? `⏳ ${wachtend(m.id)} te versturen` : '▶ Verder volgen'}</span></a>`).join('')}</div>`
      : '<p class="zacht">Er staat nog geen match op dit toestel. Open de match één keer met verbinding (bv. in de kleedkamer), daarna werkt ze ook zonder.</p>'}
    <p style="margin-top:1rem"><button class="knop tweede" onclick="location.reload()">Opnieuw proberen</button></p>
  </section>`);
}
