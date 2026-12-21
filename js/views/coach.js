import * as store from '../store.js';
import * as ai from '../ai.js';
import { $, esc } from '../util.js';
import { icon } from '../icons.js';
import { md } from '../md.js';
import { pageH, copyPromptBtn, aiStatus } from '../ui.js';

const SCEN = [
  { t: 'Acceso a las 3 de la mañana', d: 'Un directivo parece haber iniciado sesión desde otro país a las 3:07.', lvl: 'N1' },
  { t: 'Fuerza bruta y acierto', d: '200 fallos 4625 en 10 minutos desde una IP y después un 4624 correcto.', lvl: 'N1' },
  { t: 'Phishing que ya se abrió', d: 'Un usuario hizo clic en un enlace de un correo sospechoso hace una hora.', lvl: 'N1' },
  { t: 'PowerShell codificado', d: 'Sysmon 1 muestra powershell.exe -enc con un hijo de Word.', lvl: 'N2' },
  { t: 'Clave de AWS expuesta', d: 'GuardDuty avisa de uso de credenciales desde una IP anómala.', lvl: 'Cloud' },
  { t: 'Caso nuevo inventado (N1)', d: 'La IA inventa una alerta con logs sintéticos distinta cada vez, a tu nivel.', lvl: 'N1', gen: 'una alerta de nivel N1 (triage: falso positivo o verdadero positivo)' },
  { t: 'Caso nuevo inventado (N2)', d: 'Un incidente más complejo con varias fuentes de log para investigar.', lvl: 'N2', gen: 'un incidente de nivel N2 con 3 fuentes de log que hay que correlacionar' },
  { t: 'Caso nuevo inventado (Cloud AWS)', d: 'Un hallazgo en AWS con eventos de CloudTrail sintéticos.', lvl: 'Cloud', gen: 'un incidente en AWS con eventos CloudTrail y GuardDuty sintéticos' },
  { t: 'Entrevista técnica general', d: 'Preguntas de entrevista para analista SOC, una a una.', lvl: 'Entrevista' }
];
let hist = [], cur = null, seed = 0;

export function render(root) {
  if (!cur) {
    root.innerHTML = pageH('Entrenador', 'Practica pensar en voz alta como en una entrevista o en tu primer día. El mentor hace de jefe de turno y te evalúa.') + `<div class="row" style="margin-bottom:14px">${aiStatus()}</div>
    <div class="grid g2">${SCEN.map((s, i) => `<button class="choice" data-i="${i}"><span class="e">${icon('target', 22)}</span><span><b>${esc(s.t)}</b><span>${esc(s.d)}</span></span></button>`).join('')}</div>`;
    root.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => { cur = SCEN[+b.dataset.i]; hist = []; seed = Math.floor(Math.random() * 1e6); render(root); start(root); }));
    return;
  }
  root.innerHTML = `<a class="btn ghost sm" id="bk" style="margin:-8px 0 14px -10px">${icon('back', 15)} Escenarios</a>${pageH(cur.t, esc(cur.d))}
  <div class="card"><div class="chat" id="ch"></div>
  <div style="margin-top:14px"><textarea id="in" style="min-height:90px" placeholder="Qué harías primero y por qué…"></textarea>
  <div class="row" style="margin-top:10px"><button class="btn primary" id="send">Enviar ${icon('arrow', 16)}</button><button class="btn" id="fin">Pedir evaluación final</button>${!ai.hasAI() ? copyPromptBtn(() => transcript()) : ''}</div></div></div>`;
  $('#bk', root).addEventListener('click', () => { cur = null; hist = []; render(root); });
  $('#send', root).addEventListener('click', () => send(root, false)); $('#fin', root).addEventListener('click', () => send(root, true));
  paint(root);
}
const sys = () => ai.mentorSystem(`Haces de jefe de turno de un SOC y de entrevistador. Escenario: "${cur.t}": ${cur.d}. ${cur.gen ? 'INVENTA tú un caso NUEVO y distinto (semilla ' + seed + '): ' + cur.gen + '. Incluye la alerta y entre 6 y 12 líneas de log SINTÉTICO (IPs de documentación 203.0.113.x, hosts y usuarios inventados). El caso tiene una solución definida que NO revelas hasta la evaluación final.' : ''} Pasos: planteas el escenario y UNA pregunta; el usuario responde; tú señalas con brevedad qué ha hecho bien y qué se le ha escapado, y haces la siguiente pregunta. No des la solución completa hasta que lo pida. Si pide evaluación final, da nota 0-10, 3 fortalezas y 3 cosas a mejorar, y una tarea para practicar. Usa solo datos sintéticos.`);
const transcript = () => `${sys()}\n\n${hist.map(h => (h.role === 'user' ? 'Yo: ' : 'Mentor: ') + h.content).join('\n')}`;
function paint(root) { const ch = $('#ch', root); if (!ch) return; ch.innerHTML = hist.map(h => `<div class="msg ${h.role === 'user' ? 'u' : 'a'}">${h.role === 'user' ? esc(h.content) : md(h.content)}</div>`).join('') || '<div class="muted sm">Pulsa «Enviar» tras escribir tu primer paso.</div>'; ch.scrollTop = 1e9; }
async function start(root) { hist = [{ role: 'user', content: 'Empecemos. Plantéame el escenario y hazme la primera pregunta.' }]; await call(root); hist.shift(); paint(root); }
async function call(root) {
  const ch = $('#ch', root); const tmp = document.createElement('div'); tmp.className = 'msg a'; tmp.innerHTML = '<span class="spin"></span>'; ch?.append(tmp);
  try { const r = await ai.ask({ system: sys(), messages: hist.length && hist[0].role === 'user' ? hist : [{ role: 'user', content: 'Empecemos.' }, ...hist], tier: 'fast', maxTokens: 700, demo: 'Respuesta de ejemplo (demo): primera pregunta: ¿qué datos pedirías antes de decidir si es un falso positivo?' }); hist.push({ role: 'assistant', content: r.text }); }
  catch (e) { hist.push({ role: 'assistant', content: '**No pude usar la IA.** ' + e.message + ' Configúrala en Ajustes o usa «Copiar prompt».' }); }
  paint(root);
}
async function send(root, final) {
  const inp = $('#in', root); const t = inp.value.trim(); if (!t && !final) return;
  hist.push({ role: 'user', content: final ? (t || 'Ya está. Dame la evaluación final.') + '\n\n(Evaluación final por favor.)' : t }); inp.value = ''; paint(root); await call(root);
}
