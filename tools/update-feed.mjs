// Actualiza data/feed.json con novedades del sector usando Claude + búsqueda web.
// Se ejecuta en GitHub Actions cada semana. Necesita el secreto ANTHROPIC_API_KEY del repositorio.
// Sin clave, no hace nada (el archivo sigue como está). Nunca inventa: solo guarda lo que trae fuente y URL.
import { readFile, writeFile } from 'node:fs/promises';

const KEY = process.env.ANTHROPIC_API_KEY;
const FILE = new URL('../data/feed.json', import.meta.url);
if (!KEY) { console.log('Sin ANTHROPIC_API_KEY: no se actualiza.'); process.exit(0); }

const today = new Date().toISOString().slice(0, 10);
const prompt = `Hoy es ${today}. Busca en la web novedades de las ÚLTIMAS 2 SEMANAS útiles para quien quiere trabajar en ciberseguridad en España (SOC, detección/SIEM, cloud/AWS security, respuesta a incidentes, pentesting): cambios en certificaciones y sus precios oficiales (Splunk, AWS, CompTIA, SANS/GIAC, OffSec, eLearnSecurity/INE), cursos o laboratorios gratuitos que hayan cambiado (TryHackMe, Splunk, AWS Skill Builder, Cisco NetAcad), herramientas o tendencias de contratación, y ofertas con sueldo publicado.
Responde SOLO con un array JSON (sin texto alrededor) de hasta 10 elementos con este formato exacto:
[{"date":"AAAA-MM-DD","topic":"empleo|formacion|certificacion|herramienta|sueldo|otro","title":"...","summary":"1-2 frases con el dato concreto","source":"nombre de la fuente","url":"https://..."}]
Reglas estrictas: incluye solo lo que puedas respaldar con una página que hayas encontrado; no inventes cifras, fechas ni URLs; si no encuentras nada fiable, devuelve [].`;

const r = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-api-key': KEY, 'anthropic-version': '2023-06-01' },
  body: JSON.stringify({
    model: process.env.FEED_MODEL || 'claude-sonnet-5-5', max_tokens: 4000,
    system: 'Eres un analista de mercado de ciberseguridad riguroso. Solo afirmas lo que puedes citar.',
    messages: [{ role: 'user', content: prompt }],
    tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 8 }]
  })
});
const j = await r.json();
if (!r.ok) { console.error('Error de la API:', j.error?.message || r.status); process.exit(1); }
const text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
const m = text.match(/\[[\s\S]*\]/);
let found = [];
try { found = m ? JSON.parse(m[0]) : []; } catch { console.error('Respuesta no válida, no se cambia nada.'); process.exit(0); }
const clean = found
  .filter(x => x && x.title && x.summary && x.source && /^https:\/\//.test(x.url || ''))
  .map(x => ({ date: /^\d{4}-\d{2}-\d{2}$/.test(x.date) ? x.date : today, topic: x.topic || 'otro', title: String(x.title).slice(0, 160), summary: String(x.summary).slice(0, 400), source: String(x.source).slice(0, 80), url: x.url }));

const cur = JSON.parse(await readFile(FILE, 'utf8'));
const urls = new Set(clean.map(x => x.url));
const merged = [...clean, ...cur.items.filter(x => !urls.has(x.url))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 40);
const out = { ...cur, updated: today, generatedBy: 'claude+web_search (GitHub Actions)', items: merged };
await writeFile(FILE, JSON.stringify(out, null, 2) + '\n');
console.log(`Añadidas ${clean.length} novedades; total ${merged.length}.`);
