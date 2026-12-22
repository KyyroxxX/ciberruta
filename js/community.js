/* Comunidad: tu perfil público, la clasificación y tus retos de Breaker x Fixer */
import * as store from './store.js';
import * as cloud from './cloud.js';
import { percent, spec, routeSteps, isDone } from './core.js';
import { levelOf } from './quiz.js';
import { certPlan } from './guide.js';

export const isPublic = () => !!store.get().settings.publicProfile;
export function summary() {
  const s = store.get();
  const cases = Object.values(s.progress || {}).reduce((a, p) => a + (p.caseN || 0), 0) + Object.values(s.caseSrs || {}).reduce((a, c) => a + Math.max(0, (c.n || 1) - 1), 0);
  return { route: spec().t.slice(0, 80), percent: percent(), level: levelOf(s.xp), xp: Math.min(5_000_000, s.xp || 0), sessions: routeSteps().filter(x => isDone(x.id)).length, cases,
    investigations: Object.values(s.capstone || {}).reduce((a, c) => a + (c.n || 0), 0), streak: store.streak(), certs: certPlan().filter(c => c.have).map(c => c.name).slice(0, 12) };
}
export async function publishProfile() {
  const s = cloud.session(); if (!s || store.isDemo() || !isPublic()) return false;
  try { await cloud.write('ciberruta_public?on_conflict=user_id', { user_id: s.uid, ...summary() }, 'resolution=merge-duplicates,return=minimal'); return true; } catch { return false; }
}
export async function unpublish() { const s = cloud.session(); if (!s) return; try { await cloud.remove(`ciberruta_public?user_id=eq.${s.uid}`); } catch { /* nada */ } }
export const leaderboard = () => cloud.publicGet('ciberruta_public?select=user_id,username,route,percent,level,xp,sessions,cases,investigations,streak,certs,updated_at&order=xp.desc&limit=50');

/* Retos de Breaker x Fixer: total por categoría y cuáles has resuelto tú */
let bxf = null;
export async function bxfProgress() {
  if (bxf) return bxf;
  const all = await cloud.publicGet('challenges?select=id,category');
  let mine = []; if (cloud.session()) { try { mine = (await cloud.mine(`solves?select=challenge_id&user_id=eq.${cloud.session().uid}`)).map(x => x.challenge_id); } catch { mine = []; } }
  const got = new Set(mine), by = {};
  all.forEach(c => { const k = c.category || 'Otros'; by[k] = by[k] || { total: 0, solved: 0 }; by[k].total++; if (got.has(c.id)) by[k].solved++; });
  return (bxf = { by, total: all.length, solved: mine.length, logged: !!cloud.session() });
}
/* Qué categorías de retos practican lo que enseña cada módulo */
export const MOD_CATS = { m1: ['SOC', 'OSINT'], m2: ['Forensics'], m5: ['SOC', 'Forensics'], m8: ['Programming', 'Rev'], m10: ['Crypto', 'Rev', 'OSINT', 'Hardware'], m11: ['Web'], m12: ['Web'] };

export function init() {
  if (!cloud.session() || store.isDemo()) return;
  let t = null; store.onChange(() => { if (!isPublic()) return; clearTimeout(t); t = setTimeout(publishProfile, 20000); });
  if (isPublic()) setTimeout(publishProfile, 5000);
}
