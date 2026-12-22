import * as store from '../store.js';
import * as ai from '../ai.js';
import { $, esc, today, fmtDate, daysBetween } from '../util.js';
import { icon } from '../icons.js';
import { md } from '../md.js';
import { pageH, runAI, copyPromptBtn, aiStatus } from '../ui.js';
import { nextCert, certAdvice, certContext, certNotice } from '../guide.js';
import { suggested } from '../placement.js';
import * as hrs from '../hours.js';
import { toast } from '../util.js';
import { todayPlan, percent, nextStep, currentStage, spec, dueCards, weekStats, routeSteps, isDone, progressSummary, marketContext } from '../core.js';

function greeting() { const h = new Date().getHours(); return h < 6 ? 'Buenas noches' : h < 13 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'; }

export function mentorPrompt(web) {
  const s = store.get();
  return `${ai.mentorSystem()}\n\nDATOS DEL USUARIO\n${progressSummary()}\nObjetivo: ${spec().t}. Rumbo a ${spec().pay} (estimación orientativa, no verificada).\n\nNOVEDADES GUARDADAS EN LA APP (con fuente)\n${marketContext()}\n\nCERTIFICACIONES DE SU RUTA (estado según su avance)\n${certContext()}\n\nPIDE:\n1) Valoración honesta de mi avance en 2 frases.\n2) Mis 3 prioridades de las próximas 2 semanas, concretas y con tiempo estimado.\n3) Qué de las novedades cambiaría de mi plan (solo si procede; si no, di que nada).\n4) Una advertencia o riesgo que no esté viendo.\n5) Certificaciones: di si ya es el momento de preparar o presentarse a alguna y por qué; si no toca, di qué falta. No recomiendes una antes de tiempo.\n${web ? 'Puedes usar la búsqueda web para comprobar novedades del sector y cita las fuentes con fecha.' : 'No tienes acceso a internet: no afirmes datos de mercado que no estén arriba.'}`;
}

let EXTRA = 0;
export function render(root) {
  const s = store.get(), plan = todayPlan(EXTRA), step = nextStep(), stage = currentStage(), due = dueCards().length, wk = weekStats();
  const total = plan.reduce((a, b) => a + b.mins, 0);
  const main = plan.find(p => p.kind === 'focus') || plan[0];
  const first = plan.find(p => !p.done && p.kind !== 'out') || main;
  root.innerHTML = `
  ${pageH(`${greeting()}${s.profile.name ? ', ' + esc(s.profile.name) : ''}`, `Tu ruta: <b>${esc(spec().t)}</b> · etapa <b>${esc(stage.t)}</b>`, fmtToday())}
  ${s.profile.q?.completado ? '' : `<div class="card flat row" style="margin-bottom:18px"><div style="flex:1"><b>Personaliza tu ruta</b><div class="muted sm">2 minutos de preguntas.</div></div><a class="btn primary" href="#/perfil">Personalizar ${icon('arrow', 16)}</a></div>`}
  ${(() => { const d = s.profile.q?.inicio ? daysBetween(today(), s.profile.q.inicio) : null; return d > 0 ? `<div class="card flat row" style="margin-bottom:18px"><span class="big" style="font-size:26px">${d}</span><div style="flex:1"><b>días para empezar${s.profile.q.destino ? ' en ' + esc(s.profile.q.destino) : ''}</b><div class="muted sm">Prioriza lo que usarás la primera semana: triage, logs y SIEM.</div></div></div>` : ''; })()}
  ${(() => { const c = nextCert(); return c ? `<a class="card flat row" href="#/certs" style="margin-bottom:18px;color:inherit;text-decoration:none"><div style="flex:1"><span class="xs faint">Certificación</span><div><b>${esc(c.exam ? 'Reserva el examen de ' + c.name : c.ready ? 'Ya puedes preparar ' + c.name : c.name)}</b></div><div class="muted sm">${esc(certAdvice(c))}</div>${c.ready ? '' : `<div class="bar" style="margin-top:8px"><i style="width:${Math.round(Math.min(1, c.ratio / c.need) * 100)}%"></i></div>`}</div><span class="btn ${c.ready ? 'primary' : ''}">${c.ready ? 'Ver plan' : 'Hoja de ruta'} ${icon('arrow', 16)}</span></a>` : ''; })()}
  ${suggested().length ? `<a class="card flat row" href="#/nivel" style="margin-bottom:18px;color:inherit;text-decoration:none"><div style="flex:1"><span class="xs faint">No empieces de cero</span><div><b>Demuestra lo que ya sabes y sáltatelo</b></div><div class="muted sm">Por tu perfil, probablemente dominas ${suggested().length} módulo${suggested().length > 1 ? 's' : ''}. 15 minutos por prueba.</div></div><span class="btn sm">Prueba de nivel</span></a>` : ''}
  <div class="home-grid"><div class="main-col">
  <section class="today">
    <div class="row"><div class="eyebrow" style="margin:0">Tu plan de hoy</div><span class="sp"></span><span class="pill">${icon('clock', 13)} ~${total} min</span></div>
    <h1 style="margin-top:8px">${main && main.kind === 'focus' ? esc(main.t) : 'Ruta completada'}</h1>
    <p class="muted" style="margin-top:6px">${main && main.kind === 'focus' ? esc(main.why) : 'Elige tu siguiente objetivo en Mercado.'}</p>
    <div style="margin:18px 0 6px">${plan.map((p, i) => `
      <a class="task" href="${p.href}" style="color:inherit;text-decoration:none">
        <span class="n">${i + 1}</span>
        <span class="t"><b>${esc(p.t)}</b><span>${p.mins ? p.mins + ' min' : ''}${p.note ? ' · ' + esc(p.note) : ''}</span></span>
        ${icon('arrow', 16)}
      </a>`).join('')}</div>
    <div class="row" style="margin-top:14px">
      ${first ? `<a class="btn primary lg" href="${first.href}">${first.kind === 'warm' ? 'Empezar con el repaso' : (s.progress[first.id] ? 'Continuar' : 'Empezar')} ${icon('arrow', 18)}</a>` : ''}<button class="btn" id="more">+1 h</button>
    </div>
  </section></div>

  <aside class="side-col">
  <div class="kpis">
    <div class="kpi"><div class="big">${percent()}%</div><div class="bar" style="margin-top:12px"><i style="width:${percent()}%"></i></div><div class="lbl">de tu ruta</div></div>
    <div class="kpi"><div class="big">${store.streak()}</div><div class="lbl">${icon('flame', 14)} días seguidos</div></div>
    <div class="kpi"><div class="big">${due}</div><div class="lbl">tarjetas por repasar</div></div>
    <div class="kpi"><div class="big">${wk.days}<span class="faint" style="font-size:18px">/7</span></div><div class="lbl">días activos esta semana</div></div>
    <a class="kpi" href="#/carrera" style="color:inherit;text-decoration:none"><div class="big">${hrs.fmt(hrs.totals().all)}</div><div class="lbl">${icon('clock', 14)} estudiadas</div></a>
  </div>
  ${profileCard(s)}
  </aside></div>

  <div class="mod-h"><h2>Tu camino</h2><span class="sp"></span><a class="sm" href="#/ruta">Ver ruta completa</a></div>
  <div class="stages">${spec().stages.map(st => {
    const ids = routeSteps().length; const now = st.id === stage.id;
    return `<div class="stage ${now ? 'now' : ''}"><div class="m">${esc(st.months)} meses ${now ? '· <b style="color:var(--acc)">estás aquí</b>' : ''}</div><h3>${esc(st.t)}</h3>
      <div class="chips">${st.skills.slice(0, 4).map(k => `<span class="pill">${esc(k)}</span>`).join('')}</div>
      ${st.certs.length ? `<div class="xs faint" style="margin-top:12px">Certificaciones: ${esc(st.certs.join(' · '))}</div>` : ''}</div>`;
  }).join('')}</div>

  <div class="card" style="margin-top:28px">
    <div class="card-h"><h2>Revisión del mentor</h2>${aiStatus()}</div>
    <p class="muted sm">Una vez por semana: avance, prioridades y novedades.</p>
    <div id="mentorOut">${s.mentor ? `<div class="xs faint" style="margin-bottom:8px">Última revisión: ${fmtDate(s.mentor.date)}</div>` : ''}</div>
    <div class="row" style="margin-top:12px">
      <button class="btn primary" id="mentorGo">${s.mentor ? 'Nueva revisión' : 'Hacer mi revisión'}</button>
      ${ai.canWebSearch() ? '<label class="row sm muted" style="gap:6px"><input type="checkbox" id="mentorWeb" checked> Buscar novedades en la web</label>' : ''}
      ${!ai.hasAI() ? copyPromptBtn(() => mentorPrompt(false)) : ''}
    </div>
  </div>`;
  if (s.mentor) $('#mentorOut', root).innerHTML += md(s.mentor.text);
  $('#more', root).addEventListener('click', () => { EXTRA++; render(root); });
  const notice = certNotice(); if (notice) setTimeout(() => toast(notice, 6000), 600);
  $('#mentorGo', root).addEventListener('click', async () => {
    const web = !!$('#mentorWeb', root)?.checked;
    const out = $('#mentorOut', root);
    const r = await runAI(out, { system: ai.mentorSystem(), messages: [{ role: 'user', content: mentorPrompt(web) }], tier: 'deep', web, maxTokens: 1500, demo: 'Valoración: vas bien. Prioridades: 1) completar Sysmon en laboratorio, 2) repasar tarjetas a diario, 3) escribir un write-up. (Respuesta de ejemplo en modo demo.)' }, { fallbackText: mentorPrompt(false) });
    if (r) store.update(st => { st.mentor = { date: today(), text: r.text }; });
  });
}
function profileCard(s) {
  const q = s.profile.q; if (!q?.completado) return '';
  const certs = (q.certs || []).filter(c => c !== 'Ninguna todavía');
  const chips = [...certs.map(c => `<span class="pill ok">${esc(c)}</span>`), ...(q.estudios || []).slice(0, 2).map(c => `<span class="pill">${esc(c)}</span>`)].join('');
  return `<div class="card prof"><div class="eyebrow">Tu perfil</div><div class="sm"><b>${esc(spec().t)}</b> · ${s.profile.hours} h/día${q.dias ? ` · ${q.dias} días/sem` : ''}</div>
    ${q.destino ? `<div class="sm muted" style="margin-top:6px">Próximo paso: ${esc(q.destino)}${q.inicio ? ` (${esc(fmtDate(q.inicio))})` : ''}</div>` : ''}
    ${chips ? `<div class="chips" style="margin-top:10px">${chips}</div>` : ''}
    <a class="xs" href="#/ajustes" style="display:inline-block;margin-top:10px">Editar perfil y memoria</a></div>`;
}
function fmtToday() { return new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }); }
