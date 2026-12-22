import * as store from '../store.js';
import * as ai from '../ai.js';
import { $, $$, esc, toast, uid, today } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { CERTS } from '../../data/certs.js';
import { spec } from '../core.js';
import { byId, st, readiness, nextDomain, weakDomains, pick, record, saveSim, report, setExam, setTarget, daysTo, available, posterior } from '../certs.js';
import { addXP, confetti } from '../quiz.js';
import { certPlan, certCard } from '../guide.js';
import { topicById } from '../../data/syllabus.js';
import { stepById } from '../../data/course.js';

const covCache = {};
const coverage = id => covCache[id] ||= fetch(`content/coverage/${id}.json`).then(r => r.ok ? r.json() : null).catch(() => null);
const COV = { si: ['Cubierto', 'ok'], parcial: ['En parte', 'warn'], no: ['Fuera de la ruta', 'bad'] };

const pc = x => Math.round(x * 100);
const VERD = { datos: ['Faltan datos', 'warn'], no: ['Aún no', 'bad'], casi: ['Casi listo', 'warn'], listo: ['Listo', 'ok'] };
const TAG = { gratis: ['Gratis', 'ok'], freemium: ['Gratis con límites', 'ok'], pago: ['De pago', ''] };

export async function render(root, [id, mode, dom]) {
  const cert = id && byId(id);
  if (!cert) return list(root);
  if (mode === 'diag' || mode === 'practice' || mode === 'sim') return runTest(root, cert, mode, dom);
  return detail(root, cert);
}

/* ---------------- Lista ---------------- */
function list(root) {
  const plan = certPlan(), focus = plan.find(c => !c.have);
  const goal = store.get().profile.goal, mine = (store.get().profile.q?.certs || []);
  const inPath = new Set(plan.map(c => c.cert).filter(Boolean)), fits = c => inPath.has(c.id) || c.route?.includes(goal);
  const rows = [...CERTS].sort((a, b) => (fits(b) ? 1 : 0) - (fits(a) ? 1 : 0));
  root.innerHTML = pageH('Certificaciones', 'Para cada una: qué te piden, cuánto dominas ahora, si estás listo y por dónde estudiar. Todo con tus propias respuestas.') + `
  <div class="callout sm" style="margin-bottom:18px">${icon('spark', 15)} <b>Cómo se calcula «estar listo».</b> Respondes preguntas tipo examen por dominio; la app estima tu acierto en cada uno (los aciertos antiguos pesan menos) y lo combina con el peso oficial de cada dominio. Te da una probabilidad y un margen, nunca una garantía: la prueba definitiva son los simulacros oficiales.</div>
  <div class="mod-h" style="margin-top:0"><h2>Tu hoja de ruta</h2><span class="sp"></span><span class="xs faint">En este orden, y solo cuando toque</span></div>
  <div class="certpath">${plan.map(c => certCard(c, { open: c === focus })).join('')}</div>
  <div class="mod-h"><h2>Comprueba si estás listo</h2></div>
  <div class="grid g2">${rows.map(c => {
    const state = st(c.id), r = state.log.length ? readiness(c, state) : null, rec = fits(c), have = mine.some(m => m.toLowerCase().includes(c.short.toLowerCase()));
    return `<a class="card cert" href="#/certs/${c.id}"><div class="row"><span class="pill">${esc(c.vendor)}</span>${rec ? '<span class="pill ok">Encaja con tu ruta</span>' : ''}${have ? '<span class="pill ok">La tienes</span>' : ''}<span class="sp"></span><span class="xs faint">${esc(c.level)}</span></div>
      <h3 style="margin:10px 0 2px;font-size:17px">${esc(c.name)}</h3><div class="xs faint">${esc(c.code)} · ${c.nq ? c.nq + ' preguntas · ' : ''}${c.mins ? c.mins + ' min' : ''}${c.price ? ' · ' + esc(c.price) : ''}</div>
      <div style="margin-top:14px">${r ? `<div class="row xs"><b>${pc(r.mean)}%</b> estimado<span class="sp"></span><span class="pill ${VERD[r.key][1]}">${VERD[r.key][0]}</span></div><div class="bar" style="margin-top:6px"><i style="width:${pc(r.mean)}%"></i></div>` : '<div class="xs faint">Sin diagnóstico todavía</div>'}</div></a>`;
  }).join('')}</div>`;
}

