import * as store from './store.js';
import * as ai from './ai.js';
import { today } from './util.js';
import { CERTS } from '../data/certs.js';
import { CQ_SYSTEM, buildQPrompt, parseObj, validateQs } from './certprompt.js';
import * as shared from './shared.js';

export const byId = id => CERTS.find(c => c.id === id);
const DAY = 864e5, HALF = 45; /* semividas del conocimiento: los aciertos de hace 45 días pesan la mitad */

/* ---------- Estado ---------- */
export function st(id) {
  const s = store.get(); s.certs = s.certs || {};
  return s.certs[id] || { log: [], sims: [], target: byId(id)?.target || 0.8, exam: '' };
}
const put = (id, fn) => store.update(s => { s.certs = s.certs || {}; s.certs[id] = s.certs[id] || { log: [], sims: [], target: byId(id)?.target || 0.8, exam: '' }; fn(s.certs[id]); });
export const setExam = (id, date) => put(id, c => { c.exam = date; });
export const setTarget = (id, t) => put(id, c => { c.target = t; });
export function record(id, q, ok, ms) { put(id, c => { c.log.push({ qid: q.id, d: q.d, ok: !!ok, lvl: q.lvl || 2, ts: Date.now(), ms }); if (c.log.length > 800) c.log.splice(0, c.log.length - 800); }); }
export const saveSim = (id, sim) => put(id, c => { c.sims.push(sim); if (c.sims.length > 30) c.sims.shift(); });
export const report = (id, qid) => store.update(s => { s.certbad = s.certbad || []; if (!s.certbad.includes(qid)) s.certbad.push(qid); });

/* ---------- Estimación (modelo Beta por dominio, con olvido y dificultad) ---------- */
export function posterior(cert, state, now = Date.now()) {
  const out = {};
  cert.domains.forEach(d => { out[d.id] = { a: 2, b: 2, n: 0, raw: 0, ok: 0 }; });
  for (const e of state.log) {
    const p = out[e.d]; if (!p) continue;
    const w = Math.pow(.5, Math.max(0, now - e.ts) / DAY / HALF), k = e.lvl === 3 ? (e.ok ? 1.15 : .85) : e.lvl === 1 ? (e.ok ? .85 : 1.15) : 1;
    if (e.ok) p.a += w * k; else p.b += w * k; p.n += w; p.raw++; if (e.ok) p.ok++;
  }
  cert.domains.forEach(d => { const p = out[d.id], t = p.a + p.b; p.mean = p.a / t; p.sd = Math.sqrt(p.a * p.b / (t * t * (t + 1))); });
  return out;
}
const phi = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };

export function readiness(cert, state = st(cert.id)) {
  const post = posterior(cert, state), T = state.target || .8, W = cert.domains.reduce((a, d) => a + d.w, 0);
  let m = 0, v = 0; cert.domains.forEach(d => { const w = d.w / W; m += w * post[d.id].mean; v += w * w * post[d.id].sd ** 2; });
  const sd = Math.sqrt(v), lo = m - 1.2816 * sd, hi = m + 1.2816 * sd, pass = 1 - phi((T - m) / sd);
  const answered = state.log.length, mins = Math.min(...cert.domains.map(d => post[d.id].raw));
  const last = state.sims[state.sims.length - 1], simOk = state.sims.filter(s => s.score >= T && Date.now() - s.ts < 21 * DAY).length;
  const conf = answered >= 80 && mins >= 10 && state.sims.length >= 2 ? 'alta' : answered >= 30 && mins >= 5 ? 'media' : 'baja';
  let key, msg;
  if (conf === 'baja') { key = 'datos'; msg = 'Todavía no hay datos suficientes para valorar si estás listo. Haz el diagnóstico adaptativo para empezar.'; }
  else if (pass >= .85 && lo >= T - .03 && simOk >= 1) { key = 'listo'; msg = 'Los datos indican que estás en el nivel de aprobado con margen. Confirma con un simulacro externo oficial antes de pagar el examen.'; }
  else if (pass >= .6) { key = 'casi'; msg = pass >= .85 && simOk < 1 ? 'Tu estimación es buena, pero falta un simulacro cronometrado superado en las últimas 3 semanas.' : 'Estás cerca: refuerza los dominios marcados y repite un simulacro.'; }
  else { key = 'no'; msg = 'Aún no. Concéntrate en los dominios con más peso y menor dominio; el plan de abajo te dice por dónde.'; }
  return { post, mean: m, sd, lo, hi, pass, T, conf, key, msg, answered, last, simOk };
}
export function nextDomain(cert, state = st(cert.id)) {
  const post = posterior(cert, state), T = state.target || .8;
  return cert.domains.map(d => ({ d, s: d.w * post[d.id].sd * (1 + Math.max(0, T - post[d.id].mean) * 2) + (post[d.id].raw < 3 ? 5 : 0) })).sort((a, b) => b.s - a.s)[0].d;
}
export function weakDomains(cert, state = st(cert.id)) {
  const post = posterior(cert, state), T = state.target || .8;
  return cert.domains.map(d => ({ d, gap: d.w / 100 * Math.max(0, T - post[d.id].mean), mean: post[d.id].mean, n: post[d.id].raw })).sort((a, b) => b.gap - a.gap);
}

