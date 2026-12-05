import { sb, q, isGeconfigureerd } from './supabase.js';
import { PLOEGNAAM, PLOEG } from './config.js';
import { heeftFunctie, PLOEGEN, routeMag } from './lib/ploeg.js';
import { toon, esc, laden, fout, melding } from './ui.js';
import { spelersView } from './views/spelers.js';
import { spelerView } from './views/speler.js';
import { rapportView } from './views/rapport.js';
import { wedstrijdenView, wedstrijdView } from './views/wedstrijden.js';
import { importView } from './views/import.js';
import { liveView } from './views/live.js';
import { vaardighedenView } from './views/vaardigheden.js';
import { mijnView } from './views/mijn.js';
import { avatarView } from './views/avatar.js';
import { zelfevaluatieView } from './views/zelfevaluatie.js';
import { watcherView } from './views/watcher.js';
import { statsView } from './views/stats.js';
import { accountsView } from './views/accounts.js';
import { homeView } from './views/home.js';
import { mijnMatchenView } from './views/matchen.js';
import { trainingenView, trainingView } from './views/trainingen.js';
import { schietenView } from './views/schieten.js';
import { schietStatsView } from './views/schietstats.js';
import { seizoenKeuzeHtml, kiesSeizoen } from './seizoen-keuze.js';
import { log } from './logboek.js';
import { logboekView } from './views/logboek.js';
import { kalenderView } from './views/kalender.js';
import { opstellingView, voorbereidingView } from './views/opstelling.js';
import { installeerView, alsApp, meldAppGebruik } from './installeer.js';
import { playbookView, systeemView } from './views/playbook.js';
import { xpRanglijstView } from './views/xp.js';
import { ploegstatsView } from './views/ploegstats.js';
import { mijnStatsView } from './views/mijnstats.js';
import { IS_TEST } from './omgeving.js';
import { startVertaling } from './lib/vertaal.js';
import { isNetwerkFout, bewaardeGebruiker, bewaarProfiel, leesProfiel, toonOffline } from './offline.js';

export const sessie = { user: null, rol: null, watcher: false, beidePloegen: false, maker: false, naam: null, testen: false, moetWw: false };

// De maker (Liam): mag alles en als enige tussen U16 en Heren 1 wisselen (SHA-256 van het e-mailadres, geen adres in de code)
const BEIDE_PLOEGEN = ['185b3fd4c6a34b6dd92bb522afe3720e9fffbe2bd198fe48266ef29a6d823a83'];
async function emailHash(email) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode((email || '').trim().toLowerCase()));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// Account zonder e-mail (bv. een trainer): inloggen met een gebruikersnaam, intern <naam>@LOGIN_DOMEIN (er wordt nooit naar gemaild)
export const LOGIN_DOMEIN = 'login.uilenspiegel.invalid';
export const naarLoginEmail = s => { const t = String(s || '').trim().toLowerCase(); return t.includes('@') ? t : `${t}@${LOGIN_DOMEIN}`; };
export const toonLogin = email => String(email || '').endsWith('@' + LOGIN_DOMEIN) ? String(email).slice(0, -LOGIN_DOMEIN.length - 1) : email;
export const isMaker = email => emailHash(email).then(h => BEIDE_PLOEGEN.includes(h)).catch(() => false);

const mag = pad => routeMag(PLOEG, pad);
const linkMag = ([h]) => routeMag(PLOEG, h);

// Link naar het andere deel van de site (U16 <-> Heren 1). Naar Heren 1 enkel als je daar al eens ingelogd was.
function wisselLink() {
  if (sessie.rol !== 'trainer') return null;
  const test = IS_TEST ? '/test/' : '/';
  // Andere trainers van Heren 1 (bv. Wouter) gaan niet naar U16: enkel de maker
  if (PLOEG.id === 'heren1') return sessie.beidePloegen ? [test, '⇄ ' + PLOEGEN.u16.kort] : null;
  return sessie.beidePloegen || localStorage.getItem(PLOEGEN.heren1.opslagSleutel) ? [test + 'heren1/', '⇄ ' + PLOEGEN.heren1.kort] : null;
}

// Versie van de site (zichtbaar onderaan in "Meer"), handig om te zien of een gsm de nieuwste versie heeft
export const VERSIE = '2026-12-05.6';

