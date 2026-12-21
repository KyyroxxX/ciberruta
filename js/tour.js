import * as store from './store.js';
import { $, esc } from './util.js';

const STEPS = [
  { t: 'Bienvenido a CiberRuta', d: 'En 1 minuto te enseño dónde está todo. Puedes salir cuando quieras y repetirlo desde la Guía.' },
  { sel: '.today', hash: '#/', t: 'Tu plan de hoy', d: 'Cada día empiezas aquí. El mentor decide qué toca: primero el repaso, luego lo siguiente de tu ruta, y al final dejar algo escrito. Si te sobra tiempo, pulsa «Quiero estudiar más hoy».' },
  { sel: '[data-h="ruta"]', side: true, t: 'Mi ruta', d: 'Todo lo que vas a estudiar, en orden, por módulos. Nunca te quedas sin contenido: hay más de lo que da tiempo a hacer.' },
  { sel: '[data-h="repaso"]', side: true, t: 'Repaso', d: 'Tarjetas con repaso espaciado. Se programan solas para que las veas justo antes de olvidarlas. Hazlo cada día.' },
  { sel: '[data-h="notas"]', side: true, t: 'Mis notas y plantillas', d: 'Tus apuntes y write-ups. Parte de una plantilla profesional (triage, informe, detección…). Solo con datos de laboratorio, nunca reales.' },
  { sel: '[data-h="entrenador"]', side: true, t: 'Entrenador', d: 'Casos inventados nuevos cada vez, como una entrevista o tu primer día. Piensas en voz alta y el mentor te evalúa.' },
  { sel: '[data-h="mercado"]', side: true, t: 'Mercado', d: 'Ofertas reales con sueldo y novedades del sector, siempre con fuente y fecha. Úsalo para ajustar tu objetivo.' },
  { sel: '#chatFab', t: 'Tu mentor, siempre a mano', d: 'Este botón abre un chat con la IA que tengas configurada (gratuita o con tu clave). Sabe en qué paso estás. Pregúntale lo que no entiendas.' },
  { sel: '[data-h="ajustes"]', side: true, t: 'Conecta tu IA', d: 'En Ajustes eliges Claude con tu clave, la IA gratuita del navegador u otra. Sin IA la app funciona igual, pero con menos ayuda.' },
  { sel: '[data-h="guia"]', side: true, t: 'Guía', d: 'Aquí tienes explicado todo con calma, preguntas frecuentes y cómo repetir este tutorial. ¡A por ello!' }
];

let idx = 0, ov = null;
export function startTour() { idx = 0; build(); show(); }
export function maybeTour() { if (!store.isDemo() && !store.get().tourDone) setTimeout(startTour, 500); }
function end(done = true) { ov?.remove(); ov = null; $('#sb')?.classList.remove('open'); if (done && !store.isDemo()) store.update(s => { s.tourDone = true; }); }
function build() {
  ov?.remove(); ov = document.createElement('div'); ov.id = 'tour';
  ov.innerHTML = '<div class="t-spot"></div><div class="t-pop" role="dialog" aria-live="polite"></div>';
  document.body.append(ov);
  addEventListener('resize', place);
}
function show() {
  const s = STEPS[idx], pop = $('.t-pop', ov);
  if (s.hash && location.hash.replace(/^#\/?/, '') !== s.hash.replace(/^#\/?/, '')) location.hash = s.hash;
  if (s.side) $('#sb')?.classList.add('open'); else $('#sb')?.classList.remove('open');
  pop.innerHTML = `<div class="xs faint" style="margin-bottom:4px">${idx + 1} de ${STEPS.length}</div><h3 style="font-size:16px;margin-bottom:6px">${esc(s.t)}</h3><p class="muted sm" style="margin:0 0 14px">${esc(s.d)}</p>
  <div class="row"><button class="btn ghost sm" id="tSkip">Saltar</button><span class="sp"></span>${idx ? '<button class="btn sm" id="tBack">Atrás</button>' : ''}<button class="btn primary sm" id="tNext">${idx === STEPS.length - 1 ? 'Terminar' : 'Siguiente'}</button></div>`;
  $('#tSkip', ov).onclick = () => end(); $('#tNext', ov).onclick = () => { if (idx === STEPS.length - 1) end(); else { idx++; show(); } };
  $('#tBack', ov)?.addEventListener('click', () => { idx--; show(); });
  setTimeout(place, 120);
}
function place() {
  if (!ov) return; const s = STEPS[idx], spot = $('.t-spot', ov), pop = $('.t-pop', ov);
  const el = s.sel ? document.querySelector(s.sel) : null;
  const vw = innerWidth, vh = innerHeight, pw = Math.min(340, vw - 24);
  pop.style.width = pw + 'px';
  if (!el || !el.offsetParent && el.getClientRects().length === 0) { spot.style.cssText = 'left:50%;top:50%;width:0;height:0'; pop.style.left = (vw - pw) / 2 + 'px'; pop.style.top = Math.max(20, vh / 2 - 110) + 'px'; return; }
  el.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  const r = el.getBoundingClientRect(), pad = 6;
  spot.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`;
  const ph = pop.offsetHeight || 190;
  let left = r.right + 16, top = r.top;
  if (left + pw > vw - 12) { left = Math.max(12, Math.min(vw - pw - 12, r.left)); top = r.bottom + 14; if (top + ph > vh - 12) top = Math.max(12, r.top - ph - 14); }
  pop.style.left = left + 'px'; pop.style.top = Math.max(12, Math.min(vh - ph - 12, top)) + 'px';
}
