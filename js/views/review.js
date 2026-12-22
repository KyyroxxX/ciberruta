import * as store from '../store.js';
import { $, esc, uid, toast } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { dueCards, allCards } from '../core.js';
import { schedule } from '../srs.js';
import { ask, confetti, levelProgress, addXP } from '../quiz.js';
import { build, newSeed } from '../cases.js';
import { dueCases, reviewed, NAMES, record, struggled, levelOf } from '../casesrs.js';
import { caseWidget } from '../caseui.js';

export function render(root) {
  const dc = dueCases();
  if (dc.length) return reviewCase(root, dc[0], dc.length);
  const pool = allCards();
  let queue = dueCards().sort(() => Math.random() - .5).slice(0, 20), i = 0, done = 0, right = 0, combo = 0, best = 0, xp0 = store.get().xp || 0;
  const draw = () => {
    if (!queue.length || i >= queue.length) {
      const gained = (store.get().xp || 0) - xp0, acc = done ? Math.round(right / done * 100) : 0, lp = levelProgress(store.get().xp);
      if (done) confetti(acc >= 70 ? 90 : 30);
      root.innerHTML = pageH('Repaso', 'Recordar con esfuerzo es lo que hace que se quede.') + (done ? `<div class="card sum"><div class="sum-ic">${icon('check', 30)}</div><h2>Sesión completada</h2>
        <div class="sum-grid"><div><b>${done}</b><span>tarjetas</span></div><div><b>${acc}%</b><span>aciertos</span></div><div><b>${best}</b><span>mejor racha</span></div><div><b>+${gained}</b><span>XP</span></div></div>
        <div class="xp-bar"><div class="row xs"><b>Nivel ${lp.level}</b><span class="sp"></span><span class="faint">${lp.next} XP para el siguiente</span></div><div class="bar"><i style="width:${lp.pct}%"></i></div></div>
        <p class="muted sm" style="margin-top:14px">Las tarjetas reaparecen justo antes de que las olvides. Vuelve mañana.</p><a class="btn primary lg" href="#/">Volver a Hoy</a></div>`
        : `<div class="card empty">${icon('check', 28)}<h2 style="margin:10px 0 6px">Nada pendiente por hoy</h2><p>${allCards().length ? 'Vuelve mañana: las tarjetas reaparecen justo antes de que las olvides. Las del paso que acabas de hacer entran mañana.' : 'Las tarjetas se crean al completar los pasos de tu ruta.'}</p><a class="btn primary" href="#/">Volver a Hoy</a></div>`) + addForm();
      bindAdd(); return;
    }
    const c = queue[i], pct = Math.round(i / queue.length * 100);
    root.innerHTML = pageH('Repaso', 'Primero intenta recordar; luego comprueba.') + `
    <div class="hud"><div class="bar"><i style="width:${pct}%"></i></div><div class="row xs" style="margin-top:8px"><span class="faint">${i + 1} de ${queue.length}</span><span class="sp"></span>
      ${combo >= 2 ? `<span class="pill combo">${icon('flame', 13)} Racha ×${combo}</span>` : ''}<span class="pill">${icon('spark', 13)} ${(store.get().xp || 0) - xp0} XP</span></div></div>
    <div id="qbox"></div>`;
    ask($('#qbox', root), c, {
      pool, cont: i + 1 >= queue.length ? 'Terminar' : 'Siguiente',
      onDone: ({ q, ok }) => {
        store.update(s => { s.cards[c.id] = schedule(s.cards[c.id], q); }); store.markToday();
        if (q === 0) queue.push(c);
        done++; if (ok) { right++; combo++; best = Math.max(best, combo); } else combo = 0; i++; draw();
      }
    });
  };  const addForm = () => `<div class="card" style="margin-top:24px"><h3>Añade tu propia tarjeta</h3><label class="f" for="nq">Pregunta</label><input type="text" id="nq"><label class="f" for="na">Respuesta</label><input type="text" id="na"><div style="margin-top:14px"><button class="btn" id="addc">${icon('plus', 16)} Añadir</button></div></div>`;
  const bindAdd = () => $('#addc', root)?.addEventListener('click', () => {
    const q = $('#nq', root).value.trim(), a = $('#na', root).value.trim(); if (!q || !a) return toast('Escribe pregunta y respuesta');
    store.update(s => s.userCards.push({ id: 'u' + uid(), q, a })); toast('Tarjeta añadida'); queue = dueCards(); i = 0; draw();
  });
  draw();
}

/* Un caso que ya resolviste vuelve con datos nuevos */
function reviewCase(root, kind, pending) {
  const c = build(kind, newSeed(), levelOf(kind));
  root.innerHTML = pageH('Repaso', 'Antes de las tarjetas: un caso que ya resolviste, con datos nuevos.') + `<div class="row xs" style="margin-bottom:12px"><span class="pill">${esc(NAMES[kind] || kind)}</span><span class="faint">${pending > 1 ? pending + ' casos pendientes' : '1 caso pendiente'}</span></div><div id="rc"></div>`;
  caseWidget($('#rc', root), c, { eyebrow: 'Caso de repaso',
    onSolved: clean => { record(kind, clean); const r = reviewed(kind, true); addXP(15); confetti(30); store.markToday(); toast(`Resuelto · vuelve el ${r.due.split('-').reverse().join('/')}`); render(root); },
    actions: '<button class="btn ghost sm" id="later">No me sale: mañana</button>' });
  $('#later', root).addEventListener('click', () => { struggled(kind); reviewed(kind, false); toast('Te lo vuelvo a poner mañana'); render(root); });
}
