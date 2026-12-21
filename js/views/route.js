import { esc } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { routeModules, isDone, isStarted, nextStep, percent, spec } from '../core.js';
import { queue, hasContent } from '../curriculum.js';
import { modById } from '../../data/course.js';

const LV = ['', 'base', 'intermedio', 'avanzado'];

export function render(root) {
  const nxt = nextStep(), q = queue();
  root.innerHTML = pageH('Tu ruta', `${esc(spec().blurb)} Hay más sesiones de las que puedes hacer en un día: el mentor siempre tiene lo siguiente preparado.`, spec().t) + `
  <div class="card flat row" style="margin-bottom:8px"><div style="flex:1"><b>${percent()}% completado</b> <span class="muted sm">· ${q.filter(x => isDone(x.id)).length} de ${q.length} sesiones</span><div class="bar" style="margin-top:8px"><i style="width:${percent()}%"></i></div></div>${nxt ? `<a class="btn primary" href="#/paso/${nxt.id}">Seguir: ${esc(nxt.t.length > 28 ? nxt.t.slice(0, 27) + '…' : nxt.t)} ${icon('arrow', 16)}</a>` : ''}</div>
  ${routeModules().map(mid => {
    const m = modById[mid], items = q.filter(x => x.mod === mid), d = items.filter(s => isDone(s.id)).length;
    return `<div class="mod-h"><h2>${esc(m.t)}</h2><span class="pill ${d === items.length ? 'ok' : ''}">${d}/${items.length}</span><span class="sp"></span><span class="xs faint">${esc(m.desc)}</span></div>
    <div class="list">${items.map(s => {
      const done = isDone(s.id), now = nxt && nxt.id === s.id;
      const meta = s.known ? 'Ya lo dominas según tu perfil · sáltalo o hazlo de repaso' : s.kind === 'paso' ? 'Paso guiado' : `Tema${LV[s.lv] || ''}${hasContent(s.id) ? ' · sesión lista' : ''}`;
      return `<a class="item" href="#/paso/${s.id}"><span class="dot ${done ? 'done' : now ? 'now' : ''}">${done ? icon('check', 12) : ''}</span><span class="t"><b>${esc(s.t)}</b><span>${meta} · ${s.min} min${isStarted(s.id) && !done ? ' · en curso' : ''}</span></span>${icon('arrow', 15)}</a>`;
    }).join('')}</div>`;
  }).join('')}`;
}
