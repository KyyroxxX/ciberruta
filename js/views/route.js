import { esc } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { routeModules, isDone, isStarted, nextStep, percent, spec } from '../core.js';
import { queue, hasContent, certExtras } from '../curriculum.js';
import { modById } from '../../data/course.js';
import { resourcesOf, resourceRow, nextCert } from '../guide.js';
import { INVESTIGABLE } from '../open.js';
import { capstoneDone } from './capstone.js';
import { bxfProgress, MOD_CATS } from '../community.js';
import { SITE } from '../cloud.js';
import * as store from '../store.js';
import { suggested } from '../placement.js';
import { labsOf, labFor } from '../labs.js';
import { labDone } from './labs.js';
import { needsZero } from '../profile.js';
import * as ex from '../exam.js';

/* Un módulo se supera haciendo: sesiones, investigación y al menos un laboratorio */
export const modPassed = (mid, items) => items.length > 0 && items.every(s => isDone(s.id)) && (!INVESTIGABLE.includes(mid) || capstoneDone(mid)) && (!labsOf(mid).length || labsOf(mid).some(l => labDone(l.id)));
const LV = ['', 'base', 'intermedio', 'avanzado'];

export function render(root) {
  const nxt = nextStep(), q = queue(), extra = certExtras();
  const row = s => { const done = isDone(s.id), now = nxt && nxt.id === s.id; return `<a class="item" href="#/paso/${s.id}"><span class="dot ${done ? 'done' : now ? 'now' : ''}">${done ? icon('check', 12) : ''}</span><span class="t"><b>${esc(s.t)}</b><span>${esc(modById[s.mod].t)} · ${s.min} min${isStarted(s.id) && !done ? ' · en curso' : ''}</span></span>${icon('arrow', 15)}</a>`; };
  const nc = nextCert();
  root.innerHTML = pageH('Tu ruta', esc(spec().blurb), spec().t) + `
  <div class="card flat row" style="margin-bottom:8px"><div style="flex:1"><b>${percent()}% completado</b> <span class="muted sm">· ${q.filter(x => isDone(x.id)).length} de ${q.length} sesiones</span><div class="bar" style="margin-top:8px"><i style="width:${percent()}%"></i></div></div>${nxt ? `<a class="btn primary" href="#/paso/${nxt.id}">Seguir: ${esc(nxt.t.length > 28 ? nxt.t.slice(0, 27) + '…' : nxt.t)} ${icon('arrow', 16)}</a>` : ''}</div>
  ${nc ? `<a class="card flat row" href="#/certs" style="margin-bottom:8px;color:inherit;text-decoration:none"><div style="flex:1"><span class="xs faint">${nc.ready ? 'Ya puedes preparar' : 'Tu siguiente certificación'}</span><div><b>${esc(nc.name)}</b></div></div><span class="pill ${nc.ready ? 'acc' : ''}">${nc.ready ? 'Lista para preparar' : Math.round(Math.min(1, nc.ratio / nc.need) * 100) + ' % del camino'}</span>${icon('arrow', 15)}</a>` : ''}
  ${suggested().length ? `<a class="card flat row" href="#/nivel" style="margin-bottom:8px;color:inherit;text-decoration:none"><div style="flex:1"><span class="xs faint">No empieces de cero</span><div><b>Demuestra lo que ya sabes y sáltatelo</b></div><div class="muted sm">Por tu perfil, probablemente dominas ${suggested().length} módulo${suggested().length > 1 ? 's' : ''} de esta ruta.</div></div><span class="btn sm">Prueba de nivel</span></a>` : `<div class="xs faint" style="margin:0 0 8px">¿Ya sabes parte? <a href="#/nivel">Haz la prueba de nivel</a> · <a href="#/carrera">Tu carrera y tus horas</a></div>`}
  ${routeModules().map(mid => {
    const m = modById[mid], all = q.filter(x => x.mod === mid), items = all.filter(x => !x.forCert), pre = all.length - items.length, d = items.filter(s => isDone(s.id)).length;
    return `<div class="mod-h"><h2>${esc(m.t)}</h2><span class="pill ${modPassed(mid, all) ? 'ok' : ''}">${modPassed(mid, all) ? 'Superado' : `${d}/${items.length}${d === items.length ? ' · falta la práctica' : ''}`}</span><span class="sp"></span><span class="xs faint">${esc(m.desc)}</span></div>
    ${pre ? `<p class="xs faint" style="margin:0 0 8px">${pre} ${pre > 1 ? 'sesiones' : 'sesión'} de este módulo ${pre > 1 ? 'van' : 'va'} antes en tu ruta: ${pre > 1 ? 'entran' : 'entra'} en una certificación anterior.</p>` : ''}<div class="list">${items.map(s => {
      const done = isDone(s.id), now = nxt && nxt.id === s.id;
      const meta = store.get().progress[s.id]?.placed ? 'Convalidado en la prueba de nivel' : s.known ? 'Ya lo dominas según tu perfil · sáltalo o hazlo de repaso' : s.kind === 'paso' ? 'Paso guiado' : `Tema${LV[s.lv] || ''}${hasContent(s.id) ? ' · sesión lista' : ''}`;
      return `<a class="item" href="#/paso/${s.id}"><span class="dot ${done ? 'done' : now ? 'now' : ''}">${done ? icon('check', 12) : ''}</span><span class="t"><b>${esc(s.t)}</b><span>${meta} · ${s.min} min${isStarted(s.id) && !done ? ' · en curso' : ''}</span></span>${icon('arrow', 15)}</a>` + labFor(s.id).map(l => `<a class="item" href="#/labs/${l.id}"><span class="dot ${labDone(l.id) ? 'done' : ''}">${labDone(l.id) ? icon('check', 12) : ''}</span><span class="t"><b>Laboratorio: ${esc(l.t)}</b><span>De la sesión anterior · lo haces en tu equipo y la app lo comprueba · ${l.min} min</span></span>${icon('arrow', 15)}</a>`).join('');
    }).join('')}${MOD_CATS[mid] ? `<a class="item" href="${SITE}ctf.html" target="_blank" rel="noopener"><span class="dot"></span><span class="t"><b>Retos en Breaker x Fixer</b><span data-bxf="${mid}">${MOD_CATS[mid].join(' · ')}</span></span>${icon('ext', 15)}</a>` : ''}${INVESTIGABLE.includes(mid) ? `<a class="item" href="#/investigacion/${mid}"><span class="dot ${capstoneDone(mid) ? 'done' : ''}">${capstoneDone(mid) ? icon('check', 12) : ''}</span><span class="t"><b>Investigación final</b><span>Varias fuentes, sin preguntas guía, y un informe · unos 60 min</span></span>${icon('arrow', 15)}</a>` : ''}</div>${resourcesOf(mid).length ? `<details class="more" style="margin-top:10px"><summary>Dónde aprenderlo a fondo (${resourcesOf(mid).length})</summary>${resourcesOf(mid).map(resourceRow).join('')}</details>` : ''}${extra.filter(x => x.at === mid && x.items.length).map(x => { const d = x.items.filter(i => isDone(i.id)).length; return `<div class="mod-h"><h2>Lo que falta para ${esc(x.cert)}</h2><span class="pill ${d === x.items.length ? 'ok' : ''}">${d}/${x.items.length}</span><span class="sp"></span><span class="xs faint">Lo que entra en el examen y aún no ha salido</span></div><div class="list">${x.items.map(row).join('')}</div>`; }).join('')}`;
  }).join('')}
  <a class="card flat row" href="#/examen" style="margin-top:22px;color:inherit;text-decoration:none"><div style="flex:1"><span class="xs faint">El final de la ruta</span><div><b>Examen final</b> ${ex.passed(ex.goalOf()) ? '<span class="pill ok">Superado</span>' : ex.running() ? '<span class="pill warn">En marcha</span>' : ''}</div><div class="muted sm">Tres horas, casos a nivel experto y una investigación abierta. Sin pistas.</div></div>${icon('arrow', 15)}</a>
  <p class="xs faint" style="margin-top:14px">${needsZero() ? 'Tu ruta incluye el módulo de informática desde cero. <a href="#" id="zero" data-v="0">Quitarlo</a>' : '¿Nunca has usado una terminal o no sabes qué es una IP? <a href="#" id="zero" data-v="1">Añade el módulo de informática desde cero</a>'}</p>`;
  root.querySelector('#zero').addEventListener('click', e => { e.preventDefault(); const on = e.target.dataset.v === '1'; store.update(s => { s.profile.zero = on; }); render(root); window.scrollTo(0, 0); });
  /* Recuento de retos por módulo, cuando llega */
  bxfProgress().then(b => root.querySelectorAll('[data-bxf]').forEach(el => { el.textContent = (MOD_CATS[el.dataset.bxf] || []).filter(c => b.by[c]).map(c => `${c} ${b.logged ? b.by[c].solved + '/' : ''}${b.by[c].total}`).join(' · ') + (b.logged ? '' : ' · entra con tu cuenta para ver los tuyos'); })).catch(() => {});
}