document.title = (IS_TEST ? 'TEST · ' : '') + PLOEGNAAM;
if (IS_TEST) document.body.classList.add('testversie');
document.getElementById('ploegnaam').textContent = PLOEGNAAM;

const ICOON = { '#/': '🏠', '#/spelers': '👥', '#/wedstrijden': '🤾', '#/trainingen': '📅', '#/import': '⬇️',
  '#/accounts': '🔑', '#/kalender': '📆', '#/app': '📲', '#/playbook': '📖', '#/mijn': '📋', '#/matchen': '🤾', '#/watcher': '📝', '#/ploegstats': '📊', '#/mijnstats': '🎯' };

// Menubalk onderaan op de gsm: de eerste 4 links + "Meer" (de rest en uitloggen)
function zetOnderbalk(links) {
  let balk = document.getElementById('onderbalk');
  if (!balk) { balk = document.createElement('nav'); balk.id = 'onderbalk'; balk.setAttribute('aria-label', 'Hoofdmenu'); document.body.appendChild(balk); }
  if (!sessie.user) { balk.innerHTML = ''; document.body.classList.remove('met-onderbalk'); return; }
  document.body.classList.add('met-onderbalk');
  const kort = t => { const k = t.replace('Mijn ', '').replace('Wedstrijden', 'Matchen'); return k[0].toUpperCase() + k.slice(1); };
  const hoofd = links.slice(0, 4), rest = [...links.slice(4), ...(alsApp() ? [] : [['#/app', 'App installeren']])];
  balk.innerHTML = hoofd.map(([h, t]) => `<a href="${h}"><span class="ob-icoon">${ICOON[h] || '•'}</span>${kort(t)}</a>`).join('') +
    `<button id="obMeer" aria-expanded="false"><span class="ob-icoon">☰</span>Meer</button>
     <div class="ob-meer" id="obMenu" hidden>
       ${rest.map(([h, t]) => `<a href="${h}">${ICOON[h] || ''} ${t}</a>`).join('')}
       <button class="knop-link" id="obUit">Uitloggen</button>
       <small class="zacht ob-versie">Versie ${VERSIE}</small>
     </div>`;
  const menu = document.getElementById('obMenu'), meer = document.getElementById('obMeer');
  meer.onclick = () => { menu.hidden = !menu.hidden; meer.setAttribute('aria-expanded', String(!menu.hidden)); };
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.hidden = true; }));
  document.getElementById('obUit').onclick = async () => { log('uitgelogd'); await sb.auth.signOut(); location.hash = '#/'; };
}

function zetNavigatie() {
  const nav = document.getElementById('nav');
  if (!sessie.user) { nav.innerHTML = ''; zetOnderbalk([]); return; }
  const links = (sessie.rol === 'trainer'
    ? [['#/', 'Home'], ['#/spelers', 'Spelers'], ['#/wedstrijden', 'Wedstrijden'], ['#/kalender', 'Kalender'], ['#/ploegstats', 'Ploegstats'],
       ['#/trainingen', 'Trainingen'], ['#/playbook', 'Playbook'], ['#/import', 'Importeren'], ['#/accounts', 'Accounts']]
    : heeftFunctie(PLOEG, 'ploegstats')
      ? [['#/', 'Home'], ['#/mijnstats', 'Mijn stats'], ['#/ploegstats', 'Ploegstats'], ['#/kalender', 'Kalender'], ...(sessie.watcher ? [['#/watcher', 'Match volgen']] : [])]
      : [['#/', 'Home'], ['#/mijn', 'Mijn rapport'], ['#/matchen', 'Mijn matchen'], ['#/kalender', 'Kalender'], ['#/playbook', 'Playbook'],
         ...(sessie.watcher ? [['#/watcher', 'Match volgen']] : [])]).filter(linkMag);
  const wissel = wisselLink();
  nav.innerHTML = links.map(([h, t]) => `<a href="${h}">${t}</a>`).join('') +
    (wissel ? `<a class="ploeg-wissel" href="${wissel[0]}">${wissel[1]}</a>` : '') +
    `<span id="seizoenPlek"></span><button class="knop-link" id="uitloggen">Uitloggen</button>`;
  seizoenKeuzeHtml().then(html => {
    const plek = document.getElementById('seizoenPlek');
    if (!plek) return;
    plek.innerHTML = html;
    document.getElementById('seizoenKeuze').onchange = e => { kiesSeizoen(e.target.value); route(); };
  });
  document.getElementById('uitloggen').onclick = async () => { log('uitgelogd'); await sb.auth.signOut(); location.hash = '#/'; };
  zetOnderbalk(wissel ? [...links, wissel] : links);
  markeerActief();
}

