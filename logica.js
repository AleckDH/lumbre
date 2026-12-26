'use strict';
// Reglas del juego, sin tocar la pantalla. Todo se deriva del registro (S.log):
// así desmarcar una misión revierte exactamente lo que dio.

const CLAVE = 'lumbre-v1';
const CAMBIO_DIA = 4; // el día termina a las 4:00: quien trasnocha no pierde su día
const MAX_IMPORT = 5e6;

const ahora = () => (window.__ahora ? new Date(window.__ahora) : new Date());
const dos = n => String(n).padStart(2, '0');
const clave = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
const fecha = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const mas = (k, n) => { const d = fecha(k); d.setDate(d.getDate() + n); return clave(d); };
const entre = (a, b) => Math.round((fecha(b) - fecha(a)) / 864e5);
const hoy = () => { const d = ahora(); d.setHours(d.getHours() - CAMBIO_DIA); return clave(d); };
const lunes = k => mas(k, -((fecha(k).getDay() + 6) % 7));
const minutos = t => { const [h, m] = t.split(':').map(Number); return (h < CAMBIO_DIA ? h + 24 : h) * 60 + m; };
const minutoActual = () => { const d = ahora(); return minutos(`${d.getHours()}:${d.getMinutes()}`); };

const nuevoEstado = () => ({ v: 1, name: '', pet: 'zorro', habits: [], log: {}, mood: {}, weeks: {}, notif: false, voz: true });

const toca = (h, k) => h.days.includes(fecha(k).getDay()) && (!h.desde || k >= h.desde);
const delDia = (S, k) => S.habits.filter(h => toca(h, k) || S.log[k]?.[h.id]);
const pendientes = (S, k) => delDia(S, k).filter(h => !S.log[k]?.[h.id]);

function anotar(S, k, h, mini) {
  const plena = ESFUERZO[h.eff].xp;
  // En un día de poca energía la versión mini vale lo mismo.
  const xp = mini && S.mood[k] !== 1 ? Math.ceil(plena * 0.6) : plena;
  (S.log[k] ||= {})[h.id] = { xp, attr: h.attr, mini: !!mini };
}
function borrarAnotacion(S, k, id) {
  if (!S.log[k]) return;
  delete S.log[k][id];
  if (!Object.keys(S.log[k]).length) delete S.log[k];
}

const hechasSemana = (S, lun) => { let n = 0; for (let i = 0; i < 7; i++) n += Object.keys(S.log[mas(lun, i)] || {}).length; return n; };

// La meta de la criatura se fija una vez por semana, según lo que queda de ella.
function fijarSemana(S) {
  const k = hoy(), lun = lunes(k);
  if (S.weeks[lun] || !S.habits.length) return;
  let plan = 0;
  for (let d = k; d <= mas(lun, 6); d = mas(d, 1)) plan += S.habits.filter(h => toca(h, d)).length;
  S.weeks[lun] = Math.min(60, Math.max(3, Math.round(plan * 0.55)));
}
const vencidas = S => Object.keys(S.weeks).filter(l => hechasSemana(S, l) >= S.weeks[l]);
const criatura = lun => CRIATURAS[((Math.round(fecha(lun) / 6048e5) % CRIATURAS.length) + CRIATURAS.length) % CRIATURAS.length];

const XP_CRIATURA = 40;
const paraSubir = n => 40 + 20 * n;
function nivelDe(xp) { let n = 1; while (xp >= paraSubir(n)) { xp -= paraSubir(n); n++; } return { n, xp, meta: paraSubir(n) }; }

function resumen(S) {
  const attr = { fuerza: 0, cuidado: 0, calma: 0, chispa: 0 };
  let total = 0;
  for (const dia of Object.values(S.log)) for (const e of Object.values(dia)) { attr[e.attr] += e.xp; total += e.xp; }
  const ganadas = vencidas(S);
  total += ganadas.length * XP_CRIATURA;
  return { total, attr, nivel: nivelDe(total), dias: Object.keys(S.log).length, ganadas };
}
const nivelAtributo = xp => { const n = Math.floor(Math.sqrt(xp / 25)) + 1, a = 25 * (n - 1) ** 2, b = 25 * n ** 2; return { n, p: (xp - a) / (b - a) }; };

function rachaBaja(S) { const k = hoy(); let n = 0; for (let i = 0; i < 7; i++) if (S.mood[mas(k, -i)] === 1) n++; return n; }
function ausencia(S) { const k = hoy(), u = Object.keys(S.log).filter(d => d < k).sort().pop(); return u && !S.log[k] ? entre(u, k) : 0; }

