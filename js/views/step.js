import * as store from '../store.js';
import * as ai from '../ai.js';
import { $, $$, esc, today, toast } from '../util.js';
import { icon } from '../icons.js';
import { md, fillTemplate } from '../md.js';
import { pageH, resLink, runAI, copyPromptBtn, aiStatus } from '../ui.js';
import { modById } from '../../data/course.js';
import { ensureContent, regenerate } from '../curriculum.js';
import { allCards, nextStep } from '../core.js';
import { ask, addXP, confetti } from '../quiz.js';

const PH = ['Calentar', 'Aprender', 'Predecir', 'Hacer', 'Explicar', 'Guardar'];
let LIB = null;
async function lib() { if (!LIB) LIB = await fetch('content/index.json').then(r => r.json()).catch(() => []); return LIB; }

function ensure(id) { if (!store.get().progress[id]) store.update(s => { s.progress[id] = { phase: 0, checks: [], predict: '', explain: '', feedback: '', at: null }; }); return store.get().progress[id]; }

export async function render(root, [id]) {
  root.innerHTML = '<div class="empty"><span class="spin"></span> <span id="gs" class="muted">Cargando sesión…</span></div>';
  const st = await ensureContent(id, { onStatus: t => { const e = document.getElementById('gs'); if (e) e.textContent = t; } });
  if (!st) { root.innerHTML = pageH('Paso no encontrado') + '<a class="btn" href="#/ruta">Volver a la ruta</a>'; return; }
  ensure(id);
  const mod = modById[st.mod];
  const index = await lib();
  const draw = () => {
    const p = store.get().progress[id], ph = p.phase;
    root.innerHTML = `
    <a class="btn ghost sm" href="#/ruta" style="margin:-8px 0 14px -10px">${icon('back', 15)} Ruta</a>
    ${pageH(st.t, esc(st.why), `${mod.t} · ${st.min} min`)}
    ${p.done ? '' : '<div class="row" style="margin:-8px 0 14px"><button class="btn ghost sm" id="skip">Ya lo domino: marcar como hecho</button></div>'}
    <nav class="phases">${PH.map((n, i) => `<a data-p="${i}" class="${i === ph ? 'on' : i < ph || p.done ? 'done' : ''}"><i>${i < ph || p.done ? icon('check', 14) : i + 1}</i><span>${n}</span></a>`).join('')}</nav>
    <div class="card" id="phase"></div>
    <div class="row" style="margin-top:18px">
      <button class="btn" id="prev" ${ph === 0 ? 'disabled' : ''}>${icon('back', 16)} Anterior</button><span class="sp"></span>
      ${ph < 5 ? `<button class="btn primary" id="next">Siguiente ${icon('arrow', 16)}</button>` : ''}
    </div>`;
    $('#skip', root)?.addEventListener('click', () => { if (confirm('¿Seguro que ya lo dominas? Se marcará como hecho y sus tarjetas pasarán a tu repaso para comprobarlo.')) { store.update(s => { Object.assign(s.progress[id], { done: true, skipped: true, at: new Date().toISOString() }); }); toast('Marcado como dominado'); location.hash = '#/'; } });
    const box = $('#phase', root);
    const go = n => { store.update(s => { s.progress[id].phase = Math.max(0, Math.min(5, n)); }); draw(); window.scrollTo(0, 0); };
    $$('.phases a', root).forEach(a => a.addEventListener('click', () => go(+a.dataset.p)));
    $('#prev', root).addEventListener('click', () => go(ph - 1));
    $('#next', root)?.addEventListener('click', () => go(ph + 1));
    PHASES[ph](box, st, p, id, index, draw);
  };
  draw();
}

const save = (id, patch) => store.update(s => Object.assign(s.progress[id], patch));

