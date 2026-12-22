import * as store from './store.js';
import { $, $$, esc } from './util.js';
import { icon } from './icons.js';
import { play } from './sound.js';

/* ---------- XP y nivel ---------- */
export const levelOf = xp => Math.floor(Math.sqrt((xp || 0) / 60)) + 1;
export const levelProgress = xp => { const l = levelOf(xp), a = 60 * (l - 1) ** 2, b = 60 * l ** 2; return { level: l, pct: Math.round(((xp || 0) - a) / (b - a) * 100), next: b - (xp || 0) }; };
export function addXP(n) { if (store.isDemo() || !n) return; const before = levelOf(store.get().xp); store.update(s => { s.xp = (s.xp || 0) + n; }); if (levelOf(store.get().xp) > before) { setTimeout(() => play('level'), 500); } }

/* ---------- Corrección de texto libre ---------- */
const STOP = new Set('de la el los las un una unos unas y o u e en con por para que se su sus al del lo es son ser como mas pero sin sobre entre este esta estos estas ese esa cada muy tambien cuando donde desde hasta solo puede pueden segun hay'.split(' '));
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ\s.\-/]/g, ' ');
const toks = s => norm(s).split(/\s+/).map(w => w.replace(/^[.\-/]+|[.\-/]+$/g, '')).filter(w => w.length > 2 && !STOP.has(w));
export function grade(answer, correct) {
  const keys = [...new Set(toks(correct))]; if (!keys.length) return { score: 0, hits: [], miss: [] };
  const ans = toks(answer), has = k => ans.some(a => a === k || (k.length > 5 && a.length > 5 && a.slice(0, 5) === k.slice(0, 5)));
  const hits = keys.filter(has), miss = keys.filter(k => !has(k));
  return { score: hits.length / keys.length, hits, miss };
}

/* ---------- Opciones de test con distractores de otras tarjetas ---------- */
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function buildOptions(card, pool) {
  const L = card.a.length, cand = pool.filter(c => c.id !== card.id && c.a && norm(c.a) !== norm(card.a) && c.a.length > L * .4 && c.a.length < L * 2.5);
  const same = cand.filter(c => c.mod && c.mod === card.mod), rest = cand.filter(c => !(c.mod && c.mod === card.mod));
  const d = [...shuffle(same), ...shuffle(rest)].filter((c, i, a) => a.findIndex(x => norm(x.a) === norm(c.a)) === i).slice(0, 3);
  if (d.length < 3) return null;
  return shuffle([{ t: card.a, ok: true }, ...d.map(c => ({ t: c.a, ok: false }))]);
}

