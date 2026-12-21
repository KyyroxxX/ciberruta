import * as store from './store.js';
import * as ai from './ai.js';
import { $, esc, copy, toast } from './util.js';
import { icon } from './icons.js';
import { md } from './md.js';
import { aiStatus } from './ui.js';
import { progressSummary } from './core.js';
import { MEMORY_RULE, extractMemory } from './profile.js';
import { cachedStep } from './curriculum.js';

let open = false, busy = false, hist = [];
const ctxLine = () => {
  const h = location.hash.replace(/^#\/?/, '').split('/'); let where = 'la pantalla «' + (h[0] || 'Hoy') + '»';
  if (h[0] === 'paso' && h[1]) { const st = cachedStep(h[1]); if (st) where = `la sesión «${st.t}» (fase ${(store.get().progress[h[1]]?.phase ?? 0) + 1} de 6; objetivo: ${st.why || ''}; tarea: ${(st.do || []).slice(0, 3).join(' | ')})`; }
  return `El usuario está en ${where}. ${progressSummary()}`;
};
const sys = () => ai.mentorSystem(`Respondes dentro de un chat flotante de la app: sé breve (máx. ~180 palabras salvo que pidan más), usa listas cortas y da pistas antes que soluciones completas. Contexto: ${ctxLine()}\n${MEMORY_RULE}`);

export function mount() {
  if ($('#chatFab')) return;
  hist = (store.get().chat || []).slice(-30);
  const fab = document.createElement('button'); fab.id = 'chatFab'; fab.className = 'chat-fab'; fab.setAttribute('aria-label', 'Abrir chat con el mentor'); fab.innerHTML = icon('chat', 22) + '<span>Mentor</span>';
  const dock = document.createElement('aside'); dock.id = 'chatDock'; dock.className = 'chat-dock'; dock.hidden = true;
  dock.innerHTML = `<span class="cd-rs l" data-d="l"></span><span class="cd-rs t" data-d="t"></span><span class="cd-rs c" data-d="c" title="Arrastra para cambiar el tamaño"></span>
  <div class="cd-h"><span class="cd-av">${icon('shield', 18)}</span><div class="cd-t"><b>Mentor</b><span id="cdSt"></span></div><span class="sp"></span>
    <button class="btn ghost sm" id="cdMax" title="Ampliar o reducir" aria-label="Ampliar o reducir">${icon('expand', 15)}</button><button class="btn ghost sm" id="cdClr" title="Borrar conversación" aria-label="Borrar conversación">${icon('trash', 15)}</button><button class="btn ghost sm" id="cdX" aria-label="Cerrar">${icon('x', 16)}</button></div>
  <div class="cd-b chat" id="cdMsgs"></div>
  <div class="cd-chips" id="cdChips"></div>
  <form class="cd-f" id="cdForm"><div class="cd-box"><textarea id="cdIn" rows="1" placeholder="Pregunta lo que quieras…"></textarea><button class="btn primary" id="cdSend" type="submit" aria-label="Enviar">${icon('arrow', 18)}</button></div></form>
  <div class="cd-hint">Enter envía · Mayús+Enter salto de línea · arrastra el borde para cambiar el tamaño</div>`;
  document.body.append(fab, dock);
  const sz = JSON.parse(localStorage.getItem('ciberruta:chatsize') || 'null'); if (sz) { dock.style.width = sz.w + 'px'; dock.style.height = sz.h + 'px'; }
  if (localStorage.getItem('ciberruta:chatmax') === '1') dock.classList.add('max');
  fab.onclick = toggle; $('#cdX', dock).onclick = toggle;
  $('#cdMax', dock).onclick = () => { dock.classList.toggle('max'); localStorage.setItem('ciberruta:chatmax', dock.classList.contains('max') ? '1' : '0'); };
  $('#cdClr', dock).onclick = () => { hist = []; save(); paint(); };
  dock.querySelectorAll('.cd-rs').forEach(h => h.addEventListener('pointerdown', e => {
    e.preventDefault(); dock.classList.remove('max'); h.setPointerCapture(e.pointerId);
    const r = dock.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, d = h.dataset.d, mw = innerWidth - 24, mh = innerHeight - 24; document.body.classList.add('resizing');
    const mv = ev => { if (d !== 't') dock.style.width = Math.max(320, Math.min(mw, r.width + (sx - ev.clientX))) + 'px'; if (d !== 'l') dock.style.height = Math.max(380, Math.min(mh, r.height + (sy - ev.clientY))) + 'px'; };
    const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); document.body.classList.remove('resizing'); const b = dock.getBoundingClientRect(); localStorage.setItem('ciberruta:chatsize', JSON.stringify({ w: Math.round(b.width), h: Math.round(b.height) })); };
    h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up);
  }));
  addEventListener('resize', () => { const b = dock.getBoundingClientRect(); if (b.width > innerWidth - 24) dock.style.width = innerWidth - 24 + 'px'; if (b.height > innerHeight - 24) dock.style.height = innerHeight - 24 + 'px'; });
  $('#cdForm', dock).addEventListener('submit', e => { e.preventDefault(); send($('#cdIn', dock).value); });
  $('#cdIn', dock).addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e.target.value); } });
  $('#cdIn', dock).addEventListener('input', e => { e.target.style.height = 'auto'; e.target.style.height = Math.min(140, e.target.scrollHeight) + 'px'; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && open && !$('#tour')) toggle(); });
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
  m.innerHTML = hist.length ? hist.map(x => `<div class="msg ${x.role === 'user' ? 'u' : 'a'}">${x.role === 'user' ? esc(x.content).replace(/\n/g, '<br>') : md(x.content) + (x.copy ? '<button class="btn sm" data-copy style="margin-top:8px">Copiar prompt</button>' : '') + (x.cut ? '<div class="xs faint" style="margin-top:8px">La respuesta se cortó por longitud. <button class="btn sm" data-cont>Continuar</button></div>' : '')}</div>`).join('') : `<div class="cd-welcome"><h3>Hola, soy tu mentor</h3><p class="muted sm" style="margin:0">Sé en qué sesión estás: pregúntame «no entiendo esto», pídeme una pista o un ejemplo. No pegues datos reales de tu empresa ni de clientes.</p></div>`;
  if (busy) m.insertAdjacentHTML('beforeend', '<div class="msg a"><span class="typing"><i></i><i></i><i></i></span></div>');
  m.querySelectorAll('[data-copy]').forEach((b, i) => { const item = hist.filter(x => x.copy)[i]; b.onclick = async () => toast((await copy(item.copy)) ? 'Prompt copiado' : 'No se pudo copiar'); });
  m.querySelector('[data-cont]')?.addEventListener('click', () => { const l = hist[hist.length - 1]; if (l) l.cut = false; send('Continúa exactamente donde lo dejaste, sin repetir lo anterior.'); });
  m.scrollTop = 1e9;
}
async function send(text) {
  text = (text || '').trim(); if (!text || busy) return; $('#cdIn').value = ''; $('#cdIn').style.height = 'auto';
  hist.push({ role: 'user', content: text }); busy = true; paint();
  try {
    const msgs = hist.slice(-12).map(({ role, content }) => ({ role, content }));
    let full = '', r;
    for (let i = 0; i < 6; i++) { /* si se corta por longitud, sigue solo hasta 6 tandas */
      r = await ai.ask({ system: sys(), messages: msgs, tier: 'fast', maxTokens: 4000, demo: 'Respuesta de ejemplo (modo demo). Con una IA conectada te contestaría aquí con pistas sobre tu paso actual.' });
      full += r.text;
      if (!r.truncated) break;
      msgs.push({ role: 'assistant', content: r.text.trimEnd() }, { role: 'user', content: 'Continúa exactamente donde lo dejaste, sin repetir nada.' });
    }
    const { clean, saved } = extractMemory(full);
    hist.push({ role: 'assistant', content: clean || full, cut: !!r.truncated });
    if (saved) toast(saved === 1 ? 'Anotado en tu memoria' : `${saved} datos anotados en tu memoria`);
  } catch (e) {
    const full = `${sys()}\n\n${hist.filter(x => x.role === 'user').slice(-1)[0].content}`;
    hist.push({ role: 'assistant', content: `**No pude usar la IA.** ${e.message}\n\nConfigúrala en [Ajustes](#/ajustes) o copia el prompt y pégalo en cualquier chat.`, copy: full });
  }
  busy = false; save(); paint();
}
