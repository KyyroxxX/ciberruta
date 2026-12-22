import * as store from '../store.js';
import * as ai from '../ai.js';
import { $, $$, esc, today, toast, fetchText } from '../util.js';
import { icon } from '../icons.js';
import { md, fillTemplate } from '../md.js';
import { pageH, resLink, runAI, copyPromptBtn, aiStatus, videoCard, mountVideos } from '../ui.js';
import { videosFor } from '../../data/videos.js';
import { play } from '../sound.js';
import { resourcesOf, resourceRow } from '../guide.js';
import { kindFor, build, newSeed } from '../cases.js';
import { copy, download } from '../util.js';
import { learned, record, struggled, levelOf as caseLevel, DIFF } from '../casesrs.js';
import { modById } from '../../data/course.js';
import { ensureContent, regenerate } from '../curriculum.js';
import { allCards, nextStep } from '../core.js';
import { ask, addXP, confetti } from '../quiz.js';
import { practica, leccion, mas, ownCase } from '../practica.js';
import { labFor } from '../labs.js';
import { filesHTML, bindFiles } from '../openui.js';

/* Hilo y caso propio de la sesión abierta */
let HILO = null, OWN = null;
const hasCase = id => !!(OWN || kindFor(id));

const PH = ['Calentar', 'Aprender', 'Predecir', 'Hacer', 'Explicar', 'Guardar'];
let LIB = null;
async function lib() { if (!LIB) LIB = await fetch('content/index.json').then(r => r.json()).catch(() => []); return LIB; }

function ensure(id) { if (!store.get().progress[id]) store.update(s => { s.progress[id] = { phase: 0, checks: [], predict: '', explain: '', feedback: '', at: null }; }); return store.get().progress[id]; }