function markeerActief() {
  const hoofd = location.hash.split('/')[1] || '';   // '' = home
  document.querySelectorAll('#nav a[href^="#"], #onderbalk a[href^="#"]').forEach(a => {
    const doel = a.getAttribute('href').split('/')[1] || '';
    const actief = doel === hoofd || (doel === 'spelers' && ['speler', 'rapport'].includes(hoofd)) ||
      (doel === 'wedstrijden' && ['wedstrijd', 'live', 'stats'].includes(hoofd)) ||
      (doel === 'watcher' && hoofd === 'live') ||
      (doel === 'spelers' && hoofd === 'vaardigheden') ||
      (doel === 'trainingen' && hoofd === 'training') ||
      (doel === 'accounts' && hoofd === 'logboek') ||
      (doel === 'playbook' && hoofd === 'systeem') ||
      (doel === 'wedstrijden' && ['voorbereiding', 'opstelling'].includes(hoofd)) ||
      (doel === 'mijn' && hoofd === 'zelfevaluatie');
    a.classList.toggle('actief', actief);
  });
}

function nietGeconfigureerd() {
  toon(`<section class="kaart smal">
    <h2>Nog even instellen</h2>
    <p>Het deel <b>${esc(PLOEGNAAM)}</b> is nog niet verbonden met een database. De trainer moet eerst het
    Supabase-project instellen (<code>js/lib/ploeg.js</code>).</p>
    ${PLOEG.id !== 'u16' ? '<p><a class="knop" href="../">Naar U16</a></p>' : ''}
  </section>`);
}

function loginView(modus = 'login') {
  const reg = modus === 'registreer';
  toon(`<section class="kaart smal login"><img class="login-logo" src="img/logo.png" alt="Logo">
    <h2>${reg ? 'Account aanmaken' : 'Inloggen'}</h2>
    <p class="zacht">${reg
      ? 'Maak een account aan met je e-mailadres. Daarna kies je wie je bent.'
      : heeftFunctie(PLOEG, 'rapporten') ? 'Log in om je rapporten en goals te bekijken.' : 'Log in om de stats en uitslagen van de ploeg te bekijken.'}</p>
    <form id="loginForm" class="formulier">
      ${reg ? '<label>E-mailadres<input type="email" name="email" required autocomplete="email"></label>'
        : '<label>E-mailadres of gebruikersnaam<input type="text" name="email" required autocomplete="username" autocapitalize="none" spellcheck="false"></label>'}
      <label>Wachtwoord<input type="password" name="wachtwoord" required minlength="6"
        autocomplete="${reg ? 'new-password' : 'current-password'}"></label>
      <button class="knop" type="submit">${reg ? 'Account aanmaken' : 'Inloggen'}</button>
    </form>
    <p class="wissel">${reg
      ? 'Heb je al een account? <a href="#" id="wissel">Inloggen</a>'
      : 'Nog geen account? <a href="#" id="wissel">Account aanmaken</a>'}</p>
    ${reg ? '' : '<p class="wissel"><a href="#" id="vergeten">Wachtwoord vergeten?</a></p>'}
  </section>`);
  const vergeten = document.getElementById('vergeten');
  if (vergeten) vergeten.onclick = e => { e.preventDefault(); vergetenView(); };
  document.getElementById('wissel').onclick = e => { e.preventDefault(); loginView(reg ? 'login' : 'registreer'); };
  document.getElementById('loginForm').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const email = reg ? f.get('email').trim() : naarLoginEmail(f.get('email')), password = f.get('wachtwoord');
    const knop = e.target.querySelector('button'); knop.disabled = true;
    try {
      if (reg) {
        const { data, error } = await sb.auth.signUp({
          email, password, options: { emailRedirectTo: location.origin + location.pathname },
        });
        if (error) throw error;
        if (data.session) log('account_aangemaakt');
        if (!data.session) {
          melding('Account aangemaakt. Bevestig je e-mailadres via de mail die je kreeg, en log daarna in.');
          loginView('login');
        }
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) {
          if (/not confirmed/i.test(error.message)) return nietBevestigd(email);
          throw new Error(vertaalFout(error.message));
        }
        log('ingelogd');
      }
    } catch (err) {
      melding(vertaalFout(err.message), 'fout');
    } finally { knop.disabled = false; }
  };
}

