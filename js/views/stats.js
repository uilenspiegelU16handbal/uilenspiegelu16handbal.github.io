// Statistieken van een wedstrijd (live ingegeven), ververst automatisch terwijl de watcher ingeeft.
// Trainer: via de wedstrijd. Heren 1: ook voor spelers, via Ploegstats.
import { sb, q } from '../supabase.js';
import { toon, esc, laden, bijVerlaten, naamNV } from '../ui.js';
import { PLOEGNAAM, PLOEG } from '../config.js';
import { heeftFunctie } from '../lib/ploeg.js';
import { sessie } from '../app.js';
import {
  scoreUitEvents, schotStats, resultaatVerdeling, filterHelft, actieveStraffen, formatKlok, klokSeconden, telSoort, keeperStats,
} from '../lib/live.js';

const ZONE_PIJL = ['↖', '↑', '↗', '←', '•', '→', '↙', '↓', '↘'];

// van = 'live': geopend vanuit het live-scherm, terug gaat dan naar de match
export async function statsView(matchId, van = null) {
  laden();
  const trainer = sessie.rol === 'trainer';
  let [match, spelers, events] = await Promise.all([
    q(sb.from('matches').select('*').eq('id', matchId).maybeSingle()),
    // Spelers zien enkel naam en rugnummer van ploegmaten (geen e-mailadressen)
    trainer ? q(sb.from('players').select('id, naam, rugnummer').order('rugnummer', { nullsFirst: false }).order('naam'))
      : q(sb.rpc('ploeg_spelers')).then(r => r ?? []),
    q(sb.from('match_events').select('*').eq('match_id', matchId)).catch(err => {
      throw new Error(/match_events|schema cache/i.test(err.message) ? 'Voer eerst supabase/update-5-live.sql uit in Supabase.' : err.message);
    }),
  ]);
  if (!match) throw new Error('Deze wedstrijd bestaat niet (meer).');
  // Heren 1: thuisploeg links op het scorebord
  const thuisLinks = !heeftFunctie(PLOEG, 'keeperLive') || match.thuis !== false;
  let helft = 0;              // 0 = hele match
  let laatsteUpdate = new Date();

  toon(`${van === 'live' ? `<a class="terug" href="#/live/${match.id}">← Terug naar de match</a>`
    : trainer ? `<a class="terug" href="#/wedstrijd/${match.id}">← Wedstrijd</a>` : '<a class="terug" href="#/ploegstats">← Ploegstats</a>'}
    <section class="scorebord">
      <div class="ploegen"><span>${naamNV(thuisLinks ? PLOEGNAAM : match.tegenstander)}</span><b id="sScore">0 – 0</b><span>${naamNV(thuisLinks ? match.tegenstander : PLOEGNAAM)}</span></div>
      <div class="klokrij"><span id="sHelft"></span><b id="sKlok">–</b></div>
      <div id="sStraffen" class="straffen"></div>
    </section>
    <div class="rij tussen" style="margin-bottom:1rem">
      <div class="tabs" id="tabs">
        <button data-h="0" class="actief">Hele match</button><button data-h="1">1e helft</button><button data-h="2">2e helft</button>
      </div>
      <span class="zacht" id="sLive"></span>
    </div>
    <div id="sInhoud"></div>`);

  const naam = id => spelers.find(s => s.id === id);
  const kort = s => s ? `#${s.rugnummer ?? '?'} ${s.naam}` : 'Onbekend';

  function tekenKlok() {
    const k = match.klok;
    // Heren 1: doorlopende matchtijd (2e helft van 30:00 tot 60:00)
    const extra = k && heeftFunctie(PLOEG, 'keeperLive') ? (k.helft - 1) * k.helftDuur : 0;
    document.getElementById('sKlok').textContent = k ? formatKlok(klokSeconden(k, Date.now()) + extra) : '–';
    document.getElementById('sHelft').textContent = k ? `${k.helft}e helft${k.sinds == null ? ' · gepauzeerd' : ''}` : 'klok niet gestart';
    const nu = k ? { helft: k.helft, seconde: klokSeconden(k, Date.now()) } : null;
    document.getElementById('sStraffen').innerHTML = nu ? actieveStraffen(events, nu, k.helftDuur).map(s =>
      `<span class="strafje ${s.tegen ? 'tegen' : ''}">⏱ ${s.tegen ? esc(match.tegenstander) : esc(kort(naam(s.player_id)))} ${formatKlok(s.resterend)}</span>`).join('') : '';
    const sec = Math.round((Date.now() - laatsteUpdate) / 1000);
    document.getElementById('sLive').textContent = `● live · bijgewerkt ${sec < 5 ? 'zonet' : `${sec} s geleden`}`;
  }

  // Keepers, 2 min en time-outs (enkel als er iets van ingegeven is)
  function extraTegels(ev) {
    const twee = telSoort(ev, 'twee_min'), tweeTegen = telSoort(ev, 'twee_min_tegen');
    const to = telSoort(ev, 'time_out'), toTegen = telSoort(ev, 'time_out_tegen');
    const red = telSoort(ev, 'redding_keeper');
    return [
      red ? (() => {
        const opDoel = red + telSoort(ev, 'tegengoal');
        return `<div class="stat"><div class="titel">Gestopt door onze keeper</div><div class="waarde ok-kleur">${Math.round((100 * red) / opDoel)}%</div><small class="zacht">${red} reddingen op ${opDoel} schoten op doel</small></div>`;
      })() : '',
      twee || tweeTegen ? `<div class="stat"><div class="titel">2 minuten</div><div class="waarde">${twee}</div><small class="zacht">tegenstander ${tweeTegen}</small></div>` : '',
      to || toTegen ? `<div class="stat"><div class="titel">Time-outs</div><div class="waarde">${to}</div><small class="zacht">tegenstander ${toTegen}</small></div>` : '',
    ].join('');
  }
  function keepersHtml(ev) {
    const k = keeperStats(ev).filter(r => r.schoten);
    if (!k.length || !ev.some(e => e.soort === 'redding_keeper')) return '';
    return `<section class="kaart"><h3>🧤 Keepers</h3>
      <table class="tabel"><thead><tr><th>Keeper</th><th>Reddingen</th><th>Tegengoals</th><th>Op doel</th><th>% gestopt</th></tr></thead>
      <tbody>${k.map(r => `<tr><td>${esc(r.player_id ? kort(naam(r.player_id)) : 'Onbekend')}</td><td><b>${r.reddingen}</b></td><td>${r.tegen}</td><td>${r.schoten}</td><td>${r.pct ?? '–'}${r.pct != null ? '%' : ''}</td></tr>`).join('')}</tbody></table>
      ${onsDoelHtml(ev)}
    </section>`;
  }
  // Waar in ons doel: per vak gestopt / op doel (enkel als er plekken ingegeven zijn, uitgebreide versie)
  function onsDoelHtml(ev) {
    const opDoel = ev.filter(e => (e.soort === 'redding_keeper' || e.soort === 'tegengoal') && e.doelzone);
    if (!opDoel.length) return '';
    const vakken = Array.from({ length: 9 }, (_, i) => {
      const hier = opDoel.filter(e => e.doelzone === i + 1);
      return { gestopt: hier.filter(e => e.soort === 'redding_keeper').length, totaal: hier.length };
    });
    const max = Math.max(1, ...vakken.map(v => v.totaal));
    return `<p class="zacht" style="text-align:center;margin:1rem 0 .3rem">Ons doel: gestopt / op doel per plek (gezien vanuit de schutter)</p>
      <div class="doel-raster doelkaart">${vakken.map((v, i) => `<div class="vak" style="background:color-mix(in srgb, var(--goed) ${v.totaal ? Math.round(12 + (v.totaal / max) * 55 * (v.gestopt / v.totaal)) : 0}%, var(--kaart))">
        ${v.totaal ? `<span><b>${v.gestopt}/${v.totaal}</b>${ZONE_PIJL[i]} gestopt</span>` : ''}</div>`).join('')}</div>`;
  }

  function teken() {
    const s = scoreUitEvents(events);
    document.getElementById('sScore').textContent = thuisLinks ? `${s.voor} – ${s.tegen}` : `${s.tegen} – ${s.voor}`;
    const ev = filterHelft(events, helft);
    const v = resultaatVerdeling(ev);
    const st = schotStats(ev);
    const sc = scoreUitEvents(ev);
    const maxPos = Math.max(1, ...st.perPositie.map(p => p.schoten));
    const maxZone = Math.max(1, ...st.perZone.map(z => z.goals + z.gestopt));
    const pctTekst = x => (x == null ? '–' : `${x}%`);

    const perSpeler = spelers.map(sp => {
      const eigen = ev.filter(e => e.player_id === sp.id);
      const r = resultaatVerdeling(eigen);
      const straf = eigen.filter(e => e.soort === 'twee_min').length;
      const verlies = telSoort(eigen, 'balverlies');
      if (!r.schoten && !straf && !verlies) return null;
      return { sp, r, straf, verlies };
    }).filter(Boolean).sort((a, b) => b.r.schoten - a.r.schoten);

    document.getElementById('sInhoud').innerHTML = !ev.length
      ? '<section class="kaart leeg"><p>Nog niets ingegeven' + (helft ? ' in deze helft' : '') + '. Dit scherm ververst vanzelf.</p></section>'
      : `
      <div class="stats">
        <div class="stat"><div class="titel">Schoten</div><div class="waarde">${v.schoten}</div></div>
        <div class="stat"><div class="titel">Goals</div><div class="waarde ok-kleur">${pctTekst(v.goal.pct)}</div><small class="zacht">${v.goal.aantal} goals</small></div>
        <div class="stat"><div class="titel">Gestopt door hun keeper</div><div class="waarde beter-kleur">${pctTekst(v.redding.pct)}</div><small class="zacht">${v.redding.aantal} reddingen</small></div>
        <div class="stat"><div class="titel">Mis (naast/over/paal)</div><div class="waarde rood">${pctTekst(v.mis.pct)}</div><small class="zacht">${v.mis.aantal} missers</small></div>
        <div class="stat"><div class="titel">Balverlies</div><div class="waarde">${telSoort(ev, 'balverlies')}</div></div>
        <div class="stat"><div class="titel">Tegengoals</div><div class="waarde">${sc.tegen}</div></div>
        ${extraTegels(ev)}
      </div>
      <div class="verdeling" title="Goals / reddingen / missers">
        <span class="v-goal" style="flex:${v.goal.aantal}"></span><span class="v-redding" style="flex:${v.redding.aantal}"></span><span class="v-mis" style="flex:${v.mis.aantal}"></span>
      </div>

      <div class="raster">
        <section class="kaart"><h3>Van waar wordt geschoten?</h3>
          ${st.perPositie.sort((a, b) => b.schoten - a.schoten).map(p => `<div class="pos-rij">
            <span>${esc(p.naam)}</span>
            <div class="pos-balk"><span class="pb-goal" style="width:${(p.goals / maxPos) * 100}%"></span><span class="pb-rest" style="width:${((p.schoten - p.goals) / maxPos) * 100}%"></span></div>
            <b>${p.goals}/${p.schoten}</b><small class="zacht">${p.pct}%</small></div>`).join('')}
          <p class="zacht" style="font-size:.85rem">Oranje = goal, grijs = gestopt of mis.</p>
        </section>
        <section class="kaart"><h3>Waar in het doel?</h3>
          <div class="doel-raster doelkaart">${st.perZone.map((z, i) => {
            const t = z.goals + z.gestopt;
            return `<div class="vak" style="background:color-mix(in srgb, var(--accent) ${t ? Math.round(12 + (t / maxZone) * 55) : 0}%, var(--kaart))">
              ${t ? `<span><b>${z.goals}/${t}</b>${ZONE_PIJL[i]} gescoord</span>` : ''}</div>`;
          }).join('')}</div>
          <p class="zacht" style="font-size:.85rem;text-align:center">Gescoord / op doel (goal + redding), gezien vanuit de schutter.</p>
        </section>
      </div>

      ${keepersHtml(ev)}
      ${match.selectie?.length ? `<section class="kaart"><h3>👥 Selectie <span class="zacht">${match.selectie.length}</span></h3><p>${spelers.filter(s => match.selectie.includes(s.id)).map(s => esc(kort(s))).join(' · ')}</p></section>` : ''}
      <section class="kaart"><h3>Per speler</h3>
        <table class="tabel"><thead><tr><th>Speler</th><th>Goals</th><th>Schoten</th><th>%</th><th>Gestopt</th><th>Mis</th><th>Balverlies</th><th>2 min</th></tr></thead>
        <tbody>${perSpeler.map(({ sp, r, straf, verlies }) => `<tr><td>${esc(kort(sp))}</td><td><b>${r.goal.aantal}</b></td><td>${r.schoten}</td>
          <td>${pctTekst(r.goal.pct)}</td><td>${r.redding.aantal}</td><td>${r.mis.aantal}</td><td>${verlies || ''}</td><td>${straf || ''}</td></tr>`).join('')}</tbody></table>
      </section>`;
    tekenKlok();
  }

  document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => {
    helft = Number(b.dataset.h);
    document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('actief', x === b));
    teken();
  });

  // ---------- Live verversen: Realtime, met elke 20 s een volledige herlading als vangnet ----------
  async function herlaad() {
    try {
      [events, match] = await Promise.all([
        q(sb.from('match_events').select('*').eq('match_id', matchId)),
        q(sb.from('matches').select('*').eq('id', matchId).single()),
      ]);
      laatsteUpdate = new Date();
      teken();
    } catch { /* geen verbinding: volgende keer opnieuw */ }
  }
  let wacht = null;
  const binnenkort = () => { clearTimeout(wacht); wacht = setTimeout(herlaad, 300); };
  const kanaal = sb.channel(`stats-${matchId}-${Date.now()}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'match_events', filter: `match_id=eq.${matchId}` }, binnenkort)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'matches', filter: `id=eq.${matchId}` }, binnenkort)
    .subscribe();
  const vangnet = setInterval(herlaad, 20000);
  const tik = setInterval(tekenKlok, 1000);
  bijVerlaten(() => { clearInterval(vangnet); clearInterval(tik); clearTimeout(wacht); sb.removeChannel(kanaal); });

  teken();
}
