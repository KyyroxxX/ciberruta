/* Investigación final de un módulo: varias fuentes, sin preguntas guía, y un informe */
import * as store from '../store.js';
import * as ai from '../ai.js';
import { $, esc, today, toast, uid } from '../util.js';
import { icon } from '../icons.js';
import { md } from '../md.js';
import { pageH, runAI, copyPromptBtn, aiStatus } from '../ui.js';
import { modById } from '../../data/course.js';
import { newSeed } from '../cases.js';
import { investigation, INVESTIGABLE, gradeOpen } from '../open.js';
import { openWidget, gradeText, solutionHTML } from '../openui.js';
import { addXP, confetti } from '../quiz.js';
import { play } from '../sound.js';

const MIN = 400, TRIES = 3;
const get = mod => store.get().capstone?.[mod];
const put = (mod, patch) => store.update(s => { s.capstone = s.capstone || {}; s.capstone[mod] = { ...(s.capstone[mod] || {}), ...patch }; });
export const capstoneDone = mod => !!get(mod)?.done;
const fresh = () => ({ seed: newSeed(), v: 2, rows: [], act: -1, ans: [], report: '', ok: false, tries: 0, open: false, fb: '', last: '' });

const prompt = (c, st) => `Investigación: "${c.title}". ${c.intro}\n\nHECHOS REALES DEL CASO (el alumno no los ve; úsalos para corregir):\n${c.facts}\nPrimera decisión adecuada: ${c.actions.find(a => a.ok).t}\n\nINFORME DEL ALUMNO:\n${(st.report || '').slice(0, 12000)}\n\nEvalúa el informe.`;