// Stap 1: e-mailadres invullen, Supabase stuurt een link
function vergetenView() {
  toon(`<section class="kaart smal login"><img class="login-logo" src="img/logo.png" alt="Logo">
    <h2>Wachtwoord vergeten</h2>
    <p class="zacht">Vul je e-mailadres in. Je krijgt een mail met een link om een nieuw wachtwoord te kiezen.</p>
    <form id="vergetenForm" class="formulier">
      <label>E-mailadres<input type="email" name="email" required autocomplete="email"></label>
      <button class="knop">Stuur mij een link</button>
    </form>
    <p class="zacht" style="font-size:.9rem">Geen mail gekregen na een paar minuten (kijk ook in je spam)?
      Vraag je trainer om een nieuw wachtwoord voor je in te stellen.</p>
    <p class="wissel"><a href="#" id="terugLogin">Terug naar inloggen</a></p>
  </section>`);
  document.getElementById('terugLogin').onclick = e => { e.preventDefault(); loginView(); };
  document.getElementById('vergetenForm').onsubmit = async e => {
    e.preventDefault();
    const knop = e.target.querySelector('button'); knop.disabled = true;
    const email = new FormData(e.target).get('email').trim();
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (error) { melding(/rate limit|too many|security purposes/i.test(error.message)
      ? 'Er werden net te veel mails verstuurd. Probeer later opnieuw, of vraag je trainer om een nieuw wachtwoord.'
      : vertaalFout(error.message), 'fout'); knop.disabled = false; return; }
    toon(`<section class="kaart smal login leeg"><img class="login-logo" src="img/logo.png" alt="Logo">
      <h2>Kijk in je mailbox</h2><p>Als er een account bestaat voor <b>${esc(email)}</b>, kreeg je een mail met een link.
      Klik erop om een nieuw wachtwoord te kiezen. Kijk ook in je spam.</p>
      <p class="wissel"><a href="#" id="terugLogin">Terug naar inloggen</a></p></section>`);
    document.getElementById('terugLogin').onclick = ev => { ev.preventDefault(); loginView(); };
  };
}

// Stap 2: via de link uit de mail terug op de site: nieuw wachtwoord kiezen
// Ook bij de eerste keer inloggen met een tijdelijk wachtwoord (account aangemaakt door de maker)
function nieuwWachtwoordView() {
  const eerste = sessie.moetWw && !window.__herstel;
  toon(`<section class="kaart smal login"><img class="login-logo" src="img/logo.png" alt="Logo">
    <h2>${eerste ? 'Kies je eigen wachtwoord' : 'Nieuw wachtwoord'}</h2>
    ${eerste ? '<p class="zacht">Je logde in met een tijdelijk wachtwoord. Kies nu je eigen wachtwoord (minstens 6 tekens).</p>' : ''}
    <form id="nieuwWwForm" class="formulier">
      <label>Nieuw wachtwoord<input type="password" name="ww" required minlength="6" autocomplete="new-password"></label>
      <label>Nog eens<input type="password" name="ww2" required minlength="6" autocomplete="new-password"></label>
      <button class="knop">Opslaan</button>
    </form>
  </section>`);
  document.getElementById('nieuwWwForm').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target);
    if (f.get('ww') !== f.get('ww2')) return melding('De twee wachtwoorden zijn niet gelijk.', 'fout');
    const knop = e.target.querySelector('button'); knop.disabled = true;
    const { error } = await sb.auth.updateUser({ password: f.get('ww') });
    if (error) { melding(vertaalFout(error.message), 'fout'); knop.disabled = false; return; }
    if (sessie.moetWw) {
      await q(sb.rpc('ww_gewijzigd')).catch(() => {});
      sessie.moetWw = false;
      bewaarProfiel(sessie.user.id, { ...(leesProfiel(sessie.user.id) || {}), moet_ww_wijzigen: false });
    }
    window.__herstel = false;
    melding('Je wachtwoord is gewijzigd.');
    history.replaceState(null, '', location.pathname + '#/');
    route();
  };
}

