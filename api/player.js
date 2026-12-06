// /api/player?k=<inicial|apellido>  (ej.: a|coello) → temporada 2026 de un jugador:
// victorias, derrotas, títulos, finales, sets y juegos, mejor ronda en cada torneo, con quién ha jugado y sus últimos partidos.
// /api/player?t=<slug>  → todos los partidos del cuadro final de un torneo (para el resumen).
// /api/player?season=1  → resumen de toda la temporada (campeones, títulos, victorias, rachas, récords).
import { loadSeason } from '../lib/season.js';
import { CALENDAR, loadExtra as loadSeasonCal } from '../lib/calendar.js';
import { norm } from '../lib/push.js';
import { kv } from '../lib/kv.js';

// Siempre al día con el calendario (incluidos los torneos añadidos desde calendar.json).
const ORDER = new Proxy({}, { get: (_, k) => CALENDAR.findIndex(t => t.slug === k) });
const NAME = new Proxy({}, { get: (_, k) => (CALENDAR.find(t => t.slug === k) || {}).name });
// "A. Coello" o "Arturo Coello" → "a|coello"
export const pkey = n => { const t = String(n || '').trim().split(/\s+/); if (t.length < 2) return norm(t[0] || ''); return norm(t[0][0]) + '|' + norm(t[1]); };

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const q = new URL(req.url, 'http://x').searchParams;
    await loadSeasonCal();
    const ts = String(q.get('t') || '');
    if (ts) {
      if (!NAME[ts]) return res.status(400).end('{"error":"torneo desconocido"}');
      const raw = await kv('GET', `por3:season:${ts}`);
      res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=900');
      return res.status(200).end(JSON.stringify({ t: ts, name: NAME[ts], list: raw ? JSON.parse(raw) : [] }));
    }
    if (q.get('season')) return res.status(200).end(JSON.stringify(await seasonSummary(res, String(q.get('season')))));
    const k = String(q.get('k') || '').toLowerCase();
    if (!k.includes('|')) return res.status(400).end('{"error":"falta el jugador"}');
    const all = await loadSeason();
    const ms = [];
    for (const m of all) {
      const side = m.a.some(p => pkey(p) === k) ? 0 : m.b.some(p => pkey(p) === k) ? 1 : -1;
      if (side >= 0) ms.push({ m, side });
    }
    ms.sort((x, y) => (ORDER[y.m.t] - ORDER[x.m.t]) || (y.m.d - x.m.d));
    let w = 0, l = 0, titles = 0, finals = 0, sw = 0, sl = 0, gw = 0, gl = 0;
    const best = {}, tlist = [];
    const RR = r => /^final$/i.test(r) ? 6 : /semi/i.test(r) ? 5 : /quarter|cuartos/i.test(r) ? 4 : /16|octav/i.test(r) ? 3 : /32/.test(r) ? 2 : 1;
    const partners = {}, tours = new Set();
    const last = [];
    for (const { m, side } of ms) {
      const me = side ? m.b : m.a, op = side ? m.a : m.b, ms1 = side ? m.sb : m.sa, os = side ? m.sa : m.sb;
      const won = m.w === side;
      if (won) w++; else if (m.w != null) l++;
      if (/^final$/i.test(m.r)) { finals++; if (won) { titles++; tlist.push(NAME[m.t] || m.t); } }
      ms1.forEach((g, i) => { const o = os[i] ?? 0; gw += g; gl += o; if (g > o) sw++; else if (o > g) sl++; });
      const sc = RR(m.r) * 2 + (won && /^final$/i.test(m.r) ? 1 : 0);
      if (!best[m.t] || sc > best[m.t].sc) best[m.t] = { sc, t: NAME[m.t] || m.t, r: m.r, champ: won && /^final$/i.test(m.r) };
      tours.add(m.t);
      const partner = me.find(p => pkey(p) !== k) || '';
      partners[partner] = (partners[partner] || 0) + 1;
      if (last.length < 10) last.push({ t: NAME[m.t] || m.t, r: m.r, won, partner, vs: op.join(' / '), score: ms1.map((s, i) => `${s}-${os[i] ?? ''}`).join(' ') });
    }
    const name = ms.length ? (ms[0].side ? ms[0].m.b : ms[0].m.a).find(p => pkey(p) === k) : '';
    const flags = ms.length ? (() => { const { m, side } = ms[0]; const pl = side ? m.b : m.a, fl = (side ? m.fb : m.fa) || []; return fl.length === pl.length ? fl[pl.findIndex(p => pkey(p) === k)] : ''; })() : '';
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
    res.status(200).end(JSON.stringify({ k, name, flag: flags, played: ms.length, w, l, titles, finals, tournaments: tours.size, sw, sl, gw, gl, tlist,
      best: Object.values(best).sort((a, b) => b.sc - a.sc).slice(0, 6).map(({ t, r, champ }) => ({ t, r, champ })),
      partners: Object.entries(partners).sort((a, b) => b[1] - a[1]).map(([n, c]) => ({ n, c })), last }));
  } catch (e) {
    res.status(500).end(JSON.stringify({ error: String(e.message || e) }));
  }
}

