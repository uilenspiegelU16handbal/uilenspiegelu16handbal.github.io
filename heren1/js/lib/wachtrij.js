// Wachtrij voor acties die nog naar de server moeten (slechte wifi in de sporthal)

export function zetInWachtrij(wachtrij, actie) {
  if (actie.op === 'delete' && wachtrij.some(o => o.op === 'insert' && o.rij.id === actie.id)) {
    return wachtrij.filter(o => !(o.op === 'insert' && o.rij.id === actie.id));
  }
  return [...wachtrij, actie];
}

// Wat de gebruiker moet zien: de server-rijen met de wachtende acties erop toegepast
export function pasToeOpLijst(server, wachtrij) {
  let lijst = [...server];
  for (const o of wachtrij) {
    if (o.op === 'insert') lijst = [...lijst.filter(r => r.id !== o.rij.id), o.rij];   // nieuw of bijgewerkt
    if (o.op === 'delete') lijst = lijst.filter(r => r.id !== o.id);
  }
  return lijst;
}

// Weigert de database een actie definitief (bv. rechten, ontbrekende speler, ongeldige waarde)?
// Dan heeft opnieuw proberen geen zin. Verbindingsfouten (geen wifi) zijn wel tijdelijk.
// ingelogd: false = er is (nog) geen geldige login, bv. net terug online en de login is nog niet vernieuwd.
// Dan is "geen toegang" (42501) tijdelijk: later opnieuw proberen in plaats van de actie weg te gooien.
export function isBlijvendeFout(error, { ingelogd = true } = {}) {
  if (!error) return false;
  if (/fetch|network|load failed|timeout|offline/i.test(error.message || '')) return false;
  if (String(error.code) === '42501' && !ingelogd) return false;
  // Nieuwe soort live-actie die de database nog niet kent (SQL-update nog niet uitgevoerd): bewaren tot die er is
  if (/match_events_soort_check/.test(error.message || '')) return false;
  return /^(23|42|22|P0)/.test(String(error.code || ''));
}
