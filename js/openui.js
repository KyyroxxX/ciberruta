/* Interfaz de una investigación abierta: archivos, hallazgos que declaras tú y primera decisión */
import { esc, toast, copy, download } from './util.js';
import { icon } from './icons.js';
import { ROLES } from './open.js';

export const filesHTML = files => files.map((f, i) => `<div class="case-f"><div class="row"><b class="mono">${esc(f.name)}</b><span class="xs faint">${f.text.split('\n').length} líneas</span><span class="sp"></span><button class="btn sm" data-cp="${i}">Copiar</button><button class="btn sm" data-dl="${i}">Descargar</button></div><pre tabindex="0" aria-label="Contenido de ${esc(f.name)}">${esc(f.text)}</pre></div>`).join('');
export function bindFiles(el, files) {
  el.querySelectorAll('[data-cp]').forEach(b => b.addEventListener('click', async () => toast((await copy(files[+b.dataset.cp].text)) ? 'Copiado' : 'No se pudo copiar')));
  el.querySelectorAll('[data-dl]').forEach(b => b.addEventListener('click', () => download(files[+b.dataset.dl].name, files[+b.dataset.dl].text)));
}

/* rows: [{r, v}] · act: índice de la decisión · onChange(rows, act) guarda; no corrige nada por sí solo */
export function openWidget(el, c, { rows = [], act = -1, onChange = () => {}, eyebrow = 'Investigación abierta', badge = '' } = {}) {
  let R = rows.length ? rows.map(r => ({ ...r })) : [{ r: '', v: '' }, { r: '', v: '' }, { r: '', v: '' }], A = act;
  const roles = Object.entries(ROLES).filter(([k]) => c.truth.some(t => t.r === k) || !['hallazgo'].includes(k)), u = 'o' + Math.random().toString(36).slice(2, 7);
  el.innerHTML = `<div class="case"><div class="row"><span class="eyebrow" style="margin:0">${esc(eyebrow)}</span><span class="sp"></span>${badge}</div><h2 style="margin:8px 0 4px">${esc(c.title)}</h2><p class="muted" style="margin:0 0 12px">${esc(c.intro)}</p>${filesHTML(c.files)}
    <h3 style="margin:20px 0 4px">Tus hallazgos</h3><p class="muted sm" style="margin:0 0 10px">Nadie te dice qué buscar ni cuántos hay. Un hecho por línea. Lo que declares sin relación con el ataque resta.</p>
    <div data-rows></div><button class="btn sm" data-add>${icon('plus', 14)} Añadir hallazgo</button>
    <h3 style="margin:22px 0 8px">Tu primera decisión</h3><div>${c.actions.map((a, i) => `<label class="choice ${i === A ? 'on' : ''}" style="margin-bottom:8px"><input type="radio" name="${u}" value="${i}" ${i === A ? 'checked' : ''} style="margin-top:4px"><span>${esc(a.t)}</span></label>`).join('')}</div></div>`;
  bindFiles(el, c.files);
  const box = el.querySelector('[data-rows]'), emit = () => onChange(R.map(r => ({ ...r })), A);
  const draw = focus => {
    box.innerHTML = R.map((r, i) => `<div class="row" style="gap:8px;margin-bottom:8px;flex-wrap:wrap"><select data-r="${i}" aria-label="Qué es el hallazgo ${i + 1}" style="flex:1;min-width:190px"><option value="">Qué es…</option>${roles.map(([k, t]) => `<option value="${k}" ${r.r === k ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select><input type="text" data-v="${i}" value="${esc(r.v)}" aria-label="Valor del hallazgo ${i + 1}" placeholder="Valor exacto" autocomplete="off" spellcheck="false" style="flex:1.4;min-width:170px;font-family:var(--mono)"><button class="btn ghost sm" data-x="${i}" aria-label="Quitar hallazgo ${i + 1}">${icon('x', 14)}</button></div>`).join('');
    box.querySelectorAll('[data-r]').forEach(s => s.addEventListener('change', () => { R[+s.dataset.r].r = s.value; emit(); }));
    box.querySelectorAll('[data-v]').forEach(s => s.addEventListener('input', () => { R[+s.dataset.v].v = s.value; emit(); }));
    box.querySelectorAll('[data-x]').forEach(s => s.addEventListener('click', () => { R.splice(+s.dataset.x, 1); if (!R.length) R.push({ r: '', v: '' }); emit(); draw(); }));
    if (focus) box.querySelector(`[data-r="${R.length - 1}"]`)?.focus();
  };
  draw();
  el.querySelector('[data-add]').addEventListener('click', () => { if (R.length >= 25) return toast('Máximo 25 hallazgos'); R.push({ r: '', v: '' }); draw(true); });
  el.querySelectorAll(`input[name="${u}"]`).forEach(x => x.addEventListener('change', () => { A = +x.value; el.querySelectorAll('.choice').forEach(l => l.classList.toggle('on', l.contains(x))); emit(); }));
  return { value: () => ({ rows: R, act: A }) };
}

/* Qué falta, por tipos, sin decir qué línea falla */
export function gradeText(g) {
  const p = [`<b>${g.found} de ${g.total}</b> hechos encontrados.`], m = Object.entries(g.miss).map(([r, n]) => `${n} × ${esc(ROLES[r].toLowerCase())}`);
  if (m.length) p.push('Te falta: ' + m.join(' · ') + '.');
  if (g.misrole) p.push(`${g.misrole} valor${g.misrole > 1 ? 'es son correctos, pero están mal clasificados' : ' es correcto, pero está mal clasificado'}.`);
  if (g.wrong) p.push(`${g.wrong} declarado${g.wrong > 1 ? 's' : ''} sin relación con el ataque: revisa si tiene${g.wrong > 1 ? 'n' : ''} otra explicación.`);
  p.push(g.actOk ? 'La primera decisión es la adecuada.' : 'La primera decisión no es la mejor: piensa qué frena el daño sin perder evidencias.');
  return p.join(' ');
}
export const solutionHTML = c => `<p style="margin:0 0 10px">${esc(c.facts)}</p><ul style="margin:0;padding-left:1.2em">${c.truth.map(t => `<li style="margin:6px 0"><b class="mono">${esc(t.v.join(' / '))}</b> · ${esc(ROLES[t.r])}. ${esc(t.why)}</li>`).join('')}</ul><p style="margin:12px 0 0"><b>Primera decisión:</b> ${esc(c.actions.find(a => a.ok).t)}.</p>`;