// Popup (eenmalig): wie inlogde met een tijdelijk wachtwoord kiest zijn eigen wachtwoord. Kan niet weggeklikt worden.
function eigenWachtwoordPopup() {
  if (document.getElementById('eigenWw')) return;
  const v = document.createElement('dialog');
  v.id = 'eigenWw'; v.className = 'venster';
  v.innerHTML = `<form class="formulier">
    <h2 style="color:var(--tekst)">🔑 Kies je eigen wachtwoord</h2>
    <p class="zacht">Je logde in met een tijdelijk wachtwoord. Kies nu je eigen wachtwoord (minstens 6 tekens). Dit moet maar één keer.</p>
    <label>Nieuw wachtwoord<input type="password" name="ww" required minlength="6" autocomplete="new-password"></label>
    <label>Nog eens<input type="password" name="ww2" required minlength="6" autocomplete="new-password"></label>
    <p class="fout-tekst" id="eigenWwFout" hidden style="color:var(--fout);margin:0"></p>
    <button class="knop">Opslaan</button>
  </form>`;
  document.body.appendChild(v);
  v.addEventListener('cancel', e => e.preventDefault());   // Esc sluit hem niet
  const fout = t => { const p = v.querySelector('#eigenWwFout'); p.textContent = t; p.hidden = !t; };
  v.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target), ww = f.get('ww');
    if (ww !== f.get('ww2')) return fout('De twee wachtwoorden zijn niet gelijk.');
    const knop = e.target.querySelector('button'); knop.disabled = true; fout('');
    try {
      try {
        await q(sb.rpc('kies_mijn_wachtwoord', { wachtwoord: ww }));
      } catch (err) {
        // Functie nog niet in Supabase (update-27)? Dan via de gewone weg
        if (!/kies_mijn_wachtwoord|schema cache|function/i.test(err.message)) throw err;
        const { error } = await sb.auth.updateUser({ password: ww });
        if (error) throw new Error(vertaalFout(error.message));
        await q(sb.rpc('ww_gewijzigd')).catch(() => {});
      }
      sessie.moetWw = false;
      bewaarProfiel(sessie.user.id, { ...(leesProfiel(sessie.user.id) || {}), moet_ww_wijzigen: false });
      v.close(); v.remove();
      melding('Je wachtwoord is gewijzigd. Voortaan log je hiermee in.');
    } catch (err) {
      fout(isNetwerkFout(err) ? 'Geen verbinding. Probeer opnieuw zodra je internet hebt.' : err.message);
      knop.disabled = false;
    }
  };
  v.showModal();
}

function vertaalFout(m) {
  if (/invalid login credentials/i.test(m)) return 'E-mailadres of wachtwoord klopt niet.';
  if (/already registered/i.test(m)) return 'Er bestaat al een account met dit e-mailadres. Log in.';
  if (/password should be at least/i.test(m)) return 'Je wachtwoord moet minstens 6 tekens lang zijn.';
  // Mailgrens van Supabase (bevestigingsmail): geen schuld van de speler, de trainer moet "Confirm email" uitzetten
  if (/email rate limit|sending.*email|error sending/i.test(m))
    return 'Er kan nu geen bevestigingsmail verstuurd worden. Vraag je trainer om in Supabase "Confirm email" uit te zetten, en probeer het daarna opnieuw.';
  if (/rate limit|too many/i.test(m)) return 'Te veel pogingen. Wacht even en probeer opnieuw.';
  if (/not confirmed/i.test(m)) return 'Je e-mailadres is nog niet bevestigd.';
  if (/different from the old/i.test(m)) return 'Kies een ander wachtwoord dan je vorige.';
  return m;
}

