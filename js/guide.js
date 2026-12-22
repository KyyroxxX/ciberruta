/* Lógica de la guía: recursos por módulo y en qué punto estás de la hoja de ruta de certificaciones */
import * as store from './store.js';
import { esc } from './util.js';
import { icon } from './icons.js';
import { MODULE_GUIDE, CERT_PATH } from '../data/guide.js';
import { modById } from '../data/course.js';
import { queue } from './curriculum.js';
import { CERTS } from '../data/certs.js';
import { st as certState, readiness } from './certs.js';

const COST = { gratis: ['Gratis', 'ok'], parcial: ['Parte gratis', 'warn'], pago: ['De pago', ''] };
export const resourcesOf = mod => MODULE_GUIDE[mod] || [];

export function resourceRow(r) {
  const c = COST[r.cost] || ['', ''];
  return `<a class="res" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><div class="t"><b>${esc(r.t)}</b><span>${esc(r.why)}</span></div><span class="pill">${esc(r.kind)}${r.lang === 'es' ? ' · ES' : ''}</span><span class="pill ${c[1]}">${c[0]}</span>${icon('ext', 16)}</a>`;
}

/* Hoja de ruta del camino elegido, con el estado de cada certificación según tu avance */
export function certPlan() {
  const s = store.get(), goal = CERT_PATH[s.profile.goal] ? s.profile.goal : 'soc', q = queue();
  const mine = [...(s.profile.q?.certs || []), s.profile.q?.certsOtras || ''].join(' ').toLowerCase();
  const key = c => c.name.toLowerCase().replace(/^(comptia|aws|microsoft|giac) /, '').split(' ')[0];
  let open = true;
  return CERT_PATH[goal].map(c => {
    const items = q.filter(x => c.after.includes(x.mod)), done = items.filter(x => s.progress[x.id]?.done).length;
    const ratio = items.length ? done / items.length : 0, have = !!mine && mine.includes(key(c));
    const ready = !have && ratio >= c.pct;
    /* Si ya has hecho el diagnóstico, manda tu resultado: con «Listo» toca reservar el examen */
    const cd = c.cert && CERTS.find(x => x.id === c.cert), log = cd ? certState(cd.id) : null, rd = cd && log.log.length ? readiness(cd, log) : null;
    const exam = !have && rd && rd.key === 'listo';
    const state = have ? 'tienes' : exam ? 'examen' : ready ? 'prepara' : open ? 'siguiente' : 'luego';
    if (!have) open = false;
    return { ...c, ratio, need: c.pct, have, ready: ready || exam, exam, rd, state, mods: c.after.map(m => modById[m]?.t).filter(Boolean) };
  });
}
/* La certificación en la que deberías estar pensando ahora */
export const nextCert = () => certPlan().find(c => !c.have) || null;
/* Qué hacer con ella hoy, en una frase */
export function certAdvice(c = nextCert()) {
  if (!c) return '';
  if (c.exam) return `Tu diagnóstico de ${c.name} da «Listo»: es el momento de reservar el examen.`;
  if (c.ready) return `Ya puedes preparar ${c.name}: has avanzado lo suficiente en ${c.mods.join(' y ')}.` + (c.cert ? ' Haz el diagnóstico para ver cuánto te falta.' : '');
  return `Siguiente certificación: ${c.name}. Aún no toca: llevas el ${Math.round(Math.min(1, c.ratio / c.need) * 100)} % de lo que conviene tener antes (${c.mods.join(', ')}).`;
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
    ${c.have ? '' : `<div class="xs faint">Antes conviene avanzar en: ${esc(c.mods.join(' · '))}</div><div class="bar" style="margin:6px 0 14px"><i style="width:${pct}%"></i></div>`}
    <h3 style="margin:0 0 4px">Cómo prepararla</h3><ol style="margin:0;padding-left:1.2em">${c.how.map(h => `<li style="margin:5px 0">${esc(h)}</li>`).join('')}</ol>
    <div class="row" style="margin-top:14px">${c.cert ? `<a class="btn primary" href="#/certs/${c.cert}">Ver si estoy listo</a>` : ''}<a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Web oficial ${icon('ext', 15)}</a><span class="xs faint">Formato y precio: compruébalos ahí.</span></div></details>`;
}
