/* Horas estudiadas: lo hecho en CiberRuta más lo que apuntas de fuera (cursos, laboratorios, certificaciones).
   Lo de dentro sale de la duración de cada sesión; lo de fuera es una media estimada que puedes corregir.
   Lo convalidado con la prueba de nivel no suma: no lo has estudiado aquí. */
import * as store from './store.js';
import { cachedStep, topicMin, routeModules } from './curriculum.js';
import { topicById } from '../data/syllabus.js';
import { modById } from '../data/course.js';
import { MODULE_GUIDE, CERT_PATH } from '../data/guide.js';
import { ADVANCED, KIND_H, CERT_H } from '../data/career.js';
import { today } from './util.js';
import { labById } from './labs.js';

const CAP_MIN = 90;
const meta = id => { const st = cachedStep(id), tp = topicById[id]; return st?.mod ? { mod: st.mod, min: st.min || (tp ? topicMin(tp) : 30) } : tp ? { mod: tp.mod, min: topicMin(tp) } : null; };

/* Minutos por módulo dentro de CiberRuta */
export function inApp() {
  const s = store.get(), by = {};
  Object.entries(s.progress || {}).forEach(([id, p]) => { if (!p.done || p.placed || p.skipped) return; const m = meta(id); if (m) by[m.mod] = (by[m.mod] || 0) + m.min; });
  Object.entries(s.capstone || {}).forEach(([mod, c]) => { if (c.n) by[mod] = (by[mod] || 0) + c.n * CAP_MIN; });
  Object.entries(s.labs || {}).forEach(([id, l]) => { const d = labById[id]; if (d && l.n) by[d.mod] = (by[d.mod] || 0) + d.min; });
  return by;
}
export const externals = () => store.get().ext || [];
/* Horas por módulo: { mod: { app, ext } }, con «otros» para lo que no es de un tema concreto */
export function byModule() {
  const out = {}, add = (m, k, h) => { out[m] = out[m] || { app: 0, ext: 0 }; out[m][k] += h; };
  Object.entries(inApp()).forEach(([m, min]) => add(m, 'app', min / 60));
  externals().forEach(e => { const ms = (e.mods || []).filter(m => modById[m]); if (!ms.length) add('otros', 'ext', +e.h || 0); else ms.forEach(m => add(m, 'ext', (+e.h || 0) / ms.length)); });
  return out;
}
export function totals() { const b = byModule(); const app = Object.values(b).reduce((a, x) => a + x.app, 0), ext = Object.values(b).reduce((a, x) => a + x.ext, 0); return { app, ext, all: app + ext }; }
export const fmt = h => { h = Math.round(h * 10) / 10; return (h >= 10 ? Math.round(h) : h).toLocaleString('es-ES') + ' h'; };

/* Lo que puedes apuntar: recursos y certificaciones de tu ruta, con su media estimada */
export function catalog() {
  const goal = CERT_PATH[store.get().profile.goal] ? store.get().profile.goal : 'soc', out = [], seen = new Set();
  routeModules().forEach(m => [...(MODULE_GUIDE[m] || []), ...(ADVANCED[m] || [])].forEach(r => { const k = 'r:' + r.url; if (seen.has(k)) { out.find(x => x.key === k).mods.push(m); return; } seen.add(k); out.push({ key: k, t: r.t, kind: r.kind, h: KIND_H[r.kind] || 10, mods: [m] }); }));
  CERT_PATH[goal].forEach(c => out.push({ key: 'c:' + c.name, t: 'Certificación: ' + c.name, kind: 'certificación', h: CERT_H[c.name] || 60, mods: [...c.after] }));
  return out;
}
export function addExternal({ key = '', t, h, mods = [], kind = '', v = null }) {
  h = Math.max(0, Math.min(2000, +h || 0)); t = String(t || '').trim().slice(0, 120); if (!t || !h || store.isDemo()) return false;
  store.update(s => { s.ext = s.ext || []; s.ext.push({ id: Math.random().toString(36).slice(2, 10), key, t, h, mods, kind, v, date: today() }); });
  return true;
}
/* Horas de fuera que pasaron la comprobación al volver */
export const verifiedExt = () => externals().filter(e => e.v === true).reduce((a, e) => a + (+e.h || 0), 0);
export const removeExternal = id => store.update(s => { s.ext = (s.ext || []).filter(e => e.id !== id); });
