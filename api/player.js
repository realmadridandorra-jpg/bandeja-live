// /api/player?k=<inicial|apellido>  (ej.: a|coello) → temporada 2026 de un jugador:
// victorias, derrotas, títulos, finales, con quién ha jugado y sus últimos partidos (cuadro final).
import { loadSeason } from '../lib/season.js';
import { CALENDAR } from '../lib/calendar.js';
import { norm } from '../lib/push.js';

const ORDER = Object.fromEntries(CALENDAR.map((t, i) => [t.slug, i]));
const NAME = Object.fromEntries(CALENDAR.map(t => [t.slug, t.name]));
// "A. Coello" o "Arturo Coello" → "a|coello"
export const pkey = n => { const t = String(n || '').trim().split(/\s+/); if (t.length < 2) return norm(t[0] || ''); return norm(t[0][0]) + '|' + norm(t[1]); };

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const k = String(new URL(req.url, 'http://x').searchParams.get('k') || '').toLowerCase();
    if (!k.includes('|')) return res.status(400).end('{"error":"falta el jugador"}');
    const all = await loadSeason();
    const ms = [];
    for (const m of all) {
      const side = m.a.some(p => pkey(p) === k) ? 0 : m.b.some(p => pkey(p) === k) ? 1 : -1;
      if (side >= 0) ms.push({ m, side });
    }
    ms.sort((x, y) => (ORDER[y.m.t] - ORDER[x.m.t]) || (y.m.d - x.m.d));
    let w = 0, l = 0, titles = 0, finals = 0;
    const partners = {}, tours = new Set();
    const last = [];
    for (const { m, side } of ms) {
      const me = side ? m.b : m.a, op = side ? m.a : m.b, ms1 = side ? m.sb : m.sa, os = side ? m.sa : m.sb;
      const won = m.w === side;
      if (won) w++; else if (m.w != null) l++;
      if (/^final$/i.test(m.r)) { finals++; if (won) titles++; }
      tours.add(m.t);
      const partner = me.find(p => pkey(p) !== k) || '';
      partners[partner] = (partners[partner] || 0) + 1;
      if (last.length < 10) last.push({ t: NAME[m.t] || m.t, r: m.r, won, partner, vs: op.join(' / '), score: ms1.map((s, i) => `${s}-${os[i] ?? ''}`).join(' ') });
    }
    const name = ms.length ? (ms[0].side ? ms[0].m.b : ms[0].m.a).find(p => pkey(p) === k) : '';
    const flags = ms.length ? (() => { const { m, side } = ms[0]; const pl = side ? m.b : m.a, fl = (side ? m.fb : m.fa) || []; return fl.length === pl.length ? fl[pl.findIndex(p => pkey(p) === k)] : ''; })() : '';
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
    res.status(200).end(JSON.stringify({ k, name, flag: flags, played: ms.length, w, l, titles, finals, tournaments: tours.size,
      partners: Object.entries(partners).sort((a, b) => b[1] - a[1]).map(([n, c]) => ({ n, c })), last }));
  } catch (e) {
    res.status(500).end(JSON.stringify({ error: String(e.message || e) }));
  }
}
