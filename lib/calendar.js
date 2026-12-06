// Calendario Premier Padel 2026 con el código de cada torneo en el marcador oficial (sacado de padelfip.com).
// start/end: días del torneo según padelfip (incluye la previa). days: número de días en el marcador.
export const CALENDAR = [
  { slug: 'riyadh', name: 'Riyadh Season', cat: 'P1', city: 'Riad, Arabia Saudí', id: 'FIP-2026-902', start: '2026-02-07', end: '2026-02-14', days: 8 },
  { slug: 'gijon', name: 'Gijón', cat: 'P2', city: 'Gijón, España', id: 'FIP-2026-0905', start: '2026-03-01', end: '2026-03-08', days: 8 },
  { slug: 'cancun', name: 'Cancún', cat: 'P2', city: 'Cancún, México', id: 'FIP-2026-1105', start: '2026-03-15', end: '2026-03-22', days: 8 },
  { slug: 'miami', name: 'Miami', cat: 'P1', city: 'Miami, EE. UU.', id: 'FIP-2026-1204', start: '2026-03-22', end: '2026-03-29', days: 8 },
  { slug: 'newgiza', name: 'Giza', cat: 'P2', city: 'Giza, Egipto', id: 'FIP-2026-4401', start: '2026-04-11', end: '2026-04-18', days: 8 },
  { slug: 'brussels', name: 'Bruselas', cat: 'P2', city: 'Bruselas, Bélgica', id: 'FIP-2026-1701', start: '2026-04-19', end: '2026-04-26', days: 8 },
  { slug: 'asuncion', name: 'Asunción', cat: 'P2', city: 'Asunción, Paraguay', id: 'FIP-2026-2111', start: '2026-05-03', end: '2026-05-10', days: 8 },
  { slug: 'buenos-aires', name: 'Buenos Aires', cat: 'P1', city: 'Buenos Aires, Argentina', id: 'FIP-2026-2209', start: '2026-05-10', end: '2026-05-17', days: 8 },
  { slug: 'italy', name: 'Italy Major', cat: 'Major', city: 'Roma, Italia', id: 'FIP-2026-2801', start: '2026-05-31', end: '2026-06-07', days: 8 },
  { slug: 'valencia', name: 'Valencia', cat: 'P1', city: 'Valencia, España', id: 'FIP-2026-2403', start: '2026-06-06', end: '2026-06-14', days: 9 },
  { slug: 'valladolid', name: 'Valladolid', cat: 'P2', city: 'Valladolid, España', id: 'FIP-2026-3801', start: '2026-06-21', end: '2026-06-28', days: 8 },
  { slug: 'bordeaux', name: 'Burdeos', cat: 'P2', city: 'Burdeos, Francia', id: 'FIP-2026-2401', start: '2026-06-28', end: '2026-07-05', days: 8 },
  { slug: 'malaga', name: 'Málaga', cat: 'P1', city: 'Málaga, España', id: 'FIP-2026-2802', start: '2026-07-11', end: '2026-07-19', days: 9 },
  { slug: 'pretoria', name: 'Pretoria', cat: 'P1', city: 'Pretoria, Sudáfrica', id: 'FIP-2026-3108', start: '2026-07-26', end: '2026-08-02', days: 8 },
  { slug: 'london', name: 'Londres', cat: 'P1', city: 'Londres, Reino Unido', id: 'FIP-2026-3208', start: '2026-08-02', end: '2026-08-09', days: 8 },
  { slug: 'madrid', name: 'Madrid', cat: 'P1', city: 'Madrid, España', id: 'FIP-2026-2902', start: '2026-08-29', end: '2026-09-06', days: 9 },
  { slug: 'paris', name: 'Paris Major', cat: 'Major', city: 'París, Francia', id: 'FIP-2026-3603', start: '2026-09-06', end: '2026-09-13', days: 8 },
  { slug: 'rotterdam', name: 'Rotterdam', cat: 'P2', city: 'Róterdam, Países Bajos', id: 'FIP-2026-3701', start: '2026-09-27', end: '2026-10-04', days: 8 },
  { slug: 'germany', name: 'Düsseldorf', cat: 'P2', city: 'Düsseldorf, Alemania', id: 'FIP-2026-3910', start: '2026-10-04', end: '2026-10-11', days: 8 },
  { slug: 'milano', name: 'Milano', cat: 'P1', city: 'Milán, Italia', id: 'FIP-2026-4902', start: '2026-10-10', end: '2026-10-18', days: 9 },
  { slug: 'kuwait', name: 'Kuwait Major', cat: 'Major', city: 'Kuwait', id: 'FIP-2026-4410', start: '2026-10-23', end: '2026-10-31', days: 9 },
  { slug: 'dubai', name: 'Dubái', cat: 'P1', city: 'Dubái, EAU', id: 'FIP-2026-4501', start: '2026-11-08', end: '2026-11-15', days: 8 },
  { slug: 'mexico', name: 'Mexico Major', cat: 'Major', city: 'Acapulco, México', id: 'FIP-2026-4801', start: '2026-11-21', end: '2026-11-30', days: 10 },
  { slug: 'finals', name: 'Premier Padel Finals', cat: 'Finals', city: 'Barcelona, España', id: 'FIP-2026-5101', start: '2026-12-10', end: '2026-12-13', days: 4 }
];

