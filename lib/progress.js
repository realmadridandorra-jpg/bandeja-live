// Juego a juego: cada vez que cambia el marcador de un partido se guarda cómo iban los sets.
// Lo alimentan /api/live (cada ~10 s mientras alguien mira la app) y /api/tick (cada 5 min).
import { kv } from './kv.js';

const key = m => m.teams.map(t => t.sets.join(',')).join('|');

export async function record(matches) {
  const ms = matches.filter(m => m.status === 'live' || m.status === 'finished');
  if (!ms.length) return 0;
  const raw = await kv('GET', 'por3:glast');
  const last = raw ? JSON.parse(raw) : {};
  const next = {};
  let n = 0;
  for (const m of ms) {
    const k = key(m);
    next[m.id] = k;
    if (last[m.id] === k) continue;
    if (m.status === 'finished' && last[m.id] === undefined) continue; // ya acabado y nunca visto: no hay evolución
    await kv('RPUSH', `por3:g:${m.id}`, k);
    await kv('EXPIRE', `por3:g:${m.id}`, 1209600);
    n++;
  }
  await kv('SET', 'por3:glast', JSON.stringify(next), 'EX', 86400);
  return n;
}
