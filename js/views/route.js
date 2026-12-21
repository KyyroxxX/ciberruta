import * as store from '../store.js';
import { esc } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { routeModules, isDone, isStarted, nextStep, percent, spec } from '../core.js';
import { modById, stepsOf } from '../../data/course.js';

export function render(root) {
  const nxt = nextStep();
  root.innerHTML = pageH('Tu ruta', `${esc(spec().blurb)} Cada paso termina con algo que has hecho tú, no solo leído.`, spec().t) + `
  <div class="card flat row" style="margin-bottom:8px"><div style="flex:1"><b>${percent()}% completado</b><div class="bar" style="margin-top:8px"><i style="width:${percent()}%"></i></div></div>${nxt ? `<a class="btn primary" href="#/paso/${nxt.id}">Seguir: ${esc(nxt.t.length > 28 ? nxt.t.slice(0, 27) + '…' : nxt.t)} ${icon('arrow', 16)}</a>` : ''}</div>
  ${routeModules().map(mid => {
    const m = modById[mid], steps = stepsOf(mid), d = steps.filter(s => isDone(s.id)).length;
    return `<div class="mod-h"><h2>${esc(m.t)}</h2><span class="pill ${d === steps.length ? 'ok' : ''}">${d}/${steps.length}</span><span class="sp"></span><span class="xs faint">${esc(m.desc)}</span></div>
    <div class="list">${steps.map(s => {
      const done = isDone(s.id), now = nxt && nxt.id === s.id;
      return `<a class="item" href="#/paso/${s.id}"><span class="dot ${done ? 'done' : now ? 'now' : ''}">${done ? icon('check', 12) : ''}</span><span class="t"><b>${esc(s.t)}</b><span>${esc(s.kind)} · ${s.min} min${isStarted(s.id) && !done ? ' · en curso' : ''}${s.portfolio ? ' · para tu portfolio' : ''}</span></span>${icon('arrow', 15)}</a>`;
    }).join('')}</div>`;
  }).join('')}`;
}
