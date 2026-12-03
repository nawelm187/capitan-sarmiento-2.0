// Aplica la actualización 1.1.0 sobre tu proyecto SIN pisar tus datos (data/):
//  - agrega los scripts nuevos a package.json (serve con Node, fill, buildings)
//  - cambia la pantalla de carga de index.html por el logo con progreso circular
//    (respeta lo demás de tu index.html, incluida la URL del sitio)
//  - importa los edificios reales de fuentes/edificios_capitan_sarmiento.geojson (si está)
//  - sube la versión a 1.1.0 y anota el cambio en CHANGELOG.md
//
//   node tools/apply-update.mjs        (se puede correr más de una vez)

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const rootPath = fileURLToPath(root);
const rd = (p) => readFile(new URL(p, root), 'utf8');
const wr = (p, s) => writeFile(new URL(p, root), s);
const node = (...a) => execFileSync(process.execPath, a, { cwd: rootPath, stdio: 'inherit' });

// 0. Copia de seguridad de data/ y fuentes/ (por si algo sale mal)
try { node('tools/respaldo.mjs', '--silencioso'); } catch { /* sin respaldo previo: no frena la actualización */ }

// 1. package.json
const pkg = JSON.parse(await rd('package.json'));
pkg.scripts = { ...pkg.scripts, serve: 'node tools/serve.mjs', fill: 'node tools/fill-buildings.mjs', mapa: 'node tools/rebuild-map.mjs', buildings: 'node tools/import-buildings.mjs', calles: 'node tools/calles.mjs', lugares: 'node tools/lugares.mjs', extras: 'node tools/extras.mjs', recorridos: 'node tools/recorridos.mjs', guias: 'node tools/guias.mjs', respaldo: 'node tools/respaldo.mjs', agenda: 'node tools/agenda.mjs', datos: 'node tools/datos.mjs', luisa: 'node tools/fill-buildings.mjs --zona=luisa', qr: 'node tools/qr.mjs', contacto: 'node tools/contacto.mjs', fotos: 'node tools/fotos.mjs', perdidos: 'node tools/perdidos.mjs', visitas: 'node tools/visitas.mjs', opiniones: 'node tools/opiniones.mjs', seguridad: 'node tools/seguridad.mjs', monitoreo: 'node tools/monitoreo.mjs', historia: 'node tools/historia.mjs', oficios: 'node tools/oficios.mjs', transporte: 'node tools/transporte.mjs', publicar: 'node tools/publicar.mjs', salud: 'node tools/salud.mjs', rural: 'node tools/rural.mjs', colores: 'node tools/colores.mjs', feriados: 'node tools/feriados.mjs', casas: 'node tools/casas.mjs', 'casas-manual': 'node tools/casas-manual.mjs', reubicar: 'node tools/reubicar.mjs', revisar: 'node tools/serve.mjs', estadisticas: 'node tools/estadisticas.mjs', velocidad: 'npx --yes lighthouse http://localhost:8080 --view --only-categories=performance,accessibility,seo,best-practices' };
await wr('package.json', JSON.stringify(pkg, null, 2) + '\n');
console.log('✔ package.json: scripts serve (Node), fill y buildings');

// 2. Pantalla de carga en index.html
const SPLASH = `<div id="splash" role="status" aria-live="polite">
    <div class="splash__inner">
      <div class="splash__logo" id="splash-logo" aria-hidden="true">
        <img class="splash__img splash__img--base" src="img/logo-sarmiento.webp" alt="" width="560" height="560" decoding="async">
        <img class="splash__img splash__img--fill" src="img/logo-sarmiento.webp" alt="" width="560" height="560" decoding="async">
      </div>
      <h2 class="splash__title sr-only" id="splash-title">Capitán Sarmiento</h2>
      <p class="splash__msg" id="splash-msg">Armando la maqueta del pueblo…</p>
      <p class="splash__pct" id="splash-pct">0 %</p>
      <p class="splash__credit">Datos del mapa © colaboradores de OpenStreetMap</p>
    </div>
  </div>`;