const PHASES = [
  /* 0 Calentar */
  (box, st, p, id) => {
    const pool = allCards();
    if (!p.warm) { save(id, { warm: pool.filter(c => !c.id.startsWith(id)).sort(() => Math.random() - .5).slice(0, 3).map(c => c.id), warmI: 0, warmOk: 0 }); }
    const cards = store.get().progress[id].warm.map(i => pool.find(c => c.id === i)).filter(Boolean);
    const run = () => {
      const pp = store.get().progress[id], i = pp.warmI || 0;
      if (!cards.length) { box.innerHTML = `<div class="step-h"><span class="step-ic">${icon('flame', 22)}</span><div><h2>Calentamiento</h2><p class="muted">Es tu primer paso: todavía no hay nada que recordar. Sigue con «Aprender».</p></div></div>`; return; }
      if (i >= cards.length) { box.innerHTML = `<div class="step-h"><span class="step-ic">${icon('check', 22)}</span><div><h2>¡Cerebro calentado!</h2><p class="muted">Has recordado ${pp.warmOk || 0} de ${cards.length}. Pasa a «Aprender».</p></div></div>`; return; }
      box.innerHTML = `<div class="step-h"><span class="step-ic">${icon('flame', 22)}</span><div><h2>Calienta antes de empezar</h2><p class="muted">Recuerda lo que ya viste. Responder con esfuerzo es lo que lo fija.</p></div></div>
        <div class="dots">${cards.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'n' : ''}"></i>`).join('')}</div><div id="wq"></div>`;
      ask($('#wq', box), cards[i], { pool, cont: i + 1 >= cards.length ? 'Terminar' : 'Siguiente', onDone: ({ ok }) => { save(id, { warmI: i + 1, warmOk: (pp.warmOk || 0) + (ok ? 1 : 0) }); run(); } });
    };
    run();
  },
  /* 1 Aprender */
  (box, st, p, id, index) => {
    const libs = (st.lib || []).map(l => index.find(x => x.id === l)).filter(Boolean);
    box.innerHTML = `<h2>Aprende lo justo</h2><p class="muted">Lee solo esto. No hace falta más para el siguiente paso.</p>
    ${st.lesson ? `<div style="margin:14px 0">${md(st.lesson)}</div>` : ''}
    ${st.fallback ? `<div class="callout warn sm" style="margin:14px 0">Esta sesión es la versión básica sin IA. ${ai.hasAI() ? '<button class="btn sm primary" id="regen" style="margin-left:8px">Generar lección completa con IA</button>' : 'Conecta una IA en <a href="#/ajustes">Ajustes</a> para recibir lección, ejercicios y tarjetas a medida.'}</div>` : ''}
    ${st.res.length ? `<h3 style="margin:18px 0 4px">Recursos reales (externos)</h3>${st.res.map(r => resLinkSafe(r)).join('')}<div class="xs faint" style="margin-top:8px">Los planes gratuitos cambian: si algo pide pago, avísalo en la sección Mercado y busca alternativa.</div>` : ''}
    ${libs.length ? `<h3 style="margin:18px 0 4px">En tu biblioteca</h3>${libs.map(l => `<a class="res" href="#/biblioteca/${l.id}"><div class="t"><b>${esc(l.title)}</b><span>Nota de referencia</span></div>${icon('arrow', 16)}</a>`).join('')}` : ''}
    ${!st.res.length && !libs.length && !st.lesson ? '<div class="callout">Este paso es práctico: pasa a «Predecir».</div>' : ''}`;
    $('#regen', box)?.addEventListener('click', async e => { e.target.disabled = true; e.target.textContent = 'Generando…'; await regenerate(id); location.reload(); });
  },
  /* 2 Predecir */
  (box, st, p, id) => {
    box.innerHTML = `<h2>Predice antes de hacer</h2><div class="callout">${esc(st.predict)}</div>
    <label class="f" for="pr">Tu predicción (no pasa nada por fallar: el error es lo que enseña)</label><textarea id="pr" placeholder="Escribe aquí…">${esc(p.predict)}</textarea>`;
    $('#pr', box).addEventListener('input', e => save(id, { predict: e.target.value }));
  },
  /* 3 Hacer */
  (box, st, p, id) => {
    box.innerHTML = `<h2>Ahora hazlo tú</h2><p class="muted">Hazlo en el recurso real; aquí llevas la cuenta.</p>
    <ol style="padding-left:1.2em;margin:12px 0">${st.do.map(d => `<li style="margin:6px 0">${md(d).replace(/^<div class="md">|<\/div>$/g, '').replace(/^<p>|<\/p>$/g, '')}</li>`).join('')}</ol>
    ${st.res.map(resLinkSafe).join('')}
    <h3 style="margin:22px 0 4px">Compruébalo</h3>
    ${st.check.map((c, i) => `<label class="check"><input type="checkbox" data-i="${i}" ${p.checks[i] ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}
    <div style="margin-top:18px"><button class="btn" id="hint">${icon('spark', 16)} Pídele una pista al mentor</button> ${aiStatus()}</div><div id="hintOut" style="margin-top:12px"></div>`;
    $$('input[type=checkbox]', box).forEach(c => c.addEventListener('change', () => { const a = [...store.get().progress[id].checks]; a[+c.dataset.i] = c.checked; save(id, { checks: a }); }));
    $('#hint', box).addEventListener('click', () => {
      const n = (store.get().progress[id].hints || 0) + 1; save(id, { hints: n });
      const prompt = `Estoy en este paso: "${st.t}". Objetivo: ${st.why}\nTareas: ${st.do.join(' | ')}\nMi predicción: ${store.get().progress[id].predict || '(vacía)'}\nDame la PISTA número ${n}: pequeña, sin resolver el ejercicio, y termina con una pregunta que me haga pensar.`;
      runAI($('#hintOut', box), { system: ai.mentorSystem('Das pistas progresivas, nunca la solución completa.'), messages: [{ role: 'user', content: prompt }], maxTokens: 400, demo: 'Pista de ejemplo (demo): empieza por localizar qué registro contendría el evento y qué ID esperarías ver.' }, { fallbackText: prompt });
    });
  },
  /* 4 Explicar */
  (box, st, p, id) => {
    box.innerHTML = `<h2>Explícalo con tus palabras</h2><div class="callout">${esc(st.explain)}</div>
    <label class="f" for="ex">Tu explicación</label><textarea id="ex" style="min-height:160px" placeholder="Como si se lo contaras a un compañero…">${esc(p.explain)}</textarea>
    <div class="row" style="margin-top:12px"><button class="btn primary" id="rev">${icon('spark', 16)} Que el mentor la revise</button>${!ai.hasAI() ? copyPromptBtn(() => reviewPrompt(st, store.get().progress[id])) : ''}${aiStatus()}</div>
    <div id="revOut" style="margin-top:14px">${p.feedback ? `<div class="md">${md(p.feedback)}</div>` : ''}</div>`;
    $('#ex', box).addEventListener('input', e => save(id, { explain: e.target.value }));
    $('#rev', box).addEventListener('click', async () => {
      const pp = store.get().progress[id]; if (!pp.explain.trim()) return toast('Escribe primero tu explicación');
      const pr = reviewPrompt(st, pp);
      const r = await runAI($('#revOut', box), { system: ai.mentorSystem('Corriges como un buen profesor: 1) qué está bien, 2) qué falta o es incorrecto, 3) una pregunta para profundizar, 4) nota orientativa 0-10. No reescribas tú su respuesta completa.'), messages: [{ role: 'user', content: pr }], tier: 'fast', maxTokens: 700, demo: 'Revisión de ejemplo (demo): buena estructura; te falta justificar el veredicto. Nota: 7/10.' }, { fallbackText: pr });
      if (r) save(id, { feedback: r.text });
    });
  },
  /* 5 Guardar */
  (box, st, p, id, index, draw) => {
    const done = !!p.done, cs = (st.cards || []).map((c, i) => ({ id: `${id}:${i}`, q: c[0], a: c[1], from: st.t, mod: st.mod }));
    if (!done && cs.length && !p.qzDone) {
      const pool = [...allCards().filter(c => !c.id.startsWith(id + ':')), ...cs];
      const run = () => {
        const pp = store.get().progress[id], i = pp.qzI || 0;
        if (i >= cs.length) { save(id, { qzDone: true }); addXP(20); confetti(40); draw(); return; }
        box.innerHTML = `<div class="step-h"><span class="step-ic">${icon('target', 22)}</span><div><h2>Antes de guardar: demuestra que lo sabes</h2><p class="muted">${cs.length} preguntas rápidas sobre lo que acabas de ver. No hace falta acertarlas todas: fallar ahora es la forma más barata de aprender.</p></div></div>
          <div class="dots">${cs.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'n' : ''}"></i>`).join('')}</div><div id="gq"></div>
          <div class="center" style="margin-top:14px"><button class="btn ghost sm" id="skipQz">Saltar el test</button></div>`;
        $('#skipQz', box).addEventListener('click', () => { save(id, { qzDone: true }); draw(); });
        ask($('#gq', box), cs[i], { pool, cont: i + 1 >= cs.length ? 'Terminar' : 'Siguiente', onDone: ({ ok }) => { save(id, { qzI: i + 1, qzOk: (pp.qzOk || 0) + (ok ? 1 : 0) }); run(); } });
      };
      run(); return;
    }
    box.innerHTML = `<div class="step-h"><span class="step-ic">${icon(done ? 'check' : 'file', 22)}</span><div><h2>${done ? 'Paso completado' : 'Guarda lo aprendido'}</h2>
    <p class="muted">${done ? 'Muy bien. Tus tarjetas entran en el repaso desde mañana.' : p.qzOk != null ? `Has acertado ${p.qzOk} de ${cs.length} en el test. Al completar, las tarjetas entran en tu repaso desde mañana.` : 'Al completar, las tarjetas entran en tu repaso desde mañana.'}</p></div></div>
    ${(st.cards || []).length ? `<h3 style="margin:16px 0 4px">${st.cards.length} tarjetas para tu repaso</h3><ul style="margin:0;padding-left:1.2em" class="muted">${st.cards.map(c => `<li>${esc(c[0])}</li>`).join('')}</ul>` : ''}
    ${st.tpl ? `<div class="row" style="margin-top:18px"><button class="btn" id="mkNote">${icon('file', 16)} Crear nota con la plantilla</button><span class="xs faint">${st.portfolio ? 'Este resultado vale para tu portfolio.' : ''}</span></div>` : ''}
    <div class="row" style="margin-top:20px">${done ? `<a class="btn primary" href="#/">Volver a Hoy</a>` : `<button class="btn primary lg" id="fin">${icon('check', 18)} Marcar como completado</button>`}</div>`;
    $('#mkNote', box)?.addEventListener('click', async () => {
      const t = await fetch(`content/plantillas/${st.tpl}.md`).then(r => r.text()).catch(() => '');
      const nid = Math.random().toString(36).slice(2, 9);
      store.update(s => s.notes.unshift({ id: nid, title: st.t, body: fillTemplate(t, st.t), date: today(), portfolio: !!st.portfolio, step: id }));
      location.hash = '#/notas/' + nid;
    });
    $('#fin', box)?.addEventListener('click', () => {
      save(id, { done: true, at: new Date().toISOString() }); store.markToday();
      addXP(30); confetti(); toast('¡Paso completado! +30 XP'); const n = nextStep(); setTimeout(() => { location.hash = n ? '#/' : '#/ruta'; }, 400);
    });
  }
];

function resLinkSafe(id) { return resLink(id); }
function reviewPrompt(st, p) {
  return `Paso: "${st.t}".\nCriterios de éxito: ${st.check.join(' | ')}\nPregunta que debía explicar: ${st.explain}\n\nMi predicción previa: ${p.predict || '(vacía)'}\n\nMi explicación:\n${p.explain}\n\nRevísala con rigor y sin adularme.`;
}
