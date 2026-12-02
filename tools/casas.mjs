// Baja de Internet las casas y edificios que OpenStreetMap no tiene (detectados por satélite por Microsoft)
// y los suma al mapa. Cubre el pueblo y La Luisa si entran en el recuadro del mapa (data/meta.json).
//
//   npm run casas                         baja el recuadro del mapa y lo importa (puede tardar varios minutos la primera vez)
//   npm run casas -- --solo-importar      no baja nada: vuelve a importar lo que ya bajaste (fuentes/edificios-microsoft.geojsonl)
//   npm run casas -- --confianza=0.6      descarta los dibujos con menos de 60 % de confianza (por defecto 0.5)
//   npm run casas -- --min-area=12        descarta construcciones de menos de N m² (por defecto 10: tinglados y ruido)
//
// Qué hace:
//  1. Lee la lista de archivos de Microsoft Global ML Building Footprints (licencia CDLA Permissive 2.0, uso libre con crédito).
//  2. Baja solo los pedazos de Argentina que tocan tu recuadro y se queda con los edificios que caen adentro.
//  3. Los importa con npm run buildings: descarta los que ya están en OpenStreetMap (no se duplican), y respeta
//     tus correcciones hechas a mano en http://localhost:8080/casas.
//
// Las formas son detecciones automáticas: algunas salen torcidas, juntas o con altura aproximada. Lo que salga mal
// se corrige o borra desde  /casas  (npm run serve).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync, createWriteStream } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { createGunzip } from 'node:zlib';
import { setCenter, toLngLat } from '../js/geo.js';

const root = new URL('../', import.meta.url);
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const SALIDA = fileURLToPath(new URL('fuentes/edificios-microsoft.geojsonl', root));
const FUENTE = 'Microsoft Global ML Building Footprints (CDLA Permissive 2.0)';
const MIN_CONF = Number(args.confianza ?? 0.5);

function importar() {
  if (!existsSync(SALIDA)) { console.log('Todavía no bajaste nada: corré  npm run casas'); return; }
  console.log('… importando al mapa');
  execFileSync(process.execPath, [fileURLToPath(new URL('tools/import-buildings.mjs', root)), SALIDA, `--source=${FUENTE}`, `--min-area=${args['min-area'] ?? 10}`], { stdio: 'inherit' });
  try { // las casas aproximadas de La Luisa (npm run luisa) se vuelven a generar: la importación las borra
    const m = JSON.parse(execFileSync('node', ['-e', "process.stdout.write(require('fs').readFileSync('data/meta.json','utf8'))"], { cwd: fileURLToPath(root) }));
    if (m.approxZonas) execFileSync(process.execPath, [fileURLToPath(new URL('tools/fill-buildings.mjs', root)), `--zona=${m.approxZonas}`], { stdio: 'inherit' });
  } catch { /* sin zonas aproximadas */ }
  if (existsSync(new URL('tools/casas-manual.mjs', root))) execFileSync(process.execPath, [fileURLToPath(new URL('tools/casas-manual.mjs', root))], { stdio: 'inherit' });
}
if (args['solo-importar']) { importar(); process.exit(0); }

const meta = JSON.parse(await readFile(new URL('data/meta.json', root), 'utf8').catch(() => { console.log('Falta data/meta.json: corré primero npm run mapa'); process.exit(0); }));
setCenter(meta.center);
const half = meta.osm?.halfSizeMeters ?? 2000;
const sw = toLngLat(-half, half), ne = toLngLat(half, -half); // z hacia el sur
const bb = { w: Math.min(sw.lng, ne.lng), e: Math.max(sw.lng, ne.lng), s: Math.min(sw.lat, ne.lat), n: Math.max(sw.lat, ne.lat) };
console.log(`Recuadro: lat ${bb.s.toFixed(4)} a ${bb.n.toFixed(4)}, lng ${bb.w.toFixed(4)} a ${bb.e.toFixed(4)} (${(half * 2 / 1000).toFixed(1)} km de lado)`);

