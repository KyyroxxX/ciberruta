import * as store from '../store.js';
import { $, esc, download, fmtDate } from '../util.js';
import { icon } from '../icons.js';
import { md } from '../md.js';
import { pageH } from '../ui.js';
import { routeSteps, isDone, percent, spec } from '../core.js';

export function render(root) {
  const s = store.get(), pf = s.notes.filter(n => n.portfolio), done = routeSteps().filter(x => isDone(x.id));
  root.innerHTML = pageH('Portfolio', 'Lo que enseñas a una empresa: proyectos y write-ups tuyos. Márcalos desde cada nota con «Mostrar en mi portfolio».') + `
  <div class="card"><div class="row"><div><h2>${esc(s.profile.name || 'Tu nombre')}</h2><div class="muted">${esc(s.profile.headline || spec().t)}</div></div><span class="sp"></span><span class="pill ok">${percent()}% de la ruta</span></div>
  <p class="sm muted" style="margin-top:12px">${done.length} pasos completados. ${pf.length} proyectos publicables.</p></div>
  <div class="callout warn sm" style="margin:16px 0">${icon('lock', 15)} Revisa que no haya nada de clientes ni de tu empresa antes de compartir. Usa solo laboratorio y datos sintéticos.</div>
  ${pf.length ? pf.map(n => `<div class="card"><div class="card-h"><h2>${esc(n.title)}</h2><span class="xs faint">${fmtDate(n.date)}</span></div>${md(n.body)}</div>`).join('') : '<div class="card empty">Aún no hay proyectos. Completa pasos marcados «para tu portfolio» y guarda su nota.</div>'}
  <div class="row" style="margin-top:18px"><button class="btn primary" id="exp">${icon('download', 16)} Exportar como Markdown</button><button class="btn" id="prt">Imprimir / guardar PDF</button></div>`;
  $('#exp', root).addEventListener('click', () => download('portfolio.md', `# ${s.profile.name || 'Portfolio'}\n\n${s.profile.headline || spec().t}\n\n` + pf.map(n => `\n---\n\n# ${n.title}\n\n${n.body.replace(/^---[\s\S]*?---\n/, '')}`).join('\n'), 'text/markdown'));
  $('#prt', root).addEventListener('click', () => window.print());
}
