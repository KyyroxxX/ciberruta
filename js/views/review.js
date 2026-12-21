import * as store from '../store.js';
import { $, esc, uid, toast } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { dueCards, allCards } from '../core.js';
import { schedule } from '../srs.js';

export function render(root) {
  let queue = dueCards().sort(() => Math.random() - .5).slice(0, 20), i = 0, shown = false, done = 0;
  const draw = () => {
    if (!queue.length || i >= queue.length) {
      root.innerHTML = pageH('Repaso', 'Recordar con esfuerzo es lo que hace que se quede.') + `<div class="card empty">${icon('check', 28)}<h2 style="margin:10px 0 6px">${done ? `Has repasado ${done} tarjetas` : 'Nada pendiente por hoy'}</h2><p>${allCards().length ? 'Vuelve mañana: las tarjetas reaparecen justo antes de que las olvides.' : 'Las tarjetas se crean al empezar los pasos de tu ruta.'}</p><a class="btn primary" href="#/">Volver a Hoy</a></div>${addForm()}`;
      bindAdd(); return;
    }
    const c = queue[i];
    root.innerHTML = pageH('Repaso', `${i + 1} de ${queue.length}`) + `
    <div class="flash" id="fl"><div>${shown ? `<div class="xs faint" style="margin-bottom:10px">${esc(c.q)}</div>${esc(c.a)}` : esc(c.q)}${shown ? '' : '<div class="xs faint" style="margin-top:14px">Piensa tu respuesta y pulsa para ver la solución</div>'}</div></div>
    ${shown ? `<div class="rate">
      <button class="btn" data-q="0">Otra vez<small>hoy</small></button><button class="btn" data-q="1">Difícil<small>pronto</small></button>
      <button class="btn" data-q="2">Bien<small>más adelante</small></button><button class="btn" data-q="3">Fácil<small>mucho después</small></button></div>` : `<div class="row" style="margin-top:14px"><button class="btn primary" id="show" style="width:100%">Mostrar respuesta</button></div>`}
    <div class="xs faint center" style="margin-top:12px">Origen: ${esc(c.from)}</div>`;
    const reveal = () => { shown = true; draw(); };
    $('#fl', root).addEventListener('click', () => { if (!shown) reveal(); });
    $('#show', root)?.addEventListener('click', reveal);
    root.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => {
      store.update(s => { s.cards[c.id] = schedule(s.cards[c.id], +b.dataset.q); }); store.markToday();
      if (+b.dataset.q === 0) queue.push(c); done++; i++; shown = false; draw();
    }));
  };
  const addForm = () => `<div class="card" style="margin-top:24px"><h3>Añade tu propia tarjeta</h3><label class="f" for="nq">Pregunta</label><input type="text" id="nq"><label class="f" for="na">Respuesta</label><input type="text" id="na"><div style="margin-top:14px"><button class="btn" id="addc">${icon('plus', 16)} Añadir</button></div></div>`;
  const bindAdd = () => $('#addc', root)?.addEventListener('click', () => {
    const q = $('#nq', root).value.trim(), a = $('#na', root).value.trim(); if (!q || !a) return toast('Escribe pregunta y respuesta');
    store.update(s => s.userCards.push({ id: 'u' + uid(), q, a })); toast('Tarjeta añadida'); queue = dueCards(); i = 0; draw();
  });
  draw();
}
