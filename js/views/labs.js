/* Laboratorios verificables: lista y ejecución */
import * as store from '../store.js';
import { $, esc, today, toast, uid } from '../util.js';
import { icon } from '../icons.js';
import { md } from '../md.js';
import { pageH } from '../ui.js';
import { modById } from '../../data/course.js';
import { routeModules } from '../curriculum.js';
import { LABS, labById, labsOf, newTok } from '../labs.js';
import { filesHTML, bindFiles } from '../openui.js';
import { addXP, confetti } from '../quiz.js';
import { play } from '../sound.js';

const get = id => store.get().labs?.[id];
const put = (id, patch) => store.update(s => { s.labs = s.labs || {}; s.labs[id] = { ...(s.labs[id] || {}), ...patch }; });
export const labDone = id => !!get(id)?.done;
const inline = t => md(t).replace(/^<div class="md">|<\/div>$/g, '').replace(/^<p>([\s\S]*?)<\/p>$/, '$1');

function list(root) {
  const mine = routeModules(), rest = Object.keys(modById).filter(m => !mine.includes(m) && labsOf(m).length);
  const block = m => labsOf(m).length ? `<div class="mod-h"><h2>${esc(modById[m].t)}</h2></div><div class="list">${labsOf(m).map(l => `<a class="item" href="#/labs/${l.id}"><span class="dot ${labDone(l.id) ? 'done' : ''}">${labDone(l.id) ? icon('check', 12) : ''}</span><span class="t"><b>${esc(l.t)}</b><span>${l.min} min · ${esc(l.need)}</span></span>${icon('arrow', 15)}</a>`).join('')}</div>` : '';
  root.innerHTML = pageH('Laboratorios', 'Haz algo de verdad, pega el resultado y la app lo comprueba. Aquí no se aprueba leyendo.', `${LABS.filter(l => labDone(l.id)).length} de ${LABS.length} superados`) +
    mine.map(block).join('') + (rest.length ? `<details class="more" style="margin-top:22px"><summary>De otras rutas</summary>${rest.map(block).join('')}</details>` : '');
}

export function render(root, [id]) {
  const l = labById[id]; if (!l) return list(root);
  if (!get(id)?.tok) put(id, { tok: newTok(), out: '' });
  const st = get(id), files = l.files ? l.files(st.tok) : [];
  root.innerHTML = `<a class="btn ghost sm" href="#/labs" style="margin:-8px 0 14px -10px">${icon('back', 15)} Laboratorios</a>
    ${pageH(l.t, esc(l.why), modById[l.mod].t)}
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:14px"><span class="pill">${l.min} min</span><span class="pill">${esc(l.need)}</span><span class="pill acc">Tu código: <b class="mono" style="margin-left:5px">${esc(st.tok)}</b></span>${st.done ? '<span class="pill ok">Superado</span>' : ''}</div>
    <div class="callout sm" style="margin-bottom:14px">${icon('lock', 15)} Solo en equipos y cuentas tuyos. No pegues contraseñas, claves ni datos de una empresa.${l.warn ? ' ' + esc(l.warn) : ''}${l.net ? ' ' + esc(l.net) : ''}</div>
    <div class="card"><h2>Hazlo</h2><ol class="md" style="padding-left:1.2em;margin:12px 0">${l.steps(st.tok).map(s => `<li style="margin:10px 0">${inline(s)}</li>`).join('')}</ol>
      ${l.url ? `<a class="btn sm" href="${esc(l.url)}" target="_blank" rel="noopener">Abrir la web oficial ${icon('ext', 14)}</a>` : ''}${filesHTML(files)}</div>
    <div class="card"><h2>Demuéstralo</h2><label class="f" for="out">${esc(l.ask)}</label>${l.short ? `<input type="text" id="out" autocomplete="off" spellcheck="false" style="font-family:var(--mono)" value="${esc(st.out || '')}">` : `<textarea id="out" spellcheck="false" style="min-height:190px;font-family:var(--mono);font-size:13px">${esc(st.out || '')}</textarea>`}
      <div class="row" style="margin-top:12px"><button class="btn primary" id="go">${icon('check', 16)} Comprobar</button><span class="sp"></span>${st.done ? '' : `<button class="btn ghost sm" id="later">${st.later ? 'Volver a proponérmelo' : 'No puedo hacerlo ahora'}</button>`}<button class="btn ghost sm" id="new">Repetir con otro código</button></div>
      <div id="res" role="status" style="margin-top:14px"></div></div>`;
  bindFiles(root, files);
  $('#out', root).addEventListener('input', e => put(id, { out: e.target.value.slice(0, 60000) }));
  $('#later', root)?.addEventListener('click', () => { const v = !get(id).later; put(id, { later: v }); toast(v ? 'Fuera de tu plan de hoy. Sigue aquí cuando quieras' : 'Volverá a tu plan'); render(root, [id]); });
  $('#new', root).addEventListener('click', () => { if ((get(id).out || '').trim() && !confirm('Se borrará lo que has pegado y tendrás un código nuevo. ¿Seguir?')) return; put(id, { tok: newTok(), out: '' }); render(root, [id]); window.scrollTo(0, 0); });
  $('#go', root).addEventListener('click', async () => {
    const x = $('#out', root).value; if (!x.trim()) return toast('Pega primero el resultado');
    const b = $('#go', root); b.disabled = true; let r;
    try { r = await l.check(x, st.tok); } catch (e) { $('#res', root).innerHTML = `<div class="callout sm">${esc(e.message || 'No se pudo comprobar')}</div>`; b.disabled = false; return; }
    b.disabled = false; const ok = r.every(c => c.ok);
    $('#res', root).innerHTML = r.map(c => `<div class="row sm" style="gap:8px;align-items:flex-start;margin:7px 0"><span class="case-r ${c.ok ? 'ok' : 'bad'}">${c.ok ? '✓' : '✗'}</span><span>${esc(c.t)}${!c.ok && c.tip ? `<span class="faint"> · ${esc(c.tip)}</span>` : ''}</span></div>`).join('') + (ok ? `<div class="row" style="margin-top:14px;flex-wrap:wrap"><b>Laboratorio superado.</b><span class="sp"></span><button class="btn" id="nt">${icon('file', 16)} Guardar como nota de portfolio</button></div>` : '');
    if (!ok) return play('bad');
    play('solved'); const first = !get(id).done; put(id, { done: get(id).done || today(), n: (get(id).n || 0) + (get(id).okTok === st.tok ? 0 : 1), okTok: st.tok }); store.markToday();
    if (first) { addXP(50); confetti(70); toast('Laboratorio superado · +50 XP'); }
    $('#nt', root)?.addEventListener('click', () => { const nid = uid(); store.update(s => s.notes.unshift({ id: nid, title: `Laboratorio: ${l.t}`, body: `# Laboratorio: ${l.t}\n\n> Hecho en mi propio laboratorio y comprobado por CiberRuta el ${today()}.\n\n## Objetivo\n${l.why}\n\n## Qué hice\n${l.steps(st.tok).map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n## Resultado\n\`\`\`text\n${x.slice(0, 3000)}\n\`\`\`\n\n## Qué aprendí\n`, date: today(), portfolio: true })); location.hash = '#/notas/' + nid; });
  });
}
