// Unión de polígonos 2D (metros). unir(polys) -> { pts, exacto } ; polys = [[{x,z}...] sin repetir el primero]
const TOL = 0.5;
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i].x * q.z - q.x * p[i].z; } return a / 2; };
const dentro = (x, z, pts) => { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) if (pts[i].z > z !== pts[j].z > z && x < ((pts[j].x - pts[i].x) * (z - pts[i].z)) / (pts[j].z - pts[i].z) + pts[i].x) d = !d; return d; };
const distSeg = (x, z, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1; const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2)); return Math.hypot(x - a.x - t * dx, z - a.z - t * dz); };
const enBorde = (x, z, pts) => { for (let i = 0; i < pts.length; i++) if (distSeg(x, z, pts[i], pts[(i + 1) % pts.length]) < TOL) return true; return false; };
function cruce(a, b, c, d) { // intersección propia de segmentos ab y cd -> t en ab
  const r = { x: b.x - a.x, z: b.z - a.z }, s = { x: d.x - c.x, z: d.z - c.z }, den = r.x * s.z - r.z * s.x;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c.x - a.x) * s.z - (c.z - a.z) * s.x) / den, u = ((c.x - a.x) * r.z - (c.z - a.z) * r.x) / den;
  return t > 1e-6 && t < 1 - 1e-6 && u > -1e-6 && u < 1 + 1e-6 ? t : null;
}
export function casco(pts) {
  const p = [...pts].sort((a, b) => a.x - b.x || a.z - b.z), cr = (o, a, b) => (a.x - o.x) * (b.z - o.z) - (a.z - o.z) * (b.x - o.x);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function limpiar(p) { // saca puntos repetidos y colineales
  let r = p.filter((q, i) => Math.hypot(q.x - p[(i + p.length - 1) % p.length].x, q.z - p[(i + p.length - 1) % p.length].z) > 0.05);
  r = r.filter((q, i) => { const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length]; return Math.abs((q.x - a.x) * (b.z - a.z) - (q.z - a.z) * (b.x - a.x)) / (Math.hypot(b.x - a.x, b.z - a.z) || 1) > 0.15; });
  return r;
}
export function unir(polys) {
  const todos = polys.flat().map((p) => ({ x: p.x, z: p.z }));
  const fallback = () => ({ pts: casco(todos), exacto: false });
  try {
    const ps = polys.map((p) => (area(p) < 0 ? [...p].reverse() : p)); // todas en el mismo sentido
    const segs = [];
    ps.forEach((p, k) => {
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length], cortes = [0, 1];
        ps.forEach((q, kk) => { if (kk === k) return; for (let j = 0; j < q.length; j++) { const t = cruce(a, b, q[j], q[(j + 1) % q.length]); if (t !== null) cortes.push(t); } });
        cortes.sort((u, v) => u - v);
        for (let c = 0; c < cortes.length - 1; c++) {
          if (cortes[c + 1] - cortes[c] < 1e-6) continue;
          const A = { x: a.x + (b.x - a.x) * cortes[c], z: a.z + (b.z - a.z) * cortes[c] }, B = { x: a.x + (b.x - a.x) * cortes[c + 1], z: a.z + (b.z - a.z) * cortes[c + 1] };
          const mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2; let fuera = true;
          ps.forEach((q, kk) => { if (kk !== k && (dentro(mx, mz, q) || enBorde(mx, mz, q))) fuera = false; });
          if (fuera) segs.push({ A, B });
        }
      }
    });
    if (segs.length < 3) return fallback();
    const usados = new Set(), loops = [];
    const cerca = (p, q) => Math.hypot(p.x - q.x, p.z - q.z) < TOL;
    for (let s0 = 0; s0 < segs.length; s0++) {
      if (usados.has(s0)) continue;
      const loop = [segs[s0].A]; let cur = s0; usados.add(cur); let ok = false;
      for (let n = 0; n < segs.length + 2; n++) {
        const end = segs[cur].B; loop.push(end);
        if (cerca(end, loop[0])) { ok = true; break; }
        let nx = -1, best = TOL; segs.forEach((s, i) => { if (!usados.has(i)) { const d = Math.hypot(s.A.x - end.x, s.A.z - end.z); if (d < best) { best = d; nx = i; } } });
        if (nx < 0) break; usados.add(nx); cur = nx;
      }
      if (ok) { loop.pop(); loops.push(loop); }
    }
    const grandes = loops.filter((l) => Math.abs(area(l)) > 4);
    if (grandes.length !== 1) return fallback();
    const r = limpiar(grandes[0]);
    if (r.length < 3) return fallback();
    return { pts: r, exacto: true };
  } catch { return fallback(); }
}
