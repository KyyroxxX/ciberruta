/* Pantallas del examen final: presentación, examen con reloj y resultado */
import * as store from '../store.js';
import { $, $$, esc, today, toast, uid, fmtDate } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { SPECIALTIES } from '../../data/specialties.js';
import { modById } from '../../data/course.js';
import { build } from '../cases.js';
import { NAMES } from '../casesrs.js';
import { investigation } from '../open.js';
import { openWidget, filesHTML, bindFiles, solutionHTML } from '../openui.js';
import * as ex from '../exam.js';
import { percent } from '../core.js';
import { addXP, confetti } from '../quiz.js';

const E = ex.EXAM;
export function render(root) { return ex.running() ? take(root) : home(root); }

function home(root) {
  const goal = ex.goalOf(), sp = SPECIALTIES[goal], h = ex.history(goal), last = h[h.length - 1], wait = ex.nextDate(goal), p = percent();
  root.innerHTML = pageH('Examen final', 'La prueba de que puedes con esta ruta sin ayuda. Lo que ves aquí no se aprueba de memoria.', sp.t) + `
  <div class="card"><div class="row" style="gap:22px;flex-wrap:wrap"><div><b>${E.mins / 60} horas</b><div class="xs faint">seguidas, aunque cierres la página</div></div><div><b>${E.q} preguntas</b><div class="xs faint">20 % de la nota</div></div><div><b>${E.cases} casos expertos</b><div class="xs faint">40 % de la nota</div></div><div><b>1 investigación abierta</b><div class="xs faint">40 % de la nota</div></div></div>
    <p class="muted sm" style="margin:14px 0 0">Apruebas con ${E.pass} sobre 100 y al menos ${E.part} en cada parte. No hay pistas y no sabrás qué está bien hasta entregar. Puedes usar tus herramientas, tus notas y la documentación, como en el trabajo; sin que nadie ni ninguna IA lo resuelva por ti. Si suspendes, puedes repetir a los ${E.wait} días.</p>
    ${ex.passed(goal) ? '<p style="margin:12px 0 0"><span class="pill ok">Ruta superada</span></p>' : ''}${p < 70 ? `<div class="callout sm" style="margin-top:14px">Llevas el ${p} % de la ruta. Puedes presentarte igual, pero está pensado para el final.</div>` : ''}
    <div class="row" style="margin-top:16px">${store.isDemo() ? '<span class="muted sm">En modo demo no se puede hacer el examen.</span>' : wait ? `<span class="pill warn">Podrás repetirlo el ${fmtDate(wait)}</span>` : `<button class="btn primary lg" id="go">${icon('target', 18)} ${ex.passed(goal) ? 'Volver a examinarme' : 'Empezar el examen'}</button>`}</div></div>
  ${last ? result(last) : ''}
  ${h.length > 1 ? `<div class="mod-h"><h2>Intentos anteriores</h2></div><div class="list">${h.slice(0, -1).reverse().map(x => `<div class="item" style="cursor:default"><span class="dot ${x.pass ? 'done' : ''}">${x.pass ? icon('check', 12) : ''}</span><span class="t"><b>${x.score} de 100</b><span>${fmtDate(x.date)} · ${x.mins} min</span></span></div>`).join('')}</div>` : ''}`;
  $('#go', root)?.addEventListener('click', () => { if (!confirm(`El reloj de ${E.mins / 60} horas empieza ahora y no se para. ¿Empezar?`)) return; ex.start(goal); render(root); window.scrollTo(0, 0); });
  $('#cert', root)?.addEventListener('click', () => { const id = uid(); store.update(s => s.notes.unshift({ id, title: `Examen final: ${sp.t}`, body: `# Examen final: ${sp.t}\n\n**${last.score} de 100** · ${fmtDate(last.date)} · ${last.mins} minutos\n\n| Parte | Nota |\n|---|---|\n| Preguntas | ${last.parts.q} |\n| Casos a nivel experto | ${last.parts.cases} |\n| Investigación abierta | ${last.parts.open} |\n\n> Examen práctico de CiberRuta con datos sintéticos, sin supervisión. No es una certificación oficial.\n`, date: today(), portfolio: true })); location.hash = '#/notas/' + id; });
}
function result(x) {
  const s = x.sheet, o = s && investigation(s.open.mod, s.open.seed), weak = x.mods.filter(m => m.pct < 75).slice(0, 5);
  return `<div class="mod-h"><h2>Tu último resultado</h2><span class="pill ${x.pass ? 'ok' : ''}">${x.pass ? 'Aprobado' : 'No superado'}</span></div>
  <div class="card"><div class="row" style="gap:22px;flex-wrap:wrap"><div><span class="big" style="font-size:28px">${x.score}</span><div class="xs faint">de 100</div></div>${[['Preguntas', x.parts.q], ['Casos', x.parts.cases], ['Investigación', x.parts.open]].map(([t, v]) => `<div><b>${v}</b><div class="xs faint">${t}</div></div>`).join('')}<div><b>${x.mins} min</b><div class="xs faint">empleados</div></div></div>
    ${weak.length ? `<h3 style="margin:18px 0 6px">Qué reforzar</h3>${weak.map(m => `<div class="row sm" style="margin:6px 0"><span>${esc(modById[m.m].t)}</span><span class="sp"></span><span class="faint">${m.pct} %</span></div>`).join('')}<a class="btn sm" href="#/ruta" style="margin-top:8px">Ir a la ruta</a>` : ''}
    ${s ? `<details class="more" style="margin-top:14px"><summary>Corrección de los casos</summary>${s.cases.map(c => { const k = build(c.kind, c.seed, 4); return `<div style="margin-top:12px"><b>${esc(k.title)}</b>${k.questions.map((q, i) => { const v = String(c.ans[i] || ''), ok = !!v.trim() && q.ok(v); return `<div class="sm" style="margin:5px 0"><span class="case-r ${ok ? 'ok' : 'bad'}" style="font-size:14px">${ok ? '✓' : '✗'}</span> ${esc(q.q)} <span class="mono">${esc(v || 'sin responder')}</span>${ok ? '' : `<div class="xs faint">${esc(q.hint)}</div>`}</div>`; }).join('')}</div>`; }).join('')}</details>
    <details class="more"><summary>Qué pasó en la investigación</summary><div style="margin-top:10px">${solutionHTML(o)}</div></details>` : ''}
    ${x.pass ? `<div class="row" style="margin-top:16px"><button class="btn" id="cert">${icon('file', 16)} Guardar en el portfolio</button><span class="xs faint">Constará que no es una certificación oficial.</span></div>` : ''}</div>`;
}

