// Heren 1: persoonlijke stats van een speler uit de live gevolgde matchen (en de Clubee-goals).
// Waar schiet ik (per positie, doelkaart) en, voor een keeper, waar scoort de tegenstander en waar pak ik ze.
import { sb, q } from '../supabase.js';
import { toon, esc, laden, naamNV } from '../ui.js';
import { sessie } from '../app.js';
import { formatDatum } from '../lib/voortgang.js';
import { schotStats, keeperStats } from '../lib/live.js';
import { isDoelman } from '../lib/badges.js';
import { schotenHtml } from './overzicht.js';
import { opSeizoen, gekozenSeizoen } from '../seizoen-keuze.js';

const ZONE_PIJL = ['↖', '↑', '↗', '←', '•', '→', '↙', '↓', '↘'];

// Ons doel vanuit de keeper: per vak gestopt / op doel
function keeperDoelkaart(ev) {
  const opDoel = ev.filter(e => e.doelzone);
  if (!opDoel.length) return '<p class="zacht">Nog geen plekken in het doel genoteerd (dat gebeurt in de uitgebreide versie van het live volgen).</p>';
  const vakken = Array.from({ length: 9 }, (_, i) => {
    const hier = opDoel.filter(e => e.doelzone === i + 1);
    return { gestopt: hier.filter(e => e.soort === 'redding_keeper').length, totaal: hier.length };
  });
  const max = Math.max(1, ...vakken.map(v => v.totaal));
  return `<p class="zacht" style="text-align:center;margin:.2rem 0 .3rem">Gestopt / op doel per plek (gezien vanuit de schutter)</p>
    <div class="doel-raster doelkaart">${vakken.map((v, i) => `<div class="vak" style="background:color-mix(in srgb, var(--goed) ${v.totaal ? Math.round(12 + (v.totaal / max) * 55 * (v.gestopt / v.totaal)) : 0}%, var(--kaart))">
      ${v.totaal ? `<span><b>${v.gestopt}/${v.totaal}</b>${ZONE_PIJL[i]} gestopt</span>` : ''}</div>`).join('')}</div>`;
}

export async function mijnStatsView() {
  laden();
  const speler = await q(sb.from('players').select('id, naam, rugnummer, positie').eq('user_id', sessie.user.id).maybeSingle());
  if (!speler) { location.hash = '#/'; return; }
  const [goals, events, matches] = await Promise.all([
    q(sb.from('goals').select('match_id, aantal, zeven_m, twee_min').eq('player_id', speler.id)).catch(() => []),
    q(sb.from('match_events').select('*').eq('player_id', speler.id)).catch(() => []),
    q(sb.from('matches').select('id, datum, tegenstander, thuis, score_voor, score_tegen').order('datum', { ascending: false })),
  ]);
  const inSeizoen = new Set(opSeizoen(matches, m => m.datum).map(m => m.id));
  const mijnGoals = goals.filter(g => inSeizoen.has(g.match_id));
  const ev = events.filter(e => inSeizoen.has(e.match_id));
  const schoten = ev.filter(e => e.soort === 'schot');
  const st = schotStats(schoten);
  const keeperEv = ev.filter(e => e.soort === 'redding_keeper' || e.soort === 'tegengoal');
  const k = keeperStats(keeperEv).find(r => r.player_id === speler.id);
  const doelman = isDoelman(speler) || keeperEv.length > 0;
  const clubeeGoals = mijnGoals.reduce((t, g) => t + (g.aantal || 0), 0);
  const seizoen = gekozenSeizoen() === 'alle' ? 'Alle seizoenen' : `Seizoen ${gekozenSeizoen()}`;

  // Per match: Clubee-goals en/of live schoten (of keeper-acties)
  const perMatch = matches.filter(m => inSeizoen.has(m.id)).map(m => {
    const g = mijnGoals.find(x => x.match_id === m.id);
    const s = schoten.filter(e => e.match_id === m.id);
    const kk = keeperEv.filter(e => e.match_id === m.id);
    if (!g && !s.length && !kk.length) return null;
    return { m, goals: g?.aantal ?? null, schoten: s.length, raak: s.filter(e => e.resultaat === 'goal').length,
      reddingen: kk.filter(e => e.soort === 'redding_keeper').length, tegen: kk.filter(e => e.soort === 'tegengoal').length };
  }).filter(Boolean);

  toon(`<a class="terug" href="#/">← Home</a>
    <div class="paginakop"><div><h1>Mijn stats</h1><p class="zacht">${esc(speler.naam)} · ${seizoen}</p></div></div>
    <div class="stats">
      <div class="stat"><div class="titel">Goals (officieel)</div><div class="waarde">${clubeeGoals}</div><small class="zacht">${mijnGoals.length} matchen</small></div>
      <div class="stat"><div class="titel">Live: raak</div><div class="waarde ok-kleur">${st.pct != null ? `${st.pct}%` : '–'}</div><small class="zacht">${st.goals} op ${st.schoten} schoten</small></div>
      ${doelman ? `<div class="stat"><div class="titel">Als keeper gestopt</div><div class="waarde ok-kleur">${k?.pct != null ? `${k.pct}%` : '–'}</div><small class="zacht">${k ? `${k.reddingen} op ${k.schoten} schoten op doel` : 'nog niets'}</small></div>` : ''}
    </div>
    ${doelman ? `<section class="kaart"><h3>🧤 Als keeper</h3>${keeperEv.length ? keeperDoelkaart(keeperEv) : '<p class="zacht">Nog geen live gevolgde matchen in doel.</p>'}</section>` : ''}
    ${st.schoten ? schotenHtml(schoten, 'Waar schiet ik? <span class="zacht">(live gevolgde matchen)</span>')
      : '<section class="kaart"><h3>Waar schiet ik?</h3><p class="zacht">Nog geen schoten van jou in live gevolgde matchen.</p></section>'}
    <section class="kaart"><h3>Per match</h3>
      ${perMatch.length ? perMatch.map(r => `<a class="uitslag-rij" href="#/stats/${esc(r.m.id)}">
        <span><b>${naamNV(r.m.tegenstander)}</b><br><small class="zacht">${formatDatum(r.m.datum)} · ${r.m.thuis ? 'thuis' : 'uit'}</small></span>
        <span class="uitslag-score">${[
          r.goals != null ? `${r.goals} goals` : '',
          r.schoten ? `live ${r.raak}/${r.schoten}` : '',
          r.reddingen || r.tegen ? `🧤 ${r.reddingen}/${r.reddingen + r.tegen}` : '',
        ].filter(Boolean).join(' · ')}</span></a>`).join('') : '<p class="leeg">Nog geen matchen met stats van jou.</p>'}
    </section>`);
}