let html = await rd('index.html');
if (html.includes('id="splash-logo"')) console.log('✔ index.html: ya tenía la pantalla de carga nueva');
else {
  const a = html.indexOf('<div id="splash"');
  const c = html.indexOf('splash__credit');
  const b = c < 0 ? -1 : html.indexOf('</div>', html.indexOf('</div>', c) + 6) + 6; // cierra splash__inner y splash
  if (a < 0 || b < 6) console.warn('⚠ index.html: no encontré la pantalla de carga; copiala a mano desde README.');
  else {
    await wr('index.html', html.slice(0, a) + SPLASH + html.slice(b));
    console.log('✔ index.html: pantalla de carga con el logo');
  }
}

// 2b. Versión y fecha de data/meta.json = las del proyecto (las actualizaciones no incluyen tus datos)
try {
  const ver = (await rd('VERSION')).trim();
  const top = /^## (\d+\.\d+\.\d+) · (\d{4}-\d{2}-\d{2})/m.exec(await rd('CHANGELOG.md'));
  const mm = JSON.parse(await rd('data/meta.json'));
  mm.version = ver;
  if (top && top[1] === ver) mm.date = top[2];
  await wr('data/meta.json', JSON.stringify(mm, null, 2) + '\n');
  console.log('✔ data/meta.json: versión ' + ver);
} catch { /* sin meta.json: se ignora */ }

// 3. ¿Las calles son reales o de ejemplo?
{
  let roads = 0;
  let far = 0;
  try {
    const gj = JSON.parse(await rd('data/sarmiento-osm.geojson'));
    const m0 = JSON.parse(await rd('data/meta.json'));
    for (const f of gj.features) {
      if (f.properties?.kind !== 'road') continue;
      roads++;
      const [lng, lat] = f.geometry.coordinates[0];
      if (Math.abs((lat - m0.center.lat) * 111000) > 800 || Math.abs((lng - m0.center.lng) * 92000) > 800) far++;
    }
  } catch { /* sin datos: se ignora */ }
  if (roads < 80 && !far) {
    console.warn('\n⚠ Tu data/ tiene las calles de EJEMPLO (solo ' + roads + ' calles en una grilla inventada), no las reales de Sarmiento.');
    console.log('… bajando las calles reales de OpenStreetMap (hace falta internet)');
    try {
      node('tools/calles.mjs'); // también actualiza lugares y recorridos
    } catch {
      console.warn('⚠ No se pudieron bajar las calles ahora. Probá más tarde con:  npm run calles   y después:  npm run lugares');
    }
  }
}

// 3b. Edificios reales
const { readdirSync: ls0 } = await import('node:fs');
const srcs = ls0(fileURLToPath(new URL('fuentes/', root))).filter((f) => /^edificios.*\.(geojson|geojsonl|json)$/i.test(f)).sort().map((f) => 'fuentes/' + f);
if (srcs.length) {
  console.log('… importando edificios reales (puede tardar unos segundos)');
  node('tools/import-buildings.mjs', ...srcs, '--source=' + [...new Set(srcs.map((f) => (/microsoft/i.test(f) ? 'Microsoft Global ML Building Footprints (CDLA Permissive 2.0)' : 'Overture Maps Foundation (Google Open Buildings)')))].join(' + '));
  if (existsSync(fileURLToPath(new URL('tools/casas-manual.mjs', root)))) node('tools/casas-manual.mjs'); // tus casas dibujadas / borradas en /casas
  // las casas aproximadas (si pediste `npm run luisa`) se vuelven a generar: la importación las borra
  try { const m = JSON.parse(await rd('data/meta.json')); if (m.approxZonas) node('tools/fill-buildings.mjs', `--zona=${m.approxZonas}`); } catch { /* sin data/meta.json */ }
} else console.log('• No encontré archivos fuentes/edificios*.geojson: se omite la importación de edificios.');

