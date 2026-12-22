import * as store from './store.js';
import { SPECIALTIES } from '../data/specialties.js';
import { modById } from '../data/course.js';
import { isDue } from './srs.js';
import { today, addDays } from './util.js';
import { queue, routeModules, cachedStep, topicMin } from './curriculum.js';
import { dueCases } from './casesrs.js';
import { labsOf } from './labs.js';
import { INVESTIGABLE } from './open.js';

export const spec = () => SPECIALTIES[store.get().profile.goal] || SPECIALTIES.soc;
export { routeModules };
export const routeSteps = () => queue();
export const isDone = id => !!store.get().progress[id]?.done;
export const isStarted = id => !!store.get().progress[id];
export const nextStep = () => queue().find(s => !isDone(s.id) && !s.known) || queue().find(s => !isDone(s.id)) || null;
export function percent() { const r = queue(); return r.length ? Math.round(100 * r.filter(s => isDone(s.id)).length / r.length) : 0; }
export function currentStage() {
  const st = spec().stages;
  for (const s of st) { if (queue().some(q => s.steps.includes(q.mod) && !isDone(q.id))) return s; }
  return st[st.length - 1];
}

/* Tarjetas: de todas las sesiones empezadas (guiadas, generadas o precargadas) + las tuyas */
export function allCards() {
  const s = store.get(); const out = [];
  /* Las tarjetas de un paso entran al repaso cuando lo completas, y no antes del día siguiente */
  Object.keys(s.progress).forEach(id => { const p = s.progress[id]; if (!p.done || p.placed) return; const st = cachedStep(id); const avail = p.skipped || !p.at ? '' : addDays(String(p.at).slice(0, 10), 1); if (st) (st.cards || []).forEach((c, i) => out.push({ id: `${id}:${i}`, q: c[0], a: c[1], from: st.t, mod: st.mod, avail })); });
  (s.userCards || []).forEach(c => out.push({ id: c.id, q: c.q, a: c.a, from: 'Mis tarjetas' }));
  return out;
}
export const dueCards = () => allCards().filter(c => { const st = store.get().cards[c.id]; return st ? isDue(st) : !c.avail || c.avail <= today(); });

/* Módulo donde más fallas: lo reforzará el mentor antes de seguir avanzando */
export function weakModule() {
  const s = store.get(), by = {};
  allCards().forEach(c => { const l = s.cards[c.id]?.lapses || 0; if (l && c.mod) by[c.mod] = (by[c.mod] || 0) + l; });
  const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
  return top && top[1] >= 3 ? { mod: top[0], lapses: top[1] } : null;
}

/* La práctica que toca ya: laboratorio a mitad de módulo, investigación al acabarlo y examen al final.
   Así quien sigue el plan diario pasa por todo lo que se comprueba, no solo por las sesiones. */
export function pendingPractice() {
  const s = store.get(), q = queue();
  for (const m of routeModules()) {
    const it = q.filter(x => x.mod === m && !x.known), guided = it.filter(x => x.kind === 'paso'), d = it.filter(x => isDone(x.id)).length;
    const labs = labsOf(m), half = guided.length ? guided.every(x => isDone(x.id)) : d >= it.length / 2;
    if (it.length && half && labs.length && !labs.some(l => s.labs?.[l.id]?.done)) return { id: 'lab:' + labs[0].id, t: 'Laboratorio: ' + labs[0].t, min: labs[0].min, href: '#/labs/' + labs[0].id, why: `Ya tienes la base de «${modById[m].t}»: ahora hazlo de verdad y la app lo comprueba.` };
    if (it.length && d === it.length && INVESTIGABLE.includes(m) && !s.capstone?.[m]?.done) return { id: 'inv:' + m, t: 'Investigación: ' + modById[m].t, min: 60, href: '#/investigacion/' + m, why: 'Has terminado las sesiones del módulo. Lo cierras resolviendo un caso sin preguntas guía.' };
    if (d < it.length) return null; /* el módulo sigue en curso */
  }
  const ex = (s.exams || []).filter(e => e.goal === s.profile.goal), last = ex[ex.length - 1];
  if (ex.some(e => e.pass)) return null;
  if (last && addDays(last.date, 7) > today()) return { id: 'refuerzo', t: 'Refuerza lo que falló en el examen', min: 45, href: '#/examen', why: 'Mira la corrección, vuelve a esos módulos y repite el examen cuando se abra.' };
  return { id: 'examen', t: 'Examen final de tu ruta', min: 180, href: '#/examen', why: 'Has completado la ruta. Resérvate tres horas y demuéstrate que puedes sin ayuda.' };
}

