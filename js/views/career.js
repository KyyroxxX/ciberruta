/* Carrera: dónde estás, qué te separa del siguiente escalón y cuántas horas llevas */
import * as store from '../store.js';
import { $, esc, toast } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { spec, isDone } from '../core.js';
import { queue } from '../curriculum.js';
import { modById } from '../../data/course.js';
import { LEAP, ADVANCED } from '../../data/career.js';
import { certPlan, resourceRow } from '../guide.js';
import * as pl from '../placement.js';
import * as hrs from '../hours.js';
import { kindsOf, build, newSeed } from '../cases.js';
import { INVESTIGABLE } from '../open.js';
import { labsOf } from '../labs.js';
import { labDone } from './labs.js';
import * as exam from '../exam.js';
import { ask } from '../quiz.js';
import { caseWidget } from '../caseui.js';
import { levelOf, record } from '../casesrs.js';

/* Escalón actual: lo eliges tú; si no, se deduce de tu experiencia. -1 = aún no trabajo en esto */
export function rung() {
  const s = store.get(), n = spec().stages.length, k = `${s.profile.goal}`;
  if (s.profile.rung && s.profile.rung.goal === k) return Math.max(-1, Math.min(n - 1, s.profile.rung.i));
  const e = s.profile.q?.experiencia, sit = s.profile.q?.situacion;
  return sit !== 'ciber' && e !== '1a3' && e !== 'mas3' ? -1 : Math.min(n - 1, e === 'mas3' ? 1 : 0);
}
const modState = m => { const it = queue().filter(x => x.mod === m), d = it.filter(x => isDone(x.id)).length; return { m, t: modById[m]?.t || m, total: it.length, done: d, pct: it.length ? Math.round(100 * d / it.length) : 100, st: pl.status(m), can: pl.canTest(m) }; };

