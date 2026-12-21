import * as store from './store.js';
import { STEPS, MODULES, stepById, stepsOf } from '../data/course.js';
import { SPECIALTIES } from '../data/specialties.js';
import { isDue } from './srs.js';
import { today } from './util.js';

export const spec = () => SPECIALTIES[store.get().profile.goal] || SPECIALTIES.soc;

/* Ruta ordenada de pasos según la especialidad elegida */
export function routeModules() {
  const seen = new Set(), out = [];
  spec().stages.forEach(st => st.steps.forEach(m => { if (!seen.has(m)) { seen.add(m); out.push(m); } }));
  if (!out.length) out.push(...MODULES.map(m => m.id));
  return out;
}
export const routeSteps = () => routeModules().flatMap(m => stepsOf(m));
export const isDone = id => !!store.get().progress[id]?.done;
export const isStarted = id => !!store.get().progress[id];
export function nextStep() { return routeSteps().find(s => !isDone(s.id)) || null; }
export function percent() { const r = routeSteps(); return r.length ? Math.round(100 * r.filter(s => isDone(s.id)).length / r.length) : 0; }
export function currentStage() {
  const st = spec().stages; const steps = new Set();
  for (const s of st) { const ids = s.steps.flatMap(m => stepsOf(m)); if (ids.some(x => !isDone(x.id))) return s; }
  return st[st.length - 1];
}

/* Tarjetas: de los pasos empezados + propias */
export function allCards() {
  const s = store.get(); const out = [];
  STEPS.forEach(st => { if (s.progress[st.id]) st.cards.forEach((c, i) => out.push({ id: `${st.id}:${i}`, q: c[0], a: c[1], from: st.t })); });
  (s.userCards || []).forEach(c => out.push({ id: c.id, q: c.q, a: c.a, from: 'Mis tarjetas' }));
  return out;
}
export const dueCards = () => allCards().filter(c => isDue(store.get().cards[c.id]));

/* Plan del día, calculado sin IA y adaptado al tiempo disponible */
export function todayPlan() {
  const p = store.get().profile, due = dueCards().length, step = nextStep();
  const mins = Math.round((p.hours || 1) * 60);
  const items = [];
  if (due) items.push({ kind: 'warm', t: `Repaso: ${Math.min(due, 15)} tarjetas pendientes`, mins: Math.min(15, Math.ceil(due / 2) + 2), href: '#/repaso' });
  if (step) {
    const used = items.reduce((a, b) => a + b.mins, 0);
    const left = Math.max(15, mins - used);
    items.push({ kind: 'focus', t: `${isStarted(step.id) ? 'Continúa' : 'Empieza'}: ${step.t}`, mins: Math.min(step.min, left), href: `#/paso/${step.id}`, note: step.min > left ? `Hoy solo te da tiempo a una parte (${left} min de ${step.min}); termina el resto otro día.` : '' });
  }
  items.push({ kind: 'out', t: 'Deja algo escrito: nota, consulta o write-up', mins: 10, href: '#/notas' });
  return items;
}
export function weekStats() {
  const s = store.get(); let days = 0, d = new Date();
  for (let i = 0; i < 7; i++) { const t = new Date(d); t.setDate(d.getDate() - i); const k = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; if (s.log[k]) days++; }
  return { days, done: Object.values(s.progress).filter(x => x.done && x.at && (Date.now() - new Date(x.at)) < 7 * 864e5).length };
}
export function progressSummary() {
  const done = routeSteps().filter(s => isDone(s.id)).map(s => s.t);
  const nxt = nextStep();
  return `Especialidad: ${spec().t}. Etapa: ${currentStage().t}. Avance: ${percent()} %. Pasos hechos: ${done.join('; ') || 'ninguno'}. Siguiente: ${nxt ? nxt.t : 'ruta completada'}. Tiempo diario: ${store.get().profile.hours} h. Hoy: ${today()}.`;
}
export function marketContext() {
  const s = store.get(); const items = [...(s.market || []), ...(window.__feed?.items || [])].slice(0, 12);
  return items.map(i => `- [${i.date}] ${i.title}: ${i.summary} (fuente: ${i.source})`).join('\n') || '(sin novedades guardadas)';
}
export { stepById };
