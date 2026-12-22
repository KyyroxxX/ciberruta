/* Widget de un caso: archivos, preguntas y corrección automática. Lo usan el repaso y las investigaciones. */
import { esc, toast, copy, download } from './util.js';
import { play } from './sound.js';
const DIFF = ['', 'Base', 'Medio', 'Difícil', 'Experto'];

export function caseWidget(el, c, { ans = [], onAns = () => {}, onSolved = () => {}, badge = '', eyebrow = 'Caso práctico', actions = '' } = {}) {
  const u = 'k' + Math.random().toString(36).slice(2, 7);
  el.innerHTML = `<div class="case"><div class="row"><span class="eyebrow" style="margin:0">${esc(eyebrow)}</span>${c.d ? `<span class="pill">${DIFF[c.d]}${c.d >= 3 ? ' · sin pistas' : ''}</span>` : ''}<span class="sp"></span>${badge}</div>
    <h2 style="margin:8px 0 4px">${esc(c.title)}</h2><p class="muted" style="margin:0 0 12px">${esc(c.intro)}</p>
    ${c.files.map((f, i) => `<div class="case-f"><div class="row"><b class="mono">${esc(f.name)}</b><span class="xs faint">${f.text.split('\n').length} líneas</span><span class="sp"></span><button class="btn sm" data-cp="${i}">Copiar</button><button class="btn sm" data-dl="${i}">Descargar</button></div><pre>${esc(f.text)}</pre></div>`).join('')}
    ${c.questions.map((q, i) => `<div class="case-q"><label class="f" for="${u}q${i}">${i + 1}. ${esc(q.q)}</label><div class="row"><input type="text" id="${u}q${i}" data-i="${i}" autocomplete="off" spellcheck="false" value="${esc(ans[i] || '')}"><span class="case-r" id="${u}r${i}"></span></div><div class="xs faint" id="${u}h${i}" hidden>${esc(q.hint)}</div></div>`).join('')}
    <div class="row" style="margin-top:14px"><button class="btn primary" data-go>Comprobar</button>${c.d >= 3 ? '' : '<button class="btn" data-hint>Pista</button>'}<span class="sp"></span>${actions}</div></div>`;
  let tries = 0, hinted = false; const $ = s => el.querySelector(s), val = i => $(`#${u}q${i}`).value;
  el.querySelectorAll('input[data-i]').forEach(inp => inp.addEventListener('input', () => onAns(+inp.dataset.i, inp.value)));
  el.querySelectorAll('[data-cp]').forEach(b => b.addEventListener('click', async () => toast((await copy(c.files[+b.dataset.cp].text)) ? 'Copiado' : 'No se pudo copiar')));
  el.querySelectorAll('[data-dl]').forEach(b => b.addEventListener('click', () => download(c.files[+b.dataset.dl].name, c.files[+b.dataset.dl].text)));
  const mark = () => c.questions.map((q, i) => { const ok = !!val(i).trim() && q.ok(val(i)); const r = $(`#${u}r${i}`); r.textContent = val(i).trim() ? (ok ? '✓' : '✗') : ''; r.className = 'case-r ' + (ok ? 'ok' : 'bad'); return ok; });
  $('[data-go]').addEventListener('click', () => { const res = mark(), good = res.filter(Boolean).length; if (good === res.length) { play('solved'); onSolved(!tries && !hinted); } else { tries++; play('bad'); toast(`${good} de ${res.length}. Revisa las marcadas con ✗`); } });
  $('[data-hint]')?.addEventListener('click', () => { hinted = true; const i = mark().findIndex(x => !x); if (i < 0) return toast('Ya las tienes todas'); $(`#${u}h${i}`).hidden = false; $(`#${u}q${i}`).focus(); });
  return { mark, allOk: () => mark().every(Boolean) };
}
