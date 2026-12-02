// Micros y colectivos: próximas salidas o llegadas según la hora (módulo puro).
// Cada servicio: { empresa, sentido: 'sale'|'llega', ruta, hora: 'HH:MM', dias, tipo?, nota? }
const DIAS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
const AR = 'America/Argentina/Buenos_Aires';

/** Día de la semana (0 = domingo) y minutos desde las 0:00, en hora argentina. */
export function ahoraAR(date = new Date()) {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: AR, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(date);
  const g = (t) => p.find((x) => x.type === t)?.value;
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
  return { dia, min: (Number(g('hour')) % 24) * 60 + Number(g('minute')) };
}

/** ¿Circula ese día? Acepta «todos», «L-V», «L,M,X», «S», «D y feriados»… */
export function circula(dias, dia) {
  const t = String(dias || 'todos').trim().toUpperCase().replace(/\bY\b/g, ',').replace(/FERIADOS?/g, '');
  if (!t || /^TODOS|DIARIO|^L-D/.test(t)) return true;
  const set = new Set();
  for (const parte of t.split(/[,\s]+/).filter(Boolean)) {
    const r = parte.match(/^([LMXJVSD])-([LMXJVSD])$/);
    if (r) { let i = DIAS.indexOf(r[1]); const f = DIAS.indexOf(r[2]); for (let n = 0; n < 8; n++) { set.add(DIAS[i]); if (i === f) break; i = (i + 1) % 7; } } else if (/^[LMXJVSD]$/.test(parte)) set.add(parte);
  }
  return set.size ? set.has(DIAS[dia]) : true;
}
const aMin = (h) => { const m = String(h).match(/^(\d{1,2}):(\d{2})$/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };

const NOMBRE_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
/** Las próximas `n` salidas (o llegadas) en los próximos 7 días. */
export function proximas(lista, sentido, date = new Date(), n = 5) {
  const { dia, min } = ahoraAR(date), out = [];
  for (const s of lista || []) {
    if (s.sentido !== sentido) continue;
    const m = aMin(s.hora); if (m === null) continue;
    for (let k = 0; k <= 7; k++) {
      const d = (dia + k) % 7;
      if (k === 0 && m < min) continue;
      if (circula(s.dias, d)) out.push({ ...s, en: k * 1440 + m - min, cuando: k === 0 ? 'hoy' : k === 1 ? 'mañana' : `el ${NOMBRE_DIA[d]}` });
    }
  }
  return out.sort((a, b) => a.en - b.en).slice(0, n);
}
export function textoEn(min) {
  if (min < 1) return 'ahora';
  if (min < 60) return `en ${min} min`;
  if (min >= 2880) return `en ${Math.round(min / 1440)} días`;
  return `en ${Math.floor(min / 60)} h ${min % 60 ? `${min % 60} min` : ''}`.trim();
}