/* ---------------- Detalle ---------------- */
async function detail(root, cert) {
  const state = st(cert.id), r = readiness(cert, state), post = r.post, wk = weakDomains(cert, state), left = daysTo(state.exam), [av, cov] = await Promise.all([available(cert), coverage(cert.id)]);
  const v = VERD[r.key];
  root.innerHTML = `<a class="btn ghost sm" href="#/certs" style="margin:-8px 0 14px -10px">${icon('back', 15)} Certificaciones</a>
  ${pageH(esc(cert.name), esc(cert.vendor + ' · ' + cert.code + ' · ' + cert.level))}
  ${cert.note ? `<div class="callout warn sm" style="margin-bottom:14px">${esc(cert.note)}</div>` : ''}
  <div class="card ready ${r.key}"><div class="ready-g"><div class="ring" style="--p:${pc(r.pass)}"><b>${r.conf === 'baja' ? '—' : pc(r.pass) + '%'}</b><span>prob. de superar tu objetivo</span></div>
    <div class="ready-t"><span class="pill ${v[1]}">${v[0]}</span><h2 style="margin:8px 0 6px">${r.conf === 'baja' ? 'Empieza por el diagnóstico' : `Dominio estimado: ${pc(r.mean)} % (entre ${pc(r.lo)} y ${pc(r.hi)} %)`}</h2>
      <p class="muted" style="margin:0 0 8px">${esc(r.msg)}</p>
      <div class="xs faint">Objetivo ${pc(r.T)} % · ${r.answered} preguntas respondidas · confianza de la estimación: <b>${r.conf}</b>${r.last ? ` · último simulacro: ${pc(r.last.score)} %` : ''}</div></div></div>
    <div class="row" style="margin-top:18px"><a class="btn primary lg" href="#/certs/${cert.id}/diag">${icon('target', 18)} ${state.log.length ? 'Diagnóstico adaptativo' : 'Empezar diagnóstico (15 preguntas)'}</a>
      <a class="btn" href="#/certs/${cert.id}/practice/${wk[0].d.id}">Practicar mi punto débil</a><a class="btn" href="#/certs/${cert.id}/sim">Simulacro cronometrado</a></div>
    <div class="xs faint" style="margin-top:10px">Preguntas disponibles: ${av.bank} del banco semanal${av.own ? ` + ${av.own} generadas en tu navegador` : ''}${ai.hasAI() ? '. Con tu IA se generan nuevas cuando se agotan.' : '. Conecta una IA en Ajustes para generar preguntas ilimitadas.'}</div></div>

  <div class="mod-h"><h2>Dominios del examen</h2><span class="sp"></span><span class="xs faint">peso oficial · tu dominio estimado</span></div>
  <div class="list">${cert.domains.map(d => { const p = post[d.id]; return `<div class="item dom"><span class="t"><b>${esc(d.t)}</b><span>${d.w} % del examen · ${p.raw ? p.raw + ' respondidas' : 'sin datos'}</span>
    <div class="dbar">${p.raw ? `<i style="width:${pc(p.mean)}%"></i><u style="left:${pc(Math.max(0, p.mean - p.sd * 1.28))}%;width:${pc(Math.min(1, p.mean + p.sd * 1.28) - Math.max(0, p.mean - p.sd * 1.28))}%"></u>` : ''}<s style="left:${pc(r.T)}%"></s></div></span>
    <span class="big" style="font-size:22px">${p.raw ? pc(p.mean) + '%' : '—'}</span><a class="btn sm" href="#/certs/${cert.id}/practice/${d.id}">Practicar</a></div>`; }).join('')}</div>
  <div class="xs faint" style="margin-top:8px">La barra sombreada es el margen de la estimación; la marca vertical es tu objetivo (${pc(r.T)} %).</div>

  ${cov ? coverageHTML(cert, cov) : ''}

  <div class="mod-h"><h2>Tu plan de estudio</h2></div>
  <div class="card">${state.log.length < 10 ? '<p class="muted">Haz primero el diagnóstico: con tus respuestas la app ordena aquí los dominios por «lo que más puntos te da mejorar».</p>' :
    `<ol style="margin:0;padding-left:1.2em">${wk.filter(x => x.gap > 0.004).slice(0, 4).map(x => `<li style="margin:8px 0"><b>${esc(x.d.t)}</b> <span class="muted">· ${pc(x.mean)} % ahora, pesa ${x.d.w} %</span> — <a href="#/certs/${cert.id}/practice/${x.d.id}">practicar</a>${studyFor(cert, x.d)}</li>`).join('') || '<li>Vas por encima del objetivo en todos los dominios. Haz simulacros para consolidar.</li>'}</ol>`}
    <div class="callout sm" style="margin-top:14px"><b>Ritmo recomendado:</b> 20-30 preguntas al día con revisión de los fallos, un dominio débil cada día y un simulacro cronometrado por semana. Los aciertos pierden la mitad de su peso a los 45 días, así que repetir pronto es lo que mantiene tu estimación alta.</div></div>

  <div class="mod-h"><h2>Fecha de examen</h2></div>
  <div class="card"><div class="row"><input type="date" id="exd" value="${esc(state.exam || '')}" style="max-width:200px"><label class="row sm" style="gap:8px">Objetivo de acierto <select id="tgt" style="width:auto">${[.7, .75, .8, .85, .9].map(t => `<option value="${t}" ${Math.abs(t - r.T) < .001 ? 'selected' : ''}>${pc(t)} %</option>`).join('')}</select></label></div>
    ${left !== null ? `<p class="sm" style="margin:12px 0 0">${left > 0 ? `Faltan <b>${left} días</b>.` : 'La fecha ya ha pasado.'} ${left > 0 ? paceText(cert, r, left) : ''}</p>` : '<p class="xs faint" style="margin:10px 0 0">Pon la fecha y te calculo el ritmo diario.</p>'}
    <div class="xs faint" style="margin-top:10px">Sube el objetivo si prefieres más margen. Como los exámenes oficiales usan puntuación escalada y las preguntas de esta app son orientativas, ${pc(r.T)} % es un listón de seguridad, no el aprobado oficial (${esc(cert.passText || 'consulta la guía oficial')}).</div></div>

  <div class="mod-h"><h2>Antes de reservar el examen</h2></div>
  <div class="card"><div class="stack">${[
    [r.conf !== 'baja', 'Tienes datos suficientes (30+ preguntas y 5+ por dominio)'],
    [r.lo >= r.T - .03, `El límite inferior de tu estimación está cerca del objetivo (${pc(r.lo)} % vs ${pc(r.T)} %)`],
    [r.simOk >= 1, 'Has superado un simulacro cronometrado en las últimas 3 semanas'],
    [cert.domains.every(d => post[d.id].raw >= 5 && post[d.id].mean >= r.T - .1), 'Ningún dominio está claramente por debajo'],
    [false, 'Has hecho 2 simulacros OFICIALES o de un proveedor reconocido por encima del 85 % (se marca a mano abajo)', 'manual']
  ].map(([ok, t, m]) => m ? `<label class="check"><input type="checkbox" class="man" ${state.manual ? 'checked' : ''}><span>${esc(t)}</span></label>` : `<div class="row" style="gap:10px;align-items:flex-start"><span class="${ok ? 'ok' : 'faint'}" style="color:var(--${ok ? 'ok' : 'tx3'})">${icon(ok ? 'check' : 'clock', 18)}</span><span class="sm">${esc(t)}</span></div>`).join('')}</div></div>

  <div class="mod-h"><h2>Cursos y recursos para prepararla</h2><span class="sp"></span><span class="xs faint">comprobado ${esc(cert.checked || '')}</span></div>
  <div class="list">${(cert.courses || []).map(c => { const t = TAG[c.type] || ['', '']; return `<a class="item" href="${esc(c.url)}" target="_blank" rel="noopener"><span class="t"><b>${esc(c.t)}</b><span>${esc(c.by)}${c.lang ? ' · ' + esc(c.lang) : ''}${c.price ? ' · ' + esc(c.price) : ''}</span><span style="display:block;margin-top:4px">${esc(c.verdict || '')}</span></span><span class="pill ${t[1]}">${t[0]}</span>${icon('ext', 15)}</a>`; }).join('') || '<div class="empty">Sin cursos todavía.</div>'}</div>
  <div class="xs faint" style="margin-top:8px">Los precios cambian con frecuencia (suele haber ofertas en plataformas como Udemy): confirma el precio en la web antes de comprar.</div>
  <div class="card" style="margin-top:18px"><h3>Datos del examen</h3><div class="facts">${[['Preguntas', cert.nq], ['Duración', cert.mins && cert.mins + ' min'], ['Aprobado', cert.passText], ['Precio', cert.price], ['Validez', cert.valid], ['Formato', cert.format], ['Requisitos', cert.prereq]].filter(x => x[1]).map(x => `<div><span>${x[0]}</span><b>${esc(String(x[1]))}</b></div>`).join('')}</div>
    <div class="xs faint" style="margin-top:12px">Fuente: <a href="${esc(cert.url)}" target="_blank" rel="noopener">página oficial</a>${cert.objUrl ? ` · <a href="${esc(cert.objUrl)}" target="_blank" rel="noopener">objetivos del examen</a>` : ''} · datos consultados ${esc(cert.checked || '')}. Revísalos antes de reservar: las condiciones pueden cambiar.</div></div>`;
  $('#exd', root).addEventListener('change', e => { setExam(cert.id, e.target.value); detail(root, cert); });
  $('#tgt', root).addEventListener('change', e => { setTarget(cert.id, +e.target.value); detail(root, cert); });
  $('.man', root)?.addEventListener('change', e => store.update(s => { s.certs[cert.id].manual = e.target.checked; }));
}
/* Objetivo a objetivo: qué pide el temario oficial, qué sesiones lo enseñan y cuáles llevas */
function coverageHTML(cert, cov) {
  const pr = store.get().progress, isD = id => !!pr[id]?.done, ses = [...new Set(cov.obj.flatMap(o => o.s))], dn = ses.filter(isD).length;
  const n = k => cov.obj.filter(o => o.c === k).length, name = id => (stepById[id] || topicById[id] || {}).t;
  const seen = o => o.s.length > 0 && o.s.every(isD), doms = [...cert.domains, ...(cov.obj.some(o => !cert.domains.some(d => d.id === o.d)) ? [{ id: '*', t: 'Otros' }] : [])];
  return `<div class="mod-h"><h2>Lo que entra y dónde lo aprendes</h2><span class="sp"></span><span class="xs faint">${dn} de ${ses.length} sesiones hechas</span></div>
  <div class="card"><p class="sm" style="margin:0 0 10px">Temario oficial, objetivo a objetivo: <b>${n('si')}</b> cubiertos${n('parcial') ? `, <b>${n('parcial')}</b> en parte` : ''}${n('no') ? ` y <b>${n('no')}</b> fuera de la ruta` : ''}, de ${cov.obj.length}.${n('parcial') + n('no') ? ' Lo que falta está escrito para que lo busques aparte.' : ''}</p>${cov.previa ? '<p class="callout warn sm" style="margin:0 0 10px">Esta medición es anterior a las últimas sesiones de pentesting y respuesta. Puede haber más temario cubierto del que se indica, pero no está comprobado.</p>' : ''}<p class="xs faint" style="margin:0 0 10px">«Cubierto» significa que está explicado aquí. Para aprobar, haz además las tareas y laboratorios de cada sesión y un simulacro oficial antes de pagar el examen.</p>
  ${doms.map(d => { const l = cov.obj.filter(o => d.id === '*' ? !cert.domains.some(x => x.id === o.d) : o.d === d.id); if (!l.length) return ''; const k = l.filter(seen).length;
    return `<details class="more cov"><summary>${esc(d.t)} <span class="xs faint">· ${k}/${l.length} vistos</span></summary>${l.map(o => `<div class="cov-o"><div class="row" style="gap:10px;align-items:flex-start;flex-wrap:nowrap"><span class="dot ${seen(o) ? 'done' : ''}">${seen(o) ? icon('check', 12) : ''}</span><span class="t" style="flex:1;min-width:0"><b>${o.n ? esc(o.n) + ' · ' : ''}${esc(o.o)}</b>${o.falta ? `<span class="xs faint" style="display:block">Falta: ${esc(o.falta)}</span>` : ''}<span class="cov-s">${o.s.filter(name).map(id => `<a href="#/paso/${id}" class="${isD(id) ? 'ok' : ''}">${esc(name(id))}</a>`).join('')}</span></span><span class="pill ${COV[o.c][1]}">${COV[o.c][0]}</span></div></div>`).join('')}</details>`; }).join('')}
  <div class="xs faint" style="margin-top:10px">Comparado con <a href="${esc(cov.fuente)}" target="_blank" rel="noopener">el temario oficial</a>${cov.version ? ` (${esc(cov.version)})` : ''}. Los objetivos están resumidos con nuestras palabras.</div></div>`;
}
function studyFor(cert, d) {
  const c = (cert.courses || []).find(x => x.type !== 'pago') || (cert.courses || [])[0]; return c ? ` · <span class="xs faint">estudia con <a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.t)}</a></span>` : '';
}
function paceText(cert, r, left) {
  const need = Math.max(0, r.T - r.mean); const perDay = Math.min(60, Math.max(15, Math.round(150 / Math.max(7, left) * (1 + need * 6))));
  return `Con tu estado actual te sugiero unas <b>${perDay} preguntas al día</b>, empezando por los dominios débiles.`;
}

