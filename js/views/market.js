import * as store from '../store.js';
import * as ai from '../ai.js';
import { $, esc, today, fmtDate, toast } from '../util.js';
import { icon } from '../icons.js';
import { pageH, copyPromptBtn } from '../ui.js';
import { spec } from '../core.js';
import { OFFERS } from '../../data/offers.js';

const TOPICS = { empleo: 'Empleo', formacion: 'Formación', certificacion: 'Certificaciones', herramienta: 'Herramientas', sueldo: 'Sueldos', otro: 'Otro' };
const eur = n => n ? n.toLocaleString('es-ES') + ' €' : '';

export function searchPrompt() {
  return `Busca en la web novedades de las últimas 4 semanas útiles para alguien que quiere ser "${spec().t}" en España (certificaciones y sus precios oficiales, cursos gratuitos que hayan cambiado, herramientas, ofertas con sueldo publicado, tendencias de contratación).\nResponde SOLO con un array JSON, sin texto alrededor, de hasta 8 elementos con este formato exacto:\n[{"date":"AAAA-MM-DD","topic":"empleo|formacion|certificacion|herramienta|sueldo|otro","title":"…","summary":"1-2 frases con el dato concreto","source":"nombre de la fuente","url":"https://…"}]\nReglas: incluye solo lo que puedas respaldar con una fuente que hayas encontrado; no inventes cifras ni URLs; si no encuentras nada fiable, devuelve [].`;
}
function parse(text) { const m = text.match(/\[[\s\S]*\]/); if (!m) return []; try { return JSON.parse(m[0]).filter(x => x && x.title && x.url); } catch { return []; } }

export function render(root) {
  const s = store.get(); const feed = window.__feed || { items: [], updated: '' };
  const items = [...(s.market || []).map(x => ({ ...x, mine: true })), ...feed.items].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const salaried = OFFERS.filter(o => o.min).length;
  root.innerHTML = pageH('Mercado', 'Novedades del sector con fuente y fecha, y ofertas reales. Si un dato no tiene fuente, no te fíes.') + `
  <div class="card">
    <div class="card-h"><h2>Novedades</h2><span class="xs faint">Actualización semanal automática: ${feed.updated ? fmtDate(feed.updated) : 'sin datos'}</span></div>
    <div class="row" style="margin-bottom:6px">
      ${ai.canWebSearch() ? `<button class="btn primary" id="srch">${icon('spark', 16)} Buscar novedades ahora</button><span class="xs faint">Usa la búsqueda web de tu clave de Claude (consume crédito).</span>` : `<span class="sm muted">Para buscar tú mismo en la web, conecta tu clave de Claude en Ajustes. Mientras tanto verás las novedades que reúne la actualización semanal.</span>${copyPromptBtn(searchPrompt, 'Copiar prompt de búsqueda')}`}
    </div>
    <div id="mOut"></div>
    <div class="list" style="margin-top:14px">${items.length ? items.map(i => `<a class="item" href="${esc(i.url)}" target="_blank" rel="noopener noreferrer" style="align-items:flex-start"><span class="t"><b>${esc(i.title)}</b><span>${esc(i.summary)}</span><span class="xs faint" style="display:block;margin-top:4px">${fmtDate(i.date)} · ${esc(TOPICS[i.topic] || 'Otro')} · Fuente: ${esc(i.source)}${i.mine ? ' · tu búsqueda' : ''}</span></span>${icon('ext', 15)}</a>`).join('') : '<div class="empty">Aún no hay novedades.</div>'}</div>
  </div>
  <div class="card">
    <div class="card-h"><h2>Ofertas reales vistas</h2><span class="xs faint">${OFFERS.length} ofertas · ${salaried} con sueldo publicado · 21/12/2026</span></div>
    <p class="muted sm">Los sueldos son brutos anuales y solo aparecen si la oferta los publicaba. Pueden haber caducado: abre el enlace para comprobarlo.</p>
    <div style="overflow:auto"><table class="t"><thead><tr><th>Puesto</th><th>Modalidad</th><th>Sueldo</th><th></th></tr></thead><tbody>
    ${OFFERS.slice().sort((a, b) => (b.min || 0) - (a.min || 0)).map(o => `<tr><td><b>${esc(o.puesto)}</b><div class="xs faint">${esc(o.empresa)}</div></td><td class="sm muted">${esc(o.modalidad)}</td><td>${o.min ? `<b>${eur(o.min)}–${eur(o.max)}</b>` : '<span class="faint">No consta</span>'}</td><td><a class="btn sm" href="${esc(o.url)}" target="_blank" rel="noopener noreferrer">Abrir ${icon('ext', 13)}</a></td></tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="card flat"><b>Sueldos estimados de tu ruta</b><p class="muted sm" style="margin:6px 0 0">${esc(spec().pay)}. Son estimaciones orientativas: contrástalas con las ofertas de arriba.</p></div>`;
  $('#srch', root)?.addEventListener('click', async () => {
    const out = $('#mOut', root); out.innerHTML = '<span class="spin"></span> <span class="muted">Buscando en la web…</span>';
    try {
      const r = await ai.ask({ system: ai.mentorSystem('Hoy es ' + today() + '.'), messages: [{ role: 'user', content: searchPrompt() }], web: true, maxTokens: 2500 });
      const found = parse(r.text).map(x => ({ date: x.date || today(), topic: x.topic || 'otro', title: String(x.title).slice(0, 160), summary: String(x.summary || '').slice(0, 400), source: String(x.source || 'web'), url: String(x.url) })).filter(x => /^https?:\/\//.test(x.url));
      store.update(st => { st.market = [...found, ...(st.market || []).filter(m => !found.find(f => f.url === m.url))].slice(0, 40); });
      toast(found.length ? `${found.length} novedades añadidas` : 'No encontré nada fiable nuevo'); render(root);
    } catch (e) { out.innerHTML = `<div class="callout warn">${esc(e.message)}</div>`; }
  });
}
