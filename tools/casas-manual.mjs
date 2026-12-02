// Aplica tus correcciones de casas hechas en  http://localhost:8080/casas  (npm run serve):
//   · casas que dibujaste (las que faltaban o estaban mal hechas)
//   · casas que borraste (de OpenStreetMap o importadas)
// Se guardan en fuentes/casas-manual.json (es tuyo: no se pisa al actualizar) y se vuelven a aplicar
// solas cada vez que corrés npm run mapa o npm run casas.
//
//   npm run casas-manual      aplica las correcciones al mapa (idempotente)
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const GJ = new URL('data/sarmiento-osm.geojson', root);
const MAN = new URL('fuentes/casas-manual.json', root);
if (!existsSync(GJ)) { console.log('No hay data/sarmiento-osm.geojson: corré primero npm run mapa.'); process.exit(0); }
const man = existsSync(MAN) ? JSON.parse(await readFile(MAN, 'utf8')) : { casas: [], borrar: [] };
const gj = JSON.parse(await readFile(GJ, 'utf8'));

const dentro = (x, y, ring) => { let d = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d; } return d; };
const anillos = (g) => (g?.type === 'Polygon' ? [g.coordinates[0]] : g?.type === 'MultiPolygon' ? g.coordinates.map((p) => p[0]) : []);

// 1. se sacan las casas dibujadas antes (se vuelven a poner abajo)
const antes = gj.features.length;
gj.features = gj.features.filter((f) => f.properties?.src !== 'manual');
// 2. se borran las casas marcadas (cualquier edificio que contenga el punto)
let borradas = 0;
for (const [lng, lat] of man.borrar || []) {
  const n = gj.features.length;
  gj.features = gj.features.filter((f) => !(f.properties?.kind === 'building' && !f.properties?.special && anillos(f.geometry).some((r) => dentro(lng, lat, r))));
  borradas += n - gj.features.length;
}
// 3. se suman las casas dibujadas
let nuevas = 0;
for (const c of man.casas || []) {
  const ring = (c.ring || []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (ring.length < 3) continue;
  const cerrado = ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1] ? ring : [...ring, ring[0]];
  gj.features.push({ type: 'Feature', properties: { kind: 'building', h: Math.min(40, Math.max(2.5, Number(c.h) || 4)), src: 'manual', mid: c.id }, geometry: { type: 'Polygon', coordinates: [cerrado] } });
  nuevas++;
}
await writeFile(GJ, JSON.stringify(gj));
try { const mu = new URL('data/meta.json', root); const meta = JSON.parse(await readFile(mu, 'utf8')); meta.dataRev = Date.now().toString(36); await writeFile(mu, JSON.stringify(meta, null, 2) + '\n'); } catch { /* sin meta */ }
console.log(`Casas a mano: ${nuevas} dibujada(s), ${borradas} borrada(s).`);
