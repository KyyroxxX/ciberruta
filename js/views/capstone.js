/* Investigación final de un módulo: un incidente con varios archivos, preguntas que se corrigen solas y un informe */
import * as store from '../store.js';
import * as ai from '../ai.js';
import { $, esc, today, toast, uid } from '../util.js';
import { icon } from '../icons.js';
import { md } from '../md.js';
import { pageH, runAI, copyPromptBtn, aiStatus } from '../ui.js';
import { modById } from '../../data/course.js';
import { investigation, INVESTIGABLE, newSeed } from '../cases.js';
import { caseWidget } from '../caseui.js';
import { addXP, confetti } from '../quiz.js';

const MIN = 400;
const get = mod => store.get().capstone?.[mod];
const put = (mod, patch) => store.update(s => { s.capstone = s.capstone || {}; s.capstone[mod] = { ...(s.capstone[mod] || {}), ...patch }; });
export const capstoneDone = mod => !!get(mod)?.done;

const prompt = (c, st) => `Investigación: "${c.title}". ${c.intro}\n\nHECHOS REALES DEL CASO (el alumno no los ve; úsalos para corregir):\n${c.facts}\n\nINFORME DEL ALUMNO:\n${(st.report || '').slice(0, 12000)}\n\nEvalúa el informe.`;

export function render(root, [mod]) {
  if (!INVESTIGABLE.includes(mod)) { root.innerHTML = pageH('Investigación no encontrada') + '<a class="btn" href="#/ruta">Volver a la ruta</a>'; return; }
  if (!get(mod)?.seed) put(mod, { seed: newSeed(), ans: [], report: '', ok: false });
  const st = get(mod), c = investigation(mod, st.seed), m = modById[mod];
  root.innerHTML = `<a class="btn ghost sm" href="#/ruta" style="margin:-8px 0 14px -10px">${icon('back', 15)} Ruta</a>
    ${pageH('Investigación final', 'Un incidente completo con varios registros. Averigua qué pasó y cuéntalo.', m.t)}
    <div id="cw"></div>
    <div class="card"><h2>Tu informe</h2><p class="muted sm" style="margin:4px 0 10px">Qué pasó y en qué orden, qué está afectado, qué harías primero y qué recomiendas. Como si lo fuera a leer tu responsable.</p>
      <textarea id="rep" style="min-height:220px" placeholder="Resumen · Línea de tiempo · Alcance · Primera acción · Recomendaciones">${esc(st.report || '')}</textarea>
      <div class="row" style="margin-top:10px"><span class="xs faint" id="cnt"></span><span class="sp"></span><button class="btn" id="evl">${icon('spark', 16)} Que la IA lo revise</button>${!ai.hasAI() ? copyPromptBtn(() => prompt(c, get(mod))) : ''}${aiStatus()}</div>
      <div id="fb" style="margin-top:12px">${st.fb ? md(st.fb) : ''}</div></div>
    <div class="row" style="margin-top:18px"><button class="btn" id="note">${icon('file', 16)} Guardar como nota de portfolio</button><span class="sp"></span>
      ${st.done ? `<span class="pill ok">Completada${st.n > 1 ? ' · ' + st.n : ''}</span>` : ''}<button class="btn primary lg" id="end">${icon('check', 18)} ${st.done ? 'Completar de nuevo' : 'Completar investigación'}</button></div>`;
  const w = caseWidget($('#cw', root), c, { ans: st.ans || [], eyebrow: 'Incidente', badge: st.ok ? '<span class="pill ok">Hechos correctos</span>' : '<span class="pill warn">Averigua los hechos</span>',
    onAns: (i, v) => { const a = [...(get(mod).ans || [])]; a[i] = v; put(mod, { ans: a }); },
    onSolved: () => { if (!get(mod).ok) { put(mod, { ok: true }); toast('Hechos correctos. Ahora escribe el informe'); } },
    actions: '<button class="btn ghost sm" id="again">Otra investigación</button>' });
  const count = () => { const n = $('#rep', root).value.trim().length; $('#cnt', root).textContent = n < MIN ? `${n} de ${MIN} caracteres como mínimo` : `${n} caracteres`; };
  count();
  $('#rep', root).addEventListener('input', e => { put(mod, { report: e.target.value }); count(); });
  $('#again', root).addEventListener('click', () => { if (!get(mod).done && (get(mod).report || '').trim() && !confirm('Se borrarán tus respuestas y el informe de esta investigación. ¿Seguir?')) return; put(mod, { seed: newSeed(), ans: [], report: '', ok: false, fb: '' }); render(root, [mod]); window.scrollTo(0, 0); });
  $('#evl', root).addEventListener('click', async () => {
    if ((get(mod).report || '').trim().length < 80) return toast('Escribe primero el informe');
    const p = prompt(c, get(mod));
    const r = await runAI($('#fb', root), { system: ai.mentorSystem('Corriges el informe de un incidente como lo haría un responsable de SOC. Tienes los hechos reales: señala lo que el alumno acierta, lo que omite y lo que afirma sin que los datos lo respalden. Valora orden, claridad y que la primera acción sea sensata. Termina con una nota de 0 a 10. No reescribas tú el informe.'), messages: [{ role: 'user', content: p }], tier: 'fast', maxTokens: 800, demo: 'Revisión de ejemplo (demo): la línea de tiempo es correcta, pero falta el alcance y la primera acción llega tarde. Nota: 6/10.' }, { fallbackText: p });
    if (r) put(mod, { fb: r.text });
  });
  $('#note', root).addEventListener('click', () => {
    const s0 = get(mod); if (!(s0.report || '').trim()) return toast('Escribe primero el informe');
    const id = uid(); store.update(s => s.notes.unshift({ id, title: `Investigación: ${c.title}`, body: `# Investigación: ${c.title}\n\n> Caso de laboratorio con datos sintéticos generados por CiberRuta.\n\n${s0.report}`, date: today(), portfolio: true }));
    location.hash = '#/notas/' + id;
  });
  $('#end', root).addEventListener('click', () => {
    if (!w.allOk()) return toast('Aún hay hechos sin resolver: revisa las ✗');
    if ((get(mod).report || '').trim().length < MIN) return toast(`El informe necesita al menos ${MIN} caracteres`);
    const first = !get(mod).done; put(mod, { ok: true, done: today(), n: (get(mod).n || 0) + 1 }); store.markToday();
    if (first) addXP(60); confetti(90); toast(first ? 'Investigación completada · +60 XP' : 'Otra investigación completada'); render(root, [mod]);
  });
}
