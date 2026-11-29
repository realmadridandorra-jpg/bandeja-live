// /api/progress?id=MD004 → cómo fue cambiando el marcador del partido (lista de "6,2|4,3").
import { kv } from '../lib/kv.js';
export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const id = String(new URL(req.url, 'http://x').searchParams.get('id') || '').toUpperCase();
  if (!/^[A-Z]{2}\d{1,4}$/.test(id)) return res.status(400).end('{"error":"falta el partido"}');
  try {
    const list = await kv('LRANGE', `por3:g:${id}`, 0, -1) || [];
    res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=20');
    res.status(200).end(JSON.stringify({ id, steps: list }));
  } catch (e) { res.status(500).end(JSON.stringify({ error: String(e.message || e) })); }
}