// --- Copia de seguridad: solo entra lo que tiene la forma esperada ---
const esFecha = k => /^\d{4}-\d\d-\d\d$/.test(k) && clave(fecha(k)) === k;
const esId = k => /^[\w:-]{1,40}$/.test(k) && k !== '__proto__';
const texto = (t, n) => (typeof t === 'string' ? t.trim().slice(0, n) : '');
function limpiarMision(h) {
  if (!h || !texto(h.name, 80) || !esId(h.id)) return null;
  const days = Array.isArray(h.days) ? TODOS.filter(d => h.days.includes(d)) : TODOS;
  return {
    id: h.id, name: texto(h.name, 80), mini: texto(h.mini, 80), attr: Object.hasOwn(ATRIBUTOS, h.attr) ? h.attr : 'cuidado',
    eff: [1, 2, 3].includes(h.eff) ? h.eff : 1, days: days.length ? days : [...TODOS],
    time: /^([01]\d|2[0-3]):[0-5]\d$/.test(h.time) ? h.time : '', guia: ['mover', 'calma'].includes(h.guia) ? h.guia : '',
    desde: typeof h.desde === 'string' && esFecha(h.desde) ? h.desde : '',
  };
}
function limpiar(o) {
  if (!o || typeof o !== 'object' || o.v !== 1 || !Array.isArray(o.habits) || !o.log || typeof o.log !== 'object') throw new Error('formato');
  const S = nuevoEstado(), ids = new Set();
  S.name = texto(o.name, 24); S.notif = o.notif === true; S.voz = o.voz !== false;
  if (Object.hasOwn(COMPANIA, o.pet)) S.pet = o.pet;
  for (const x of o.habits.slice(0, 200)) { const h = limpiarMision(x); if (h && !ids.has(h.id)) { ids.add(h.id); S.habits.push(h); } }
  for (const [k, dia] of Object.entries(o.log)) {
    if (!esFecha(k) || !dia || typeof dia !== 'object') continue;
    for (const [id, e] of Object.entries(dia)) if (esId(id) && e && Object.hasOwn(ATRIBUTOS, e.attr) && e.xp > 0 && e.xp <= 25)
      (S.log[k] ||= {})[id] = { xp: Math.round(e.xp), attr: e.attr, mini: e.mini === true };
  }
  for (const [k, m] of Object.entries(o.mood || {})) if (esFecha(k) && [1, 2, 3].includes(m)) S.mood[k] = m;
  for (const [k, g] of Object.entries(o.weeks || {})) if (esFecha(k) && lunes(k) === k && g >= 3 && g <= 60) S.weeks[k] = Math.round(g);
  return S;
}

// --- Calendario (.ics) ---
const DIA_ICS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
// Antes de las 4:00 el día del calendario ya es el siguiente.
const corrido = h => (Number(h.time.slice(0, 2)) < CAMBIO_DIA ? 1 : 0);
const reglaDe = h => 'RRULE:FREQ=WEEKLY;BYDAY=' + h.days.map(d => DIA_ICS[(d + corrido(h)) % 7]).join(',');
function inicioDe(h) { let k = hoy(); while (!h.days.includes(fecha(k).getDay())) k = mas(k, 1); return mas(k, corrido(h)).replaceAll('-', '') + 'T' + h.time.replace(':', '') + '00'; }
function finDe(h) { const s = inicioDe(h), d = new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(9, 11), +s.slice(11, 13) + 10); return clave(d).replaceAll('-', '') + 'T' + dos(d.getHours()) + dos(d.getMinutes()) + '00'; }
const escIcs = t => t.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
function plegar(l) { // máximo 75 octetos por línea
  const enc = new TextEncoder(); let sal = '', n = 0;
  for (const c of l) { const b = enc.encode(c).length; if (n + b > 74) { sal += '\r\n '; n = 1; } sal += c; n += b; }
  return sal;
}
function hacerIcs(S) {
  const sello = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lumbre//ES', 'CALSCALE:GREGORIAN'];
  for (const h of S.habits.filter(h => h.time)) l.push('BEGIN:VEVENT', `UID:${h.id}@lumbre`, `DTSTAMP:${sello}`, `DTSTART:${inicioDe(h)}`, `DTEND:${finDe(h)}`,
    reglaDe(h), `SUMMARY:${escIcs(h.name)}`, `DESCRIPTION:${escIcs(h.mini ? 'Versión mini: ' + h.mini : 'Tu fuego te espera.')}`, 'TRANSP:TRANSPARENT',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escIcs(h.name)}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT');
  return [...l, 'END:VCALENDAR'].map(plegar).join('\r\n') + '\r\n';
}
const enlaceGoogle = h => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: h.name, dates: `${inicioDe(h)}/${finDe(h)}`, recur: reglaDe(h) });