/* Plan del día con criterio de mentor:
   1) repaso siempre primero  2) refuerzo de lo que más fallas  3) siguiente contenido de tu ruta, tantos bloques como tiempo tengas
   4) deja algo escrito. Nunca se queda sin contenido: la cola es siempre más larga que tu tiempo. */
export function todayPlan(extra = 0) {
  const p = store.get().profile, due = dueCards(), q0 = queue().filter(x => !isDone(x.id)), q = q0.some(x => !x.known) ? q0.filter(x => !x.known) : q0;
  const budget = Math.round((p.hours || 1) * 60) + extra * 60;
  const items = []; let used = 0;
  const dcs = dueCases().length;
  if (dcs && !due.length) items.push({ kind: 'warm', t: `Repaso: ${dcs} caso${dcs > 1 ? 's' : ''} práctico${dcs > 1 ? 's' : ''}`, mins: 15, href: '#/repaso', why: 'Un caso que ya resolviste vuelve con datos nuevos.' });
  else if (due.length) { const m = Math.min(25, Math.ceil(due.length * 0.7) + 3); items.push({ kind: 'warm', t: `Repaso: ${due.length} tarjetas pendientes${dcs ? ' y ' + dcs + ' caso' + (dcs > 1 ? 's' : '') : ''}`, mins: m, href: '#/repaso', why: 'Empiezas siempre repasando: lo que se recuerda con esfuerzo, se queda.' }); used += m; }
  else if (Object.keys(store.get().progress).length) items.push({ kind: 'warm', t: 'Repaso al día', mins: 0, href: '#/repaso', why: 'No tienes tarjetas pendientes. Bien.', done: true });
  const weak = weakModule(); const picked = [];
  if (weak) { const w = q.find(x => x.mod === weak.mod); if (w) { picked.push({ ...w, reason: `Estás fallando tarjetas de «${modById[weak.mod]?.t}»: lo refuerzas antes de avanzar.` }); } }
  for (const x of q) { if (!picked.find(y => y.id === x.id)) picked.push({ ...x, reason: x.mod === (picked[0]?.mod) ? '' : `Siguiente en tu ruta: ${modById[x.mod]?.t}.` }); if (picked.length > 80) break; }
  let n = 0;
  const pr = pendingPractice();
  if (pr) { const mins = pr.id === 'examen' ? pr.min : Math.min(pr.min, Math.max(20, budget - used)); items.push({ kind: 'focus', id: pr.id, t: pr.t, mins, href: pr.href, why: pr.why, note: pr.min > mins ? `Te da tiempo a una parte (${mins} de ${pr.min} min); lo que hagas se guarda.` : '' }); used += mins; n++; }
  for (const b of picked) {
    const left = budget - used;
    if (n > 0 && left < 20) break;
    const mins = n === 0 ? Math.min(b.min, Math.max(20, left)) : Math.min(b.min, left);
    items.push({ kind: 'focus', id: b.id, t: b.t, mins, href: `#/paso/${b.id}`, why: b.reason || 'Siguiente paso de tu ruta.', note: b.min > mins ? `Hoy solo te da tiempo a una parte (${mins} de ${b.min} min); sigues otro día.` : '' });
    used += mins; n++;
  }
  items.push({ kind: 'out', t: 'Deja algo escrito: nota, consulta o write-up', mins: 10, href: '#/notas', why: 'Lo que no escribes, no lo has aprendido.' });
  return items;
}
export function weekStats() {
  const s = store.get(); let days = 0, d = new Date();
  for (let i = 0; i < 7; i++) { const t = new Date(d); t.setDate(d.getDate() - i); const k = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; if (s.log[k]) days++; }
  return { days, done: Object.values(s.progress).filter(x => x.done && x.at && (Date.now() - new Date(x.at)) < 7 * 864e5).length };
}
export function progressSummary() {
  const r = queue(), done = r.filter(s => isDone(s.id)); const nxt = nextStep(), weak = weakModule();
  return `Especialidad: ${spec().t}. Etapa: ${currentStage().t}. Avance: ${percent()} % (${done.length} de ${r.length} sesiones). Últimas hechas: ${done.slice(-8).map(s => s.t).join('; ') || 'ninguna'}. Siguiente: ${nxt ? nxt.t : 'ruta completada'}. Tarjetas pendientes: ${dueCards().length}.${weak ? ` Punto débil: ${modById[weak.mod]?.t}.` : ''} Tiempo diario: ${store.get().profile.hours} h. Hoy: ${today()}.`;
}
export function marketContext() {
  const s = store.get(); const items = [...(s.market || []), ...(window.__feed?.items || [])].slice(0, 12);
  return items.map(i => `- [${i.date}] ${i.title}: ${i.summary} (fuente: ${i.source})`).join('\n') || '(sin novedades guardadas)';
}
