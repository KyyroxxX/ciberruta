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
import { maybeTour } from './tour.js';
import * as chatdock from './chatdock.js';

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
    market: [], settings: { theme: document.documentElement.dataset.theme || 'light', ai: { provider: 'none', remember: false, anthropicModel: 'claude-haiku-5-5', oaBase: '', oaModel: '', webllmModel: '' } }
  };
});

const SPEC_ICON = { soc: 'shield', detection: 'target', cloud: 'chart', ir: 'flame', pentest: 'lock', grc: 'file' };
const ROUTES = {
  '': home.render, ruta: route.render, paso: step.render, notas: notes.notes, biblioteca: notes.library, repaso: review.render,
  mercado: market.render, guia: guide.render, entrenador: coach.render, portfolio: portfolio.render, ajustes: settings.render
};
const NAV = [['', 'Hoy', 'home'], ['ruta', 'Mi ruta', 'route'], ['repaso', 'Repaso', 'repeat'], ['notas', 'Mis notas', 'file'], ['biblioteca', 'Biblioteca', 'book'], ['entrenador', 'Entrenador', 'chat'], ['mercado', 'Mercado', 'chart'], ['portfolio', 'Portfolio', 'user'], ['guia', 'Guía', 'spark']];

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
      <div class="side-foot">${store.isDemo() ? 'Modo demo' : `Ruta al ${percent()}%`}<br>Tus datos están solo en tu navegador.</div>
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
  $$('.nav-item').forEach(a => a.classList.toggle('on', a.dataset.h === name));
  const fn = ROUTES[name] || ROUTES[''];
  if (store.isDemo() && !$('.banner')) { }
  view.innerHTML = '';
  if (store.isDemo()) view.insertAdjacentHTML('afterbegin', `<div class="banner">${icon('user', 16)} Estás viendo datos de ejemplo; no se guarda nada. <span class="sp"></span><button class="btn sm" id="exitDemo">Salir del modo demo</button></div><div id="vv"></div>`);
  else view.insertAdjacentHTML('afterbegin', '<div id="vv"></div>');
  $('#exitDemo')?.addEventListener('click', () => store.setDemo(false));
  try { await fn($('#vv'), args); } catch (e) { console.error(e); $('#vv').innerHTML = `<div class="card"><h2>Algo ha fallado</h2><p class="muted">${esc(e.message)}</p><a class="btn" href="#/">Volver al inicio</a></div>`; }
  window.scrollTo(0, 0);
  chatdock.mount();
}

function onboarding() {
  let goal = 'soc', hours = 1.5;
  const draw = () => {
    $('#app').innerHTML = `<div style="max-width:640px;margin:0 auto;padding:56px 22px 80px">
    <div class="logo" style="padding-left:0"><i>${icon('shield', 16)}</i>CiberRuta</div>
    <h1 style="font-size:32px;margin:22px 0 10px">Tu mentor de ciberseguridad, paso a paso</h1>
    <p class="muted" style="font-size:16px">Elige tu especialidad y cada día sabrás exactamente qué hacer: qué aprender, qué practicar (en recursos reales y gratuitos), qué repasar y qué certificación toca. Gratis, sin cuenta, y tus datos se quedan en tu navegador.</p>
    <label class="f" for="nm" style="margin-top:28px">¿Cómo te llamas? <span class="faint">(opcional)</span></label><input type="text" id="nm" placeholder="Tu nombre">
    <label class="f">¿Hacia dónde quieres ir?</label>
    <div class="stack" style="margin-top:8px">${Object.entries(SPECIALTIES).map(([id, v]) => `<button class="choice ${goal === id ? 'on' : ''}" data-g="${id}"><span class="e" style="color:var(--acc)">${icon(SPEC_ICON[id] || 'shield', 22)}</span><span><b>${esc(v.t)}</b><span>${esc(v.blurb)}</span></span></button>`).join('')}</div>
    <label class="f" for="hr" style="margin-top:22px">¿Cuánto tiempo puedes dedicar cada día?</label>
    <select id="hr">${[0.5, 1, 1.5, 2, 3, 4, 6, 8, 12].map(h => `<option value="${h}" ${hours === h ? 'selected' : ''}>${h < 1 ? '30 minutos' : h + (h === 1 ? ' hora' : ' horas')}</option>`).join('')}</select>
    <div class="row" style="margin-top:30px"><button class="btn primary lg" id="go">Crear mi ruta ${icon('arrow', 18)}</button><button class="btn ghost" id="dm">Primero quiero verla con un ejemplo</button></div>
    <p class="xs faint" style="margin-top:22px">Los sueldos y precios que verás son estimaciones o datos con fuente y fecha. Nada de lo que escribas se envía a ningún servidor.</p></div>`;
    $$('.choice').forEach(b => b.addEventListener('click', () => { goal = b.dataset.g; hours = +$('#hr').value; const n = $('#nm').value; draw(); $('#nm').value = n; }));
    $('#go').addEventListener('click', () => { store.update(s => { s.onboarded = true; s.profile.name = $('#nm').value.trim(); s.profile.goal = goal; s.profile.hours = +$('#hr').value; s.profile.start = today(); }); location.hash = '#/'; router().then(maybeTour); });
    $('#dm').addEventListener('click', () => store.setDemo(true));
  };
  draw();
}

async function boot() {
  store.load();
  document.documentElement.dataset.theme = store.get().settings.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  try { window.__feed = await fetch('data/feed.json?v=' + today()).then(r => r.json()); } catch { window.__feed = { items: [], updated: '' }; }
  addEventListener('hashchange', router);
  store.onChange(() => { const due = dueCards().length; const b = $('.nav-item[data-h=repaso] .badge'); if (b) b.textContent = due; const f = $('.side-foot'); if (f && !store.isDemo()) f.firstChild.textContent = `Ruta al ${percent()}%`; });
  router();
}
boot();