export async function render(root, [id]) {
  root.innerHTML = '<div class="empty"><span class="spin"></span> <span id="gs" class="muted">Cargando sesión…</span></div>';
  let st = await ensureContent(id, { onStatus: t => { const e = document.getElementById('gs'); if (e) e.textContent = t; } });
  if (!st) { root.innerHTML = pageH('Paso no encontrado') + '<a class="btn" href="#/ruta">Volver a la ruta</a>'; return; }
  ensure(id);
  const mod = modById[st.mod];
  const index = await lib();
  const lx = await leccion(id); if (lx) st = { ...st, lesson: st.lesson || lx.lesson, deep: st.deep?.length ? st.deep : lx.deep || [], nota: lx.nota };
  const mx = await mas(id); if (mx) st = { ...st, mas: mx.mas, cards: [...(st.cards || []), ...(mx.cards || []).filter(c => !(st.cards || []).some(x => x[0] === c[0]))] };
  HILO = await practica(id); OWN = kindFor(id) ? null : ownCase(HILO);
  const draw = () => {
    const p = store.get().progress[id], ph = p.phase;
    root.innerHTML = `
    <a class="btn ghost sm" href="#/ruta" style="margin:-8px 0 14px -10px">${icon('back', 15)} Ruta</a>
    ${pageH(st.t, esc(st.why), `${mod.t} · ${st.min} min`)}
    ${HILO?.hilo ? `<div class="hilo">${icon('target', 16)}<span><b>Al acabar:</b> ${esc(HILO.hilo)}</span></div>` : ''}
    ${p.done ? '' : '<div class="row" style="margin:-8px 0 14px"><button class="btn ghost sm" id="skip">Ya lo domino</button></div>'}
    <nav class="phases">${PH.map((n, i) => `<a data-p="${i}" class="${i === ph ? 'on' : i < ph || p.done ? 'done' : ''}"><i>${i < ph || p.done ? icon('check', 14) : i + 1}</i><span>${n}</span></a>`).join('')}</nav>
    <div class="card" id="phase"></div>
    <div class="row" style="margin-top:18px">
      <button class="btn" id="prev" ${ph === 0 ? 'disabled' : ''}>${icon('back', 16)} Anterior</button><span class="sp"></span>
      ${ph < 5 ? `<button class="btn primary" id="next">Siguiente ${icon('arrow', 16)}</button>` : ''}
    </div>`;
    $('#skip', root)?.addEventListener('click', () => { if (hasCase(id) && !store.get().progress[id].caseOk) { toast('Demuéstralo: resuelve el caso práctico y podrás marcarlo'); save(id, { phase: 3 }); draw(); return; } if (confirm('¿Seguro que ya lo dominas? Se marcará como hecho y sus tarjetas pasarán a tu repaso para comprobarlo.')) { store.update(s => { Object.assign(s.progress[id], { done: true, skipped: true, at: new Date().toISOString() }); }); toast('Marcado como dominado'); location.hash = '#/'; } });
    const box = $('#phase', root);
    const go = n => { play('tick'); store.update(s => { s.progress[id].phase = Math.max(0, Math.min(5, n)); }); draw(); window.scrollTo(0, 0); };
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
      if (!cards.length) { box.innerHTML = `<div class="step-h"><span class="step-ic">${icon('flame', 22)}</span><div><h2>Nada que repasar aún</h2><p class="muted">Pasa a «Aprender».</p></div></div>`; return; }
      if (i >= cards.length) { box.innerHTML = `<div class="step-h"><span class="step-ic">${icon('check', 22)}</span><div><h2>¡Cerebro calentado!</h2><p class="muted">${pp.warmOk || 0} de ${cards.length}. Pasa a «Aprender».</p></div></div>`; return; }
      box.innerHTML = `<div class="step-h"><span class="step-ic">${icon('flame', 22)}</span><div><h2>Calienta</h2></div></div>
        <div class="dots">${cards.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'n' : ''}"></i>`).join('')}</div><div id="wq"></div>`;
      ask($('#wq', box), cards[i], { pool, cont: i + 1 >= cards.length ? 'Terminar' : 'Siguiente', onDone: ({ ok }) => { save(id, { warmI: i + 1, warmOk: (pp.warmOk || 0) + (ok ? 1 : 0) }); run(); } });
    };
    run();
  },
  /* 1 Aprender */
  (box, st, p, id, index) => {
    const libs = (st.lib || []).map(l => index.find(x => x.id === l)).filter(Boolean);
    const vids = videosFor(id);
    box.innerHTML = `<h2>${vids.length ? 'Míralo' : 'Lo justo'}</h2>
    ${vids.length ? `${HILO?.mira ? `<div class="callout sm" style="margin:10px 0 14px">${icon('spark', 15)} <b>Mientras lo ves, busca la respuesta:</b> ${esc(HILO.mira)}</div>` : ''}<div class="vids">${vids.map(videoCard).join('')}</div>${st.nota ? `<p class="xs faint" style="margin:8px 0 0">${esc(st.nota)}</p>` : ''}` : ''}
    ${st.lesson ? `<div style="margin:14px 0">${md(st.lesson)}</div>` : ''}
    ${st.mas ? `<h3 style="margin:22px 0 0">Más a fondo</h3><div style="margin:10px 0 14px">${md(st.mas)}</div>` : ''}
    ${(st.deep || []).length ? `<details class="more"><summary>Nivel profesional (${st.deep.length})</summary><ul style="margin:10px 0 0;padding-left:1.2em">${st.deep.map(d => `<li style="margin:7px 0">${md(d).replace(/^<div class="md">|<\/div>$/g, '').replace(/^<p>|<\/p>$/g, '')}</li>`).join('')}</ul></details>` : ''}
    ${st.fallback ? `<div class="callout warn sm" style="margin:14px 0">Versión básica, sin IA. ${ai.hasAI() ? '<button class="btn sm primary" id="regen" style="margin-left:8px">Generar con IA</button>' : '<a href="#/ajustes">Conectar una IA</a>'}</div>` : ''}
    ${st.res.length ? (vids.length || st.lesson ? `<details class="more"><summary>Para ampliar (${st.res.length})</summary>${st.res.map(r => resLinkSafe(r)).join('')}</details>` : st.res.map(r => resLinkSafe(r)).join('')) : ''}
    ${resourcesOf(st.mod).length ? `<details class="more"><summary>Dónde aprenderlo a fondo (${resourcesOf(st.mod).length})</summary>${resourcesOf(st.mod).map(resourceRow).join('')}</details>` : ''}
    ${libs.length ? `<h3 style="margin:18px 0 4px">Chuleta</h3>${libs.map(l => `<a class="res" href="#/biblioteca/${l.id}"><div class="t"><b>${esc(l.title)}</b><span>Nota de referencia</span></div>${icon('arrow', 16)}</a>`).join('')}` : ''}
    ${!st.res.length && !libs.length && !st.lesson && !vids.length ? '<div class="callout">Paso práctico: pasa a «Predecir».</div>' : ''}`;
    mountVideos(box);
    $('#regen', box)?.addEventListener('click', async e => { e.target.disabled = true; e.target.textContent = 'Generando…'; await regenerate(id); location.reload(); });
  },
  /* 2 Predecir */
  (box, st, p, id) => {
    box.innerHTML = `<h2>Predice</h2><div class="callout">${esc(st.predict)}</div>
    <label class="f" for="pr">Tu predicción (fallar aquí enseña)</label><textarea id="pr" placeholder="Escribe aquí…">${esc(p.predict)}</textarea>`;
    $('#pr', box).addEventListener('input', e => save(id, { predict: e.target.value }));
  },
  /* 3 Hacer */
  (box, st, p, id) => {
    const labs = labFor(id);
    box.innerHTML = `${HILO?.mira && hasCase(id) ? `<p class="muted sm" style="margin:0 0 12px">${icon('spark', 14)} Usa lo que buscabas antes: <b>${esc(HILO.mira)}</b></p>` : ''}<div id="case"></div><h2>Ahora hazlo tú</h2>${HILO?.puente ? `<p class="muted" style="margin:6px 0 0">${esc(HILO.puente)}</p>` : ''}
    <ol style="padding-left:1.2em;margin:12px 0">${st.do.map(d => `<li style="margin:6px 0">${md(d).replace(/^<div class="md">|<\/div>$/g, '').replace(/^<p>|<\/p>$/g, '')}</li>`).join('')}</ol>
    ${st.res.map(resLinkSafe).join('')}
    ${labs.map(l => `<a class="card flat row" href="#/labs/${l.id}" style="margin:14px 0 0;color:inherit;text-decoration:none"><div style="flex:1"><span class="xs faint">Laboratorio de este tema</span><div><b>${esc(l.t)}</b></div><div class="muted sm">Lo haces en tu equipo y la app comprueba el resultado · ${l.min} min</div></div>${icon('arrow', 15)}</a>`).join('')}
    <h3 style="margin:22px 0 4px">Compruébalo</h3>
    ${st.check.map((c, i) => `<label class="check"><input type="checkbox" data-i="${i}" ${p.checks[i] ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}
    <div style="margin-top:18px"><button class="btn" id="hint">${icon('spark', 16)} Pista</button> ${aiStatus()}</div><div id="hintOut" style="margin-top:12px"></div>
    <h3 style="margin:26px 0 4px">Entrega tu trabajo</h3>
    <p class="muted sm" style="margin:0 0 8px">Pega lo que has hecho o sube archivos. Solo datos de laboratorio o inventados.</p>
    <textarea id="wk" style="min-height:170px" placeholder="Tu ejemplo, tus comandos y su salida, tu tabla…">${esc(p.work || '')}</textarea>
    <div class="row" style="margin-top:10px"><label class="btn" for="wkf">${icon('file', 16)} Subir archivos</label><input type="file" id="wkf" multiple accept=".txt,.md,.log,.csv,.json,.xml,.yml,.yaml,.sh,.ps1,.py,.spl,.conf,image/png,image/jpeg,image/webp" hidden>
      <button class="btn primary" id="wkGo">${icon('spark', 16)} Evaluar</button>${!ai.hasAI() ? copyPromptBtn(() => workPrompt(st, store.get().progress[id])) : ''}</div>
    <div id="wkFiles" class="chips" style="margin-top:10px"></div>
    <div id="wkOut" style="margin-top:14px">${p.workFb ? md(p.workFb) : ''}</div>`;
    drawCase(box, st, id);
    /* Entrega: el texto se guarda en tu navegador; las imágenes solo viven mientras dura esta pantalla */
    const imgs = [];
    const drawFiles = () => { $('#wkFiles', box).innerHTML = imgs.map((f, i) => `<span class="pill">${esc(f.name)} <a data-x="${i}" style="cursor:pointer;margin-left:6px">×</a></span>`).join(''); $$('#wkFiles [data-x]', box).forEach(a => a.addEventListener('click', () => { imgs.splice(+a.dataset.x, 1); drawFiles(); })); };
    $('#wk', box).addEventListener('input', e => save(id, { work: e.target.value }));
    $('#wkf', box).addEventListener('change', async e => {
      for (const file of [...e.target.files]) {
        if (file.type.startsWith('image/')) {
          if (imgs.length >= 3) { toast('Máximo 3 imágenes'); continue; }
          if (file.size > 4e6) { toast(`${file.name} pesa más de 4 MB`); continue; }
          const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(file); });
          imgs.push({ name: file.name, type: file.type, data });
        } else {
          if (file.size > 2e5) { toast(`${file.name} es demasiado grande (máx. 200 KB de texto)`); continue; }
          const ta = $('#wk', box); ta.value = (ta.value ? ta.value.trimEnd() + '\n\n' : '') + `--- ${file.name} ---\n` + (await file.text()).slice(0, 20000); save(id, { work: ta.value });
        }
      }
      e.target.value = ''; drawFiles();
    });
    $('#wkGo', box).addEventListener('click', async () => {
      const pp = store.get().progress[id]; if (!(pp.work || '').trim() && !imgs.length) return toast('Pega tu trabajo o sube un archivo primero');
      const canSee = ai.provider() === 'anthropic' && !!store.getKeys().anthropic;
      if (imgs.length && !canSee && !store.isDemo()) toast('Las imágenes solo se evalúan con Claude; se enviará solo el texto');
      const text = workPrompt(st, pp);
      const content = imgs.length && canSee ? [...imgs.map(f => ({ type: 'image', source: { type: 'base64', media_type: f.type, data: f.data } })), { type: 'text', text }] : text;
      const r = await runAI($('#wkOut', box), { system: ai.mentorSystem('Evalúas el trabajo práctico de un alumno con rigor y sin adular. Formato: una línea por tarea con ✅ hecha, ⚠️ a medias o ❌ falta, y el motivo en pocas palabras; después los errores concretos con su corrección; una sola cosa que mejorar primero; y una nota de 0 a 10. No rehagas tú el ejercicio. Si faltan datos para juzgar algo, dilo.'), messages: [{ role: 'user', content }], tier: 'fast', maxTokens: 900, demo: 'Evaluación de ejemplo (demo): ✅ tarea 1 · ⚠️ tarea 2, falta justificar una fase · ❌ tarea 3. Mejora primero: completa el ejemplo de ransomware. Nota: 6/10.' }, { fallbackText: text });
      if (r) save(id, { workFb: r.text });
    });
    $$('input[type=checkbox]', box).forEach(c => c.addEventListener('change', () => { const a = [...store.get().progress[id].checks]; a[+c.dataset.i] = c.checked; save(id, { checks: a }); }));
    $('#hint', box).addEventListener('click', () => {
      const n = (store.get().progress[id].hints || 0) + 1; save(id, { hints: n });
      const prompt = `Estoy en este paso: "${st.t}". Objetivo: ${st.why}\nTareas: ${st.do.join(' | ')}\nMi predicción: ${store.get().progress[id].predict || '(vacía)'}\nDame la PISTA número ${n}: pequeña, sin resolver el ejercicio, y termina con una pregunta que me haga pensar.`;
      runAI($('#hintOut', box), { system: ai.mentorSystem('Das pistas progresivas, nunca la solución completa.'), messages: [{ role: 'user', content: prompt }], maxTokens: 400, demo: 'Pista de ejemplo (demo): empieza por localizar qué registro contendría el evento y qué ID esperarías ver.' }, { fallbackText: prompt });
    });
  },
  /* 4 Explicar */
  (box, st, p, id) => {
    box.innerHTML = `<h2>Explícalo</h2><div class="callout">${esc(st.explain)}</div>
    <label class="f" for="ex">Tu explicación</label><textarea id="ex" style="min-height:160px" placeholder="Como si se lo contaras a un compañero…">${esc(p.explain)}</textarea>
    <div class="row" style="margin-top:12px"><button class="btn primary" id="rev">${icon('spark', 16)} Revisar</button>${!ai.hasAI() ? copyPromptBtn(() => reviewPrompt(st, store.get().progress[id])) : ''}${aiStatus()}</div>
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
        box.innerHTML = `<div class="step-h"><span class="step-ic">${icon('target', 22)}</span><div><h2>Demuéstralo</h2><p class="muted">${cs.length} preguntas rápidas.</p></div></div>
          <div class="dots">${cs.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'n' : ''}"></i>`).join('')}</div><div id="gq"></div>
          <div class="center" style="margin-top:14px"><button class="btn ghost sm" id="skipQz">Saltar el test</button></div>`;
        $('#skipQz', box).addEventListener('click', () => { save(id, { qzDone: true }); draw(); });
        ask($('#gq', box), cs[i], { pool, cont: i + 1 >= cs.length ? 'Terminar' : 'Siguiente', onDone: ({ ok }) => { save(id, { qzI: i + 1, qzOk: (pp.qzOk || 0) + (ok ? 1 : 0) }); run(); } });
      };
      run(); return;
    }
    box.innerHTML = `<div class="step-h"><span class="step-ic">${icon(done ? 'check' : 'file', 22)}</span><div><h2>${done ? 'Paso completado' : 'Guarda lo aprendido'}</h2>
    <p class="muted">${!done && p.qzOk != null ? `${p.qzOk} de ${cs.length} en el test. ` : ''}Las tarjetas entran en tu repaso mañana.</p></div></div>
    ${(st.cards || []).length ? `<details class="more"><summary>${st.cards.length} tarjetas nuevas</summary><ul style="margin:0;padding-left:1.2em" class="muted">${st.cards.map(c => `<li>${esc(c[0])}</li>`).join('')}</ul></details>` : ''}
    ${st.tpl ? `<div class="row" style="margin-top:18px"><button class="btn" id="mkNote">${icon('file', 16)} Crear nota</button><span class="xs faint">${st.portfolio ? 'Vale para tu portfolio' : ''}</span></div>` : ''}
    <div class="row" style="margin-top:20px">${done ? `<a class="btn primary" href="#/">Volver a Hoy</a>` : `<button class="btn primary lg" id="fin">${icon('check', 18)} Completar</button>`}</div>`;
    $('#mkNote', box)?.addEventListener('click', async () => {
      const t = await fetchText(`content/plantillas/${st.tpl}.md`).catch(() => `# ${st.t}\n\n`);
      const nid = Math.random().toString(36).slice(2, 9);
      store.update(s => s.notes.unshift({ id: nid, title: st.t, body: fillTemplate(t, st.t), date: today(), portfolio: !!st.portfolio, step: id }));
      location.hash = '#/notas/' + nid;
    });
    $('#fin', box)?.addEventListener('click', () => {
      if (hasCase(id) && !store.get().progress[id].caseOk) { toast('Antes resuelve el caso práctico de «Hacer»'); save(id, { phase: 3 }); draw(); window.scrollTo(0, 0); return; }
      save(id, { done: true, at: new Date().toISOString() }); store.markToday();
      addXP(30); confetti(); toast('¡Paso completado! +30 XP'); const n = nextStep(); setTimeout(() => { location.hash = n ? '#/' : '#/ruta'; }, 400);
    });
  }
];

