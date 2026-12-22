import * as store from './store.js';
import { $, $$, esc, today, addDays } from './util.js';
import { icon } from './icons.js';
import { dueCards, percent, nextStep } from './core.js';
import { SPECIALTIES } from '../data/specialties.js';
import * as home from './views/home.js';
import * as route from './views/route.js';
import * as step from './views/step.js';
import * as notes from './views/notes.js';
import * as review from './views/review.js';
import * as market from './views/market.js';
import * as coach from './views/coach.js';
import * as portfolio from './views/portfolio.js';
import * as settings from './views/settings.js';
import * as guide from './views/guide.js';
import * as wizard from './views/wizard.js';
import * as certs from './views/certs.js';
import { applyTheme, effective } from './themes.js';
import { levelOf } from './quiz.js';
import { maybeTour } from './tour.js';
import * as chatdock from './chatdock.js';
import * as capstone from './views/capstone.js';
import * as cloud from './cloud.js';
import * as community from './community.js';
import * as communityView from './views/community.js';
import * as placementView from './views/placement.js';
import * as careerView from './views/career.js';
import * as fx from './fx.js';
import * as labsView from './views/labs.js';
import * as examView from './views/exam.js';
import { suggested } from './placement.js';

/* Datos de ejemplo para quien solo quiere mirar (no toca tus datos reales) */
store.registerDemo(() => {
  const d = today(), progress = {}, log = {}, cards = {};
  ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09'].forEach((id, i) => { progress[id] = { phase: 5, done: true, checks: [true, true], predict: '', explain: '', feedback: '', at: addDays(d, -20 + i * 2) + 'T10:00:00' }; });
  progress.s10 = { phase: 2, checks: [], predict: '', explain: '', feedback: '', at: null };
  for (let i = 0; i < 6; i++) log[addDays(d, -i)] = 1;
  return {
    v: 1, onboarded: true, profile: { name: 'Alex (demo)', headline: 'Estudiante ASIR · camino a analista SOC', goal: 'soc', hours: 1.5, start: addDays(d, -30) },
    progress, log, cards, userCards: [], offers: [], aiLog: [],
    notes: [{ id: 'demo1', title: 'Write-up: login fallido en mi laboratorio', date: addDays(d, -8), portfolio: true, body: '# Write-up: login fallido en mi laboratorio\n\n## Objetivo\nProvocar un 4625 y localizarlo en Splunk.\n\n## Qué esperaba\nUn evento 4625 con tipo de logon 2.\n\n## Qué vi\n```\nindex=win EventCode=4625 | stats count by user\n```\n\n## Qué aprendí\nEl campo del usuario cambia según la fuente de datos.\n\nTécnica relacionada: T1110 (fuerza bruta).' }],
    mentor: { date: addDays(d, -3), text: '**Valoración.** Buen ritmo y buena base de logs. **Prioridades:** 1) lanzar Splunk con tus logs, 2) repasar tarjetas a diario, 3) escribir un segundo write-up. (Texto de ejemplo del modo demo.)' },
    market: [], settings: { theme: 'aurora', themeChosen: false, ai: { provider: 'none', remember: false, anthropicModel: 'claude-haiku-5-5', oaBase: '', oaModel: '', webllmModel: '' } }
  };
});

const SPEC_ICON = { soc: 'shield', detection: 'target', cloud: 'chart', ir: 'flame', pentest: 'lock', grc: 'file' };
const ROUTES = {
  '': home.render, ruta: route.render, paso: step.render, notas: notes.notes, biblioteca: notes.library, repaso: review.render, investigacion: capstone.render, comunidad: communityView.render, nivel: placementView.render, labs: labsView.render, examen: examView.render, carrera: careerView.render, certs: certs.render,
  mercado: market.render, guia: guide.render, perfil: (root) => wizard.run(root, { onDone: () => { location.hash = '#/'; } }), entrenador: coach.render, portfolio: portfolio.render, ajustes: settings.render
};
const NAV = [['', 'Hoy', 'home'], ['ruta', 'Mi ruta', 'route'], ['repaso', 'Repaso', 'repeat'], ['labs', 'Laboratorios', 'play'], ['certs', 'Certificaciones', 'award'], ['carrera', 'Carrera', 'target'], ['notas', 'Mis notas', 'file'], ['biblioteca', 'Biblioteca', 'book'], ['entrenador', 'Entrenador', 'chat'], ['mercado', 'Mercado', 'chart'], ['portfolio', 'Portfolio', 'user'], ['comunidad', 'Comunidad', 'award'], ['guia', 'Guía', 'spark']];