/* ---------- Preguntas: banco semanal + generadas + las de tu clave ---------- */
const bankCache = {};
async function bank(id) { if (!bankCache[id]) bankCache[id] = Promise.all([fetch(`content/certs/${id}.json`).then(r => r.ok ? r.json() : []).catch(() => []), store.isDemo() ? [] : shared.questions(id)]).then(([a, b]) => { const seen = new Set(a.map(q => q.id)); return [...a, ...b.filter(q => !seen.has(q.id) && seen.add(q.id))]; }); return bankCache[id]; }
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function shuffleOptions(q) { const idx = shuffle([0, 1, 2, 3]); return { ...q, o: idx.map(i => q.o[i]), a: idx.indexOf(q.a) }; }

export async function generate(cert, domain, n, lvl, onStatus) {
  const s = store.get(), have = (s.certq?.[cert.id] || []).filter(q => q.d === domain.id).map(q => q.q);
  const r = await ai.ask({ system: CQ_SYSTEM, messages: [{ role: 'user', content: buildQPrompt(cert, domain, n, lvl, have) }], tier: 'deep', maxTokens: 3500, onProgress: onStatus });
  const qs = validateQs(parseObj(r.text), cert, domain);
  if (qs.length) shared.share('questions', `${cert.id}:${domain.id}`, qs);
  if (qs.length) store.update(x => { x.certq = x.certq || {}; const l = x.certq[cert.id] = x.certq[cert.id] || []; qs.forEach(q => { if (!l.some(y => y.id === q.id)) l.push(q); }); if (l.length > 400) l.splice(0, l.length - 400); });
  return qs;
}
export async function pick(cert, domain, n, { onStatus, exclude = [] } = {}) {
  const s = store.get(), state = st(cert.id), bad = new Set(s.certbad || []), seen = new Map();
  state.log.forEach(e => seen.set(e.qid, e.ts));
  const pool = [...(await bank(cert.id)), ...(s.certq?.[cert.id] || [])].filter(q => q.d === domain.id && !bad.has(q.id) && !exclude.includes(q.id));
  const post = posterior(cert, state)[domain.id], want = post.mean > .8 ? 3 : post.mean > .55 ? 2 : 1;
  const fresh = pool.filter(q => !seen.has(q.id)), score = q => -Math.abs((q.lvl || 2) - want) + Math.random() * 1.2;
  let out = fresh.sort((a, b) => score(b) - score(a)).slice(0, n);
  if (out.length < n && ai.hasAI() && !store.isDemo()) {
    try { await generate(cert, domain, Math.max(4, n - out.length), want, onStatus); } catch (e) { console.warn('Generación de preguntas fallida', e); }
    const again = [...(await bank(cert.id)), ...(store.get().certq?.[cert.id] || [])].filter(q => q.d === domain.id && !bad.has(q.id) && !exclude.includes(q.id) && !seen.has(q.id));
    out = again.sort((a, b) => score(b) - score(a)).slice(0, n);
  }
  if (out.length < n) out = [...out, ...pool.filter(q => !out.includes(q)).sort((a, b) => (seen.get(a.id) || 0) - (seen.get(b.id) || 0)).slice(0, n - out.length)];
  return out.map(shuffleOptions);
}
export async function available(cert) { const b = await bank(cert.id); const g = store.get().certq?.[cert.id] || []; return { bank: b.length, own: g.length }; }

export const daysTo = date => date ? Math.ceil((new Date(date + 'T00:00:00') - new Date(today() + 'T00:00:00')) / DAY) : null;
