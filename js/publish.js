/* Publica un resumen público del progreso en un repositorio de GitHub (por ejemplo, tu portfolio).
   Solo salen porcentajes por módulo, nivel y especialidad: nunca tu nombre, notas, memoria ni claves.
   El token vive únicamente en este navegador y solo se envía a api.github.com. */
import * as store from './store.js';
import { MODULES } from '../data/course.js';
import { queue, routeModules } from './curriculum.js';
import { isDone, percent, spec } from './core.js';
import { levelOf } from './quiz.js';
import { today } from './util.js';

const DEF = { owner: '', repo: '', path: 'data/ciberruta.json', auto: false, last: '', sig: '', lastAt: 0, err: '' };
export const cfg = () => ({ ...DEF, ...(store.get().settings.portfolio || {}) });
export const token = () => store.getKeys().github || '';
export const ready = () => { const c = cfg(); return !!(c.owner && c.repo && c.path && token()); };

export function snapshot() {
  const s = store.get(), q = queue();
  const modules = routeModules().map(id => {
    const items = q.filter(x => x.mod === id), done = items.filter(x => isDone(x.id)).length;
    return { t: MODULES.find(m => m.id === id)?.t || id, done, total: items.length, pct: items.length ? Math.round(100 * done / items.length) : 0 };
  }).filter(m => m.total);
  return {
    v: 1, updated: today(), specialty: spec().t, percent: percent(), level: levelOf(s.xp),
    sessions: { done: q.filter(x => isDone(x.id)).length, total: q.length }, modules
  };
}
const signature = d => JSON.stringify([d.specialty, d.level, d.modules.map(m => [m.done, m.total])]);

const b64 = str => { const bytes = new TextEncoder().encode(str); let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); }); return btoa(bin); };
async function gh(url, opts = {}) {
  return fetch(url, { ...opts, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token()}`, 'X-GitHub-Api-Version': '2022-11-28', ...(opts.headers || {}) } });
}
const fail = async r => {
  if (r.status === 401) return 'GitHub no acepta el token (caducado o mal copiado).';
  if (r.status === 403) return 'El token no tiene permiso de escritura en ese repositorio.';
  if (r.status === 404) return 'No encuentro ese repositorio con ese token. Revisa usuario, nombre y permisos.';
  if (r.status === 409 || r.status === 422) return 'El archivo cambió mientras se publicaba. Vuelve a intentarlo.';
  return `GitHub respondió ${r.status}.`;
};

let busy = false;
export async function publish({ force = false } = {}) {
  if (store.isDemo()) throw new Error('En el modo de ejemplo no se publica nada.');
  if (!ready()) throw new Error('Faltan el usuario, el repositorio o el token.');
  if (busy) return { skipped: true };
  busy = true;
  try {
    const c = cfg(), data = snapshot(), sig = signature(data);
    if (!force && sig === c.sig) return { skipped: true };
    const path = c.path.split('/').map(encodeURIComponent).join('/');
    const url = `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${path}`;
    const cur = await gh(url);
    let sha;
    if (cur.ok) sha = (await cur.json()).sha; else if (cur.status !== 404) throw new Error(await fail(cur));
    const put = await gh(url, { method: 'PUT', body: JSON.stringify({ message: `CiberRuta: progreso al ${data.percent} %`, content: b64(JSON.stringify(data, null, 2) + '\n'), ...(sha ? { sha } : {}) }) });
    if (!put.ok) throw new Error(await fail(put));
    store.update(st => { st.settings.portfolio = { ...cfg(), sig, last: today(), lastAt: Date.now(), err: '' }; });
    return { ok: true, data };
  } catch (e) {
    store.update(st => { st.settings.portfolio = { ...cfg(), err: e.message, lastAt: Date.now() }; });
    throw e;
  } finally { busy = false; }
}

/* Publicación automática: cuando cambia el progreso, espera un poco y publica (como mucho cada 10 minutos). */
let timer = null;
export function init() {
  store.onChange(() => {
    if (busy || store.isDemo()) return;
    const c = cfg(); if (!c.auto || !ready()) return;
    if (signature(snapshot()) === c.sig) return;
    clearTimeout(timer);
    const wait = Math.max(20000, 600000 - (Date.now() - (c.lastAt || 0)));
    timer = setTimeout(() => { publish().catch(e => console.warn('Portfolio:', e.message)); }, wait);
  });
}