function shell() {
  const due = dueCards().length;
  $('#app').innerHTML = `
  <div class="topbar"><button class="btn ghost sm" id="mb" aria-label="Menú">${icon('menu', 20)}</button><b>CiberRuta</b></div>
  <div class="shell">
    <aside class="sidebar" id="sb">
      <a class="logo" href="#/"><i>${icon('shield', 16)}</i>CiberRuta</a>
      ${NAV.map(([h, t, ic]) => `<a class="nav-item" data-h="${h}" href="#/${h}">${icon(ic, 17)} ${t}${h === 'repaso' && due ? `<span class="badge">${due}</span>` : ''}</a>`).join('')}
      <div class="nav-label">Cuenta</div>
      <a class="nav-item" data-h="ajustes" href="#/ajustes">${icon('gear', 17)} Ajustes</a>
      <div class="side-foot">${store.isDemo() ? 'Modo demo' : `Ruta al ${percent()}% · Nivel ${levelOf(store.get().xp)}`}<br><span id="where">${cloud.session() ? 'Guardado en tu cuenta (' + esc(cloud.session().username) + ')' : 'Tus datos están solo en tu navegador.'}</span></div>
    </aside>
    <main class="content" id="view"></main>
  </div>`;
  $('#mb').addEventListener('click', () => $('#sb').classList.toggle('open'));
}

async function router() {
  const s = store.get();
  if (!s.onboarded && !store.isDemo()) return onboarding();
  if (!$('#view')) shell();
  const [name = '', ...args] = location.hash.replace(/^#\/?/, '').split('/');
  const view = $('#view'); $('#sb').classList.remove('open');
  $$('.nav-item').forEach(a => a.classList.toggle('on', a.dataset.h === ({ nivel: 'carrera', examen: 'carrera', paso: 'ruta', investigacion: 'ruta' }[name] || name)));
  const fn = ROUTES[name] || ROUTES[''];
  if (store.isDemo() && !$('.banner')) { }
  view.innerHTML = '';
  if (store.isDemo()) view.insertAdjacentHTML('afterbegin', `<div class="banner">${icon('user', 16)} Estás viendo datos de ejemplo; no se guarda nada. <span class="sp"></span><button class="btn sm" id="exitDemo">Salir del modo demo</button></div><div id="vv"></div>`);
  else view.insertAdjacentHTML('afterbegin', '<div id="vv"></div>');
  $('#exitDemo')?.addEventListener('click', () => store.setDemo(false));
  try { await fn($('#vv'), args); fx.enter($('#vv')); } catch (e) { console.error(e); $('#vv').innerHTML = `<div class="card"><h2>Algo ha fallado</h2><p class="muted">${esc(e.message)}</p><a class="btn" href="#/">Volver al inicio</a></div>`; }
  window.scrollTo(0, 0);
  chatdock.mount();
}

function onboarding() {
  const finish = () => { store.update(s => { s.profile.start = s.profile.start || today(); }); location.hash = suggested().length ? '#/nivel' : '#/'; router().then(maybeTour); };
  $('#app').innerHTML = `<div style="max-width:640px;margin:0 auto;padding:64px 22px 80px">
    <div class="logo" style="padding-left:0"><i>${icon('shield', 16)}</i>CiberRuta</div>
    <h1 style="font-size:36px;margin:26px 0 12px">Tu mentor de ciberseguridad, hecho a tu medida</h1>
    <p class="muted" style="font-size:16px">Antes de empezar te haré unas preguntas rápidas (unos 2 minutos): tu formación, tus certificaciones, tu nivel real en cada área, tu objetivo y tu tiempo. Con eso la ruta, el plan diario y las respuestas de la IA se adaptan a ti: no es lo mismo quien ya tiene FP y eJPT que quien parte de cero.</p>
    <div class="row" style="margin-top:30px"><button class="btn primary lg" id="go">Personalizar mi ruta ${icon('arrow', 18)}</button><button class="btn ghost" id="dm">Ver primero un ejemplo</button></div>
    <p class="xs faint" style="margin-top:24px">Gratis y sin cuenta. Lo que respondas se guarda solo en tu navegador. Los sueldos y precios son estimaciones o datos con fuente y fecha.</p></div>`;
  $('#go').addEventListener('click', () => wizard.run($('#app'), { first: true, onDone: finish }));
  $('#dm').addEventListener('click', () => store.setDemo(true));
}
async function boot() {
  store.load();
  applyTheme(effective(store.get()));
  try { window.__feed = await fetch('data/feed.json?v=' + today()).then(r => r.json()); } catch { window.__feed = { items: [], updated: '' }; }
  addEventListener('hashchange', router);
  notes.repairNotes().catch(() => {}); cloud.init(); community.init(); fx.init();
  store.onChange(() => { const due = dueCards().length; const b = $('.nav-item[data-h=repaso] .badge'); if (b) b.textContent = due; const f = $('.side-foot'); if (f && !store.isDemo()) f.firstChild.textContent = `Ruta al ${percent()}% · Nivel ${levelOf(store.get().xp)}`; });
  router();
}
boot();