function nietBevestigd(email) {
  toon(`<section class="kaart smal">
    <h2>Bevestig je e-mailadres</h2>
    <p>Je e-mailadres <b>${esc(email)}</b> is nog niet bevestigd. Klik op de link in de mail die je kreeg
      (kijk ook in je spam) en log daarna opnieuw in.</p>
    <div class="rij"><button class="knop" id="opnieuw">Stuur de mail opnieuw</button>
      <a href="#" id="terugLogin">Terug naar inloggen</a></div>
  </section>`);
  document.getElementById('terugLogin').onclick = e => { e.preventDefault(); loginView(); };
  document.getElementById('opnieuw').onclick = async e => {
    e.target.disabled = true;
    const { error } = await sb.auth.resend({
      type: 'signup', email, options: { emailRedirectTo: location.origin + location.pathname },
    });
    if (error) { melding(vertaalFout(error.message), 'fout'); e.target.disabled = false; }
    else melding('Mail verstuurd. Kijk in je inbox (en spam).');
  };
}

async function laadRol() {
  // kan_watchen bestaat pas na update-7; zonder die kolom gewoon de rol lezen
  // mag_testen bestaat pas na update-24, kan_watchen na update-7: telkens terugvallen op minder kolommen
  const lees = kolommen => q(sb.from('profiles').select(kolommen).eq('id', sessie.user.id).maybeSingle());
  let p;
  try {
    p = await lees('role, kan_watchen, mag_testen, naam, moet_ww_wijzigen').catch(e => (isNetwerkFout(e) ? Promise.reject(e) : lees('role, kan_watchen, mag_testen, naam'))).catch(e => (isNetwerkFout(e) ? Promise.reject(e) : lees('role, kan_watchen, mag_testen'))).catch(e => (isNetwerkFout(e) ? Promise.reject(e) : lees('role, kan_watchen'))).catch(e => (isNetwerkFout(e) ? Promise.reject(e) : lees('role')));
    bewaarProfiel(sessie.user.id, p);
  } catch (e) {
    // Zonder verbinding: de rol van de vorige keer
    if (!isNetwerkFout(e)) throw e;
    p = leesProfiel(sessie.user.id);
  }
  sessie.rol = p?.role === 'watcher' ? 'speler' : (p?.role || 'speler');
  sessie.watcher = p?.role === 'watcher' || !!p?.kan_watchen;
  sessie.testen = !!p?.mag_testen;
  sessie.naam = p?.naam || null;
  sessie.moetWw = !!p?.moet_ww_wijzigen;
  sessie.beidePloegen = sessie.maker = await isMaker(sessie.user.email);
}

async function route() {
  if (!isGeconfigureerd) return nietGeconfigureerd();
  if (!sessie.user) return loginView();
  if (window.__herstel) return nieuwWachtwoordView();   // via de link uit de wachtwoord-mail
  if (sessie.moetWw) eigenWachtwoordPopup();             // eerste keer met een tijdelijk wachtwoord
  markeerActief();
  const [, pad, a, b] = location.hash.split('/');
  try {
    // Testversie: enkel voor trainers en voor accounts met het vinkje "Testversie" (bij Accounts)
    // Heren 1: ook trainers (bv. Wouter) enkel met het vinkje; de maker altijd
    const trainerTest = sessie.rol === 'trainer' && PLOEG.id !== 'heren1';
    if (IS_TEST && !sessie.maker && !trainerTest && !sessie.testen) {
      return toon(`<section class="kaart smal leeg"><h2>Testversie</h2>
        <p>Deze testversie is niet voor jou bedoeld. Gebruik de gewone app:</p>
        <p><a class="knop" href="${PLOEG.id === 'heren1' ? '/heren1/' : '/'}">Naar de app</a></p></section>`);
    }
    if (pad === 'app') return installeerView();
    if (!mag(pad)) return await homeView();   // onderdeel bestaat niet voor deze ploeg
    if (sessie.rol !== 'trainer') {
      if (sessie.watcher && pad === 'live') return await liveView(a);
      if (sessie.watcher && pad === 'watcher') return await watcherView();
      if (pad === 'zelfevaluatie') return await zelfevaluatieView(a === 'nieuw' ? null : a);
      if (pad === 'mijn' || pad === 'kies') return await mijnView();
      if (pad === 'avatar') return await avatarView();
      if (pad === 'matchen') return await mijnMatchenView();
      if (pad === 'kalender') return await kalenderView();
      if (pad === 'opstelling') return await opstellingView(a);
      if (pad === 'playbook') return await playbookView();
      if (pad === 'systeem') return await systeemView(a);
      if (pad === 'schieten') return await schietenView();
      if (pad === 'ploegstats') return await ploegstatsView();
      if (pad === 'stats' && heeftFunctie(PLOEG, 'ploegstats')) return await statsView(a, b);
      if (pad === 'mijnstats' && heeftFunctie(PLOEG, 'ploegstats')) return await mijnStatsView();
      return await homeView();
    }
    switch (pad) {
      case 'speler': return await spelerView(a);
      case 'rapport': return a === 'nieuw' ? await rapportView(null, b) : await rapportView(a);
      case 'wedstrijden': return await wedstrijdenView();
      case 'wedstrijd': return await wedstrijdView(a);
      case 'live': return await liveView(a);
      case 'stats': return await statsView(a, b);
      case 'accounts': return await accountsView();
      case 'trainingen': return await trainingenView();
      case 'training': return await trainingView(a);
      case 'schietstats': return await schietStatsView();
      case 'logboek': return await logboekView();
      case 'kalender': return await kalenderView();
      case 'voorbereiding': return await voorbereidingView();
      case 'opstelling': return await opstellingView(a);
      case 'playbook': return await playbookView();
      case 'xp': return await xpRanglijstView();
      case 'ploegstats': return await ploegstatsView();
      case 'avatar': return await avatarView();
      case 'systeem': return await systeemView(a);
      case 'import': return await importView();
      case 'vaardigheden': return await vaardighedenView();
      case 'spelers': return await spelersView();
      default: return await homeView();
    }
  } catch (e) { if (isNetwerkFout(e)) toonOffline(); else fout(e); }
}

