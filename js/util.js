export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0');
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
export const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const t = new Date(y, m - 1, d + n); return `${t.getFullYear()}-${p2(t.getMonth() + 1)}-${p2(t.getDate())}`; };
export const daysBetween = (a, b) => { const f = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((f(b) - f(a)) / 864e5); };
export const nowTime = () => { const d = new Date(); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const fmtDate = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
export function download(name, text, mime = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }));
  a.download = name; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
export function toast(msg, ms = 2200) {
  import('./sound.js').then(m => m.play('pop')).catch(() => {});
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), ms);
}
export function modal(html, onMount) {
  const w = $('#modal');
  w.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  w.hidden = false;
  const close = () => { w.hidden = true; w.innerHTML = ''; };
  w.onclick = e => { if (e.target === w) close(); };
  w.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', close));
  onMount && onMount(w.firstElementChild, close);
  return close;
}
export const debounce = (fn, ms = 400) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
export async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {} ta.remove(); return ok;
  }
}

/* Texto de un archivo del sitio. Falla si no existe: nunca devuelve la página de error como si fuera el contenido. */
export const isErrorPage = t => /^\s*<!DOCTYPE html/i.test(t || '');
export async function fetchText(url) { const r = await fetch(url); if (!r.ok) throw new Error('No se pudo cargar ' + url); const t = await r.text(); if (isErrorPage(t)) throw new Error('No se pudo cargar ' + url); return t; }
