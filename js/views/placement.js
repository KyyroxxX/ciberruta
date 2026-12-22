/* Prueba de nivel: lista de módulos de tu ruta y examen práctico de cada uno */
import * as store from '../store.js';
import { $, esc, toast, today } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { ask, confetti } from '../quiz.js';
import { modById } from '../../data/course.js';
import { build, newSeed, kindsOf } from '../cases.js';
import { caseWidget } from '../caseui.js';
import * as pl from '../placement.js';

const LV = ['Nada', 'Básico', 'Medio', 'Avanzado'];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function render(root, args = []) { return args[0] && modById[args[0]] ? test(root, args[0]) : list(root); }

function stPill(o) {
  const s = o.st;
  if (s?.pass) return `<span class="pill ok">Demostrado · ${s.score} %</span>`;
  if (s?.level === 'partial') return `<span class="pill">Base demostrada · ${s.score} %</span>`;
  if (s?.level === 'declared') return '<span class="pill">Base marcada por ti · sin verificar</span>';
  if (s?.level === 'fail') return `<span class="pill">No superada · ${s.score} %</span>`;
  return o.done === o.total ? '<span class="pill ok">Completado</span>' : '';
}
function list(root) {
  const ov = pl.overview(), sug = new Set(pl.suggested());
  root.innerHTML = pageH('Prueba de nivel', 'Si ya dominas un módulo, demuéstralo en 15 minutos y la ruta se lo salta. Así solo estudias lo que te falta.', 'Para quien no empieza de cero') + `
  <div class="callout sm" style="margin-bottom:14px">${icon('target', 15)} <b>Cómo funciona.</b> ${pl.N_Q} preguntas y, si el módulo lo tiene, un caso práctico con datos nuevos cada vez. Con ${Math.round(pl.PASS * 100)} % y el caso resuelto se dan por hechos los pasos guiados y los temas base e intermedios; los avanzados siguen en tu ruta. Un intento al día por módulo.</div>
  <div class="list">${ov.map(o => {
    const can = o.can, tried = pl.triedToday(o.mod), left = o.total - o.done;
    const btn = o.st?.pass ? '' : !left ? '' : tried ? '<span class="xs faint">Vuelve a intentarlo mañana</span>' : can ? `<a class="btn ${sug.has(o.mod) ? 'primary' : ''} sm" href="#/nivel/${o.mod}">Demostrar</a>` : (o.st?.level === 'declared' || o.mod === 'm7' ? '' : `<button class="btn sm" data-dec="${o.mod}">Ya sé la base</button>`);
    return `<div class="item" style="cursor:default"><span class="dot ${o.st?.pass || !left ? 'done' : ''}">${o.st?.pass || !left ? icon('check', 12) : ''}</span>
      <span class="t"><b>${esc(o.t)}</b><span>${o.level !== null ? 'Tu nivel declarado: ' + LV[o.level] + ' · ' : ''}${o.done}/${o.total} sesiones${o.placed ? ` · ${o.placed} convalidadas` : ''}${sug.has(o.mod) ? ' · <b>probablemente ya lo dominas</b>' : ''}${!can && left ? (o.mod === 'm7' ? ' · es un proyecto: se hace, no se convalida' : ' · sin prueba automática todavía') : ''}</span></span>
      <span class="row" style="gap:8px;flex-wrap:wrap;justify-content:flex-end">${stPill(o)}${btn}${o.placed ? `<button class="btn ghost sm" data-undo="${o.mod}">Deshacer</button>` : ''}</span></div>`;
  }).join('')}</div>
  <p class="xs faint" style="margin-top:14px">Lo convalidado no entra en tu repaso diario. Si un día notas que te falla, pulsa «Deshacer» y vuelve a aparecer en tu ruta.</p>`;
  root.querySelectorAll('[data-undo]').forEach(b => b.addEventListener('click', () => { if (!confirm('Las sesiones convalidadas de este módulo volverán a tu ruta. ¿Seguir?')) return; pl.undo(b.dataset.undo); toast('Hecho: el módulo vuelve a tu ruta'); list(root); }));
  root.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => { if (!confirm('Se marcarán como sabidos solo los temas base de este módulo, y constará que no está verificado. ¿Seguir?')) return; const n = pl.declare(b.dataset.dec); toast(`${n} temas base marcados`); list(root); }));
}

