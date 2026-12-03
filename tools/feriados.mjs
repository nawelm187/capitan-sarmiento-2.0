// Baja los feriados nacionales de https://api.argentinadatos.com y los guarda en data/feriados.json
// (sirven de respaldo cuando el celular no tiene internet).
//
//   npm run feriados
//
import { writeFile, mkdir } from 'node:fs/promises';
const hoy = new Date();
const anios = [hoy.getFullYear(), hoy.getFullYear() + 1];
const todo = [];
for (const a of anios) {
  try {
    const r = await fetch(`https://api.argentinadatos.com/v1/feriados/${a}`);
    if (!r.ok) { console.log(`  ✗ ${a}: la API respondió ${r.status} (puede que todavía no cargaron ese año)`); continue; }
    const l = await r.json();
    todo.push(...l);
    console.log(`  ✓ ${a}: ${l.length} feriados`);
  } catch (e) { console.log(`  ✗ ${a}: no pude conectarme (${e.message})`); }
}
if (!todo.length) { console.log('No se guardó nada. Revisá tu conexión y probá de nuevo.'); process.exit(0); }
await mkdir(new URL('../data/', import.meta.url), { recursive: true });
await writeFile(new URL('../data/feriados.json', import.meta.url), JSON.stringify(todo, null, 1) + '\n');
console.log(`Listo: data/feriados.json (${todo.length} feriados).`);
