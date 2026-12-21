// Genera sesiones completas del temario con Claude y las guarda en content/packs/<id>.json,
// para que quien no tiene clave de IA también tenga lecciones, ejercicios y tarjetas de calidad.
// Uso: ANTHROPIC_API_KEY=... node tools/generate-content.mjs [máximo por ejecución, por defecto 12]
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { TOPICS } from '../data/syllabus.js';
import { MODULES } from '../data/course.js';
import { buildPrompt, GEN_SYSTEM, validate, parseJSON } from '../js/genprompt.js';

const KEY = process.env.ANTHROPIC_API_KEY;
if (!KEY) { console.log('Sin ANTHROPIC_API_KEY: no se generan packs.'); process.exit(0); }
const MAX = +process.argv[2] || 12;
const dir = new URL('../content/packs/', import.meta.url);
await mkdir(dir, { recursive: true });
const have = new Set((await readdir(dir)).filter(f => f.endsWith('.json') && f !== 'index.json').map(f => f.replace('.json', '')));
const todo = TOPICS.filter(t => !have.has(t.id)).sort((a, b) => a.mod.localeCompare(b.mod) || a.lv - b.lv).slice(0, MAX);
let ok = 0;
for (const t of todo) {
  t.min = 30 + t.lv * 15;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.PACK_MODEL || 'claude-sonnet-5-5', max_tokens: 4000, system: GEN_SYSTEM, messages: [{ role: 'user', content: buildPrompt(t, { moduleTitle: MODULES.find(m => m.id === t.mod)?.t, route: 'Analista SOC / ciberseguridad' }) }] })
  });
  const j = await r.json();
  if (!r.ok) { console.error(t.id, 'error', j.error?.message || r.status); continue; }
  const v = validate(parseJSON((j.content || []).filter(b => b.type === 'text').map(b => b.text).join('')), t);
  if (!v) { console.error(t.id, 'respuesta no válida, se omite'); continue; }
  await writeFile(new URL(`${t.id}.json`, dir), JSON.stringify(v, null, 1) + '\n'); ok++; console.log('OK', t.id);
}
const all = (await readdir(dir)).filter(f => f.endsWith('.json') && f !== 'index.json').map(f => f.replace('.json', '')).sort();
await writeFile(new URL('index.json', dir), JSON.stringify(all) + '\n');
console.log(`Generadas ${ok}; total de packs ${all.length} de ${TOPICS.length} temas.`);