/* ---------- Tarjeta interactiva ---------- */
/* opts: { pool, mode?: 'choice'|'type'|auto, onDone({q, ok, xp, mode}), cont: texto del botón continuar } */
export function ask(box, card, opts = {}) {
  const st = store.get().cards[card.id] || {}, options = buildOptions(card, opts.pool || []);
  const mode = opts.mode === 'type' || !options ? 'type' : opts.mode === 'choice' ? 'choice' : ((st.reps || 0) >= 1 ? 'type' : 'choice');
  const t0 = Date.now();
  box.innerHTML = `<div class="qz m-${mode}">
    <div class="qz-top"><span class="pill">${mode === 'choice' ? icon('target', 13) + ' Elige la correcta' : icon('spark', 13) + ' Respóndela con tus palabras'}</span><span class="xs faint">${esc(card.from || '')}</span></div>
    <div class="qz-q">${esc(card.q)}</div>
    <div class="qz-body"></div></div>`;
  const body = $('.qz-body', box), root = $('.qz', box);
  const finish = (q, ok, xp) => { addXP(xp); opts.onDone && opts.onDone({ q, ok, xp, mode }); };
  const feedback = (ok, xp) => { root.classList.add(ok ? 'right' : 'wrong'); if (ok) floatXP(root, xp); };

  if (mode === 'choice') {
    const L = 'ABCD';
    body.innerHTML = options.map((o, i) => `<button class="qz-opt" data-i="${i}"><b>${L[i]}</b><span>${esc(o.t)}</span></button>`).join('') + '<div class="qz-after"></div>';
    $$('.qz-opt', body).forEach(b => b.addEventListener('click', () => {
      if (root.dataset.done) return; root.dataset.done = 1;
      const o = options[+b.dataset.i], ms = Date.now() - t0, fast = ms < 7000;
      $$('.qz-opt', body).forEach((x, i) => { x.disabled = true; if (options[i].ok) x.classList.add('ok'); });
      if (!o.ok) b.classList.add('bad');
      const q = o.ok ? (fast ? 3 : 2) : 0, xp = o.ok ? (fast ? 12 : 8) : 2; feedback(o.ok, xp); play(o.ok ? (fast ? 'fast' : 'ok') : 'bad');
      $('.qz-after', body).innerHTML = `<div class="qz-msg ${o.ok ? 'ok' : 'bad'}"><b>${o.ok ? (fast ? '¡Directo!' : '¡Correcto!') : 'No era esa.'}</b> ${o.ok ? '' : 'La respuesta correcta está marcada. Léela con calma: así se fija.'}</div><button class="btn primary" id="qzNext">${opts.cont || 'Siguiente'} ${icon('arrow', 16)}</button>`;
      $('#qzNext', body).addEventListener('click', () => finish(q, o.ok, 0));
      $('#qzNext', body).focus();
    }));
    const key = e => { const i = 'abcd'.indexOf(e.key.toLowerCase()); if (i >= 0 && i < options.length && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) $$('.qz-opt', body)[i]?.click(); else if (e.key === 'Enter' && root.dataset.done) $('#qzNext', body)?.click(); };
    addEventListener('keydown', key); const obs = new MutationObserver(() => { if (!document.body.contains(root)) { removeEventListener('keydown', key); obs.disconnect(); } }); obs.observe(document.body, { childList: true, subtree: true });
    return;
  }
  /* modo escribir */
  body.innerHTML = `<textarea class="qz-in" placeholder="Escribe lo que recuerdes… (Ctrl+Intro para comprobar)"></textarea>
    <div class="row" style="margin-top:12px"><button class="btn primary" id="qzCheck">Comprobar</button><button class="btn ghost" id="qzDk">No lo sé</button></div><div class="qz-after"></div>`;
  const ta = $('.qz-in', body); ta.focus();
  const check = (unknown) => {
    if (root.dataset.done) return; root.dataset.done = 1;
    const ans = unknown ? '' : ta.value.trim(), g = grade(ans, card.a);
    const sug = !ans ? 0 : g.score >= .85 && Date.now() - t0 < 30000 ? 3 : g.score >= .6 ? 2 : g.score >= .3 ? 1 : 0;
    ta.disabled = true; $('#qzCheck', body).hidden = true; $('#qzDk', body).hidden = true;
    const marked = esc(card.a);
    $('.qz-after', body).innerHTML = `<div class="qz-cmp"><div><div class="xs faint">Tu respuesta</div><div class="qz-ans">${ans ? esc(ans) : '<i class="faint">En blanco</i>'}</div></div>
      <div><div class="xs faint">Respuesta correcta</div><div class="qz-ans good">${marked}</div></div></div>
      ${ans ? `<div class="qz-msg ${sug >= 2 ? 'ok' : 'bad'}">${sug >= 2 ? 'Vas bien.' : 'Te faltan ideas.'} Cubres ${Math.round(g.score * 100)} % de los conceptos clave${g.miss.length && sug < 3 ? `. Revisa: <b>${esc(g.miss.slice(0, 5).join(', '))}</b>` : ''}.</div>` : '<div class="qz-msg bad">No pasa nada: ahora la has visto. Vuelve a intentarla pronto.</div>'}
      <div class="xs faint" style="margin:12px 0 6px">Sé honesto: ¿cómo te ha ido?</div>
      <div class="rate">${[['Otra vez', 'hoy'], ['Difícil', 'pronto'], ['Bien', 'más adelante'], ['Fácil', 'mucho después']].map((r, i) => `<button class="btn ${i === sug ? 'sug' : ''}" data-q="${i}">${r[0]}<small>${i === sug ? 'sugerido' : r[1]}</small></button>`).join('')}</div>`;
    feedback(sug >= 2, 6 + sug * 2);
    $$('[data-q]', body).forEach(b => b.addEventListener('click', () => { const q = +b.dataset.q; finish(q, q >= 2, q === 0 ? 2 : 6 + q * 2); }));
  };
  $('#qzCheck', body).addEventListener('click', () => check(false)); $('#qzDk', body).addEventListener('click', () => check(true));
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); check(false); } });
}

/* ---------- efectos ---------- */
function floatXP(root, xp) { const e = document.createElement('div'); e.className = 'xp-float'; e.textContent = '+' + xp + ' XP'; root.append(e); setTimeout(() => e.remove(), 1200); }
export function confetti(n = 70) {
  play('done');
  const c = document.createElement('div'); c.className = 'confetti'; document.body.append(c);
  const cols = ['var(--acc)', 'var(--ok)', 'var(--warn)', '#f472b6', '#60a5fa'];
  for (let i = 0; i < n; i++) { const p = document.createElement('i'); p.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${Math.random() * .5}s;animation-duration:${1.4 + Math.random() * 1.4}s;transform:rotate(${Math.random() * 360}deg);width:${6 + Math.random() * 6}px;height:${8 + Math.random() * 8}px`; c.append(p); }
  setTimeout(() => c.remove(), 3200);
}
