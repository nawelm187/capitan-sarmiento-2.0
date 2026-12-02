// Deja todo listo para subir a GitHub y te dice si algo impide que la página se vea.
//   npm run publicar            revisa todo y te muestra qué hacer
//   npm run publicar -- --subir  además hace git add + commit + push (pide un mensaje con --mensaje="...")
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const subir = args.includes('--subir');
const mensaje = (args.find((a) => a.startsWith('--mensaje=')) || '').slice(10) || `version ${readFileSync(root + 'VERSION', 'utf8').trim()}`;
const git = (...a) => { try { return execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); } catch { return null; } };
const ok = (t) => console.log('  ✔ ' + t);
const mal = (t) => { console.log('  ✗ ' + t); problemas++; };
const aviso = (t) => console.log('  ! ' + t);
let problemas = 0;

console.log(`\nPublicar la guía · versión ${readFileSync(root + 'VERSION', 'utf8').trim()}\n`);

console.log('1) Revisión del proyecto');
try { execFileSync(process.execPath, ['tools/recorridos.mjs'], { cwd: root, stdio: 'pipe' }); ok('recorridos automáticos al día'); } catch { aviso('No pude actualizar los recorridos (npm run recorridos).'); }
try { execFileSync(process.execPath, ['tools/check.mjs'], { cwd: root, stdio: 'pipe' }); ok('npm run check sin errores'); }
catch (e) { mal('npm run check encontró errores. Corré «npm run check» para verlos.'); console.log(String(e.stdout || '').split('\n').slice(-12).join('\n')); }
for (const f of ['.nojekyll', 'index.html', 'sw.js', 'manifest.webmanifest', 'data/meta.json', 'data/places.json']) existsSync(root + f) ? null : mal(`Falta ${f}`);
if (!problemas) ok('archivos principales presentes');

console.log('\n2) Git');
if (git('--version') === null) { mal('No encuentro git. Instalalo desde https://git-scm.com y volvé a correr esto.'); }
else if (git('rev-parse', '--is-inside-work-tree') !== 'true') { mal('Esta carpeta todavía no es un repositorio. Corré: git init -b main'); }
else {
  const rama = git('branch', '--show-current'); const remoto = git('remote', 'get-url', 'origin');
  rama ? ok(`rama actual: ${rama}`) : aviso('No hay rama actual.');
  if (rama && rama !== 'main') aviso(`Tu rama es «${rama}» y GitHub Pages está configurado para «main». Si el sitio da 404: git branch -M main  y después  git push -u origin main`);
  if (!remoto) { mal('No hay repositorio remoto. Creá uno vacío en https://github.com/new y corré: git remote add origin https://github.com/TU-USUARIO/guia-sarmiento.git'); }
  else {
    ok(`remoto: ${remoto}`);
    const m = remoto.match(/github\.com[:/]([^/]+)\/([^/.]+)(?:\.git)?$/i);
    if (m) {
      console.log(`\n   Tu página debería estar en:  https://${m[1].toLowerCase()}.github.io/${m[2]}/`);
      console.log('   Si da 404, revisá en GitHub (Settings → Pages):');
      console.log('     • Source: «Deploy from a branch», rama «main», carpeta «/ (root)» → Save');
      console.log('     • El repositorio tiene que ser público');
      console.log('     • Esperá 2-3 minutos después del primer guardado\n');
    } else aviso('El remoto no parece ser de GitHub.');
  }
  const cambios = git('status', '--porcelain');
  console.log('\n3) Cambios sin subir');
  if (!cambios) ok('no hay cambios pendientes');
  else {
    const n = cambios.split('\n').length;
    console.log(`  ${n} archivo(s) para subir.`);
    if (subir && problemas === 0) {
      git('add', '.');
      const c = git('commit', '-m', mensaje);
      if (c === null) mal('No se pudo hacer el commit.');
      else { ok(`commit: ${mensaje}`); const p = git('push'); p === null ? mal('git push falló: si es la primera vez, probá  git push -u origin main') : ok('subido a GitHub'); }
    } else if (subir) mal('Hay problemas arriba: no subo nada hasta arreglarlos.');
    else console.log('  Para subirlos:\n    git add .\n    git commit -m "mensaje"\n    git push\n  o todo junto:  npm run publicar -- --subir');
  }
}
console.log(problemas ? `\n${problemas} cosa(s) para arreglar antes de publicar.\n` : '\nTodo listo.\n');
process.exit(problemas ? 1 : 0);
