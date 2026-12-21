import * as store from './store.js';
import * as ai from './ai.js';
import { $, esc, copy, toast } from './util.js';
import { icon } from './icons.js';
import { md } from './md.js';
import { aiStatus } from './ui.js';
import { progressSummary } from './core.js';
import { cachedStep } from './curriculum.js';

let open = false, busy = false, hist = [];
const ctxLine = () => {
  const h = location.hash.replace(/^#\/?/, '').split('/'); let where = 'la pantalla «' + (h[0] || 'Hoy') + '»';
  if (h[0] === 'paso' && h[1]) { const st = cachedStep(h[1]); if (st) where = `la sesión «${st.t}» (fase ${(store.get().progress[h[1]]?.phase ?? 0) + 1} de 6; objetivo: ${st.why || ''}; tarea: ${(st.do || []).slice(0, 3).join(' | ')})`; }
  return `El usuario está en ${where}. ${progressSummary()}`;
};
const sys = () => ai.mentorSystem(`Respondes dentro de un chat flotante de la app: sé breve (máx. ~180 palabras salvo que pidan más), usa listas cortas y da pistas antes que soluciones completas. Contexto: ${ctxLine()}`);

export function mount() {
  if ($('#chatFab')) return;
  hist = (store.get().chat || []).slice(-30);
  const fab = document.createElement('button'); fab.id = 'chatFab'; fab.className = 'chat-fab'; fab.setAttribute('aria-label', 'Abrir chat con el mentor'); fab.innerHTML = icon('chat', 22) + '<span>Mentor</span>';
  const dock = document.createElement('aside'); dock.id = 'chatDock'; dock.className = 'chat-dock'; dock.hidden = true;
  dock.innerHTML = `<div class="cd-h"><div><b>Mentor</b><div class="xs faint" id="cdSt"></div></div><span class="sp"></span><button class="btn ghost sm" id="cdClr" title="Borrar conversación">${icon('trash', 15)}</button><button class="btn ghost sm" id="cdX" aria-label="Cerrar">✕</button></div>
  <div class="cd-b chat" id="cdMsgs"></div>
  <div class="cd-chips" id="cdChips"></div>
  <form class="cd-f" id="cdForm"><textarea id="cdIn" rows="1" placeholder="Pregunta lo que quieras…"></textarea><button class="btn primary" id="cdSend" type="submit" aria-label="Enviar">${icon('arrow', 18)}</button></form>`;
  document.body.append(fab, dock);
  fab.onclick = toggle; $('#cdX', dock).onclick = toggle;
  $('#cdClr', dock).onclick = () => { hist = []; save(); paint(); };
  $('#cdForm', dock).addEventListener('submit', e => { e.preventDefault(); send($('#cdIn', dock).value); });
  $('#cdIn', dock).addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e.target.value); } });
  $('#cdIn', dock).addEventListener('input', e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(120, e.target.scrollHeight) + 'px'; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && open) toggle(); });
  addEventListener('hashchange', chips);
  paint();
}
function toggle() { open = !open; $('#chatDock').hidden = !open; $('#chatFab').hidden = open; if (open) { $('#cdSt').innerHTML = aiStatus(); chips(); paint(); setTimeout(() => $('#cdIn').focus(), 50); } }
function save() { if (!store.isDemo()) store.update(s => { s.chat = hist.slice(-30); }); }
function chips() {
  const h = location.hash.replace(/^#\/?/, '').split('/')[0]; const base = h === 'paso' ? ['Explícamelo más sencillo', 'Dame una pista', 'Ponme un ejemplo', 'Hazme 3 preguntas de test'] : ['¿Qué hago hoy y por qué?', 'Revisa mi progreso', '¿Qué certificación me conviene?', 'Hazme una pregunta de entrevista'];
  const c = $('#cdChips'); if (!c) return; c.innerHTML = base.map(t => `<button class="pill" type="button">${esc(t)}</button>`).join('');
  c.querySelectorAll('button').forEach(b => b.onclick = () => send(b.textContent));
}
function paint() {
  const m = $('#cdMsgs'); if (!m) return;
  m.innerHTML = hist.length ? hist.map(x => `<div class="msg ${x.role === 'user' ? 'u' : 'a'}">${x.role === 'user' ? esc(x.content).replace(/\n/g, '<br>') : md(x.content)}</div>`).join('') : `<div class="muted sm" style="padding:6px">Hola. Soy tu mentor. Sé en qué paso estás, así que puedes preguntarme «no entiendo esto» o «dame una pista». No pegues datos reales de tu empresa.</div>`;
  if (busy) m.insertAdjacentHTML('beforeend', '<div class="msg a"><span class="spin"></span></div>');
  m.scrollTop = 1e9;
}
async function send(text) {
  text = (text || '').trim(); if (!text || busy) return; $('#cdIn').value = ''; $('#cdIn').style.height = 'auto';
  hist.push({ role: 'user', content: text }); busy = true; paint();
  try {
    const msgs = hist.slice(-12).map(({ role, content }) => ({ role, content }));
    const r = await ai.ask({ system: sys(), messages: msgs, tier: 'fast', maxTokens: 700, demo: 'Respuesta de ejemplo (modo demo). Con una IA conectada te contestaría aquí con pistas sobre tu paso actual.' });
    hist.push({ role: 'assistant', content: r.text });
  } catch (e) {
    hist.push({ role: 'assistant', content: `**No pude usar la IA.** ${e.message}\n\nPuedes configurarla en [Ajustes](#/ajustes) o copiar este prompt a cualquier chat: pulsa el botón de abajo.` });
    const full = `${sys()}\n\n${hist.filter(x => x.role === 'user').slice(-1)[0].content}`;
    setTimeout(() => { const b = document.createElement('button'); b.className = 'btn sm'; b.textContent = 'Copiar prompt'; b.onclick = async () => toast((await copy(full)) ? 'Prompt copiado' : 'No se pudo copiar'); $('#cdMsgs')?.append(b); }, 50);
  }
  busy = false; save(); paint();
}