export function render(root) {
  const sp = spec(), st = sp.stages, r = rung(), goal = store.get().profile.goal, leap = LEAP[goal] || LEAP.soc;
  const target = st[Math.min(st.length - 1, r + 1)], top = r >= st.length - 1;
  /* Para optar al siguiente escalón hay que tener cubierto todo hasta él */
  const need = st.slice(0, Math.min(st.length, r + 2)).flatMap(x => x.steps).filter((m, i, a) => a.indexOf(m) === i).map(modState);
  const gaps = need.filter(x => x.pct < 100), certs = certPlan(), nextC = certs.find(c => !c.have);
  const caps = need.filter(x => INVESTIGABLE.includes(x.m)), capDone = m => !!store.get().capstone?.[m]?.n;
  const adv = need.flatMap(x => (ADVANCED[x.m] || [])).filter((a, i, l) => l.findIndex(b => b.url === a.url) === i).slice(0, 8);
  const tot = hrs.totals(), by = hrs.byModule(), max = Math.max(1, ...Object.values(by).map(x => x.app + x.ext));
  const rows = Object.entries(by).sort((a, b) => (b[1].app + b[1].ext) - (a[1].app + a[1].ext));

  root.innerHTML = pageH('Tu carrera', 'Dónde estás, qué te separa del siguiente escalón y cuánto llevas invertido. Sirve igual si empiezas que si llevas años.', sp.t) + `
  <div class="card"><h2 style="margin-bottom:10px">¿En qué punto estás?</h2>
    <div class="seg" id="rung" style="flex-wrap:wrap">${[['-1', 'Aún no trabajo en esto'], ...st.map((x, i) => [String(i), x.t])].map(([v, t]) => `<button data-v="${v}" class="${+v === r ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>
    <p class="xs faint" style="margin:10px 0 0">Elige el escalón en el que ya trabajas hoy. Cambia lo que te recomienda esta página, no tu progreso.</p></div>

  <div class="card"><span class="eyebrow">${top ? 'Estás en el último escalón de esta ruta' : 'Tu siguiente escalón'}</span><h2 style="margin:6px 0 4px">${esc(target.t)}</h2>
    <p class="muted sm" style="margin:0 0 12px">${esc(target.skills.join(' · '))}</p>
    ${leap[target.id] ? `<div class="callout sm">${icon('target', 15)} <b>Lo que demuestra que estás ahí.</b> ${esc(leap[target.id].ev)}</div><div class="callout sm" style="margin-top:8px">${icon('arrow', 15)} <b>Cómo se da el salto.</b> ${esc(leap[target.id].move)}</div>` : ''}
    ${top ? '<p class="muted sm" style="margin:12px 0 0">A partir de aquí no hay más temario: se crece especializándose, enseñando y publicando. Mira otra ruta en Ajustes si quieres abrir un segundo frente.</p>' : ''}</div>

  <div class="mod-h"><h2>Lo que te falta</h2><span class="pill ${gaps.length ? '' : 'ok'}">${need.length - gaps.length}/${need.length} módulos</span></div>
  <div class="list">${need.map(x => `<div class="item" style="cursor:default"><span class="dot ${x.pct === 100 ? 'done' : ''}">${x.pct === 100 ? icon('check', 12) : ''}</span>
    <span class="t"><b>${esc(x.t)}</b><span>${x.done}/${x.total} sesiones · ${x.pct} %${x.st?.pass ? ' · demostrado en la prueba de nivel' : ''}</span></span>
    <span class="row" style="gap:8px">${x.pct === 100 ? '' : `${x.can && !x.st?.pass && !pl.triedToday(x.m) ? `<a class="btn sm" href="#/nivel/${x.m}">Ya lo sé: demostrar</a>` : ''}<a class="btn sm primary" href="#/ruta">Estudiarlo</a>`}</span></div>`).join('')}</div>
  ${gaps.length ? '' : '<p class="muted sm" style="margin-top:8px">Tienes cubierto el temario de este escalón. Lo que falta ya no es estudiar: es evidencia y certificación.</p>'}

  <div class="mod-h"><h2>Evidencia que puedes enseñar</h2></div>
  <div class="list">
    ${caps.map(x => `<a class="item" href="#/investigacion/${x.m}"><span class="dot ${capDone(x.m) ? 'done' : ''}">${capDone(x.m) ? icon('check', 12) : ''}</span><span class="t"><b>Investigación completa: ${esc(x.t)}</b><span>Un caso de principio a fin con informe. Se guarda como nota de portfolio.</span></span></a>`).join('')}
    ${(() => { const l = need.flatMap(x => labsOf(x.m)), d = l.filter(x => labDone(x.id)).length; return l.length ? `<a class="item" href="#/labs"><span class="dot ${d === l.length ? 'done' : ''}">${d === l.length ? icon('check', 12) : ''}</span><span class="t"><b>Laboratorios comprobados</b><span>${d} de ${l.length} hechos en tu propio equipo.</span></span></a>` : ''; })()}
    <a class="item" href="#/examen"><span class="dot ${exam.passed(goal) ? 'done' : ''}">${exam.passed(goal) ? icon('check', 12) : ''}</span><span class="t"><b>Examen final de la ruta</b><span>${exam.passed(goal) ? 'Superado.' : 'La prueba de que puedes sin ayuda.'}</span></span></a>
    <a class="item" href="#/portfolio"><span class="dot ${(store.get().notes || []).some(n => n.portfolio) ? 'done' : ''}">${(store.get().notes || []).some(n => n.portfolio) ? icon('check', 12) : ''}</span><span class="t"><b>Portfolio con write-ups</b><span>${(store.get().notes || []).filter(n => n.portfolio).length} notas públicas. Sin datos de ninguna empresa.</span></span></a>
    ${nextC ? `<a class="item" href="#/certs"><span class="dot"></span><span class="t"><b>Certificación: ${esc(nextC.name)}</b><span>${esc(nextC.ready ? 'Ya puedes prepararla.' : 'La siguiente de tu hoja de ruta.')} ${certs.filter(c => c.have).length} de ${certs.length} conseguidas.</span></span></a>` : ''}
  </div>

  ${adv.length ? `<div class="mod-h"><h2>Práctica de nivel medio y alto</h2></div><div class="list">${adv.map(resourceRow).join('')}</div>` : ''}

  <div class="mod-h" id="horas"><h2>Horas estudiadas</h2><span class="pill">${hrs.fmt(tot.all)}</span></div>
  <div class="card"><div class="row" style="gap:22px;flex-wrap:wrap"><div><span class="big" style="font-size:26px">${hrs.fmt(tot.all)}</span><div class="xs faint">en total</div></div><div><b>${hrs.fmt(tot.app)}</b><div class="xs faint">en CiberRuta</div></div><div><b>${hrs.fmt(tot.ext)}</b><div class="xs faint">fuera · ${hrs.fmt(hrs.verifiedExt())} verificadas</div></div></div>
    ${rows.length ? `<div style="margin-top:16px;display:grid;gap:10px">${rows.map(([m, x]) => `<div><div class="row sm"><span>${esc(m === 'otros' ? 'Sin tema concreto' : modById[m]?.t || m)}</span><span class="sp"></span><span class="faint">${hrs.fmt(x.app + x.ext)}${x.ext ? ` · ${hrs.fmt(x.ext)} fuera` : ''}</span></div><div class="bar" style="margin-top:5px"><i style="width:${Math.round(100 * (x.app + x.ext) / max)}%"></i></div></div>`).join('')}</div>` : '<p class="muted sm" style="margin:12px 0 0">Todavía no hay horas. Se suman solas al completar sesiones.</p>'}
    <p class="xs faint" style="margin:14px 0 0">Cada sesión y cada laboratorio suman su duración prevista, y cada investigación, hora y media. Lo que convalidas en la prueba de nivel no suma. Lo de fuera es una media orientativa que puedes corregir al apuntarlo.</p></div>

  <div class="card"><h2 style="margin-bottom:6px">Apunta lo que haces fuera</h2><p class="muted sm" style="margin:0 0 12px">Cursos, laboratorios y certificaciones a los que te manda la guía. Elige uno y ajusta las horas a lo que te llevó de verdad. Al apuntarlo pasas una comprobación corta del tema: así las horas quedan verificadas.</p>
    <div class="row" style="gap:10px;align-items:flex-end;flex-wrap:wrap">
      <span style="flex:2;min-width:220px"><label class="f" for="xsel">Qué has hecho</label><select id="xsel">${hrs.catalog().map((c, i) => `<option value="${i}">${esc(c.t)} (${esc(c.kind)})</option>`).join('')}<option value="otro">Otra cosa…</option></select></span>
      <span style="flex:2;min-width:180px" id="xow" hidden><label class="f" for="xname">Nombre</label><input type="text" id="xname" maxlength="120"></span>
      <span style="flex:1;min-width:150px" id="xmw" hidden><label class="f" for="xmod">Tema</label><select id="xmod"><option value="">Sin tema concreto</option>${Object.values(modById).map(m => `<option value="${m.id}">${esc(m.t)}</option>`).join('')}</select></span>
      <span style="width:110px"><label class="f" for="xh">Horas</label><input type="number" id="xh" min="0.5" max="2000" step="0.5"></span>
      <button class="btn primary" id="xadd">Apuntar</button></div>
    <div id="xcheck"></div>
    <div class="list" style="margin-top:14px">${hrs.externals().slice().reverse().map(e => `<div class="item" style="cursor:default"><span class="dot done">${icon('check', 12)}</span><span class="t"><b>${esc(e.t)}</b><span>${hrs.fmt(e.h)} · ${e.v === true ? 'verificado' : 'sin verificar'} · ${esc(e.date)}${(e.mods || []).length ? ' · ' + esc(e.mods.map(m => modById[m]?.t || m).join(', ')) : ''}</span></span><button class="btn ghost sm" data-rm="${e.id}" aria-label="Quitar ${esc(e.t)}">${icon('trash', 15)}</button></div>`).join('')}</div></div>`;

  $('#rung', root).querySelectorAll('button').forEach(b => b.addEventListener('click', () => { store.update(s => { s.profile.rung = { goal, i: +b.dataset.v }; }); render(root); }));
  const cat = hrs.catalog(), sel = $('#xsel', root), hI = $('#xh', root);
  const pick = () => { const o = sel.value === 'otro'; $('#xow', root).hidden = !o; $('#xmw', root).hidden = !o; hI.value = o ? '' : cat[+sel.value]?.h || ''; };
  sel.addEventListener('change', pick); pick();
  $('#xadd', root).addEventListener('click', () => {
    const o = sel.value === 'otro', c = o ? null : cat[+sel.value];
    const entry = o ? { t: $('#xname', root).value.trim(), h: hI.value, mods: $('#xmod', root).value ? [$('#xmod', root).value] : [] } : { key: c.key, t: c.t, h: hI.value, mods: c.mods, kind: c.kind };
    if (store.isDemo() || !entry.t || !(+entry.h > 0)) { toast(store.isDemo() ? 'En modo demo no se guarda' : 'Pon un nombre y las horas'); return; }
    const fin = v => { hrs.addExternal({ ...entry, v }); toast(v === true ? 'Apuntado y verificado' : 'Apuntado, sin verificar'); render(root); document.getElementById('horas')?.scrollIntoView(); };
    verify($('#xcheck', root), entry, fin);
  });
  root.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { hrs.removeExternal(b.dataset.rm); render(root); }));
}

/* Comprobación al volver de un curso o laboratorio: tres preguntas del tema y, si lo hay, un caso práctico.
   Las horas se apuntan igual, pero solo constan como verificadas si se supera. */
function verify(box, entry, fin) {
  const mods = (entry.mods || []).filter(m => modById[m]), pool = pl.allPool();
  const qs = pool.filter(c => mods.includes(c.mod)).sort(() => Math.random() - .5).slice(0, 3), kinds = mods.flatMap(kindsOf), kind = kinds.length ? kinds[Math.floor(Math.random() * kinds.length)] : null;
  if (!qs.length && !kind) return fin(null);
  let i = 0, right = 0;
  box.innerHTML = '<div class="card flat" style="margin-top:14px"><div class="row"><b>Comprobación de vuelta</b><span class="sp"></span><button class="btn ghost sm" id="vskip">Apuntar sin verificar</button></div><div id="vq" style="margin-top:12px"></div></div>';
  $('#vskip', box).addEventListener('click', () => fin(false));
  const q = $('#vq', box), need = Math.max(1, qs.length - 1);
  const doCase = () => { const c = build(kind, newSeed(), levelOf(kind)); caseWidget(q, c, { eyebrow: 'Demuéstralo con un caso', onSolved: clean => { record(kind, clean); fin(true); } }); };
  const next = () => {
    if (i >= qs.length) { if (qs.length && right < need) { q.innerHTML = `<p class="muted">${right} de ${qs.length}. No basta para darlo por verificado: se apunta sin verificar. Repasa el tema y vuelve a apuntarlo cuando quieras.</p><button class="btn primary" id="vend">Entendido</button>`; $('#vend', q).addEventListener('click', () => fin(false)); return; } return kind ? doCase() : fin(true); }
    ask(q, qs[i], { pool, mode: 'choice', cont: 'Siguiente', onDone: ({ ok }) => { if (ok) right++; i++; next(); } });
  };
  next(); box.scrollIntoView({ block: 'center' });
}