function test(root, mod) {
  const m = modById[mod];
  if (store.isDemo()) { root.innerHTML = pageH('Prueba de nivel', 'En modo demo no se guardan resultados.') + '<a class="btn" href="#/nivel">Volver</a>'; return; }
  if (pl.status(mod)?.pass || pl.triedToday(mod) || !pl.canTest(mod)) { location.hash = '#/nivel'; return; }
  const pool = pl.allPool(), qs = shuffle(pl.poolOf(mod)).slice(0, pl.N_Q), kinds = kindsOf(mod), kind = kinds.length ? kinds[Math.floor(Math.random() * kinds.length)] : null;
  let i = 0, right = 0, started = false;
  root.innerHTML = pageH(m.t, `${qs.length} preguntas${kind ? ' y un caso práctico' : ''}. Sin apuntes: es para saber dónde estás de verdad.`, 'Prueba de nivel') + '<div class="bar" style="margin-bottom:16px"><i id="pb" style="width:0%"></i></div><div class="card" id="box"></div>';
  const box = $('#box', root), total = qs.length + (kind ? 1 : 0), prog = n => { $('#pb', root).style.width = Math.round(100 * n / total) + '%'; };
  const finish = caseOk => {
    const score = qs.length ? right / qs.length : 1, r = pl.apply(mod, score, kind ? caseOk : true); prog(total);
    const pct = Math.round(score * 100);
    if (r.level === 'pass') { confetti(); box.innerHTML = `<h2>Demostrado: ${pct} %${kind ? ' y caso resuelto' : ''}</h2><p class="muted">Se dan por hechas ${r.n} sesiones de «${esc(m.t)}». En tu ruta quedan solo los temas avanzados de este módulo.</p><div class="row" style="margin-top:14px"><a class="btn primary" href="#/nivel">Siguiente módulo</a><a class="btn" href="#/carrera">Ver mi plan de carrera</a></div>`; }
    else if (r.level === 'partial') box.innerHTML = `<h2>Tienes la base: ${pct} %${kind && !caseOk ? ', caso sin resolver' : ''}</h2><p class="muted">Se dan por sabidos ${r.n} temas base. Los pasos guiados y los temas intermedios siguen en tu ruta: es justo donde están tus huecos. Puedes repetir la prueba mañana.</p><div class="row" style="margin-top:14px"><a class="btn primary" href="#/ruta">Ir a mi ruta</a><a class="btn" href="#/nivel">Otro módulo</a></div>`;
    else box.innerHTML = `<h2>Todavía no: ${pct} %</h2><p class="muted">Este módulo te conviene hacerlo entero. No es tiempo perdido: es donde más vas a mejorar. Puedes repetir la prueba mañana.</p><div class="row" style="margin-top:14px"><a class="btn primary" href="#/ruta">Ir a mi ruta</a><a class="btn" href="#/nivel">Otro módulo</a></div>`;
  };
  const doCase = () => {
    const c = build(kind, newSeed(), 2);
    box.innerHTML = '<div id="cw"></div><div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn ghost" id="giveup">No sé resolverlo: terminar</button></div>';
    caseWidget($('#cw', box), c, { eyebrow: 'Caso práctico de la prueba', onSolved: () => finish(true) });
    $('#giveup', box).addEventListener('click', () => finish(false));
  };
  const next = () => {
    prog(i);
    if (i >= qs.length) return kind ? doCase() : finish(true);
    ask(box, qs[i], { pool, mode: 'choice', cont: 'Siguiente', onDone: ({ ok }) => { if (ok) right++; i++; next(); } });
  };
  box.innerHTML = `<h2>Antes de empezar</h2><p class="muted">Al empezar gastas el intento de hoy para este módulo. Si aciertas ${Math.round(pl.PASS * 100)} %${kind ? ' y resuelves el caso' : ''}, la ruta se salta lo que ya sabes.</p><div class="row" style="margin-top:14px"><button class="btn primary" id="go">Empezar</button><a class="btn ghost" href="#/nivel">Ahora no</a></div>`;
  $('#go', box).addEventListener('click', () => { if (started) return; started = true; store.update(s => { s.placed = s.placed || {}; s.placed[mod] = { date: today(), score: 0, pass: false, level: 'fail' }; }); next(); });
}
