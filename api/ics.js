// /api/ics?title=...&start=2026-11-29T22:00:00Z&min=90&where=...&url=... → archivo de calendario (.ics)
// para añadir un partido al calendario del móvil, con aviso 30 minutos antes.
export default function handler(req, res) {
  const q = new URL(req.url, 'http://x').searchParams;
  const clean = s => String(s || '').replace(/[\r\n]+/g, ' ').replace(/([,;\\])/g, '\\$1').slice(0, 200);
  const start = new Date(q.get('start') || '');
  if (isNaN(start)) return res.status(400).end('Falta la hora del partido');
  const min = Math.min(Math.max(parseInt(q.get('min') || '90', 10) || 90, 30), 300);
  const end = new Date(start.getTime() + min * 60e3);
  const f = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const uid = `${f(start)}-${Math.random().toString(36).slice(2)}@por3`;
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Por3//Padel//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:${uid}`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`,
    `SUMMARY:${clean(q.get('title') || 'Partido de pádel')}`,
    `LOCATION:${clean(q.get('where'))}`,
    `DESCRIPTION:${clean(q.get('desc') || 'Síguelo en directo en Por3')} ${clean(q.get('url') || 'https://bandeja-live-puce.vercel.app')}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Empieza el partido', 'TRIGGER:-PT30M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', 'inline; filename="partido-por3.ics"');
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).end(ics);
}
