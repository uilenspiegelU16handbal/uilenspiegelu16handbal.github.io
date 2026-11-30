// Automatische Clubee-import: zet nieuwe afgesloten wedstrijden + goals rechtstreeks in de database.
// Draait als GitHub-taak in de PRIVÉ repo handbal-backup; de geheime sleutel staat daar als Secret, nooit in deze code.
// Gebruik: SUPABASE_URL=... SUPABASE_SERVICE_KEY=... node tools/clubee-auto-import.mjs data/clubee.json
import { readFile } from 'node:fs/promises';
import { planAutoImport } from '../js/lib/clubee.js';

const URL_ = process.env.SUPABASE_URL?.replace(/\/+$/, '');
const KEY = process.env.SUPABASE_SERVICE_KEY;
const bestand = process.argv[2];
if (!URL_ || !KEY || !bestand) { console.error('SUPABASE_URL, SUPABASE_SERVICE_KEY en een databestand zijn nodig.'); process.exit(1); }

async function api(pad, { method = 'GET', body, prefer } = {}) {
  const res = await fetch(`${URL_}/rest/v1/${pad}`, {
    method,
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...(prefer ? { Prefer: prefer } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${method} ${pad}: ${res.status} ${await res.text()}`);
  const t = await res.text();
  return t ? JSON.parse(t) : null;
}

const data = JSON.parse(await readFile(bestand, 'utf8'));
const [spelers, matches] = await Promise.all([
  api('players?select=id,naam,rugnummer'),
  api('matches?select=id,clubee_id,datum,tegenstander'),
]);
const plan = planAutoImport(data, spelers, matches);
if (!plan.nieuw.length) { console.log('Geen nieuwe wedstrijden.'); process.exit(0); }

for (const k of plan.koppel) await api(`matches?id=eq.${k.id}`, { method: 'PATCH', body: { clubee_id: k.clubee_id } });
const opgeslagen = await api('matches?on_conflict=clubee_id', { method: 'POST', body: plan.nieuw, prefer: 'resolution=merge-duplicates,return=representation' });
const naarMatch = Object.fromEntries(opgeslagen.map(m => [Number(m.clubee_id), m.id]));
const ids = Object.values(naarMatch);
await api(`goals?match_id=in.(${ids.join(',')})`, { method: 'DELETE' });
const rijen = plan.goals.map(({ clubee_id, ...g }) => ({ ...g, match_id: naarMatch[clubee_id] }));
if (rijen.length) await api('goals', { method: 'POST', body: rijen });

console.log(`${opgeslagen.length} wedstrijd(en) en ${rijen.length} spelersstatistieken geïmporteerd.`);
for (const s of plan.overgeslagen) console.log(`  overgeslagen: #${s.nr} ${s.initialen} (wedstrijd ${s.clubee_id}) - koppel via Importeren in de app`);
