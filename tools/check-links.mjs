// Comprueba que los enlaces de recursos siguen respondiendo. Escribe data/link-report.json.
import { readFile, writeFile } from 'node:fs/promises';
const src = await readFile(new URL('../data/resources.js', import.meta.url), 'utf8');
const urls = [...src.matchAll(/R\('([^']+)',\s*'[^']*',\s*'(https?:[^']+)'/g)].map(m => ({ id: m[1], url: m[2] }));
const out = [];
for (const u of urls) {
  let status = 0;
  try { const r = await fetch(u.url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (CiberRuta link checker)' } }); status = r.status; } catch { status = 0; }
  out.push({ ...u, status, ok: status >= 200 && status < 400, checked: new Date().toISOString().slice(0, 10) });
}
await writeFile(new URL('../data/link-report.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
const bad = out.filter(x => !x.ok); console.log(`${out.length - bad.length}/${out.length} enlaces responden.`); bad.forEach(b => console.log('FALLA', b.id, b.status, b.url));
