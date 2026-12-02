// Guía paso a paso por las calles (módulo puro, sin three). Ejes: x = este, z = sur (el norte es -z).
export const VEL = { walk: 80, car: 380 }; // metros por minuto dentro del pueblo

/** Largo acumulado de una polilínea [{x,z}] (se sacan los puntos repetidos). */
export function armarCamino(pts) {
  const p = [];
  for (const q of pts || []) { const l = p[p.length - 1]; if (!l || Math.hypot(q.x - l.x, q.z - l.z) > 0.3) p.push({ x: q.x, z: q.z }); }
  const cum = [0];
  for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z));
  return { pts: p, cum, total: cum[cum.length - 1] || 0 };
}

/** Punto de la ruta más cercano a `q`: { s: metros recorridos, d: distancia a la ruta, x, z, i: tramo }. `desde` evita saltos hacia atrás. */
export function proyectar(cam, q, desde = 0) {
  let best = null;
  for (let i = Math.max(0, desde - 1); i < cam.pts.length - 1; i++) {
    const a = cam.pts[i], b = cam.pts[i + 1], dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1;
    const t = Math.min(1, Math.max(0, ((q.x - a.x) * dx + (q.z - a.z) * dz) / l2));
    const x = a.x + dx * t, z = a.z + dz * t, d = Math.hypot(q.x - x, q.z - z);
    if (!best || d < best.d - 0.01) best = { s: cam.cum[i] + Math.sqrt(l2) * t, d, x, z, i };
  }
  return best || { s: 0, d: Infinity, x: q.x, z: q.z, i: 0 };
}

/** Punto a `s` metros del inicio. */
export function puntoEn(cam, s) {
  const t = Math.max(0, Math.min(cam.total, s));
  for (let i = 1; i < cam.pts.length; i++) if (cam.cum[i] >= t) {
    const k = (t - cam.cum[i - 1]) / ((cam.cum[i] - cam.cum[i - 1]) || 1);
    return { x: cam.pts[i - 1].x + (cam.pts[i].x - cam.pts[i - 1].x) * k, z: cam.pts[i - 1].z + (cam.pts[i].z - cam.pts[i - 1].z) * k, i: i - 1 };
  }
  const l = cam.pts[cam.pts.length - 1]; return { x: l.x, z: l.z, i: Math.max(0, cam.pts.length - 2) };
}

/** Rumbo (en radianes, como atan2(dx, dz)) de la ruta en `s`, mirando unos metros adelante. */
export function rumboEn(cam, s, mirar = 12) {
  const a = puntoEn(cam, s), b = puntoEn(cam, Math.min(cam.total, s + mirar));
  if (Math.hypot(b.x - a.x, b.z - a.z) < 0.5) { const c = puntoEn(cam, Math.max(0, s - mirar)); return Math.atan2(a.x - c.x, a.z - c.z); }
  return Math.atan2(b.x - a.x, b.z - a.z);
}

function rumboTramo(cam, s0, s1) { const a = puntoEn(cam, s0), b = puntoEn(cam, s1); return Math.atan2(b.x - a.x, b.z - a.z); }
const norm = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

/**
 * Maniobras: giros importantes a lo largo de la ruta + llegada.
 * nombreEn(x, z) -> nombre de la calle (opcional). Devuelve [{ s, tipo: 'izq'|'der'|'izq-fuerte'|'der-fuerte'|'vuelta'|'llegada', calle }]
 */
export function maniobras(cam, nombreEn = null) {
  const out = [];
  const P = cam.pts;
  for (let i = 1; i < P.length - 1; i++) {
    // Rumbo antes y después del vértice mirando ~15 m para ignorar curvitas.
    const s = cam.cum[i];
    const a = rumboTramo(cam, Math.max(0, s - 15), s - 0.5), b = rumboTramo(cam, s + 0.5, Math.min(cam.total, s + 15));
    const ang = norm(a - b);
    const giro = ang; // >0 = derecha (el rumbo atan2(dx,dz) baja al girar a la derecha)
    const g = Math.abs(giro) * 180 / Math.PI;
    if (g < 35) continue;
    const tipo = g > 150 ? 'vuelta' : g > 100 ? (giro > 0 ? 'der-fuerte' : 'izq-fuerte') : giro > 0 ? 'der' : 'izq';
    const prev = out[out.length - 1];
    if (prev && s - prev.s < 12) continue; // dos giros pegados: queda el primero
    out.push({ s, tipo, calle: nombreEn ? nombreEn(P[i].x + (P[i + 1].x - P[i].x) * 0.2, P[i].z + (P[i + 1].z - P[i].z) * 0.2) : null });
  }
  const l = P[P.length - 1];
  out.push({ s: cam.total, tipo: 'llegada', calle: null, x: l.x, z: l.z });
  return out;
}

export const FLECHA = { izq: '↰', der: '↱', 'izq-fuerte': '⬅️', 'der-fuerte': '➡️', vuelta: '↩️', llegada: '🏁', sigue: '⬆️' };
export const TEXTO = {
  izq: 'Girá a la izquierda', der: 'Girá a la derecha', 'izq-fuerte': 'Girá a la izquierda, bien cerrado', 'der-fuerte': 'Girá a la derecha, bien cerrado',
  vuelta: 'Date la vuelta', llegada: 'Llegaste', sigue: 'Seguí derecho',
};
export function frase(m, calle = true) { return `${TEXTO[m.tipo] || ''}${calle && m.calle && m.tipo !== 'llegada' ? ` en ${m.calle}` : ''}`; }
export function textoMetros(m) {
  if (m < 20) return 'ahora';
  if (m < 1000) return `${Math.round(m / 10) * 10} m`;
  return `${(m / 1000).toFixed(1).replace('.', ',')} km`;
}
export const minutos = (m, modo) => Math.max(1, Math.round(m / (VEL[modo] || VEL.walk)));

/** Estado de la guía dado el recorrido y la posición: próxima maniobra, lo que falta, desvío. */
export function estado(cam, mans, q, desde = 0) {
  const pr = proyectar(cam, q, desde);
  const falta = Math.max(0, cam.total - pr.s);
  const prox = mans.find((m) => m.s > pr.s + 3) || mans[mans.length - 1];
  return { ...pr, falta, prox, enMetros: Math.max(0, prox.s - pr.s), llegó: falta < 25 };
}
