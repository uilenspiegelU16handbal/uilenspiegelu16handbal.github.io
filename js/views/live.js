// Live matchwatcher: tijdens de wedstrijd schoten, tegengoals en 2 minuten ingeven.
import { sb, q } from '../supabase.js';
import { toon, esc, laden, melding, bijVerlaten, naamNV } from '../ui.js';
import { PLOEGNAAM, PLOEG } from '../config.js';
import { heeftFunctie } from '../lib/ploeg.js';
import { isDoelman } from '../lib/badges.js';
import { isNetwerkFout, bewaarMatch, leesMatch, bewaarSpelers, leesSpelers, selectieTeSturen, zetSelectieTeSturen, zetKlokTeSturen, stuurOpenstaande } from '../offline.js';
import {
  VELDPOSITIES, RESULTATEN, positieNaam, scoreUitEvents, actieveStraffen, formatKlok,
  klokSeconden, startKlok, pauzeerKlok, volgendeHelft, huidigeKeeper, zetKlok, eindeHelft, helftVoorbij, wisselSelectie, spelersVoorMatch, MAX_SELECTIE,
} from '../lib/live.js';
import { sessie } from '../app.js';
import { leesKlok, bewaarKlok, lokaleEvents, haalVanServer, voegToe, verwijder, synchroniseer, wachtend } from '../live-opslag.js';

const ZONE_PIJL = ['↖', '↑', '↗', '←', '•', '→', '↙', '↓', '↘'];

