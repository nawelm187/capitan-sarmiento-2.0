// Feriados nacionales de Argentina (https://api.argentinadatos.com/v1/feriados/AÑO).
// Se piden a la API; si no hay internet se usa lo último guardado en el teléfono o data/feriados.json (npm run feriados).

const API = 'https://api.argentinadatos.com/v1/feriados/';
const TIPOS = { inamovible: 'Feriado nacional', trasladable: 'Feriado nacional (trasladable)', puente: 'Día no laborable con fines turísticos', nolaborable: 'Día no laborable' };

export const tipoTexto = (t) => TIPOS[t] || 'Feriado';
export const esPuente = (f) => f?.tipo === 'puente' || f?.tipo === 'nolaborable';

const valida = (l) => Array.isArray(l) && l.every((x) => x && /^\d{4}-\d{2}-\d{2}$/.test(x.fecha) && typeof x.nombre === 'string');

async function deApi(anio) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await fetch(API + anio, { signal: ctl.signal });
    if (!r.ok) return null;
    const l = await r.json();
    return valida(l) ? l : null;
  } catch { return null; } finally { clearTimeout(t); }
}

/** Devuelve la lista de feriados de los años pedidos (ordenada por fecha). Nunca falla: si no hay datos, devuelve []. */
export async function cargarFeriados(anios, base = '') {
  const out = [];
  for (const a of anios) {
    let lista = null;
    try { const g = JSON.parse(localStorage.getItem('guia.feriados.' + a) || 'null'); if (g && Date.now() - g.t < 30 * 86400000 && valida(g.l)) lista = g.l; } catch { /* sin almacenamiento */ }
    if (!lista) {
      lista = await deApi(a);
      if (lista) { try { localStorage.setItem('guia.feriados.' + a, JSON.stringify({ t: Date.now(), l: lista })); } catch { /* nada */ } }
    }
    if (!lista) {
      try { const g = JSON.parse(localStorage.getItem('guia.feriados.' + a) || 'null'); if (g && valida(g.l)) lista = g.l; } catch { /* nada */ }
    }
    if (!lista) {
      try { const r = await fetch(base + 'data/feriados.json'); if (r.ok) { const j = await r.json(); if (valida(j)) lista = j.filter((x) => x.fecha.startsWith(a + '-')); } } catch { /* nada */ }
    }
    if (lista) out.push(...lista);
  }
  const vistos = new Set();
  return out.filter((f) => !vistos.has(f.fecha + f.nombre) && vistos.add(f.fecha + f.nombre)).sort((a, b) => a.fecha.localeCompare(b.fecha));
}

const sumar = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** Feriado de hoy y de mañana (si hay) y los próximos. */
export function estadoFeriados(lista, hoyISO, cuantos = 4) {
  return {
    hoy: lista.find((f) => f.fecha === hoyISO) || null,
    manana: lista.find((f) => f.fecha === sumar(hoyISO, 1)) || null,
    proximos: lista.filter((f) => f.fecha >= hoyISO).slice(0, cuantos),
  };
}