async function start() {
  if (!isGeconfigureerd) return nietGeconfigureerd();
  laden();
  const { data } = await sb.auth.getSession().catch(() => ({ data: {} }));
  sessie.user = data.session?.user || null;
  // Zonder verbinding kan een verlopen sessie niet ververst worden: dan verder met de bewaarde gebruiker
  if (!sessie.user && !navigator.onLine) sessie.user = bewaardeGebruiker();
  // Bestaat het account nog? (bv. verwijderd terwijl de gsm nog ingelogd was) Zo niet: netjes uitloggen.
  // Enkel bij een duidelijk "bestaat niet", niet bij geen verbinding.
  if (sessie.user) {
    const { error } = navigator.onLine ? await sb.auth.getUser().catch(() => ({})) : {};
    if (error && /does not exist|user_not_found|not found|session_not_found/i.test(`${error.code} ${error.message}`)) {
      await sb.auth.signOut().catch(() => {});
      localStorage.removeItem('appInstallatieGelogd');
      sessie.user = null;
      setTimeout(() => melding('Je account bestaat niet meer. Maak een nieuw account aan.', 'fout'), 300);
    }
  }
  if (sessie.user) { await laadRol().catch(fout); meldAppGebruik(); }
  zetNavigatie();
  if (sessie.user && window.__herstel) nieuwWachtwoordView(); else await route();

  sb.auth.onAuthStateChange(async (event, s) => {
    const nieuw = s?.user || null;
    if (event === 'PASSWORD_RECOVERY') {
      sessie.user = nieuw;
      if (nieuw) await laadRol().catch(fout);
      zetNavigatie();
      return nieuwWachtwoordView();
    }
    if (nieuw?.id === sessie.user?.id) return;
    sessie.user = nieuw;
    sessie.rol = null;
    if (nieuw) { await laadRol().catch(fout); meldAppGebruik(); }
    zetNavigatie();
    if (location.hash === '#/') route(); else location.hash = '#/';
  });
  window.addEventListener('hashchange', route);
}

// Installeerbaar als app
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.__installeer = e; });

// Heren 1: knop om de app in het Frans te tonen (keuze bewaard op dit toestel)
if (PLOEG.id === 'heren1') {
  const fr = localStorage.getItem('taal') === 'fr';
  const knop = document.createElement('button');
  knop.className = 'taal-knop';
  knop.textContent = fr ? 'NL' : 'FR';
  knop.title = fr ? 'Nederlands' : 'Français';
  knop.onclick = () => { localStorage.setItem('taal', fr ? 'nl' : 'fr'); location.reload(); };
  document.querySelector('.kop-binnen')?.insertBefore(knop, document.getElementById('nav'));
  if (fr) startVertaling();
}

start();