/* ---------------- Test ---------------- */
async function runTest(root, cert, mode, domId) {
  const state0 = st(cert.id);
  const N = mode === 'diag' ? 15 : mode === 'practice' ? 10 : Math.min(cert.nq ? Math.round(cert.nq / 3) : 30, 40), L = 'ABCD';
  const sim = mode === 'sim', mins = sim ? Math.max(10, Math.round(N * (cert.mins && cert.nq ? cert.mins / cert.nq : 1.5))) : 0;
  const answers = [], seen = []; let i = 0, t0 = Date.now(), qStart = Date.now(), deadline = sim ? Date.now() + mins * 60000 : 0, timer = null, current = null, queue = [];
  const title = { diag: 'Diagnóstico adaptativo', practice: 'Práctica por dominio', sim: 'Simulacro cronometrado' }[mode];
  const loading = t => { root.innerHTML = `<div class="empty"><span class="spin"></span> <span class="muted">${t}</span></div>`; };

  async function nextQ() {
    if (mode === 'sim') return queue[i];
    const d = mode === 'practice' ? cert.domains.find(x => x.id === domId) || weakDomains(cert)[0].d : nextDomain(cert);
    loading('Eligiendo la mejor pregunta para ti…');
    const [q] = await pick(cert, d, 1, { exclude: seen, onStatus: t => loading(t) });
    return q;
  }
  if (sim) {
    loading('Preparando el simulacro (puede tardar si se generan preguntas)…');
    const W = cert.domains.reduce((a, d) => a + d.w, 0); const all = [];
    for (const d of cert.domains) { const n = Math.max(1, Math.round(N * d.w / W)); all.push(...await pick(cert, d, n, { onStatus: t => loading(t) })); }
    queue = all.sort(() => Math.random() - .5).slice(0, N);
    if (queue.length < 5) { root.innerHTML = pageH(title) + `<div class="card"><p>No hay preguntas suficientes para un simulacro.</p><p class="muted sm">Conecta una IA en Ajustes (se generan solas) o espera al banco semanal.</p><a class="btn" href="#/certs/${cert.id}">Volver</a></div>`; return; }
  }
  const total = () => sim ? queue.length : N;

  async function step() {
    if (i >= total()) return finish();
    current = await nextQ();
    if (!current) { if (i === 0) { root.innerHTML = pageH(title) + `<div class="card"><p>No hay preguntas disponibles para este examen todavía.</p><p class="muted sm">Conecta una IA en Ajustes y se generarán al momento, o espera al banco semanal.</p><a class="btn" href="#/certs/${cert.id}">Volver</a></div>`; return; } return finish(); }
    seen.push(current.id); qStart = Date.now(); draw();
  }
  function draw(sel = null) {
    const q = current, dm = cert.domains.find(x => x.id === q.d), shown = sel !== null && !sim;
    clearInterval(timer);
    root.innerHTML = `<a class="btn ghost sm" href="#/certs/${cert.id}" style="margin:-8px 0 14px -10px">${icon('back', 15)} Salir</a>
    <div class="hud"><div class="bar"><i style="width:${Math.round(i / total() * 100)}%"></i></div><div class="row xs" style="margin-top:8px"><span class="faint">${title} · ${i + 1} de ${total()}</span><span class="sp"></span>${sim ? `<span class="pill" id="tm">${icon('clock', 13)} <span></span></span>` : ''}<span class="pill">${esc(dm?.t || '')}</span></div></div>
    <div class="qz"><div class="qz-q">${esc(q.q)}</div>
    ${q.o.map((o, k) => `<button class="qz-opt ${shown ? (k === q.a ? 'ok' : k === sel ? 'bad' : '') : (sim && answers[i] === k ? 'pick' : '')}" data-k="${k}" ${shown ? 'disabled' : ''}><b>${L[k]}</b><span>${esc(o)}</span></button>`).join('')}
    ${shown ? `<div class="qz-msg ${sel === q.a ? 'ok' : 'bad'}"><b>${sel === q.a ? '¡Correcto!' : 'No era esa.'}</b></div><div class="qz-why md"><b>Explicación.</b> ${esc(q.why)}</div>
      <div class="row" style="margin-top:12px"><button class="btn primary" id="nx">${i + 1 >= total() ? 'Ver resultado' : 'Siguiente'} ${icon('arrow', 16)}</button><span class="sp"></span><button class="btn ghost sm" id="rp" title="Si crees que la pregunta o la respuesta es incorrecta">Reportar error</button></div>` : ''}
    ${sim ? `<div class="row" style="margin-top:14px">${i > 0 ? '<button class="btn" id="pv">Anterior</button>' : ''}<span class="sp"></span><button class="btn primary" id="nxs">${i + 1 >= total() ? 'Terminar simulacro' : 'Siguiente'} ${icon('arrow', 16)}</button></div>` : ''}</div>`;
    if (sim) { const tick = () => { const left = Math.max(0, deadline - Date.now()), m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000); const e = $('#tm span', root); if (e) e.textContent = `${m}:${String(s).padStart(2, '0')}`; if (!left) { clearInterval(timer); toast('Se acabó el tiempo'); finish(); } }; tick(); timer = setInterval(tick, 500); }
    $$('.qz-opt', root).forEach(b => b.addEventListener('click', () => {
      const k = +b.dataset.k;
      if (sim) { answers[i] = k; $$('.qz-opt', root).forEach(x => x.classList.toggle('pick', x === b)); return; }
      const ok = k === q.a; answers[i] = k; record(cert.id, q, ok, Date.now() - qStart); addXP(ok ? 4 : 1); draw(k);
    }));
    $('#nx', root)?.addEventListener('click', () => { i++; step(); });
    $('#rp', root)?.addEventListener('click', () => { report(cert.id, q.id); toast('Pregunta retirada. Gracias'); i++; step(); });
    $('#nxs', root)?.addEventListener('click', () => { i++; step(); });
    $('#pv', root)?.addEventListener('click', () => { i--; current = queue[i]; draw(); });
  }
  function finish() {
    clearInterval(timer);
    const doneN = sim ? queue.length : answers.length, rows = (sim ? queue : []).map((q, k) => ({ q, a: answers[k] }));
    if (sim) { rows.forEach(x => { if (x.a !== undefined) record(cert.id, x.q, x.a === x.q.a, 0); else record(cert.id, x.q, false, 0); }); }
    const ok = sim ? rows.filter(x => x.a === x.q.a).length : null;
    const by = {}; if (sim) rows.forEach(x => { const d = x.q.d; by[d] = by[d] || [0, 0]; by[d][1]++; if (x.a === x.q.a) by[d][0]++; });
    if (sim) { const score = ok / queue.length; saveSim(cert.id, { ts: Date.now(), score, n: queue.length, mins: Math.round((Date.now() - t0) / 60000), by }); addXP(10 + Math.round(score * 40)); if (score >= st(cert.id).target) confetti(80); }
    const r = readiness(cert), wrong = sim ? rows.filter(x => x.a !== x.q.a) : [];
    root.innerHTML = `<a class="btn ghost sm" href="#/certs/${cert.id}" style="margin:-8px 0 14px -10px">${icon('back', 15)} ${esc(cert.short)}</a>
    <div class="card sum"><div class="sum-ic">${icon('check', 30)}</div><h2>${title} terminado</h2>
      <div class="sum-grid">${sim ? `<div><b>${pc(ok / queue.length)}%</b><span>${ok} de ${queue.length}</span></div><div><b>${Math.round((Date.now() - t0) / 60000)}′</b><span>de ${mins}′</span></div>` : `<div><b>${doneN}</b><span>preguntas</span></div>`}<div><b>${pc(r.mean)}%</b><span>dominio estimado</span></div><div><b>${r.conf === 'baja' ? '—' : pc(r.pass) + '%'}</b><span>prob. de superar ${pc(r.T)}%</span></div></div>
      <p class="muted sm">${esc(r.msg)}</p><div class="row" style="justify-content:center;margin-top:14px"><a class="btn primary lg" href="#/certs/${cert.id}">Ver mi estado</a>${sim && wrong.length ? '<button class="btn" id="toCards">Añadir los fallos al repaso</button>' : ''}</div></div>
    ${wrong.length ? `<div class="mod-h"><h2>Revisa tus fallos</h2></div>${wrong.map(x => `<div class="card"><div class="qz-q" style="font-size:16px">${esc(x.q.q)}</div><div class="sm"><span style="color:var(--bad)">Tu respuesta: ${x.a === undefined ? 'en blanco' : esc(x.q.o[x.a])}</span><br><span style="color:var(--ok)">Correcta: ${esc(x.q.o[x.q.a])}</span></div><div class="sm muted" style="margin-top:8px">${esc(x.q.why)}</div></div>`).join('')}` : ''}`;
    $('#toCards', root)?.addEventListener('click', () => { store.update(s => wrong.forEach(x => s.userCards.push({ id: 'u' + uid(), q: x.q.q, a: `${x.q.o[x.q.a]} — ${x.q.why}` }))); toast(`${wrong.length} tarjetas añadidas a tu repaso`); });
  }
  step();
}