import { fetchDay, parseDay } from './fip.js';

// Fecha de hoy en la zona horaria del torneo no se conoce de antemano: usamos UTC-6 (América) como margen,
// para que un torneo no "termine" antes de tiempo en las sedes americanas.
export function today() {
  return new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10);
}

// Torneo en juego hoy; si no hay, el próximo; si la temporada acabó, el último.
// Zona horaria de cada sede (para pasar las horas a hora de España en los avisos).
export const TZ = { riyadh: 'Asia/Riyadh', gijon: 'Europe/Madrid', cancun: 'America/Cancun', miami: 'America/New_York', newgiza: 'Africa/Cairo', brussels: 'Europe/Brussels', asuncion: 'America/Asuncion', 'buenos-aires': 'America/Argentina/Buenos_Aires', italy: 'Europe/Rome', valencia: 'Europe/Madrid', valladolid: 'Europe/Madrid', bordeaux: 'Europe/Paris', malaga: 'Europe/Madrid', pretoria: 'Africa/Johannesburg', london: 'Europe/London', madrid: 'Europe/Madrid', paris: 'Europe/Paris', rotterdam: 'Europe/Amsterdam', germany: 'Europe/Berlin', milano: 'Europe/Rome', kuwait: 'Asia/Kuwait', dubai: 'Asia/Dubai', mexico: 'America/Mexico_City', finals: 'Europe/Madrid' };

// Torneos nuevos (p. ej. la temporada 2027) sin tocar el código: se leen de public/calendar.json,
// que actualiza la tarea semanal. Se vuelve a leer cada 30 min.
let EXTRA_AT = 0;
export async function loadExtra() {
  if (Date.now() - EXTRA_AT < 30 * 60e3) return;
  EXTRA_AT = Date.now();
  try {
    const r = await fetch(process.env.CAL_URL || 'https://bandeja-live-puce.vercel.app/calendar.json', { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    for (const t of j.tournaments || []) {
      if (!t || !/^[a-z0-9-]{2,30}$/.test(t.slug || '') || !/^[A-Z]{2,5}-\d{4}-\d{2,6}$/i.test(t.id || '') || !/^\d{4}-\d\d-\d\d$/.test(t.start || '') || !/^\d{4}-\d\d-\d\d$/.test(t.end || '')) continue;
      if (CALENDAR.some(x => x.id.toUpperCase() === t.id.toUpperCase() || x.slug === t.slug)) continue;
      const days = t.days || Math.round((Date.parse(t.end) - Date.parse(t.start)) / 864e5) + 1;
      CALENDAR.push({ slug: t.slug, name: String(t.name || t.slug), cat: String(t.cat || 'P2'), city: String(t.city || ''), id: t.id.toUpperCase(), start: t.start, end: t.end, days, tz: t.tz || '', geo: t.geo || null, cc: t.cc || '' });
      if (t.tz) TZ[t.slug] = t.tz;
    }
    CALENDAR.sort((a, b) => a.start < b.start ? -1 : a.start > b.start ? 1 : 0);
  } catch { }
}

export function currentTournament(d = today()) {
  return CALENDAR.find(t => t.start <= d && d <= t.end)
    || CALENDAR.find(t => t.start > d)
    || CALENDAR[CALENDAR.length - 1];
}

export function byId(id) {
  return CALENDAR.find(t => t.id.toUpperCase() === String(id).toUpperCase());
}

// Si un torneo se alarga (lluvia, retrasos…), el marcador oficial añade días que no están en el calendario.
// resolveCurrent() mira el último torneo terminado (hasta 4 días antes) y, si el marcador oficial
// tiene días hasta hoy o más, lo da por "en juego" con la nueva fecha de fin. Se guarda 15 min.
const EXT = new Map();
const MON = { JAN: '01', FEB: '02', MAR: '03', APR: '04', MAY: '05', JUN: '06', JUL: '07', AUG: '08', SEP: '09', OCT: '10', NOV: '11', DEC: '12' };
function labelDate(label, ref) {
  const [m, dd] = String(label || '').trim().split(/\s+/);
  const mm = MON[(m || '').toUpperCase()];
  if (!mm || !/^\d{1,2}$/.test(dd || '')) return ref;
  let y = Number(ref.slice(0, 4));
  if (mm < ref.slice(5, 7) && Number(ref.slice(5, 7)) >= 11) y++; // pasa de diciembre a enero
  return `${y}-${mm}-${dd.padStart(2, '0')}`;
}
export async function resolveCurrent(d = today()) {
  await loadExtra();
  const base = currentTournament(d);
  if (base.start <= d && d <= base.end) return base;
  const prev = [...CALENDAR].reverse().find(t => t.end < d);
  if (!prev || Date.parse(d) - Date.parse(prev.end) > 4 * 864e5) return base;
  let e = EXT.get(prev.id);
  if (!e || Date.now() - e.at > 15 * 60e3) {
    e = { at: Date.now(), end: prev.end, days: prev.days };
    try {
      const p = parseDay((await fetchDay(prev.id, '')).body);
      const last = p.days[p.days.length - 1];
      if (last) e = { at: Date.now(), end: labelDate(last.label, prev.end), days: p.days.length };
    } catch { }
    EXT.set(prev.id, e);
  }
  return e.end >= d ? { ...prev, end: e.end, days: e.days, extended: true } : base;
}
