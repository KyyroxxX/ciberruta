/* Detalles que hacen la app agradable: sonidos de interfaz y pequeñas animaciones.
   Todo respeta «reducir movimiento» del sistema y el interruptor de sonidos de Ajustes. */
import { play } from './sound.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Los números grandes cuentan hasta su valor al aparecer */
function countUp(el) {
  const m = el.textContent.trim().match(/^(\d{1,6})([,.]\d)?(\s?[%h])?$/); if (!m || el.children.length || el.dataset.cu) return;
  el.dataset.cu = 1; const end = parseFloat((m[1] + (m[2] || '')).replace(',', '.')), dec = m[2] ? 1 : 0, suf = m[3] || '', sep = m[2] ? m[2][0] : ',';
  if (!end) return; const t0 = performance.now(), dur = Math.min(900, 350 + end * 12);
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = end * e; el.textContent = (dec ? v.toFixed(1).replace('.', sep) : Math.round(v)) + suf; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
/* Al entrar en una pantalla: aparición escalonada, barras que crecen y números que cuentan */
export function enter(view) {
  if (!view || calm()) return;
  view.classList.remove('fx-in'); void view.offsetWidth; view.classList.add('fx-in');
  view.querySelectorAll('.kpi .big, .card .big').forEach(countUp);
}
export function init() {
  /* Sonidos de interfaz: discretos y solo en acciones, nunca al pasar el ratón */
  document.addEventListener('click', e => {
    const t = e.target.closest('a,button,input,summary,select'); if (!t) return;
    if (t.matches('.qz-opt, #qzNext, #qzCheck, [data-go], [data-q]')) return; /* ya suenan por su cuenta */
    if (t.matches('.nav-item')) play('nav');
    else if (t.matches('input[type=checkbox], input[type=radio]')) play(t.checked ? 'check' : 'tick');
    else if (t.matches('.btn.primary, .task, a.item, a.card')) play('tap');
    else if (t.matches('.btn, summary, .seg button')) play('tick');
  }, true);
  /* Lo que se completa mientras miras (un punto que pasa a hecho) hace un pequeño salto */
  if (calm() || !window.MutationObserver) return;
  new MutationObserver(ms => ms.forEach(m => { if (m.type === 'attributes' && m.target.classList?.contains('done') && !String(m.oldValue || '').includes('done')) { m.target.classList.add('fx-pop'); setTimeout(() => m.target.classList.remove('fx-pop'), 500); } }))
    .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
}
