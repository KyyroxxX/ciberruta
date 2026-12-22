import * as store from '../store.js';
import { $, esc, today, uid, download, toast, debounce, fmtDate, fetchText, isErrorPage } from '../util.js';
import { cachedStep } from '../curriculum.js';
import { icon } from '../icons.js';
import { md, fillTemplate } from '../md.js';
import { pageH } from '../ui.js';

let LIB = null;
async function lib() { if (!LIB) LIB = await fetch('content/index.json').then(r => r.json()).catch(() => []); return LIB; }
const PRIV = `<div class="callout warn sm" style="margin-bottom:18px">${icon('lock', 15)} <b>Privacidad.</b> Escribe aquí solo laboratorio, estudio y datos sintéticos. Nada de clientes, usuarios, hosts ni logs reales de tu empresa. Tus notas se guardan solo en este navegador.</div>`;

/* ---------- Biblioteca (solo lectura + plantillas) ---------- */
export async function library(root, [id]) {
  const index = await lib();
  if (id) {
    const it = index.find(x => x.id === id);
    if (!it) { root.innerHTML = pageH('No encontrado') + '<a class="btn" href="#/biblioteca">Volver</a>'; return; }
    const text = await fetchText(it.file).catch(() => '> No se pudo cargar este documento. Recarga la página.');
    root.innerHTML = `<a class="btn ghost sm" href="#/biblioteca" style="margin:-8px 0 14px -10px">${icon('back', 15)} Biblioteca</a>${pageH(it.title, '', it.type === 'plantilla' ? 'Plantilla' : 'Nota de referencia')}
    ${it.type === 'plantilla' ? `<div class="row" style="margin-bottom:18px"><button class="btn primary" id="use">${icon('plus', 16)} Usar esta plantilla</button></div>` : ''}
    <div class="card">${md(text)}</div>`;
    $('#use', root)?.addEventListener('click', () => { const nid = uid(); store.update(s => s.notes.unshift({ id: nid, title: it.title, body: fillTemplate(text, it.title), date: today(), portfolio: false })); location.hash = '#/notas/' + nid; });
    return;
  }
  const sec = (t, type) => `<div class="mod-h"><h2>${t}</h2></div><div class="list">${index.filter(x => x.type === type).map(x => `<a class="item" href="#/biblioteca/${x.id}"><span class="t"><b>${esc(x.title)}</b></span>${icon('arrow', 15)}</a>`).join('')}</div>`;
  root.innerHTML = pageH('Biblioteca', 'Referencias para consultar y plantillas profesionales para tu día a día.') + sec('Plantillas de trabajo', 'plantilla') + sec('Notas de referencia', 'nota');
}

/* Repara notas que se crearon con la página de error en vez de la plantilla */
export async function repairNotes() {
  const bad = store.get().notes.filter(n => isErrorPage(n.body)); if (!bad.length) return;
  for (const n of bad) {
    const tpl = (n.step && cachedStep(n.step)?.tpl) || '12-nota-de-estudio';
    const body = await fetchText(`content/plantillas/${tpl}.md`).then(t => fillTemplate(t, n.title)).catch(() => `# ${n.title}\n\n`);
    store.update(s => { const x = s.notes.find(y => y.id === n.id); if (x && isErrorPage(x.body)) x.body = body; });
  }
}

/* ---------- Mis notas ---------- */
export function notes(root, [id]) {
  const s = store.get();
  if (id) return editor(root, id);
  const q = (root.__q || '');
  root.innerHTML = pageH('Mis notas', 'Tus apuntes, write-ups e informes. Se guardan en este navegador; expórtalos cuando quieras.') + PRIV + `
  <div class="row" style="margin-bottom:16px"><input type="search" id="q" placeholder="Buscar en mis notas…" style="max-width:320px"><span class="sp"></span><a class="btn" href="#/biblioteca">${icon('book', 16)} Usar plantilla</a><button class="btn primary" id="new">${icon('plus', 16)} Nota nueva</button></div>
  <div id="nl"></div>`;
  const draw = () => {
    const qq = $('#q', root).value.toLowerCase();
    const list = s.notes.filter(n => !qq || (n.title + n.body).toLowerCase().includes(qq));
    $('#nl', root).innerHTML = list.length ? `<div class="list">${list.map(n => `<a class="item" href="#/notas/${n.id}"><span class="t"><b>${esc(n.title || 'Sin título')}</b><span>${fmtDate(n.date)}${n.portfolio ? ' · portfolio' : ''}</span></span>${icon('arrow', 15)}</a>`).join('')}</div>` : `<div class="empty">${s.notes.length ? 'Nada coincide con tu búsqueda.' : 'Todavía no tienes notas. Crea la primera o parte de una plantilla.'}</div>`;
  };
  $('#q', root).addEventListener('input', draw); draw();
  $('#new', root).addEventListener('click', () => { const nid = uid(); store.update(st => st.notes.unshift({ id: nid, title: '', body: '', date: today(), portfolio: false })); location.hash = '#/notas/' + nid; });
}

function editor(root, id) {
  const n = store.get().notes.find(x => x.id === id);
  if (!n) { root.innerHTML = pageH('Nota no encontrada') + '<a class="btn" href="#/notas">Volver</a>'; return; }
  root.innerHTML = `<a class="btn ghost sm" href="#/notas" style="margin:-8px 0 14px -10px">${icon('back', 15)} Mis notas</a>
  ${PRIV}
  <input type="text" id="ti" value="${esc(n.title)}" placeholder="Título" style="font-size:22px;font-weight:650;border:0;padding:6px 0;background:transparent;box-shadow:none">
  <div class="row" style="margin:10px 0 14px"><div class="seg"><button id="mEd" class="on">Escribir</button><button id="mPv">Vista previa</button></div><span class="sp"></span>
    <label class="row sm muted" style="gap:6px"><input type="checkbox" id="pf" ${n.portfolio ? 'checked' : ''}> Mostrar en mi portfolio</label>
    <button class="btn sm" id="ex">${icon('download', 15)} Exportar .md</button><button class="btn sm ghost" id="del">${icon('trash', 15)} Borrar</button></div>
  <textarea id="bd" style="min-height:58vh;font-family:var(--mono);font-size:14px">${esc(n.body)}</textarea><div id="pv" class="card" hidden></div>`;
  const sv = debounce(() => store.update(() => {}), 300);
  $('#ti', root).addEventListener('input', e => { n.title = e.target.value; sv(); });
  $('#bd', root).addEventListener('input', e => { n.body = e.target.value; sv(); });
  $('#pf', root).addEventListener('change', e => { n.portfolio = e.target.checked; store.update(() => {}); });
  const show = pv => { $('#bd', root).hidden = pv; $('#pv', root).hidden = !pv; $('#mEd', root).classList.toggle('on', !pv); $('#mPv', root).classList.toggle('on', pv); if (pv) $('#pv', root).innerHTML = md(n.body); };
  $('#mEd', root).addEventListener('click', () => show(false)); $('#mPv', root).addEventListener('click', () => show(true));
  $('#ex', root).addEventListener('click', () => download((n.title || 'nota').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.md', n.body, 'text/markdown'));
  $('#del', root).addEventListener('click', () => { if (confirm('¿Borrar esta nota? No se puede deshacer.')) { store.update(s => { s.notes = s.notes.filter(x => x.id !== id); }); location.hash = '#/notas'; } });
}
