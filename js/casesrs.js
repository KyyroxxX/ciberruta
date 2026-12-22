/* Repaso espaciado de casos: cada tipo de caso que has resuelto vuelve, con datos nuevos, a intervalos crecientes */
import * as store from './store.js';
import { today } from './util.js';

const GAPS = [3, 7, 16, 35, 75];
const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); const p = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
import { NAMES2 } from './cases2.js';
export const DIFF = ['', 'Base', 'Medio', 'Difícil', 'Experto'];
/* Dificultad de cada tipo de caso: sube al resolver dos seguidos a la primera y baja un escalón si se atasca */
export const levelOf = kind => Math.max(1, Math.min(4, store.get().caseLv?.[kind]?.lv || 1));
export function record(kind, clean) {
  let up = 0;
  store.update(s => { s.caseLv = s.caseLv || {}; const c = s.caseLv[kind] = s.caseLv[kind] || { lv: 1, run: 0, best: 1 };
    if (clean) { c.run++; if (c.run >= 2 && c.lv < 4) { c.lv++; c.run = 0; up = c.lv; } } else { c.run = 0; }
    c.best = Math.max(c.best || 1, c.lv); });
  return up;
}
export function struggled(kind) { store.update(s => { s.caseLv = s.caseLv || {}; const c = s.caseLv[kind] = s.caseLv[kind] || { lv: 1, run: 0, best: 1 }; c.run = 0; if (c.lv > 1) c.lv--; }); }
export const NAMES = { ...NAMES2, auth: 'Fuerza bruta en auth.log', winlogon: 'Eventos de inicio de sesión de Windows', sysmon: 'PowerShell en Sysmon', phish: 'Cabeceras de un correo', web: 'Log de acceso web' };

/* La primera vez que resuelves un tipo de caso, entra en el repaso */
export function learned(kind) { store.update(s => { s.caseSrs = s.caseSrs || {}; if (!s.caseSrs[kind]) s.caseSrs[kind] = { lvl: 0, due: plus(GAPS[0]), n: 1 }; }); }
export const dueCases = () => Object.entries(store.get().caseSrs || {}).filter(([, v]) => v.due <= today()).map(([k]) => k);
export function reviewed(kind, ok) {
  store.update(s => { const c = s.caseSrs[kind]; if (!c) return; c.lvl = ok ? Math.min(GAPS.length - 1, c.lvl + 1) : Math.max(0, c.lvl - 1); c.due = ok ? plus(GAPS[c.lvl]) : plus(1); c.n = (c.n || 0) + (ok ? 1 : 0); });
  return store.get().caseSrs[kind];
}