export async function liveView(matchId) {
  laden();
  // Met verbinding: van de server (en bewaren op het toestel); zonder: de bewaarde kopie
  let match, spelers;
  try {
    [match, spelers] = await Promise.all([
      q(sb.from('matches').select('*').eq('id', matchId).maybeSingle()),
      q(sb.from('players').select('id, naam, rugnummer, positie').order('rugnummer', { nullsFirst: false }).order('naam')),
    ]);
    bewaarMatch(match); bewaarSpelers(spelers);
  } catch (e) {
    if (!isNetwerkFout(e)) throw e;
    match = leesMatch(matchId); spelers = leesSpelers();
    if (!match || !spelers) throw e;
  }
  if (!match) throw new Error('Deze wedstrijd bestaat niet (meer).');
  // Selectie die nog niet verstuurd kon worden, gaat voor
  if (selectieTeSturen(matchId)) match.selectie = selectieTeSturen(matchId);
  try { await haalVanServer(matchId); } catch (err) {
    if (/match_events|schema cache/i.test(err.message)) throw new Error('Voer eerst supabase/update-5-live.sql uit in Supabase.');
    // geen verbinding: verder met de lokale kopie
  }

  const spelerVan = id => spelers.find(s => s.id === id);
  const kort = s => s ? `#${s.rugnummer ?? '?'} ${s.naam.split(' ')[0]}` : 'Onbekend';
  // Duur van een helft: vast per ploeg (Heren 1: 30 min), anders die van de match (U16: 25 min)
  const helftMinuten = PLOEG.helftMinuten || match.helft_minuten || 25;
  let klok = leesKlok(matchId, helftMinuten);
  // Klok van de server nemen als die recenter is (bv. andere gsm)
  if (match.klok && (match.klok.bijgewerkt || 0) > (klok.bijgewerkt || 0)) klok = match.klok;
  klok = { ...klok, helftDuur: helftMinuten * 60 };
  const deelKlok = () => {
    klok = { ...klok, bijgewerkt: Date.now() };
    bewaarKlok(matchId, klok);
    zetKlokTeSturen(matchId, true);
    sb.rpc('zet_klok', { wedstrijd: matchId, klok }).then(({ error }) => { if (!error) zetKlokTeSturen(matchId, false); }, () => {});
  };
  let events = lokaleEvents(matchId);
  // Heren 1: keeper in doel + "Keeper pakt"
  const metKeeper = heeftFunctie(PLOEG, 'keeperLive');
  const KEEPER_SLEUTEL = `keeper-${matchId}`;
  // Heren 1: selectie voor deze match (max 16). Tijdens de match kies je enkel uit de selectie.
  let selectie = metKeeper ? (match.selectie || []) : [];
  const kiesbaar = () => (metKeeper ? spelersVoorMatch(spelers, selectie) : spelers);
  // Enkel spelers met de positie Doelman kunnen in doel staan (uit de selectie; zonder doelman in de selectie: alle doelmannen)
  const doelmannen = () => { const k = kiesbaar().filter(isDoelman); return k.length ? k : spelers.filter(isDoelman); };
  let keeper = huidigeKeeper(events, localStorage.getItem(KEEPER_SLEUTEL));
  if (keeper && !doelmannen().some(d => d.id === keeper)) keeper = null;
  // Simpele versie (wie scoorde/miste, 2 min) of uitgebreide (met plaats en doelzone), per ploeg onthouden.
  // Standaard: Heren 1 simpel, U16 uitgebreid (zoals vroeger).
  const MODUS_SLEUTEL = `liveModus:${PLOEG.id}`;
  const heren1 = PLOEG.id === 'heren1';
  const modus = localStorage.getItem(MODUS_SLEUTEL) ?? (heren1 ? localStorage.getItem('liveModus') : null) ?? (heren1 ? 'simpel' : 'uitgebreid');
  const simpel = modus !== 'uitgebreid';
  // Scorebord: links staat de thuisploeg (bij een uitmatch dus de tegenstander)
  const thuisLinks = !metKeeper || match.thuis !== false;
  const MAX_TO = 3;

  toon(`<div class="live">
    <a class="terug" href="${sessie.rol !== 'trainer' ? '#/watcher' : `#/wedstrijd/${match.id}`}">← ${sessie.rol !== 'trainer' ? 'Wedstrijden' : 'Wedstrijd'}</a>
    <section class="scorebord">
      ${thuisLinks
        ? `<div class="ploegen"><span>${naamNV(PLOEGNAAM)}</span><b id="score">0 – 0</b><span>${naamNV(match.tegenstander)}</span></div>`
        : `<div class="ploegen"><span>${naamNV(match.tegenstander)}</span><b id="score">0 – 0</b><span>${naamNV(PLOEGNAAM)}</span></div>`}
      <div class="klokrij">
        <span id="helft"></span><button class="klok-knop" id="klok" title="Tik om de tijd aan te passen">0:00</button>
        <button class="knop klein" id="klokKnop">▶ Start</button>
        <button class="knop tweede klein" id="helftKnop">2e helft</button>
      </div>
      <div id="straffen" class="straffen"></div>
      <p class="helft-einde" id="helftEinde" hidden></p>
      ${metKeeper ? '<div class="keeper-balk"><button class="keeper-keuze" id="selectieKnop"></button><button class="keeper-keuze" id="keeperKnop"></button></div>' : ''}
    </section>
    <div class="live-modus"><div class="tabs">
      <button data-modus="simpel" class="${simpel ? 'actief' : ''}">Simpel</button>
      <button data-modus="uitgebreid" class="${simpel ? '' : 'actief'}">Uitgebreid</button></div></div>
    <div class="live-knoppen">
      <button class="live-knop schot" id="kGoal">Goal</button>
      <button class="live-knop mis" id="kMis">Mis</button>
      ${metKeeper ? (() => {
        const to = (id, naam) => `<button class="live-knop to-knop" id="${id}">⏱<b>Time-out</b><small>${esc(naam)}</small><small id="${id}N"></small></button>`;
        const wij = to('toWij', PLOEG.kort), zij = to('toZij', match.tegenstander);
        return `<div class="keeper-rij">${thuisLinks ? wij : zij}
          <button class="live-knop keeper" id="kKeeper">🧤 Keeper pakt</button>
          <button class="live-knop tegen" id="kTegen">Goal tegenstander</button>${thuisLinks ? zij : wij}</div>`;
      })() : '<button class="live-knop tegen" id="kTegen">Tegengoal</button>'}
      <button class="live-knop straf" id="kStraf">2 min</button>
      <button class="live-knop verlies${metKeeper ? '' : ' breed'}" id="kVerlies">Balverlies</button>
      <button class="live-knop terugdraai breed" id="kOngedaan">↶ Ongedaan</button>
    </div>
    <p class="sync zacht" id="sync"></p>
    ${metKeeper ? `<a class="knop tweede stats-knop" href="#/stats/${match.id}/live">📊 Stats van de match bekijken</a>` : ''}
    <section class="kaart"><h3>Verloop</h3><div id="log"></div></section>
  </div>
  <div class="paneel" id="paneel" hidden></div>
  <div class="to-scherm" id="toScherm" hidden><div class="to-binnen">
    <p class="to-wie" id="toWie"></p>
    <b class="to-teller" id="toTeller">1:00</b>
    <button class="live-knop schot to-hervat" id="toHervat">▶ Hervat match</button>
    <button class="knop-link zacht" id="toSluit">Nu al hervatten</button>
  </div></div>`);

  // ---------- Tekenen ----------
  const nuKlok = () => ({ helft: klok.helft, seconde: klokSeconden(klok, Date.now()) });

  // Heren 1: aantal helften; op het einde van een helft stopt de klok vanzelf
  const AANTAL_HELFTEN = 2;
  // Heren 1: doorlopende matchtijd (2e helft telt verder van 30:00 tot 60:00)
  const doorlopend = (sec, helft = klok.helft) => (metKeeper ? sec + (helft - 1) * klok.helftDuur : sec);
  function tekenKlok() {
    if (metKeeper) {
      const gestopt = eindeHelft(klok, Date.now());
      if (gestopt) {
        klok = gestopt; deelKlok();
        melding(klok.helft >= AANTAL_HELFTEN ? 'Einde van de match' : `Einde ${klok.helft}e helft · klok gepauzeerd`);
      }
    }
    const sec = klokSeconden(klok, Date.now());
    document.getElementById('klok').textContent = formatKlok(doorlopend(sec));
    document.getElementById('klok').classList.toggle('over', sec >= klok.helftDuur);
    document.getElementById('helft').textContent = `${klok.helft}e helft`;
    const voorbij = metKeeper && helftVoorbij(klok, Date.now());
    const matchKlaar = voorbij && klok.helft >= AANTAL_HELFTEN;
    const kk = document.getElementById('klokKnop');
    kk.textContent = klok.sinds != null ? '⏸ Pauze' : voorbij ? (matchKlaar ? 'Match afgelopen' : `▶ Start ${klok.helft + 1}e helft`) : '▶ Start';
    kk.disabled = matchKlaar;
    const einde = document.getElementById('helftEinde');
    einde.hidden = !voorbij;
    if (voorbij) einde.innerHTML = matchKlaar
      ? `🏁 <b>Einde van de match</b> · <a href="#/stats/${match.id}/live">Bekijk de stats</a>`
      : `⏸ <b>Einde ${klok.helft}e helft</b> · tik op Start voor de ${klok.helft + 1}e helft`;
    // Er zijn maar 2 helften: in de 2e helft geen knop naar een "3e helft"
    const hk = document.getElementById('helftKnop');
    hk.textContent = `${klok.helft + 1}e helft`;
    hk.hidden = klok.helft >= 2;
    const straffen = actieveStraffen(events, nuKlok(), klok.helftDuur);
    document.getElementById('straffen').innerHTML = straffen.map(s =>
      `<span class="strafje ${s.tegen ? 'tegen' : ''}">⏱ ${s.tegen ? esc(match.tegenstander) : esc(kort(spelerVan(s.player_id)))} ${formatKlok(s.resterend)}</span>`).join('');
  }

  function beschrijf(e) {
    const zone = e.doelzone ? ` ${ZONE_PIJL[e.doelzone - 1]}` : '';
    if (e.soort === 'tegengoal') return `<span class="rood">Tegengoal</span>${zone}${e.player_id ? ` · keeper <b>${esc(kort(spelerVan(e.player_id)))}</b>` : ''}`;
    if (e.soort === 'redding_keeper') return `🧤 <span class="ok">Redding</span>${zone} <b>${esc(kort(spelerVan(e.player_id)))}</b>`;
    if (e.soort === 'twee_min_tegen') return `2 min ${naamNV(match.tegenstander)}`;
    if (e.soort === 'time_out') return `⏱ Time-out ${naamNV(PLOEGNAAM)}`;
    if (e.soort === 'time_out_tegen') return `⏱ Time-out ${naamNV(match.tegenstander)}`;
    if (e.soort === 'twee_min') return `2 min <b>${esc(kort(spelerVan(e.player_id)))}</b>`;
    if (e.soort === 'balverlies') return e.player_id ? `Balverlies <b>${esc(kort(spelerVan(e.player_id)))}</b>` : 'Balverlies';
    const res = e.resultaat === 'goal' ? '<span class="ok">GOAL</span>' : esc(RESULTATEN[e.resultaat] || '');
    return `<b>${esc(kort(spelerVan(e.player_id)))}</b>${e.positie ? ` · ${esc(positieNaam(e.positie))}` : ''} → ${res} ${e.doelzone ? ZONE_PIJL[e.doelzone - 1] : ''}`;
  }

  function tekenKeeper() {
    const sk = document.getElementById('selectieKnop');
    if (sk) sk.innerHTML = selectie.length ? `👥 Selectie: <b>${selectie.length}/${MAX_SELECTIE}</b> <span class="zacht">wijzig</span>` : '👥 Kies de selectie';
    const k = document.getElementById('keeperKnop');
    if (k) k.innerHTML = keeper ? `🧤 In doel: <b>${esc(kort(spelerVan(keeper)))}</b> <span class="zacht">wissel</span>` : '🧤 Kies de keeper in doel';
  }

  function tekenAlles() {
    events = lokaleEvents(matchId);
    tekenKeeper();
    const s = scoreUitEvents(events);
    document.getElementById('score').textContent = thuisLinks ? `${s.voor} – ${s.tegen}` : `${s.tegen} – ${s.voor}`;
    if (metKeeper) {
      const to = soort => events.filter(e => e.soort === soort).length;
      [['toWij', 'time_out'], ['toZij', 'time_out_tegen']].forEach(([id, soort]) => {
        const n = to(soort);
        document.getElementById(id + 'N').textContent = `${n}/${MAX_TO}`;
        document.getElementById(id).disabled = n >= MAX_TO;
      });
    }
    document.getElementById('log').innerHTML = events.length ? [...events].reverse().map(e => `
      <div class="logrij"><span class="zacht">${e.helft}e ${formatKlok(doorlopend(e.seconde, e.helft))}</span><span>${beschrijf(e)}</span>
        <button class="knop-link zacht" data-weg="${e.id}" aria-label="Verwijderen">✕</button></div>`).join('')
      : '<p class="zacht">Nog niets ingegeven. Start de klok en tik op een knop.</p>';
    document.querySelectorAll('[data-weg]').forEach(b => b.onclick = () => {
      if (!confirm('Deze actie verwijderen?')) return;
      verwijder(matchId, b.dataset.weg); tekenAlles(); stuur();
    });
    const w = wachtend(matchId);
    document.getElementById('sync').textContent = w ? `⏳ ${w} actie(s) wachten op verbinding…` : '✓ Alles opgeslagen';
    tekenKlok();
  }

  async function stuur() {
    try { await synchroniseer(matchId); } catch { /* geen verbinding: later opnieuw */ }
    await stuurOpenstaande(matchId, klok).catch(() => {});
    const w = wachtend(matchId);
    document.getElementById('sync').textContent = w ? `⏳ ${w} actie(s) wachten op verbinding…` : '✓ Alles opgeslagen';
  }

  function bewaar(rij) {
    voegToe(matchId, rij);
    tekenAlles();
    stuur();
  }

  // ---------- Paneel met stappen ----------
  const paneel = document.getElementById('paneel');
  const sluit = () => { paneel.hidden = true; paneel.innerHTML = ''; };

  function toonPaneel(titel, inhoud, koppel) {
    paneel.innerHTML = `<div class="paneel-binnen"><div class="paneel-kop"><h2>${titel}</h2>
      <button class="knop-link" id="sluit" aria-label="Sluiten">✕</button></div>${inhoud}</div>`;
    paneel.hidden = false;
    document.getElementById('sluit').onclick = sluit;
    koppel();
  }

  function kiesSpeler(titel, extraKnop, klaar, lijst = kiesbaar()) {
    toonPaneel(titel, `<div class="speler-tegels">${lijst.map(s => `
        <button class="speler-tegel" data-id="${s.id}"><b>${esc(s.rugnummer ?? '?')}</b><span>${esc(s.naam.split(' ')[0])}</span></button>`).join('')}
      ${extraKnop || ''}</div>`, () => {
      paneel.querySelectorAll('[data-id]').forEach(b => b.onclick = () => klaar(b.dataset.id));
    });
  }

  // vast: 'goal' of 'mis' (aparte knoppen) of niets (één knop "Goal / mis")
  function schotFlow(vast) {
    const moment = nuKlok();
    const schot = { soort: 'schot', helft: moment.helft, seconde: moment.seconde };
    kiesSpeler(vast === 'goal' ? 'Wie scoorde?' : vast === 'mis' ? 'Wie miste?' : 'Wie schoot?', '', id => {
      schot.player_id = id;
      if (simpel) {
        toonPaneel(esc(kort(spelerVan(id))), `<div class="resultaten">
            <button class="live-knop goal" data-res="goal">GOAL</button>
            <button class="live-knop mis" data-res="mis">Gemist</button></div>`, () => {
          paneel.querySelectorAll('[data-res]').forEach(r => r.onclick = () => { schot.resultaat = r.dataset.res; bewaar(schot); sluit(); });
        });
        return;
      }
      const knop = code => `<button class="veld-zone z-${code}" data-pos="${code}">${esc(positieNaam(code))}</button>`;
      toonPaneel(`${esc(kort(spelerVan(id)))} · vanaf waar?`, `<div class="veld">
          <div class="veld-doel"></div><div class="veld-6m"></div>
          ${VELDPOSITIES.map(p => knop(p.code)).join('')}</div>`, () => {
        paneel.querySelectorAll('[data-pos]').forEach(b => b.onclick = () => {
          schot.positie = b.dataset.pos;
          const naarZone = () => toonPaneel(`Waar in het doel? <span class="zacht">(gezien vanuit de schutter)</span>`, `<div class="doel-raster">
              ${ZONE_PIJL.map((p, i) => `<button data-zone="${i + 1}">${p}</button>`).join('')}</div>
            <button class="knop tweede" id="overslaan" style="margin-top:1rem">Overslaan</button>`, () => {
            paneel.querySelectorAll('[data-zone]').forEach(z => z.onclick = () => { schot.doelzone = Number(z.dataset.zone); bewaar(schot); sluit(); });
            document.getElementById('overslaan').onclick = () => { bewaar(schot); sluit(); };
          });
          if (vast === 'goal') { schot.resultaat = 'goal'; return naarZone(); }
          toonPaneel(`${esc(kort(spelerVan(id)))} · ${esc(positieNaam(schot.positie))}`, `<div class="resultaten">
              ${vast === 'mis' ? '' : '<button class="live-knop goal" data-res="goal">GOAL</button>'}
              <button class="live-knop redding" data-res="redding">Redding</button>
              <button class="live-knop mis" data-res="mis">Mis (naast/over/paal)</button></div>`, () => {
            paneel.querySelectorAll('[data-res]').forEach(r => r.onclick = () => {
              schot.resultaat = r.dataset.res;
              if (schot.resultaat === 'mis') { bewaar(schot); sluit(); return; }
              naarZone();
            });
          });
        });
      });
    });
  }

  // ---------- Knoppen ----------
  // Simpele versie: aparte knoppen Goal en Mis, daarna enkel kiezen wie
  const snelSchot = resultaat => {
    const m = nuKlok();
    kiesSpeler(resultaat === 'goal' ? 'Wie scoorde?' : 'Wie miste?', '', id => {
      bewaar({ soort: 'schot', resultaat, player_id: id, helft: m.helft, seconde: m.seconde }); sluit();
    });
  };
  // Simpel: enkel wie; uitgebreid: wie, van waar en waar in het doel
  document.getElementById('kGoal')?.addEventListener('click', () => (simpel ? snelSchot('goal') : schotFlow('goal')));
  document.getElementById('kMis')?.addEventListener('click', () => (simpel ? snelSchot('mis') : schotFlow('mis')));
  // Time-out: noteren en de klok stilzetten
  // Time-out: 1 minuut aftellen, daarna een grote knop om de klok te hervatten.
  // Het begin wordt bewaard, zodat het aftellen doorloopt als de pagina herladen wordt.
  const TO_SLEUTEL = `timeout-${matchId}`, TO_DUUR = 60;
  function tekenTimeOut() {
    const scherm = document.getElementById('toScherm');
    const bewaard = JSON.parse(localStorage.getItem(TO_SLEUTEL) || 'null');
    if (!scherm || !bewaard) { if (scherm) scherm.hidden = true; return; }
    const rest = Math.max(0, TO_DUUR - Math.floor((Date.now() - bewaard.sinds) / 1000));
    scherm.hidden = false;
    document.getElementById('toWie').textContent = `⏱ Time-out ${bewaard.wie}`;
    document.getElementById('toTeller').textContent = rest ? formatKlok(rest) : 'Klaar!';
    document.getElementById('toHervat').hidden = rest > 0;
    document.getElementById('toSluit').hidden = rest === 0;
    scherm.classList.toggle('klaar', rest === 0);
  }
  function hervat() {
    localStorage.removeItem(TO_SLEUTEL);
    if (klok.sinds == null) { klok = startKlok(klok, Date.now()); deelKlok(); }
    tekenKlok(); tekenTimeOut();
  }
  document.getElementById('toHervat').onclick = hervat;
  document.getElementById('toSluit').onclick = hervat;

  const timeOut = (soort, wie) => {
    const m = nuKlok();
    bewaar({ soort, helft: m.helft, seconde: m.seconde });
    if (klok.sinds != null) { klok = pauzeerKlok(klok, Date.now()); deelKlok(); tekenKlok(); }
    localStorage.setItem(TO_SLEUTEL, JSON.stringify({ sinds: Date.now(), wie }));
    tekenTimeOut();
  };
  document.getElementById('toWij')?.addEventListener('click', () => timeOut('time_out', PLOEGNAAM));
  document.getElementById('toZij')?.addEventListener('click', () => timeOut('time_out_tegen', match.tegenstander));
  // Keeper kiezen: keepers (positie Doelman) eerst
  function kiesKeeper(daarna) {
    if (!doelmannen().length) {
      toonPaneel('Welke keeper staat in doel?', `<p>Er is nog geen speler met de positie <b>Doelman</b>. ${sessie.rol === 'trainer'
        ? 'Geef de keeper(s) eerst de positie Doelman bij <a href="#/spelers">Spelers</a>.' : 'Vraag de trainer om de keeper(s) de positie Doelman te geven.'}</p>`, () => {});
      return;
    }
    kiesSpeler('Welke keeper staat in doel?', '', id => {
      keeper = id; localStorage.setItem(KEEPER_SLEUTEL, id);
      sluit(); tekenKeeper();
      daarna?.();
    }, doelmannen());
  }

  // Selectie: spelers aan- en uitvinken (max 16), dan opslaan voor iedereen die deze match volgt
  function kiesSelectie(daarna) {
    let keuze = [...selectie];
    const teken = () => toonPaneel(`Selectie <span class="zacht">${keuze.length}/${MAX_SELECTIE}</span>`, `
      ${daarna ? '<p style="margin-top:0"><b>Kies eerst de selectie, daarna start de match.</b></p>' : ''}
      <p class="zacht" style="margin-top:0">Tik de spelers aan die op het wedstrijdblad staan (spelers + bank, maximum ${MAX_SELECTIE}).</p>
      <div class="speler-tegels">${spelers.map(s => `<button class="speler-tegel${keuze.includes(s.id) ? ' gekozen' : ''}" data-sel="${s.id}">
        <b>${esc(s.rugnummer ?? '?')}</b><span>${esc(s.naam.split(' ')[0])}${isDoelman(s) ? ' 🧤' : ''}</span></button>`).join('')}</div>
      <div class="rij" style="margin-top:1rem"><button class="knop" id="selOpslaan">Selectie opslaan</button>
        ${keuze.length ? '<button class="knop tweede" id="selLeeg">Alles uit</button>' : ''}</div>`, () => {
      paneel.querySelectorAll('[data-sel]').forEach(b => b.onclick = () => {
        const r = wisselSelectie(keuze, b.dataset.sel);
        if (r.vol) return melding(`Maximum ${MAX_SELECTIE} spelers in de selectie.`, 'fout');
        keuze = r.selectie; teken();
      });
      const leeg = document.getElementById('selLeeg');
      if (leeg) leeg.onclick = () => { keuze = []; teken(); };
      document.getElementById('selOpslaan').onclick = async () => {
        try {
          await q(sb.rpc('zet_selectie', { wedstrijd: matchId, spelers: keuze }));
          selectie = keuze; match.selectie = keuze; bewaarMatch(match);
          if (keeper && !doelmannen().some(d => d.id === keeper)) { keeper = null; localStorage.removeItem(KEEPER_SLEUTEL); }
          sluit(); tekenKeeper();
          melding('Selectie opgeslagen');
          daarna?.();
        } catch (err) {
          if (isNetwerkFout(err)) {
            // Geen verbinding: op dit toestel bewaren en later doorsturen
            zetSelectieTeSturen(matchId, keuze);
            match.selectie = keuze; bewaarMatch(match);
            selectie = keuze;
            if (keeper && !doelmannen().some(d => d.id === keeper)) { keeper = null; localStorage.removeItem(KEEPER_SLEUTEL); }
            sluit(); tekenKeeper();
            melding('Selectie bewaard op dit toestel; wordt doorgestuurd zodra er verbinding is');
            daarna?.();
            return;
          }
          melding(/zet_selectie|schema cache/i.test(err.message) ? 'Voer eerst supabase/update-23-selectie.sql uit in Supabase.' : err.message, 'fout');
        }
      };
    });
    teken();
  }
  document.getElementById('selectieKnop')?.addEventListener('click', () => kiesSelectie());
  // Actie van de tegenstander, gekoppeld aan de keeper in doel (eerst kiezen als er nog geen is)
  function keeperActie(soort, tekst) {
    const m = nuKlok();
    const rij = () => ({ soort, player_id: keeper, helft: m.helft, seconde: m.seconde });
    // Uitgebreid: ook waar in ons doel (gezien vanuit de schutter van de tegenstander)
    const doe = () => {
      if (simpel) { bewaar(rij()); melding(tekst); return; }
      toonPaneel(`${soort === 'redding_keeper' ? '🧤 Redding' : 'Goal tegenstander'} · waar in het doel? <span class="zacht">(gezien vanuit de schutter)</span>`,
        `<div class="doel-raster">${ZONE_PIJL.map((p, i) => `<button data-zone="${i + 1}">${p}</button>`).join('')}</div>
        <button class="knop tweede" id="overslaan" style="margin-top:1rem">Overslaan</button>`, () => {
        paneel.querySelectorAll('[data-zone]').forEach(z => z.onclick = () => { bewaar({ ...rij(), doelzone: Number(z.dataset.zone) }); sluit(); melding(tekst); });
        document.getElementById('overslaan').onclick = () => { bewaar(rij()); sluit(); melding(tekst); };
      });
    };
    if (metKeeper && !keeper) return kiesKeeper(doe);
    doe();
  }
  document.getElementById('keeperKnop')?.addEventListener('click', () => kiesKeeper());
  const kk = document.getElementById('kKeeper');
  if (kk) kk.onclick = () => keeperActie('redding_keeper', 'Redding keeper genoteerd');
  document.getElementById('kTegen').onclick = () => {
    if (metKeeper) return keeperActie('tegengoal', 'Goal tegenstander genoteerd');
    const m = nuKlok();
    bewaar({ soort: 'tegengoal', helft: m.helft, seconde: m.seconde });
    melding('Tegengoal genoteerd');
  };
  document.getElementById('kStraf').onclick = () => {
    const m = nuKlok();
    kiesSpeler('2 minuten voor…', `<button class="speler-tegel tegen" data-tegen="1"><b>✕</b><span>${naamNV(match.tegenstander)}</span></button>`, id => {
      bewaar({ soort: 'twee_min', player_id: id, helft: m.helft, seconde: m.seconde }); sluit();
    });
    const t = paneel.querySelector('[data-tegen]');
    if (t) t.onclick = () => { bewaar({ soort: 'twee_min_tegen', helft: m.helft, seconde: m.seconde }); sluit(); };
  };
  document.querySelectorAll('[data-modus]').forEach(b => b.onclick = () => {
    localStorage.setItem(MODUS_SLEUTEL, b.dataset.modus);
    liveView(matchId);
  });
  const kVerlies = document.getElementById('kVerlies');
  if (kVerlies) kVerlies.onclick = () => {
    const m = nuKlok();
    // Simpele versie: gewoon balverlies noteren, zonder te vragen wie
    if (simpel) { bewaar({ soort: 'balverlies', helft: m.helft, seconde: m.seconde }); melding('Balverlies genoteerd'); return; }
    kiesSpeler('Wie verloor de bal?', '', id => {
      bewaar({ soort: 'balverlies', player_id: id, helft: m.helft, seconde: m.seconde }); sluit();
    });
  };
  document.getElementById('kOngedaan').onclick = () => {
    const laatste = [...events].sort((a, b) => String(a.created_at).localeCompare(String(b.created_at))).pop();
    if (!laatste) return melding('Niets om ongedaan te maken.', 'fout');
    verwijder(matchId, laatste.id); tekenAlles(); stuur();
    melding('Laatste actie ongedaan gemaakt');
  };
  const startStop = () => {
    // Helft voorbij: Start begint meteen de volgende helft (vanaf 0:00)
    if (metKeeper && helftVoorbij(klok, Date.now())) {
      if (klok.helft >= AANTAL_HELFTEN) return;
      klok = startKlok(volgendeHelft(klok), Date.now());
      deelKlok(); tekenKlok();
      return;
    }
    klok = klok.sinds != null ? pauzeerKlok(klok, Date.now()) : startKlok(klok, Date.now());
    deelKlok(); tekenKlok();
  };
  // Heren 1: voor de match start eerst de selectie (max 16) en de keeper in doel kiezen
  document.getElementById('klokKnop').onclick = () => {
    if (metKeeper && klok.sinds == null && !selectie.length) return kiesSelectie(() => (keeper ? startStop() : kiesKeeper(startStop)));
    if (metKeeper && klok.sinds == null && !keeper) return kiesKeeper(startStop);
    startStop();
  };
  // Tijd aanpassen: tik op de klok, kies minuut en seconde (een lopende klok loopt daarna gewoon verder)
  document.getElementById('klok').onclick = () => {
    const nu = doorlopend(klokSeconden(klok, Date.now()));
    const begin = doorlopend(0);   // matchtijd waarop deze helft begon (Heren 1: 0:00 of 30:00)
    toonPaneel(`Tijd aanpassen <span class="zacht">${klok.helft}e helft</span>`, `
      <form id="klokForm" class="formulier">
        <div class="velden klok-velden">
          <label>Minuut<input type="number" name="min" min="${Math.floor(begin / 60)}" max="${Math.ceil((begin + klok.helftDuur) / 60)}" value="${Math.floor(nu / 60)}" inputmode="numeric" required></label>
          <label>Seconde<input type="number" name="sec" min="0" max="59" value="${nu % 60}" inputmode="numeric" required></label>
        </div>
        <div class="rij"><button class="knop">Tijd zetten</button>
          <button type="button" class="knop tweede" data-plus="-60">−1 min</button><button type="button" class="knop tweede" data-plus="60">+1 min</button></div>
      </form>`, () => {
      // sec = getoonde matchtijd; intern wordt het de tijd binnen de helft
      const zet = sec => { const s = Math.max(begin, sec); klok = zetKlok(klok, s - begin, Date.now()); deelKlok(); tekenKlok(); sluit(); melding(`Klok op ${formatKlok(s)}`); };
      document.getElementById('klokForm').onsubmit = e => {
        e.preventDefault();
        const f = new FormData(e.target);
        zet(Number(f.get('min')) * 60 + Math.min(59, Number(f.get('sec'))));
      };
      paneel.querySelectorAll('[data-plus]').forEach(b => b.onclick = () => zet(doorlopend(klokSeconden(klok, Date.now())) + Number(b.dataset.plus)));
    });
  };
  document.getElementById('helftKnop').onclick = () => {
    if (klok.helft >= 2) return;
    if (!confirm(`Naar de ${klok.helft + 1}e helft? ${metKeeper ? `De klok gaat dan verder vanaf ${formatKlok(klok.helftDuur)}.` : 'De klok begint dan opnieuw op 0:00.'}`)) return;
    klok = volgendeHelft(pauzeerKlok(klok, Date.now()));
    deelKlok(); tekenKlok();
  };

  // ---------- Timers, verbinding en scherm wakker houden ----------
  const tik = setInterval(() => { tekenKlok(); tekenTimeOut(); }, 1000);
  tekenTimeOut();
  const herhaal = setInterval(stuur, 15000);
  window.addEventListener('online', stuur);
  let wakker = null;
  try { wakker = await navigator.wakeLock?.request('screen'); } catch { /* niet ondersteund */ }
  bijVerlaten(() => {
    clearInterval(tik); clearInterval(herhaal);
    window.removeEventListener('online', stuur);
    wakker?.release?.();
  });

  tekenAlles();
  stuur();
}