export function render(root, [mod]) {
  if (!INVESTIGABLE.includes(mod)) { root.innerHTML = pageH('Investigación no encontrada') + '<a class="btn" href="#/ruta">Volver a la ruta</a>'; return; }
  if (!get(mod)?.seed || get(mod).v !== 2) put(mod, fresh());
  const st = get(mod), c = investigation(mod, st.seed), m = modById[mod], left = TRIES - (st.tries || 0);
  root.innerHTML = `<a class="btn ghost sm" href="#/ruta" style="margin:-8px 0 14px -10px">${icon('back', 15)} Ruta</a>
    ${pageH('Investigación final', 'Sin preguntas guía, como en un incidente de verdad. Averigua qué pasó, decide y cuéntalo.', m.t)}
    <div id="cw"></div>
    <div class="card"><div class="row" style="flex-wrap:wrap"><button class="btn primary" id="send" ${st.ok || st.open ? 'disabled' : ''}>${icon('check', 16)} Entregar hallazgos</button><span class="xs faint">${st.ok ? 'Hechos resueltos' : st.open ? 'Caso explicado: abre otro para superarla' : `${left} entrega${left === 1 ? '' : 's'} antes de ver la explicación`}</span><span class="sp"></span><button class="btn ghost sm" id="again">Otra investigación</button></div>
      <div id="res" class="sm" style="margin-top:12px" role="status">${st.last || ''}</div>
      ${st.ok || st.open ? `<details class="more" ${st.open ? 'open' : ''}><summary>Qué pasó de verdad</summary><div style="margin-top:10px">${solutionHTML(c)}</div></details>` : ''}</div>
    <div class="card"><h2>Tu informe</h2><p class="muted sm" style="margin:4px 0 10px">Qué pasó y en qué orden, qué está afectado, qué harías primero y qué recomiendas. Como si lo fuera a leer tu responsable.</p>
      <textarea id="rep" style="min-height:220px" aria-label="Tu informe" placeholder="Resumen · Línea de tiempo · Alcance · Primera acción · Recomendaciones">${esc(st.report || '')}</textarea>
      <div class="row" style="margin-top:10px"><span class="xs faint" id="cnt"></span><span class="sp"></span><button class="btn" id="evl">${icon('spark', 16)} Que la IA lo revise</button>${!ai.hasAI() ? copyPromptBtn(() => prompt(c, get(mod))) : ''}${aiStatus()}</div>
      <div id="fb" style="margin-top:12px">${st.fb ? md(st.fb) : ''}</div></div>
    <div class="row" style="margin-top:18px;flex-wrap:wrap"><button class="btn" id="note">${icon('file', 16)} Guardar como nota de portfolio</button><span class="sp"></span>
      ${st.done ? `<span class="pill ok">Superada${st.n > 1 ? ' · ' + st.n : ''}</span>` : ''}<button class="btn primary lg" id="end">${icon('check', 18)} ${st.done ? 'Completar de nuevo' : 'Completar investigación'}</button></div>`;
  openWidget($('#cw', root), c, { rows: st.rows || [], act: st.act ?? -1, badge: st.ok ? '<span class="pill ok">Hechos correctos</span>' : '', onChange: (rows, act) => put(mod, { rows, act }) });
  $('#send', root).addEventListener('click', () => {
    const s = get(mod); if (!(s.rows || []).some(r => r.v.trim())) return toast('Declara al menos un hallazgo');
    if (s.rows.some(r => r.v.trim() && !r.r)) return toast('Di qué es cada hallazgo antes de entregar');
    if (!(s.act >= 0)) return toast('Elige tu primera decisión');
    const g = gradeOpen(c, s.rows, s.act), tries = (s.tries || 0) + 1;
    if (g.pass) { play('solved'); put(mod, { ok: true, tries, last: gradeText(g) }); toast('Investigación resuelta. Ahora escribe el informe'); }
    else { play('bad'); put(mod, { tries, open: tries >= TRIES, last: gradeText(g) }); toast(tries >= TRIES ? 'Aquí tienes qué pasó. Prueba con otro caso' : 'Todavía no: revisa las fuentes'); }
    render(root, [mod]); $('#res', root).scrollIntoView({ block: 'center' });
  });
  const count = () => { const n = $('#rep', root).value.trim().length; $('#cnt', root).textContent = n < MIN ? `${n} de ${MIN} caracteres como mínimo` : `${n} caracteres`; };
  count();
  $('#rep', root).addEventListener('input', e => { put(mod, { report: e.target.value }); count(); });
  $('#again', root).addEventListener('click', () => { const s = get(mod); if (!s.done && (s.report || '').trim() && !confirm('Se borrarán tus hallazgos y el informe de esta investigación. ¿Seguir?')) return; put(mod, fresh()); render(root, [mod]); window.scrollTo(0, 0); });
  $('#evl', root).addEventListener('click', async () => {
    if ((get(mod).report || '').trim().length < 80) return toast('Escribe primero el informe');
    const p = prompt(c, get(mod));
    const r = await runAI($('#fb', root), { system: ai.mentorSystem('Corriges el informe de un caso como lo haría un responsable del área. Tienes los hechos reales: señala lo que el alumno acierta, lo que omite y lo que afirma sin que los datos lo respalden. Valora orden, claridad y que la primera acción sea sensata. Termina con una nota de 0 a 10. No reescribas tú el informe.'), messages: [{ role: 'user', content: p }], tier: 'fast', maxTokens: 800, demo: 'Revisión de ejemplo (demo): la línea de tiempo es correcta, pero falta el alcance y la primera acción llega tarde. Nota: 6/10.' }, { fallbackText: p });
    if (r) put(mod, { fb: r.text });
  });
  $('#note', root).addEventListener('click', () => {
    const s0 = get(mod); if (!(s0.report || '').trim()) return toast('Escribe primero el informe');
    const id = uid(); store.update(s => s.notes.unshift({ id, title: `Investigación: ${c.title}`, body: `# Investigación: ${c.title}\n\n> Caso de laboratorio con datos sintéticos generados por CiberRuta.\n\n${s0.report}`, date: today(), portfolio: true }));
    location.hash = '#/notas/' + id;
  });
  $('#end', root).addEventListener('click', () => {
    if (!get(mod).ok) return toast(get(mod).open ? 'Este caso ya está explicado: resuelve otro' : 'Primero entrega los hallazgos correctos');
    if ((get(mod).report || '').trim().length < MIN) return toast(`El informe necesita al menos ${MIN} caracteres`);
    if (get(mod).counted === get(mod).seed) return toast('Esta ya cuenta. Abre otra investigación para repetir');
    const first = !get(mod).done; put(mod, { done: today(), n: (get(mod).n || 0) + 1, counted: get(mod).seed }); store.markToday();
    if (first) addXP(60); confetti(90); toast(first ? 'Investigación superada · +60 XP' : 'Otra investigación superada'); render(root, [mod]);
  });
}
