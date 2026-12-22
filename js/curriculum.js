import * as store from './store.js';
import * as ai from './ai.js';
import { STEPS, MODULES, stepById, stepsOf, modById } from '../data/course.js';
import { TOPICS, topicById, topicsOf } from '../data/syllabus.js';
import { SPECIALTIES } from '../data/specialties.js';
import { isKnown, needsZero } from './profile.js';
import { buildPrompt, GEN_SYSTEM, validate, parseJSON, fallbackStep } from './genprompt.js';
import * as shared from './shared.js';

let PACKS = null; const packCache = {};
async function packIndex() { if (!PACKS) PACKS = await fetch('content/packs/index.json').then(r => r.json()).catch(() => []); return PACKS; }
export const topicMin = t => 30 + t.lv * 15;

/* Cola ordenada por la ruta elegida: primero los pasos guiados del módulo y luego sus temas, de menor a mayor nivel */
export function routeModules() {
  const goal = SPECIALTIES[store.get().profile.goal] || SPECIALTIES.soc, seen = new Set(), out = [];
  goal.stages.forEach(st => st.steps.forEach(m => { if (!seen.has(m)) { seen.add(m); out.push(m); } }));
  const l = out.length ? out : MODULES.map(m => m.id).filter(m => m !== 'm0');
  return needsZero() ? ['m0', ...l] : l;
}
export function queue() {
  return routeModules().flatMap(m => {
    const tops = topicsOf(m).map(t => ({ id: t.id, mod: m, t: t.t, min: topicMin(t), kind: 'tema', lv: t.lv, why: 'Tema del temario ampliado.', known: isKnown(m, t.lv) }));
    return [...stepsOf(m).map(s => ({ id: s.id, mod: m, t: s.t, min: s.min, kind: 'paso', why: s.why })), ...tops.filter(x => !x.known), ...tops.filter(x => x.known)];
  });
}

/* Sesión completa por id: guiada, generada (guardada en tu navegador), precargada (packs) o de respaldo */
export function cachedStep(id) {
  if (stepById[id]) return stepById[id];
  const g = store.get().gen?.[id] || packCache[id]; if (g) return g;
  return null;
}
export const hasContent = id => !!cachedStep(id);

function ctx(topic) {
  const s = store.get(); const done = queue().filter(q => s.progress[q.id]?.done).slice(-25).map(q => q.t).join('; ');
  const weak = Object.entries(s.cards).filter(([, c]) => (c.lapses || 0) >= 2).map(([k]) => k.split(':')[0]).map(id => (cachedStep(id) || topicById[id] || {}).t).filter(Boolean).slice(0, 6).join('; ');
  return { moduleTitle: modById[topic.mod]?.t, route: (SPECIALTIES[s.profile.goal] || {}).t, done, weak };
}

export async function ensureContent(id, { allowAI = true, onStatus } = {}) {
  if (cachedStep(id)) return cachedStep(id);
  const topic = topicById[id]; if (!topic) return null;
  topic.min = topicMin(topic);
  const idx = await packIndex();
  if (idx.includes(id)) { try { const p = validate(await fetch(`content/packs/${id}.json`).then(r => r.json()), topic); if (!p) throw new Error('pack'); p.generated = false; p.pack = true; packCache[id] = p; store.update(s => { s.gen = s.gen || {}; s.gen[id] = p; }); return p; } catch {} }
  /* Antes de gastar IA: ¿alguien la generó ya y está aprobada? */
  if (!store.isDemo()) { const sh = validate(await shared.lesson(id), topic); if (sh) { store.update(s => { s.gen = s.gen || {}; s.gen[id] = { ...sh, shared: true }; }); return store.get().gen[id]; } }
  if (allowAI && ai.hasAI() && !store.isDemo()) {
    onStatus && onStatus('El mentor está preparando tu sesión…');
    try {
      const r = await ai.ask({ system: GEN_SYSTEM, messages: [{ role: 'user', content: buildPrompt(topic, ctx(topic)) }], tier: 'deep', maxTokens: 3800, onProgress: (t) => onStatus && onStatus(t) });
      const v = validate(parseJSON(r.text), topic);
      if (v) { store.update(s => { s.gen = s.gen || {}; s.gen[id] = v; }); shared.share('lesson', id, v); return v; }
    } catch (e) { console.warn('Generación fallida', e); }
  }
  return fallbackStep(topic);
}
/* Regenera con IA una sesión de respaldo (cuando el usuario ya ha conectado la IA) */
export async function regenerate(id, onStatus) {
  const topic = topicById[id]; if (!topic) return null;
  store.update(s => { if (s.gen) delete s.gen[id]; });
  return ensureContent(id, { onStatus });
}
export function allGenerated() { return Object.values(store.get().gen || {}); }
export { STEPS, TOPICS, topicById };
