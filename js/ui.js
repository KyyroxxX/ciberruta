import { esc, copy, toast } from './util.js';
import { icon } from './icons.js';
import { md } from './md.js';
import * as store from './store.js';
import * as ai from './ai.js';
import { resById } from '../data/resources.js';

export const pageH = (title, sub = '', eyebrow = '') => `<header class="page-h">${eyebrow ? `<div class="eyebrow">${esc(eyebrow)}</div>` : ''}<h1>${esc(title)}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;

export function resLink(id) {
  const r = resById[id]; if (!r) return '';
  const tag = r.gratis === 'si' ? '<span class="pill ok">Gratis</span>' : r.gratis === 'parcial' ? '<span class="pill warn">Gratis con límites</span>' : '<span class="pill warn">Parte gratuita</span>';
  return `<a class="res" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><div class="t"><b>${esc(r.t)}</b><span>${esc(r.nota || '')}</span></div>${tag}${icon('ext', 16)}</a>`;
}

/* Bloque de respuesta de IA con su fuente */
export function aiBox(text, sources = []) {
  return `<div class="md">${md(text).replace(/^<div class="md">|<\/div>$/g, '')}</div>${sources.length ? `<div class="xs faint" style="margin-top:10px">Fuentes: ${sources.slice(0, 6).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title || s.url)}</a>`).join(' · ')}</div>` : ''}`;
}

/* Fallback sin IA: copiar el prompt para pegarlo en cualquier chat */
export function copyPromptBtn(getText, label = 'Copiar prompt') {
  const id = 'cp' + Math.random().toString(36).slice(2, 7);
  setTimeout(() => { const b = document.getElementById(id); b && b.addEventListener('click', async () => { toast((await copy(getText())) ? 'Prompt copiado. Pégalo en tu chat de IA.' : 'No se pudo copiar'); }); }, 0);
  return `<button class="btn" id="${id}">${icon('copy', 16)} ${label}</button>`;
}

export function aiStatus() {
  const p = ai.provider();
  if (store.isDemo()) return '<span class="pill">Demo</span>';
  if (p === 'anthropic' && store.getKeys().anthropic) return '<span class="pill ok">Claude conectado</span>';
  if (p === 'openai' && store.getKeys().openai) return '<span class="pill ok">IA conectada</span>';
  if (p === 'webllm') return '<span class="pill acc">IA gratuita en tu navegador</span>';
  return '<span class="pill">Sin IA</span>';
}

/* Ejecuta una petición de IA con estado de carga y gestiona errores/progreso de la IA local */
export async function runAI(target, opts, { fallbackText } = {}) {
  if (target.dataset.busy) return null;
  target.dataset.busy = '1';
  target.innerHTML = '<span class="spin"></span> <span class="muted">Pensando… puede tardar unos segundos</span>';
  target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  try {
    const r = await ai.ask({ ...opts, onProgress: (t, p) => { target.innerHTML = `<span class="spin"></span> <span class="muted">${esc(t || 'Cargando modelo local…')} ${p ? Math.round(p * 100) + ' %' : ''}</span>`; } });
    if (!(r.text || '').trim()) throw new Error('La IA devolvió una respuesta vacía. Vuelve a probar.');
    target.innerHTML = aiBox(r.text, r.sources) + (r.truncated ? '<p class="xs faint">La respuesta se ha cortado por longitud.</p>' : '');
    return r;
  } catch (e) {
    target.innerHTML = `<div class="callout warn"><b>No pude usar la IA.</b> ${esc(e.message)}<div class="row" style="margin-top:10px"><a class="btn sm" href="#/ajustes">Configurar IA</a>${fallbackText ? copyPromptBtn(() => fallbackText) : ''}</div></div>`;
    return null;
  } finally { delete target.dataset.busy; target.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
}

/* Vídeo dentro de la app. No se conecta con YouTube hasta que pulsas reproducir. */
const mins = v => Math.max(1, Math.round(((v.e || v.len) - (v.s || 0)) / 60));
export function videoCard(v) {
  return `<div class="vid" data-v="${esc(v.id)}" data-s="${v.s || 0}" data-e="${v.e || 0}" data-l="${esc(v.lang)}">
    <button class="vid-play" type="button" aria-label="Reproducir: ${esc(v.t)}"><span class="vid-btn">${icon('play', 22)}</span>
      <span class="vid-t"><b>${esc(v.t)}</b><span>${esc(v.by)} · ${mins(v)} min${v.lang === 'en' ? ' · inglés con subtítulos' : ''}</span></span></button></div>`;
}
export function mountVideos(root) {
  root.querySelectorAll('.vid').forEach(el => el.querySelector('.vid-play')?.addEventListener('click', () => {
    const { v, s, e, l } = el.dataset, q = new URLSearchParams({ autoplay: 1, rel: 0, hl: 'es', cc_lang_pref: 'es' });
    if (+s) q.set('start', s); if (+e) q.set('end', e); if (l === 'en') q.set('cc_load_policy', 1);
    el.classList.add('on');
    el.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v)}?${q}" title="Vídeo" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  }));
}