// ---- Qué archivos hay que bajar ----
const LISTAS = [args.links, 'https://bfppub.blob.core.windows.net/%24web/2026-08-13/dataset-links.csv', 'https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv'].filter(Boolean);
let csv = null;
for (const u of LISTAS) {
  try { const r = await fetch(u); if (r.ok) { csv = await r.text(); break; } } catch { /* siguiente */ }
}
if (!csv) { console.log('No pude bajar la lista de archivos de Microsoft (¿sin internet?). Probá de nuevo más tarde.'); process.exit(0); }
const filas = csv.split(/\r?\n/).filter(Boolean).map((l) => l.split(',').map((x) => x.replace(/^"|"$/g, '').trim()));
const cab = filas.shift().map((x) => x.toLowerCase());
const iLoc = cab.indexOf('location'), iQk = cab.indexOf('quadkey'), iUrl = cab.indexOf('url');
if (iUrl < 0 || iQk < 0) { console.log('La lista de Microsoft cambió de formato; avisame y lo adapto.'); process.exit(0); }
const tileDe = (lng, lat, z) => { const r = (lat * Math.PI) / 180; return [Math.floor(((lng + 180) / 360) * 2 ** z), Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z)]; };
const qkATile = (qk) => { let x = 0, y = 0; for (const c of qk) { x = x * 2 + (Number(c) & 1); y = y * 2 + (Number(c) >> 1); } return [x, y]; };
const aBajar = filas.filter((f) => (iLoc < 0 || /argentina/i.test(f[iLoc])) && f[iQk]).filter((f) => {
  const z = f[iQk].length, [x0, y0] = tileDe(bb.w, bb.n, z), [x1, y1] = tileDe(bb.e, bb.s, z), [x, y] = qkATile(f[iQk]);
  return x >= x0 && x <= x1 && y >= y0 && y <= y1;
});
if (!aBajar.length) { console.log('Microsoft no tiene archivos de esta zona (o la lista cambió). Probá con Overture Maps: mirá fuentes/edificios*.geojson en el README.'); process.exit(0); }
console.log(`${aBajar.length} archivo(s) para bajar${aBajar[0][3] ? ` (${aBajar.map((f) => f[3]).join(', ')})` : ''}…`);

// ---- Bajar y filtrar línea por línea (los archivos son grandes: no se guardan enteros) ----
await mkdir(new URL('fuentes/', root), { recursive: true });
const out = createWriteStream(SALIDA);
let vistos = 0, guardados = 0, bajaConf = 0;
for (const f of aBajar) {
  console.log(`  bajando ${f[iQk]}…`);
  let res; try { res = await fetch(f[iUrl]); } catch (e) { console.log('  ✗ no se pudo: ' + e.message); continue; }
  if (!res.ok) { console.log(`  ✗ respondió ${res.status}`); continue; }
  const gz = createGunzip();
  const rl = createInterface({ input: Readable.fromWeb(res.body).pipe(gz), crlfDelay: Infinity });
  gz.on('error', () => console.log('  ✗ el archivo no vino comprimido como se esperaba'));
  for await (const linea of rl) {
    if (!linea.trim()) continue;
    vistos++;
    let ft; try { ft = JSON.parse(linea); } catch { continue; }
    const ring = ft.geometry?.type === 'Polygon' ? ft.geometry.coordinates?.[0] : null;
    if (!ring?.length) continue;
    let sx = 0, sy = 0; for (const p of ring) { sx += p[0]; sy += p[1]; }
    const cx = sx / ring.length, cy = sy / ring.length;
    if (cx < bb.w || cx > bb.e || cy < bb.s || cy > bb.n) continue;
    const conf = Number(ft.properties?.confidence);
    if (conf >= 0 && conf < MIN_CONF) { bajaConf++; continue; }
    const h = Number(ft.properties?.height);
    out.write(JSON.stringify({ type: 'Feature', properties: h > 0 ? { height: Math.round(h * 10) / 10 } : {}, geometry: ft.geometry }) + '\n');
    guardados++;
  }
}
await new Promise((r) => out.end(r));
console.log(`Revisados ${vistos.toLocaleString('es-AR')} edificios de la región; ${guardados.toLocaleString('es-AR')} caen en tu mapa${bajaConf ? ` (${bajaConf} descartados por baja confianza)` : ''}.`);
if (!guardados) { console.log('No cayó ninguno en tu recuadro: no se importa nada.'); process.exit(0); }
importar();
console.log('Listo. Mirá el resultado con: npm run serve   (y corregí lo que haga falta en http://localhost:8080/casas)');