// 3c. Módulos JS que haya en tu carpeta js/ y no estén anotados (así funcionan sin conexión y arrancan rápido)
{
  const { readdirSync } = await import('node:fs');
  const files = readdirSync(fileURLToPath(new URL('js/', root))).filter((f) => f.endsWith('.js') && f !== 'main.js');
  let sw = await rd('sw.js');
  let html = await rd('index.html');
  const extra = [];
  for (const f of files) {
    if (!sw.includes(`'js/${f}'`)) { sw = sw.replace(/(const CORE_FILES = \[[\s\S]*?)(\n  'data\/meta\.json')/, (m, x, y) => `${x}\n  'js/${f}',${y}`); extra.push(f); }
    if (!['entry.js', 'main2d.js'].includes(f) && !html.includes(`rel="modulepreload" href="js/${f}"`)) html = html.replace(/(<link rel="modulepreload" href="js\/world\.js">)/, `$1\n<link rel="modulepreload" href="js/${f}">`);
  }
  if (extra.length) { await writeFile(new URL('sw.js', root), sw); await writeFile(new URL('index.html', root), html); console.log('✔ sw.js e index.html: se sumaron ' + extra.join(', ')); }
}

// 4. Versión y changelog
const ver = (await rd('VERSION')).trim();
const [A, B] = ver.split('.').map(Number);
const metaNow = JSON.parse(await rd('data/meta.json'));
if (A === 1 && B >= 1 && metaNow.version !== ver) {
  // El zip completo ya trae VERSION y sw.js nuevos: solo falta que los datos lo sepan (renueva la caché de data/).
  metaNow.version = ver;
  metaNow.date = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Argentina/Buenos_Aires' });
  await wr('data/meta.json', JSON.stringify(metaNow, null, 2) + '\n');
  console.log(`✔ data/meta.json: versión ${ver}`);
} else if (A === 1 && B < 1 || A < 1) {
  node('tools/bump-version.mjs', '1.1.0');
  let log = await rd('CHANGELOG.md');
  log = log.replace('- (completá qué cambió)', [
    '- Pantalla de carga con el logo de la ciudad que se colorea en círculo mientras carga.',
    '- Edificios reales de Capitán Sarmiento (Google Open Buildings vía Overture Maps).',
    '- `npm run serve` ahora usa Node (antes pedía `python3`, que no existe en Windows).',
    '- Nuevos `npm run fill` (casas aproximadas) y `npm run buildings` (importar huellas reales).',
    '- Íconos de la app e imagen para compartir con el logo.',
  ].join('\n'));
  await wr('CHANGELOG.md', log);
} else console.log(`• La versión ya es ${ver}; no se cambió.`);

// 4a. Recorridos automáticos al día (si un lugar se movió o se borró, los recorridos no quedan apuntando a algo que no existe)
try { node('tools/recorridos.mjs'); } catch { /* se puede correr a mano: npm run recorridos */ }

// 4b. Micros: si hay fuentes/transporte.txt y todavía no existe data/transporte.json, se arma solo
{
  const { existsSync } = await import('node:fs');
  if (existsSync(fileURLToPath(new URL('fuentes/transporte.txt', root))) && !existsSync(fileURLToPath(new URL('data/transporte.json', root)))) node('tools/transporte.mjs');
}

// 5. Lugares y edificios especiales: si todavía no hay ninguno, avisa cómo cargarlos
try {
  const pl = JSON.parse(await rd('data/places.json'));
  if (!pl.length || pl.every((p) => p.demo) || !pl.some((p) => p.icon)) {
    console.log('\n… bajando lugares, edificios especiales y recorridos de OpenStreetMap (hace falta internet, tarda un minuto)');
    try {
      node('tools/lugares.mjs');
    } catch {
      console.log('⚠ No se pudo bajar ahora. Probá más tarde con:  npm run lugares');
    }
  }
  if (false) console.log('\n⚠ data/places.json está vacío: por eso no aparecían los puntos de interés.\n  Corré:  npm run lugares   (baja los de OpenStreetMap y arma los edificios especiales)');
} catch { /* sin data/: lo resuelve npm run mapa */ }

console.log('\nListo. Revisá con: npm run check   y   npm run serve');
console.log('Después subí todo a GitHub (git add . / git commit -m "actualización" / git push).');
