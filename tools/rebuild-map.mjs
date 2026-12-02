// Arma el mapa completo de una sola vez: baja las calles reales de OpenStreetMap y después suma
// los edificios reales de fuentes/edificios_capitan_sarmiento.geojson.
//
//   npm run mapa                                   (usa el centro guardado en data/meta.json)
//   npm run mapa -- --center=-34.1728,-59.7886     (fija el centro)
//   npm run mapa -- --pois                         (además guarda lugares candidatos)
//
// Todo lo que le pases se reenvía a `npm run osm` (ver tools/fetch-osm.mjs).
// Siempre corré este comando (y no solo `npm run osm`): bajar el mapa borra los edificios importados.

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const run = (...a) => execFileSync(process.execPath, a, { cwd: root, stdio: 'inherit' });
const extra = process.argv.slice(2);

console.log('1/4  Bajando calles reales de OpenStreetMap…');
try {
  run('tools/calles.mjs', '--sin-lugares', ...extra); // calles reales (no necesita npm install)
} catch {
  console.error('\nNo se pudo bajar el mapa (probablemente un problema de internet o de Overpass). Esperá un minuto y volvé a correr: npm run mapa');
  process.exit(1);
}

const srcs = readdirSync(root + 'fuentes').filter((f) => /^edificios.*\.(geojson|geojsonl|json)$/i.test(f)).sort().map((f) => 'fuentes/' + f);
if (srcs.length) {
  console.log('\n2/4  Sumando los edificios reales…');
  run('tools/import-buildings.mjs', ...srcs, '--source=' + [...new Set(srcs.map((f) => (/microsoft/i.test(f) ? 'Microsoft Global ML Building Footprints (CDLA Permissive 2.0)' : 'Overture Maps Foundation (Google Open Buildings)')))].join(' + '));
  run('tools/casas-manual.mjs'); // tus casas dibujadas / borradas en /casas
  try { const m = JSON.parse(readFileSync(root + 'data/meta.json', 'utf8')); if (m.approxZonas) run('tools/fill-buildings.mjs', `--zona=${m.approxZonas}`); } catch { /* sin zonas aproximadas */ }
} else {
  console.log('\n2/4  No encontré archivos fuentes/edificios*.geojson: el mapa queda con los edificios de OpenStreetMap solamente (npm run fill agrega casas aproximadas).');
  run('tools/casas-manual.mjs'); // tus casas dibujadas / borradas en /casas
}

console.log('\n3/4  Bajando lugares y edificios especiales (iglesias, museo, municipalidad…)…');
try {
  run('tools/lugares.mjs');
} catch {
  console.warn('No se pudieron bajar los lugares (se puede reintentar con: npm run lugares).');
}

console.log('\n4/4  Revisando…');
try {
  run('tools/check.mjs');
} catch {
  console.warn('npm run check informó errores: revisalos arriba.');
}
console.log('\nListo. Probalo con: npm run serve   y si se ve bien: npm run bump -- patch   y subí los cambios.');
