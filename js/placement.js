/* Prueba de nivel: quien ya sabe un módulo lo demuestra (preguntas + caso práctico) y la ruta se lo salta.
   No se convalida por declararlo: hay que aprobar. Se puede deshacer en cualquier momento. */
import * as store from './store.js';
import { STEPS, stepsOf, modById } from '../data/course.js';
import { topicsOf } from '../data/syllabus.js';
import { moduleLevel, getQ } from './profile.js';
import { routeModules, queue } from './curriculum.js';
import { kindsOf } from './cases.js';
import { today } from './util.js';
import { PLACEMENT } from '../data/placement.js';

export const PASS = 0.8, PARTIAL = 0.6, N_Q = 8;

/* Todas las tarjetas de los pasos guiados: de aquí salen las preguntas y las opciones falsas */
export const allPool = () => [...STEPS.flatMap(s => (s.cards || []).map((c, i) => ({ id: `${s.id}:${i}`, q: c[0], a: c[1], mod: s.mod, from: 'Prueba de nivel' }))), ...Object.entries(PLACEMENT).flatMap(([mod, l]) => l.map((c, i) => ({ id: `pl-${mod}:${i}`, q: c[0], a: c[1], mod, from: 'Prueba de nivel' })))];
export const poolOf = mod => allPool().filter(c => c.mod === mod);
export const canTest = mod => poolOf(mod).length >= 5 || kindsOf(mod).length > 0;

export const status = mod => store.get().placed?.[mod] || null;
export const triedToday = mod => { const p = status(mod); return !!p && !p.pass && p.date === today(); };

/* Qué sesiones cubre cada resultado: aprobado → pasos guiados y temas base e intermedios; parcial → solo temas base */
function covered(mod, level) {
  const tops = topicsOf(mod).filter(t => t.lv <= (level === 'pass' ? 2 : 1)).map(t => t.id);
  return level === 'pass' ? [...stepsOf(mod).map(s => s.id), ...tops] : tops;
}
export function apply(mod, score, caseOk) {
  const level = score >= PASS && caseOk ? 'pass' : score >= PARTIAL ? 'partial' : 'fail';
  let n = 0;
  store.update(s => {
    s.placed = s.placed || {}; s.placed[mod] = { date: today(), score: Math.round(score * 100), pass: level === 'pass', level, caseOk: !!caseOk };
    if (level === 'fail') return;
    covered(mod, level).forEach(id => { if (s.progress[id]?.done) return; s.progress[id] = { phase: 5, done: true, skipped: true, placed: mod, checks: [], predict: '', explain: '', feedback: '', at: null }; n++; });
  });
  return { level, n };
}
/* Sin prueba automática (módulos sin banco de preguntas): se puede marcar la base como sabida, y queda anotado que no está verificado */
export function declare(mod) {
  let n = 0;
  store.update(s => {
    s.placed = s.placed || {}; s.placed[mod] = { date: today(), score: null, pass: false, level: 'declared' };
    covered(mod, 'partial').forEach(id => { if (s.progress[id]?.done) return; s.progress[id] = { phase: 5, done: true, skipped: true, placed: mod, checks: [], predict: '', explain: '', feedback: '', at: null }; n++; });
  });
  return n;
}
export function undo(mod) {
  store.update(s => { Object.keys(s.progress).forEach(id => { if (s.progress[id].placed === mod) delete s.progress[id]; }); if (s.placed) delete s.placed[mod]; });
}
export const placedCount = mod => Object.values(store.get().progress).filter(p => p.placed === mod).length;

/* Módulos de tu ruta que probablemente ya dominas: por el nivel que declaraste o por tu experiencia */
export function suggested() {
  if (!getQ()) return [];
  const q = queue();
  return routeModules().filter(m => { const st = status(m); if (st && (st.pass || st.level === 'declared' || st.level === 'partial')) return false; const it = q.filter(x => x.mod === m); return (moduleLevel(m) || 0) >= 2 && it.some(x => !store.get().progress[x.id]?.done); });
}
export const overview = () => routeModules().map(m => { const it = queue().filter(x => x.mod === m); return { mod: m, t: modById[m]?.t || m, level: moduleLevel(m), st: status(m), can: canTest(m), total: it.length, done: it.filter(x => store.get().progress[x.id]?.done).length, placed: placedCount(m) }; });
