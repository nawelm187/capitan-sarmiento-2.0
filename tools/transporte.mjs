// Micros y colectivos → data/transporte.json
//
//   fuentes/transporte.txt   una línea por servicio:
//     Empresa | sale o llega | Ruta | Hora (HH:MM) | Días | Tipo (opcional) | Nota (opcional)
//     Chevallier | sale | Capitán Sarmiento → Liniers | 06:10 | todos | Semicama | Parada frente a la plaza
//   Días: todos, L-V, S, D, o letras sueltas: L,M,X,J,V,S,D.
//   Si la nota dice «verificar», la web avisa que el horario es orientativo.
// Cómo conseguir los horarios: sitio o WhatsApp de cada empresa. Anotá la fecha en la nota.
// Después:  npm run transporte
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const F = new URL('fuentes/transporte.txt', root);
if (!existsSync(F)) {
  await mkdir(new URL('fuentes/', root), { recursive: true });
  await writeFile(F, '# Micros y colectivos. Una línea por servicio:\n#   Empresa | sale o llega | Ruta | Hora (HH:MM) | Días | Tipo (opcional) | Nota (opcional)\n');
  console.log('Creé fuentes/transporte.txt. Cargá los horarios y volvé a correr: npm run transporte');
}
const lines = (await readFile(F, 'utf8')).split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const out = [];
for (const l of lines) {
  const [empresa = '', sentido = '', ruta = '', hora = '', dias = 'todos', tipo = '', nota = ''] = l.split('|').map((x) => x.trim());
  const s = sentido.toLowerCase();
  if (!empresa || !['sale', 'llega'].includes(s) || !/^\d{1,2}:\d{2}$/.test(hora)) { console.log(`  ✗ "${l.slice(0, 70)}": hace falta Empresa | sale/llega | Ruta | HH:MM`); continue; }
  out.push({ empresa, sentido: s, ruta, hora: hora.padStart(5, '0'), dias: dias || 'todos', ...(tipo ? { tipo } : {}), ...(nota ? { nota } : {}) });
}
await mkdir(new URL('data/', root), { recursive: true });
await writeFile(new URL('data/transporte.json', root), JSON.stringify(out, null, 2) + '\n');
try {
  const mu = new URL('data/meta.json', root);
  const meta = JSON.parse(await readFile(mu, 'utf8'));
  meta.dataRev = Date.now().toString(36);
  await writeFile(mu, JSON.stringify(meta, null, 2) + '\n');
} catch { /* sin meta */ }
console.log(`${out.length} servicio(s) en data/transporte.json.`);
