/* Examen final de una ruta: preguntas, casos a nivel experto y una investigación abierta. Con tiempo, sin pistas y sin corrección hasta el final. */
import * as store from './store.js';
import { SPECIALTIES } from '../data/specialties.js';
import { build, kindsOf, newSeed } from './cases.js';
import { investigation, gradeOpen } from './open.js';
import { allPool } from './placement.js';
import { buildOptions } from './quiz.js';
import { today, addDays } from './util.js';

export const EXAM = { mins: 180, q: 15, cases: 4, pass: 75, part: 50, wait: 7, w: { q: .2, cases: .4, open: .4 } };
/* Investigación de más peso en cada ruta */
const CORE = { soc: ['m7', 'm5', 'm2'], kyrox: ['m9', 'm7'], detection: ['m8', 'm4'], cloud: ['m9'], ir: ['m7', 'm6'], pentest: ['m11', 'm12', 'm10'], grc: ['m13', 'm14'] };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const goalOf = () => SPECIALTIES[store.get().profile.goal] ? store.get().profile.goal : 'soc';
export const modsOf = goal => [...new Set(SPECIALTIES[goal].stages.flatMap(s => s.steps))];

export const history = goal => (store.get().exams || []).filter(e => e.goal === goal);
export const passed = goal => history(goal).some(e => e.pass);
/* Tras un suspenso hay que esperar: estudiar lo que falló, no probar suerte */
export function nextDate(goal) { const l = history(goal).slice(-1)[0]; if (!l) return null; const d = addDays(l.date, EXAM.wait); return !l.pass && d > today() ? d : null; }
export const running = () => store.get().exam || null;

export function start(goal) {
  const mods = modsOf(goal), pool = allPool(), qs = [], by = mods.map(m => shuffle(pool.filter(c => c.mod === m)));
  /* Preguntas repartidas entre módulos */
  for (let i = 0; qs.length < EXAM.q && i < 40; i++) for (const l of shuffle(by)) { if (qs.length >= EXAM.q) break; const c = l.pop(); if (!c) continue; const o = buildOptions(c, pool); if (o) qs.push({ id: c.id, mod: c.mod, q: c.q, opts: o.map(x => x.t), a: -1 }); }
  const kinds = shuffle([...new Set(mods.flatMap(kindsOf))].filter(k => k !== 'zero')), cases = [];
  for (let i = 0; cases.length < EXAM.cases; i++) { const kind = kinds[i % kinds.length]; cases.push({ kind, mod: mods.find(m => kindsOf(m).includes(kind)), seed: newSeed(), ans: [] }); }
  const core = CORE[goal] || mods.slice(-1);
  store.update(s => { s.exam = { goal, start: Date.now(), end: Date.now() + EXAM.mins * 60000, qs, cases, open: { mod: core[Math.floor(Math.random() * core.length)], seed: newSeed(), rows: [], act: -1 } }; });
}
export const update = fn => store.update(s => { if (s.exam) fn(s.exam); });

export function grade(e) {
  const pool = Object.fromEntries(allPool().map(c => [c.id, c.a])), mod = {}, add = (m, ok, n) => { mod[m] = mod[m] || { ok: 0, n: 0 }; mod[m].ok += ok; mod[m].n += n; };
  let q = 0; e.qs.forEach(x => { const ok = x.a >= 0 && x.opts[x.a] === pool[x.id]; if (ok) q++; add(x.mod, ok ? 1 : 0, 1); });
  let c = 0; const cs = e.cases.map(x => { const k = build(x.kind, x.seed, 4), ok = k.questions.map((z, i) => !!String(x.ans[i] || '').trim() && z.ok(x.ans[i])), f = ok.filter(Boolean).length / ok.length; c += f; add(x.mod, f * 3, 3); return { kind: x.kind, ok }; });
  const o = investigation(e.open.mod, e.open.seed), g = gradeOpen(o, e.open.rows, e.open.act), of = g.score * .85 + (g.actOk ? .15 : 0); add(e.open.mod, of * 4, 4);
  const P = { q: Math.round(100 * q / Math.max(1, e.qs.length)), cases: Math.round(100 * c / e.cases.length), open: Math.round(100 * of) };
  const score = Math.round(P.q * EXAM.w.q + P.cases * EXAM.w.cases + P.open * EXAM.w.open);
  return { score, parts: P, pass: score >= EXAM.pass && Object.values(P).every(v => v >= EXAM.part), mods: Object.entries(mod).map(([m, v]) => ({ m, pct: Math.round(100 * v.ok / v.n) })).sort((a, b) => a.pct - b.pct), cs, open: g };
}
export function finish() {
  const e = running(); if (!e) return null; const r = grade(e);
  store.update(s => { s.exams = [...(s.exams || []), { goal: e.goal, date: today(), score: r.score, parts: r.parts, pass: r.pass, mins: Math.min(EXAM.mins, Math.round((Date.now() - e.start) / 60000)), mods: r.mods, sheet: { cases: e.cases, open: e.open } }].slice(-12); /* solo se guarda la hoja del último */ s.exams.slice(0, -1).forEach(x => { delete x.sheet; }); delete s.exam; });
  return r;
}
