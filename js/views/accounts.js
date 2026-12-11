// Trainer: overzicht van accounts en wie matchwatcher is (een speler kan ook watcher zijn).
import { sb, q } from '../supabase.js';
import { toon, esc, laden, melding } from '../ui.js';
import { PLOEG } from '../config.js';
import { sessie, isMaker, naarLoginEmail, toonLogin, LOGIN_DOMEIN } from '../app.js';
import { verwijderAccountVenster } from '../verwijder.js';

export async function accountsView() {
  laden();
  const [profielen, spelers] = await Promise.all([
    q(sb.from('profiles').select('id, email, role, kan_watchen, mag_testen, naam').order('email'))
      .catch(() => q(sb.from('profiles').select('id, email, role, kan_watchen, mag_testen').order('email')))
      .catch(() => q(sb.from('profiles').select('id, email, role, kan_watchen').order('email')))
      .catch(() => q(sb.from('profiles').select('id, email, role').order('email'))),
    q(sb.from('players').select('id, naam, user_id').not('user_id', 'is', null)),
  ]);
  const spelerVan = Object.fromEntries(spelers.map(s => [s.user_id, s.naam]));
  const spelerIdVan = Object.fromEntries(spelers.map(s => [s.user_id, s.id]));
  const isWatcher = p => p.role === 'watcher' || !!p.kan_watchen;
  // De maker (Liam) mag alles; enkel hij maakt iemand trainer
  const makers = new Set((await Promise.all(profielen.map(async p => (await isMaker(p.email)) ? p.id : null))).filter(Boolean));
  const rolTekst = p => makers.has(p.id) ? 'Speler/maker' : p.role === 'trainer' ? 'Trainer' : spelerVan[p.id] ? 'Speler' : '<span class="zacht">geen speler gekozen</span>';
  const naamTekst = p => p.role === 'trainer' && p.naam ? `${esc(p.naam)} <span class="zacht">(Trainer)</span>` : spelerVan[p.id] ? esc(spelerVan[p.id]) : '<span class="zacht">—</span>';
  const trainerKnop = p => !sessie.maker || makers.has(p.id) || p.id === sessie.user.id ? '' : p.role === 'trainer'
    ? `<button class="knop tweede klein" data-trainer-uit="${p.id}">Geen trainer meer</button>`
    : `<button class="knop tweede klein" data-trainer="${p.id}">Maak trainer</button>`;

  toon(`<div class="paginakop"><div><h1>Accounts</h1>
      <p class="zacht">Iedereen die een account aanmaakte. Zet het vinkje <b>Matchwatcher</b> aan voor wie live matchen mag ingeven.
      Een speler kan ook matchwatcher zijn; een watcher zonder speler ziet geen rapporten.
      Met <b>Testversie</b> mag een account ook de testversie (/test/) bekijken, als speler (bv. je tweede e-mailadres).
      ${sessie.maker ? 'Met <b>Maak trainer</b> krijgt iemand dezelfde rechten als jij, behalve wisselen naar de andere ploeg en trainers aanduiden.' : ''}</p></div>
      <a class="knop tweede" href="#/logboek">📜 Logboek</a></div>
    ${sessie.maker ? `<section class="kaart">
      <h2>Trainer-account aanmaken</h2>
      <p class="zacht">Jij maakt het account met een tijdelijk wachtwoord. Een e-mailadres is niet nodig: met een gebruikersnaam kan hij ook inloggen.
        Bij de eerste keer inloggen moet hij zelf een nieuw wachtwoord kiezen.</p>
      <form id="trainerForm" class="formulier">
        <label>Naam<input name="naam" required maxlength="60" placeholder="bv. Wouter Van Put"></label>
        <label>Gebruikersnaam (of e-mailadres)<input name="email" required autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="bv. wouter.vanput"></label>
        <label>Tijdelijk wachtwoord<input name="ww" required minlength="6" value="handbal-${Math.floor(1000 + Math.random() * 9000)}"></label>
        <button class="knop">Trainer-account aanmaken</button>
      </form>
    </section>` : ''}
    <section class="kaart">
      <table class="tabel"><thead><tr><th>E-mail</th><th>Naam</th><th>Rol</th><th>Matchwatcher</th><th>Testversie</th><th></th></tr></thead><tbody>
      ${profielen.map(p => `<tr>
        <td>${p.email?.endsWith('@' + LOGIN_DOMEIN) ? `${esc(toonLogin(p.email))} <span class="zacht">(gebruikersnaam)</span>` : esc(p.email)}</td>
        <td>${naamTekst(p)}</td>
        <td>${rolTekst(p)}</td>
        <td>${p.role === 'trainer' || p.id === sessie.user.id ? '<span class="zacht">alles</span>' : `
          <label class="schakelaar"><input type="checkbox" data-id="${p.id}" ${isWatcher(p) ? 'checked' : ''}>
          <span>${isWatcher(p) ? 'ja' : 'nee'}</span></label>`}</td>
        <td>${(p.role === 'trainer' && PLOEG.id !== 'heren1') || makers.has(p.id) || p.id === sessie.user.id ? '<span class="zacht">altijd</span>' : `
          <label class="schakelaar"><input type="checkbox" data-test="${p.id}" ${p.mag_testen ? 'checked' : ''}>
          <span>${p.mag_testen ? 'ja' : 'nee'}</span></label>`}</td>
        <td><div class="rij" style="gap:.4rem">${trainerKnop(p)}${p.role === 'trainer' && sessie.maker && p.id !== sessie.user.id && !makers.has(p.id) ? `<button class="knop tweede klein" data-ww="${p.id}">Nieuw wachtwoord</button>` : ''}${p.role === 'trainer' || p.id === sessie.user.id ? '' : `<button class="knop tweede klein" data-ww="${p.id}">Nieuw wachtwoord</button>
          <button class="knop gevaar klein" data-weg="${p.id}">Verwijderen</button>`}</div></td></tr>`).join('')}
      </tbody></table>
    </section>`);

  document.querySelectorAll('[data-weg]').forEach(b => b.onclick = async () => {
    const p = profielen.find(x => x.id === b.dataset.weg);
    const weg = await verwijderAccountVenster({ userId: p.id, email: p.email, spelerId: spelerIdVan[p.id] || null, spelerNaam: spelerVan[p.id] || null });
    if (weg) accountsView();
  });

  document.querySelectorAll('[data-ww]').forEach(b => b.onclick = async () => {
    const p = profielen.find(x => x.id === b.dataset.ww);
    const voorstel = 'handbal-' + String(Math.floor(1000 + Math.random() * 9000));
    const wie = toonLogin(p.email), trainer = p.role === 'trainer';
    const ww = prompt(`Nieuw wachtwoord voor ${wie} (minstens 6 tekens).
Geef het daarna door; ${trainer ? 'bij de volgende keer inloggen kiest hij zelf een nieuw wachtwoord.' : 'de persoon kan het zelf nog wijzigen via "Wachtwoord vergeten".'}`, voorstel);
    if (ww == null) return;
    try {
      await q(sb.rpc('zet_wachtwoord', { gebruiker: p.id, wachtwoord: ww.trim() }));
      alert(`Klaar! ${wie} kan nu inloggen met:

${ww.trim()}`);
    } catch (err) {
      melding(/zet_wachtwoord|schema cache|function/i.test(err.message) ? 'Voer eerst supabase/update-9-balverlies-training.sql uit in Supabase.' : err.message, 'fout');
    }
  });

  const tf = document.getElementById('trainerForm');
  // Gebruikersnaam voorstellen uit de naam (Wouter Van Put -> wouter.vanput), zolang je er zelf niets typte
  if (tf) {
    let zelf = false;
    tf.email.oninput = () => { zelf = true; };
    tf.naam.oninput = () => {
      if (zelf) return;
      const [voor, ...rest] = tf.naam.value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, '').trim().split(/\s+/);
      tf.email.value = [voor, rest.join('')].filter(Boolean).join('.');
    };
  }
  if (tf) tf.onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(tf), naam = f.get('naam').trim(), invoer = f.get('email').trim().toLowerCase(), ww = f.get('ww').trim();
    if (!invoer.includes('@') && !/^[a-z0-9._-]{3,30}$/.test(invoer)) return melding('Gebruikersnaam: 3 tot 30 tekens, enkel letters, cijfers, punt, - of _ (geen spaties).', 'fout');
    const email = naarLoginEmail(invoer);
    const knop = tf.querySelector('button'); knop.disabled = true;
    try {
      await q(sb.rpc('maak_trainer_account', { email, naam, wachtwoord: ww }));
      alert(`Klaar! ${naam} is trainer en kan inloggen met:

${invoer.includes('@') ? 'E-mail' : 'Gebruikersnaam'}: ${invoer}
Tijdelijk wachtwoord: ${ww}

Bij de eerste keer inloggen kiest hij zelf een nieuw wachtwoord.`);
      accountsView();
    } catch (err) {
      melding(/maak_trainer_account|is_maker|schema cache|function/i.test(err.message) ? 'Voer eerst supabase/update-25-trainers.sql en update-26-trainer-account.sql uit in Supabase.' : err.message, 'fout');
      knop.disabled = false;
    }
  };

  const foutTrainer = err => melding(/zet_trainer|is_maker|schema cache|function/i.test(err.message) ? 'Voer eerst supabase/update-25-trainers.sql uit in Supabase.' : err.message, 'fout');
  document.querySelectorAll('[data-trainer]').forEach(b => b.onclick = async () => {
    const p = profielen.find(x => x.id === b.dataset.trainer);
    const naam = prompt(`${p.email} wordt trainer: dezelfde rechten als jij, behalve wisselen naar de andere ploeg en trainers aanduiden.

Naam van de trainer (bv. Wouter Van Put):`, p.naam || spelerVan[p.id] || '');
    if (naam == null) return;
    try {
      await q(sb.rpc('zet_trainer', { gebruiker: p.id, aan: true, naam: naam.trim() }));
      melding(`${naam.trim()} is nu trainer`);
      accountsView();
    } catch (err) { foutTrainer(err); }
  });
  document.querySelectorAll('[data-trainer-uit]').forEach(b => b.onclick = async () => {
    const p = profielen.find(x => x.id === b.dataset.trainerUit);
    if (!confirm(`${p.naam || p.email} is dan geen trainer meer (wel nog een gewoon account). Doorgaan?`)) return;
    try {
      await q(sb.rpc('zet_trainer', { gebruiker: p.id, aan: false }));
      melding('Is geen trainer meer');
      accountsView();
    } catch (err) { foutTrainer(err); }
  });

  document.querySelectorAll('input[data-test]').forEach(v => v.onchange = async () => {
    v.disabled = true;
    try {
      await q(sb.rpc('zet_testtoegang', { gebruiker: v.dataset.test, aan: v.checked }));
      melding(v.checked ? 'Mag nu de testversie bekijken' : 'Mag de testversie niet meer bekijken');
      accountsView();
    } catch (err) {
      melding(/zet_testtoegang|schema cache|function/i.test(err.message) ? 'Voer eerst supabase/update-24-testtoegang.sql uit in Supabase.' : err.message, 'fout');
      v.checked = !v.checked; v.disabled = false;
    }
  });

  document.querySelectorAll('input[data-id]').forEach(v => v.onchange = async () => {
    v.disabled = true;
    try {
      await q(sb.rpc('zet_watcher', { gebruiker: v.dataset.id, aan: v.checked }));
      melding(v.checked ? 'Is nu matchwatcher' : 'Is geen matchwatcher meer');
      accountsView();
    } catch (err) {
      melding(/zet_watcher|schema cache|function/i.test(err.message) ? 'Voer eerst supabase/update-7-home.sql uit in Supabase.' : err.message, 'fout');
      v.checked = !v.checked; v.disabled = false;
    }
  });
}
