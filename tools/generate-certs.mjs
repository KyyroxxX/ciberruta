// Genera preguntas de examen por certificación y dominio con Claude y las guarda en content/certs/<id>.json,
// para que quien no tiene clave de IA también pueda hacer diagnósticos y simulacros.
// Uso: ANTHROPIC_API_KEY=... node tools/generate-certs.mjs [tandas por ejecución, por defecto 8] [preguntas por tanda, por defecto 6]
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { CERTS } from '../data/certs.js';
import { CQ_SYSTEM, buildQPrompt, parseObj, validateQs } from '../js/certprompt.js';

const KEY = process.env.ANTHROPIC_API_KEY;
if (!KEY) { console.log('Sin ANTHROPIC_API_KEY: no se generan preguntas.'); process.exit(0); }
const BATCHES = +process.argv[2] || 8, PER = +process.argv[3] || 6, CAP = 60; /* máximo de preguntas por dominio en el banco */
const dir = new URL('../content/certs/', import.meta.url);
await mkdir(dir, { recursive: true });
const load = async id => { try { return JSON.parse(await readFile(new URL(`${id}.json`, dir), 'utf8')); } catch { return []; } };
const banks = {}; for (const c of CERTS) banks[c.id] = await load(c.id);

/* Prioriza los dominios con menos preguntas respecto a su peso */
const todo = CERTS.flatMap(c => c.domains.map(d => ({ c, d, n: banks[c.id].filter(q => q.d === d.id).length }))).filter(x => x.n < CAP).sort((a, b) => a.n / a.d.w - b.n / b.d.w).slice(0, BATCHES);
let added = 0;
for (const { c, d, n } of todo) {
  const have = banks[c.id].filter(q => q.d === d.id).map(q => q.q);
  const lvl = [1, 2, 2, 3][n % 4];
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model: process.env.PACK_MODEL || 'claude-sonnet-5-5', max_tokens: 4000, system: CQ_SYSTEM, messages: [{ role: 'user', content: buildQPrompt(c, d, PER, lvl, have) }] }) });
  const j = await r.json();
  if (!r.ok) { console.error(c.id, d.id, 'error', j.error?.message || r.status); continue; }
  const qs = validateQs(parseObj((j.content || []).filter(b => b.type === 'text').map(b => b.text).join('')), c, d).map(q => ({ ...q, src: 'banco' })).filter(q => !banks[c.id].some(x => x.id === q.id));
  banks[c.id].push(...qs); added += qs.length; console.log('OK', c.id, d.id, `+${qs.length}`);
}
for (const c of CERTS) await writeFile(new URL(`${c.id}.json`, dir), JSON.stringify(banks[c.id], null, 1) + '\n');
console.log(`Preguntas nuevas: ${added}.`);
