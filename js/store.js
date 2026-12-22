import { today, addDays, download } from './util.js';

const KEY = 'ciberruta:v1';
const MODE = 'ciberruta:mode';
const KEYS_S = 'ciberruta:keys';

const blank = () => ({
  v: 1, onboarded: false,
  profile: { name: '', headline: '', goal: 'soc', hours: 1.5, start: today() },
  progress: {}, notes: [], cards: {}, userCards: [], offers: [], log: {}, aiLog: [],
  memory: [], chat: [], settings: { theme: 'aurora', themeChosen: false, ai: { provider: 'webllm', webllmModel: '', shareProfile: true, anthropicModel: 'claude-haiku-5-5', oaBase: 'https://api.groq.com/openai/v1', oaModel: 'llama-3.3-70b-versatile', remember: false } }
});

let state = null, demo = false, demoFactory = null;
const listeners = new Set();

export function registerDemo(fn) { demoFactory = fn; }
export const isDemo = () => demo;

export function load() {
  demo = localStorage.getItem(MODE) === 'demo' && !!demoFactory;
  if (demo) { state = demoFactory(); return state; }
  try { state = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { state = blank(); }
  state.profile = { ...blank().profile, ...state.profile };
  state.settings = { ...blank().settings, ...state.settings };
  state.settings.ai = { ...blank().settings.ai, ...state.settings.ai };
  return state;
}
export const get = () => state;
export function save() {
  if (demo) return;
  state._t = Date.now(); /* marca de último cambio: la usa la sincronización con la cuenta */
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('No se pudo guardar', e); }
}
export function update(fn) { fn(state); save(); listeners.forEach(f => f(state)); }
export function onChange(f) { listeners.add(f); return () => listeners.delete(f); }
export function setDemo(on) { localStorage.setItem(MODE, on ? 'demo' : 'real'); location.hash = '#/'; location.reload(); }

/* Claves de API: por defecto solo en la sesión; en el disco solo si el usuario lo pide */
export function getKeys() {
  try { return { ...JSON.parse(localStorage.getItem(KEYS_S) || '{}'), ...JSON.parse(sessionStorage.getItem(KEYS_S) || '{}') }; } catch { return {}; }
}
export function setKeys(keys, remember) {
  sessionStorage.setItem(KEYS_S, JSON.stringify(keys));
  if (remember) localStorage.setItem(KEYS_S, JSON.stringify(keys)); else localStorage.removeItem(KEYS_S);
}

export function markToday() { if (!demo) update(s => { s.log[today()] = (s.log[today()] || 0) + 1; }); }
export function streak() {
  let d = today(), n = 0;
  if (!state.log[d]) d = addDays(d, -1);
  while (state.log[d]) { n++; d = addDays(d, -1); }
  return n;
}
export function exportAll() {
  download(`ciberruta-copia-${today()}.json`, JSON.stringify(state, null, 2), 'application/json');
}
export function importAll(text) {
  const d = JSON.parse(text);
  if (!d || typeof d !== 'object' || !d.profile) throw new Error('Archivo no válido');
  state = { ...blank(), ...d }; save(); location.reload();
}
/* Sustituye los datos por los de la cuenta, sin tocar su marca de tiempo */
export function adopt(d) {
  if (demo || !d || typeof d !== 'object' || !d.profile) return;
  try { localStorage.setItem(KEY, JSON.stringify({ ...blank(), ...d })); } catch (e) { console.warn('No se pudo guardar', e); }
  location.reload();
}
export function resetAll() {
  if (demo) return;
  localStorage.removeItem(KEY); sessionStorage.removeItem(KEYS_S); localStorage.removeItem(KEYS_S); location.reload();
}