const surn = p => { const w = String(p || '').split(/\s+/).filter(x => !/\.$/.test(x)); return /^(di|de|del|la|da|van|von)$/i.test(w[0] || '') && w[1] ? w[0] + ' ' + w[1] : (w[0] || String(p || '')); };
const pairName = ps => ps.map(surn).join(' / ');
async function seasonSummary(res, Y) {
  const yr = /^\d{4}$/.test(Y) ? Y : null;
  const inY = slug => !yr || ((CALENDAR.find(t => t.slug === slug) || {}).start || '').slice(0, 4) === yr;
  const all = (await loadSeason()).filter(m => m.w != null && inY(m.t));
  all.sort((x, y) => (ORDER[x.t] - ORDER[y.t]) || (x.d - y.d));
  const out = { matches: all.length, three: 0, tb: 0, tours: [], g: {} };
  const byT = {};
  for (const e of ['MD', 'WD']) out.g[e] = { titles: {}, wins: {}, streak: { n: 0 }, long: { n: 0 } };
  const run = {};
  for (const m of all) {
    const G = out.g[m.e]; if (!G) continue;
    if (m.sa.length >= 3) out.three++;
    m.sa.forEach((x, i) => { if ((x == 7 && m.sb[i] == 6) || (x == 6 && m.sb[i] == 7)) out.tb++; });
    const W = m.w ? m.b : m.a, L = m.w ? m.a : m.b, ws = m.w ? m.sb : m.sa, ls = m.w ? m.sa : m.sb;
    const sc = ws.map((x, i) => `${x}-${ls[i] ?? ''}`).join(' ');
    for (const p of W) { const k = pkey(p); G.wins[k] = G.wins[k] || { n: p, w: 0, l: 0 }; G.wins[k].w++; }
    for (const p of L) { const k = pkey(p); G.wins[k] = G.wins[k] || { n: p, w: 0, l: 0 }; G.wins[k].l++; }
    const wk = W.map(pkey).sort().join('+'), lk = L.map(pkey).sort().join('+');
    run[wk] = (run[wk] || 0) + 1; run[lk] = 0;
    if (run[wk] > G.streak.n) G.streak = { n: run[wk], p: pairName(W), until: NAME[m.t] || m.t };
    const games = [...m.sa, ...m.sb].reduce((s, x) => s + (+x || 0), 0);
    if (games > G.long.n) G.long = { n: games, w: pairName(W), l: pairName(L), sc, t: NAME[m.t] || m.t, r: m.r };
    if (/^final$/i.test(m.r)) {
      G.titles[wk] = G.titles[wk] || { p: pairName(W), n: 0, t: [] }; G.titles[wk].n++; G.titles[wk].t.push(NAME[m.t] || m.t);
      (byT[m.t] = byT[m.t] || {})[m.e] = { w: pairName(W), l: pairName(L), sc };
    }
  }
  out.year = yr;
  out.tours = CALENDAR.filter(t => byT[t.slug]).map(t => ({ slug: t.slug, name: t.name, cat: t.cat, end: t.end, MD: byT[t.slug].MD || null, WD: byT[t.slug].WD || null }));
  for (const e of ['MD', 'WD']) {
    const G = out.g[e];
    G.titles = Object.values(G.titles).sort((a, b) => b.n - a.n).slice(0, 5);
    G.wins = Object.values(G.wins).sort((a, b) => b.w - a.w || a.l - b.l).slice(0, 5);
  }
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');
  return out;
}
