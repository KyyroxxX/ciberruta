/* Lógica de la guía: recursos por módulo y en qué punto estás de la hoja de ruta de certificaciones */
import * as store from './store.js';
import { esc } from './util.js';
import { icon } from './icons.js';
import { MODULE_GUIDE, CERT_PATH } from '../data/guide.js';
import { modById } from '../data/course.js';
import { ownsCert, certExtras, routeModules } from './curriculum.js';
import { CERT_SES } from '../data/certsess.js';
import { CERTS } from '../data/certs.js';
import { st as certState, readiness } from './certs.js';

const COST = { gratis: ['Gratis', 'ok'], parcial: ['Parte gratis', 'warn'], pago: ['De pago', ''] };
export const resourcesOf = mod => MODULE_GUIDE[mod] || [];

export function resourceRow(r) {
  const c = COST[r.cost] || ['', ''];
  return `<a class="res" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><div class="t"><b>${esc(r.t)}</b><span>${esc(r.why)}</span></div><span class="pill">${esc(r.kind)}${r.lang === 'es' ? ' · ES' : ''}</span><span class="pill ${c[1]}">${c[0]}</span>${icon('ext', 16)}</a>`;
}

/* Con el 85 % de las sesiones de un examen hechas, toca empezar simulacros */
const NEED = .85;
/* Hoja de ruta del camino elegido, con el estado de cada certificación según tu avance */
export function certPlan() {
  const s = store.get(), goal = CERT_PATH[s.profile.goal] ? s.profile.goal : 'soc';
  let open = true;
  const ord = certExtras().map(x => x.cert), pos = c => { const i = ord.indexOf(c.name); return i < 0 ? 99 : i; };
  return [...CERT_PATH[goal]].sort((a, b) => pos(a) - pos(b)).map(c => {
    /* Cuenta las sesiones que enseñan lo que pide ESE examen, no módulos enteros */
    const items = (CERT_SES[c.cert] || []).filter(id => !/^z0/.test(id) || routeModules().includes('m0')), done = items.filter(id => s.progress[id]?.done).length;
    const ratio = items.length ? done / items.length : 0, have = ownsCert(c.name);
    const ready = !have && ratio >= NEED;
    /* Si ya has hecho el diagnóstico, manda tu resultado: con «Listo» toca reservar el examen */
    const cd = c.cert && CERTS.find(x => x.id === c.cert), log = cd ? certState(cd.id) : null, rd = cd && log.log.length ? readiness(cd, log) : null;
    const exam = !have && rd && rd.key === 'listo';
    const state = have ? 'tienes' : exam ? 'examen' : ready ? 'prepara' : open ? 'siguiente' : 'luego';
    if (!have) open = false;
    return { ...c, ratio, need: NEED, done, total: items.length, have, ready: ready || exam, exam, rd, state, mods: c.after.map(m => modById[m]?.t).filter(Boolean) };
  });
}
/* La certificación en la que deberías estar pensando ahora */
export const nextCert = () => certPlan().find(c => !c.have) || null;
/* Qué hacer con ella hoy, en una frase */
export function certAdvice(c = nextCert()) {
  if (!c) return '';
  if (c.exam) return `Tu diagnóstico de ${c.name} da «Listo»: es el momento de reservar el examen.`;
  if (c.ready) return `Ya puedes preparar ${c.name}: has hecho ${c.done} de las ${c.total} sesiones que cubren su temario.` + (c.cert ? ' Haz el diagnóstico para ver cuánto te falta.' : '');
  return `Siguiente certificación: ${c.name}. Aún no toca: llevas ${c.done} de las ${c.total} sesiones que cubren su temario.`;
}
/* Resumen de la hoja de ruta para el mentor */
export const certContext = () => certPlan().map(c => `${c.name}: ${{ tienes: 'ya la tiene', examen: 'lista para examen', prepara: 'puede prepararla ya', siguiente: 'siguiente objetivo, aún no toca', luego: 'más adelante' }[c.state]}`).join('; ');
/* Avisa una sola vez cuando una certificación pasa a estar a tu alcance */
export function certNotice() {
  const c = nextCert(); if (!c || !c.ready || store.isDemo()) return null;
  const key = c.name + (c.exam ? ':examen' : ':prepara'), seen = store.get().certSeen || [];
  if (seen.includes(key)) return null;
  store.update(s => { s.certSeen = [...(s.certSeen || []), key]; });
  return certAdvice(c);
}

const LABEL = { tienes: ['La tienes', 'ok'], examen: ['Reserva el examen', 'ok'], prepara: ['Ya puedes prepararla', 'acc'], siguiente: ['Tu siguiente objetivo', 'warn'], luego: ['Más adelante', ''] };
export function certCard(c, { open = false } = {}) {
  const l = LABEL[c.state], pct = Math.round(Math.min(1, c.ratio / c.need) * 100);
  return `<details class="card certstep" ${open ? 'open' : ''}><summary><span class="t"><b>${esc(c.name)}</b><span>${esc(c.vendor)}</span></span><span class="pill ${l[1]}">${l[0]}</span></summary>
    <p style="margin:12px 0 10px">${esc(c.why)}</p>
    ${c.have ? '' : `<div class="xs faint">Sesiones que cubren su temario: ${c.done} de ${c.total}</div><div class="bar" style="margin:6px 0 14px"><i style="width:${pct}%"></i></div>`}
    <h3 style="margin:0 0 4px">Cómo prepararla</h3><ol style="margin:0;padding-left:1.2em">${c.how.map(h => `<li style="margin:5px 0">${esc(h)}</li>`).join('')}</ol>
    <div class="row" style="margin-top:14px">${c.cert ? `<a class="btn primary" href="#/certs/${c.cert}">Qué entra y si estoy listo</a>` : ''}<a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Web oficial ${icon('ext', 15)}</a><span class="xs faint">Formato y precio: compruébalos ahí.</span></div></details>`;
}