function resLinkSafe(id) { return resLink(id); }
/* Caso práctico: datos generados, respuestas que se comprueban solas */
/* Caso propio de la sesión: escrito a medida de su lección. Al resolverlo se ve el porqué de cada respuesta. */
function drawOwn(el, id) {
  const p = store.get().progress[id], ans = p.ownAns || [], n = OWN.questions.length;
  el.innerHTML = `<div class="case ${p.caseOk ? 'ok' : ''}"><div class="row"><span class="eyebrow" style="margin:0">Caso práctico</span><span class="sp"></span>${p.caseOk ? '<span class="pill ok">Resuelto</span>' : '<span class="pill warn">Necesario para completar el paso</span>'}</div>
    <h2 style="margin:8px 0 4px">${esc(OWN.title)}</h2><p class="muted" style="margin:0 0 12px">${esc(OWN.intro)}</p>${filesHTML(OWN.files)}
    ${OWN.questions.map((q, i) => `<div class="case-q">${q.opts ? `<fieldset style="border:0;padding:0;margin:0"><legend class="f" style="padding:0">${i + 1}. ${esc(q.q)} <span class="case-r" id="cr${i}"></span></legend>${q.opts.map(o => `<label class="choice ${ans[i] === o ? 'on' : ''}" style="margin-bottom:6px"><input type="radio" name="ow${i}" data-i="${i}" value="${esc(o)}" ${ans[i] === o ? 'checked' : ''} style="margin-top:4px"><span>${esc(o)}</span></label>`).join('')}</fieldset>` : `<label class="f" for="cq${i}">${i + 1}. ${esc(q.q)}</label><div class="row"><input type="text" id="cq${i}" data-i="${i}" autocomplete="off" spellcheck="false" value="${esc(ans[i] || '')}"><span class="case-r" id="cr${i}"></span></div>`}<div class="xs faint" id="ch${i}" hidden>${esc(q.hint)}</div>${p.caseOk && q.why ? `<div class="sm muted" style="margin-top:4px">${esc(q.why)}</div>` : ''}</div>`).join('')}
    <div class="row" style="margin-top:14px"><button class="btn primary" id="caseGo">Comprobar</button><button class="btn" id="caseHint">Pista</button></div></div>`;
  bindFiles(el, OWN.files);
  const val = i => (store.get().progress[id].ownAns || [])[i] || '';
  $$('[data-i]', el).forEach(x => x.addEventListener(x.type === 'radio' ? 'change' : 'input', () => { const a = [...(store.get().progress[id].ownAns || [])]; a[+x.dataset.i] = x.value; save(id, { ownAns: a }); if (x.type === 'radio') $$(`input[name="${x.name}"]`, el).forEach(y => y.closest('.choice').classList.toggle('on', y.checked)); }));
  const mark = () => OWN.questions.map((q, i) => { const v = val(i), ok = !!v.trim() && q.ok(v), r = $('#cr' + i, el); r.textContent = v.trim() ? (ok ? '✓' : '✗') : ''; r.className = 'case-r ' + (ok ? 'ok' : 'bad'); return ok; });
  $('#caseGo', el).addEventListener('click', () => {
    const good = mark().filter(Boolean).length;
    if (good < n) { play('bad'); return toast(`${good} de ${n}. Revisa las marcadas con ✗`); }
    const was = store.get().progress[id].caseOk; save(id, { caseOk: true, caseN: Math.max(1, store.get().progress[id].caseN || 0) });
    if (!was) { addXP(25); confetti(40); toast('Caso resuelto · +25 XP'); } drawOwn(el, id); mark();
  });
  $('#caseHint', el).addEventListener('click', () => { const i = mark().findIndex(x => !x); if (i < 0) return toast('Ya las tienes todas'); $('#ch' + i, el).hidden = false; });
  if (p.caseOk) mark();
}
function drawCase(box, st, id) {
  const kind = kindFor(id), el = $('#case', box); if (el && OWN) return drawOwn(el, id); if (!kind || !el) return;
  if (!store.get().progress[id].caseSeed) save(id, { caseSeed: newSeed(), caseD: caseLevel(kind), caseAns: [], caseTries: 0, caseHint: false });
  const p = store.get().progress[id], c = build(kind, p.caseSeed, p.caseD || 1), ans = p.caseAns || [];
  el.innerHTML = `<div class="case ${p.caseOk ? 'ok' : ''}"><div class="row"><span class="eyebrow" style="margin:0">Caso práctico</span><span class="pill">${DIFF[c.d]}${c.d >= 3 ? ' · sin pistas' : ''}</span><span class="sp"></span>${p.caseOk ? `<span class="pill ok">Resuelto${p.caseN > 1 ? ' · ' + p.caseN + ' casos' : ''}</span>` : '<span class="pill warn">Necesario para completar el paso</span>'}</div>
    <h2 style="margin:8px 0 4px">${esc(c.title)}</h2><p class="muted" style="margin:0 0 12px">${esc(c.intro)}</p>
    ${c.files.map((f, i) => `<div class="case-f"><div class="row"><b class="mono">${esc(f.name)}</b><span class="xs faint">${f.text.split('\n').length} líneas</span><span class="sp"></span><button class="btn sm" data-cp="${i}">Copiar</button><button class="btn sm" data-dl="${i}">Descargar</button></div><pre>${esc(f.text)}</pre></div>`).join('')}
    ${c.questions.map((q, i) => `<div class="case-q"><label class="f" for="cq${i}">${i + 1}. ${esc(q.q)}</label><div class="row"><input type="text" id="cq${i}" data-i="${i}" autocomplete="off" spellcheck="false" value="${esc(ans[i] || '')}"><span class="case-r" id="cr${i}"></span></div><div class="xs faint" id="ch${i}" hidden>${esc(q.hint)}</div></div>`).join('')}
    <div class="row" style="margin-top:14px"><button class="btn primary" id="caseGo">Comprobar</button>${c.d >= 3 ? '' : '<button class="btn" id="caseHint">Pista</button>'}<span class="sp"></span><button class="btn ghost sm" id="caseNew">${p.caseOk && p.caseDone === p.caseSeed && caseLevel(kind) > c.d ? 'Siguiente nivel: ' + DIFF[caseLevel(kind)] : 'Otro caso'}</button></div>
    <div class="xs faint" style="margin-top:8px">Datos inventados que cambian en cada caso: no hay respuesta que memorizar. La dificultad sube sola cuando resuelves dos seguidos a la primera, hasta «Experto», que es más duro que un incidente normal.</div></div>`;
  const val = i => $('#cq' + i, el).value;
  $$('input[data-i]', el).forEach(inp => inp.addEventListener('input', () => { const a = [...(store.get().progress[id].caseAns || [])]; a[+inp.dataset.i] = inp.value; save(id, { caseAns: a }); }));
  $$('[data-cp]', el).forEach(b => b.addEventListener('click', async () => toast((await copy(c.files[+b.dataset.cp].text)) ? 'Copiado' : 'No se pudo copiar')));
  $$('[data-dl]', el).forEach(b => b.addEventListener('click', () => download(c.files[+b.dataset.dl].name, c.files[+b.dataset.dl].text)));
  const mark = () => c.questions.map((q, i) => { const ok = !!val(i).trim() && q.ok(val(i)); const r = $('#cr' + i, el); r.textContent = val(i).trim() ? (ok ? '✓' : '✗') : ''; r.className = 'case-r ' + (ok ? 'ok' : 'bad'); return ok; });
  $('#caseGo', el).addEventListener('click', () => {
    const res = mark(), good = res.filter(Boolean).length;
    if (good === res.length) {
      const was = store.get().progress[id].caseOk; save(id, { caseOk: true, caseN: (store.get().progress[id].caseN || 0) + (store.get().progress[id].caseDone === p.caseSeed ? 0 : 1), caseDone: p.caseSeed });
      learned(kind);
      const fresh = store.get().progress[id].caseRec !== p.caseSeed; let up = 0;
      if (fresh) { save(id, { caseRec: p.caseSeed }); up = record(kind, !(store.get().progress[id].caseTries) && !store.get().progress[id].caseHint); }
      if (up) setTimeout(() => toast(`Subes a nivel «${DIFF[up]}» en este tipo de caso`, 5000), 1800);
      if (!was) { addXP(25); confetti(40); toast('Caso resuelto · +25 XP'); } else toast('Otro caso resuelto');
      drawCase(box, st, id); mark();
    } else { play('bad'); save(id, { caseTries: (store.get().progress[id].caseTries || 0) + 1 }); if (store.get().progress[id].caseTries === 4 && !store.get().progress[id].caseOk) struggled(kind); toast(`${good} de ${res.length}. Revisa las marcadas con ✗`); }
  });
  $('#caseHint', el)?.addEventListener('click', () => { save(id, { caseHint: true }); const res = mark(), i = res.findIndex(x => !x); if (i < 0) return toast('Ya las tienes todas'); $('#ch' + i, el).hidden = false; $('#cq' + i, el).focus(); });
  $('#caseNew', el).addEventListener('click', () => { save(id, { caseSeed: newSeed(), caseD: caseLevel(kind), caseAns: [], caseTries: 0, caseHint: false }); drawCase(box, st, id); });
  if (p.caseOk && p.caseDone === p.caseSeed) mark();
}
function workPrompt(st, p) {
  return `Paso: "${st.t}". Objetivo: ${st.why}\nTareas que debía hacer:\n${st.do.map((d, i) => `${i + 1}. ${d}`).join('\n')}\nCriterios de éxito: ${st.check.join(' | ')}\nMi predicción previa: ${p.predict || '(vacía)'}\n\nMI TRABAJO:\n${(p.work || '(solo imágenes adjuntas)').slice(0, 24000)}\n\nEvalúalo tarea por tarea.`;
}
function reviewPrompt(st, p) {
  return `Paso: "${st.t}".\nCriterios de éxito: ${st.check.join(' | ')}\nPregunta que debía explicar: ${st.explain}\n\nMi predicción previa: ${p.predict || '(vacía)'}\n\nMi explicación:\n${p.explain}\n\nRevísala con rigor y sin adularme.`;
}