function take(root) {
  const e = ex.running(), cs = e.cases.map(c => build(c.kind, c.seed, 4)), o = investigation(e.open.mod, e.open.seed);
  const submit = auto => { const r = ex.finish(); if (!r) return; store.markToday(); if (r.pass) { addXP(200); confetti(120); } toast(auto ? 'Se acabó el tiempo: examen entregado' : r.pass ? 'Examen superado · +200 XP' : 'Examen entregado', 4000); home(root); window.scrollTo(0, 0); };
  if (Date.now() >= e.end) return submit(true);
  root.innerHTML = `<div class="card flat row" style="position:sticky;top:8px;z-index:5;margin-bottom:16px"><b>Examen final</b><span class="pill" id="clk" role="timer"></span><span class="xs faint" id="prg"></span><span class="sp"></span><button class="btn primary" id="end">Entregar</button></div>
  <div class="mod-h"><h2>1 · Preguntas</h2></div>${e.qs.map((q, i) => `<div class="card" style="margin-bottom:10px"><fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:600;margin-bottom:10px;padding:0">${i + 1}. ${esc(q.q)}</legend>${q.opts.map((t, j) => `<label class="choice ${q.a === j ? 'on' : ''}" style="margin-bottom:6px"><input type="radio" name="q${i}" data-q="${i}" value="${j}" ${q.a === j ? 'checked' : ''} style="margin-top:4px"><span>${esc(t)}</span></label>`).join('')}</fieldset></div>`).join('')}
  <div class="mod-h"><h2>2 · Casos</h2></div>${cs.map((c, i) => `<div class="case" data-case="${i}"><span class="eyebrow">Caso ${i + 1} de ${cs.length} · ${esc(NAMES[e.cases[i].kind] || '')}</span><h2 style="margin:8px 0 4px">${esc(c.title)}</h2><p class="muted" style="margin:0 0 12px">${esc(c.intro)}</p>${filesHTML(c.files)}${c.questions.map((q, j) => `<div class="case-q"><label class="f" for="x${i}_${j}">${j + 1}. ${esc(q.q)}</label><input type="text" id="x${i}_${j}" data-c="${i}" data-j="${j}" autocomplete="off" spellcheck="false" value="${esc(e.cases[i].ans[j] || '')}"></div>`).join('')}</div>`).join('')}
  <div class="mod-h"><h2>3 · Investigación</h2></div><div id="ow"></div>`;
  $$('[data-case]', root).forEach(b => bindFiles(b, cs[+b.dataset.case].files));
  openWidget($('#ow', root), o, { rows: e.open.rows, act: e.open.act, onChange: (rows, act) => { ex.update(x => { x.open.rows = rows; x.open.act = act; }); prog(); } });
  const left = () => { const x = ex.running(); return x ? { q: x.qs.filter(q => q.a < 0).length, c: x.cases.reduce((a, c, i) => a + cs[i].questions.filter((_, j) => !String(c.ans[j] || '').trim()).length, 0), o: !x.open.rows.some(r => r.v.trim() && r.r) || x.open.act < 0 } : null; };
  const prog = () => { const l = left(); if (l) $('#prg', root).textContent = l.q + l.c || l.o ? `${l.q + l.c} respuestas sin contestar${l.o ? ' · falta la investigación' : ''}` : 'Todo contestado'; }; prog();
  $$('[data-q]', root).forEach(x => x.addEventListener('change', () => { ex.update(s => { s.qs[+x.dataset.q].a = +x.value; }); $$(`input[name="q${x.dataset.q}"]`, root).forEach(y => y.closest('.choice').classList.toggle('on', y.checked)); prog(); }));
  $$('[data-c]', root).forEach(x => x.addEventListener('input', () => { ex.update(s => { s.cases[+x.dataset.c].ans[+x.dataset.j] = x.value; }); prog(); }));
  $('#end', root).addEventListener('click', () => { const l = left(); if (confirm(l.q + l.c || l.o ? 'Quedan respuestas sin contestar. ¿Entregar igualmente?' : '¿Entregar el examen? Ya no podrás cambiar nada.')) submit(false); });
  const clk = $('#clk', root), tick = () => { if (!document.body.contains(clk)) return clearInterval(iv); const s = Math.max(0, Math.round((e.end - Date.now()) / 1000)); clk.textContent = `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; clk.classList.toggle('warn', s < 900); if (!s) { clearInterval(iv); submit(true); } };
  const iv = setInterval(tick, 1000); tick();
}
