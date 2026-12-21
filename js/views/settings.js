import * as store from '../store.js';
import * as ai from '../ai.js';
import { $, esc, toast, modal } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { SPECIALTIES } from '../../data/specialties.js';

const THEMES = [['ciber', 'Ciber', 'Predeterminado: fondo nocturno con acentos menta', 'linear-gradient(135deg,#060a13 40%,#35e8cf)'], ['dark', 'Oscuro clásico', 'Sobrio, el de antes', 'linear-gradient(135deg,#0f0f10 55%,#8b8cf7)'], ['light', 'Claro', 'Papel limpio para el día', 'linear-gradient(135deg,#fbfbfa 55%,#4338ca)']];
export function render(root) {
  const s = store.get(), c = s.settings.ai, k = store.getKeys(), u = ai.usageSummary();
  root.innerHTML = pageH('Ajustes', 'Tu perfil, la IA y tus datos. Todo vive en este navegador.') + `
  <div class="card"><h2 style="margin-bottom:6px">Apariencia</h2><p class="muted sm">Elige el aspecto de la app. Se guarda en este navegador.</p>
    <div class="themes">${THEMES.map(([id, n, d, c]) => `<button class="theme ${(s.settings.themeChosen ? s.settings.theme : 'ciber') === id ? 'on' : ''}" data-t="${id}"><i style="background:${c}"></i><b>${n}</b><span>${d}</span></button>`).join('')}</div></div>
  <div class="card"><h2 style="margin-bottom:6px">Tu perfil</h2>
    <label class="f" for="nm">Nombre (opcional)</label><input type="text" id="nm" value="${esc(s.profile.name)}">
    <label class="f" for="hl">Titular para tu portfolio</label><input type="text" id="hl" value="${esc(s.profile.headline)}" placeholder="Ej.: Estudiante ASIR · eJPTv2 · camino a SOC">
    <label class="f" for="sp">Especialidad</label><select id="sp">${Object.entries(SPECIALTIES).map(([id, v]) => `<option value="${id}" ${s.profile.goal === id ? 'selected' : ''}>${esc(v.t)}</option>`).join('')}</select>
    <label class="f" for="hr">Horas al día que puedes dedicar</label><select id="hr">${[0.5, 1, 1.5, 2, 3, 4, 6, 8, 12].map(h => `<option value="${h}" ${+s.profile.hours === h ? 'selected' : ''}>${h} h</option>`).join('')}</select>
    
  </div>
  <div class="card"><h2 style="margin-bottom:6px">Inteligencia artificial</h2>
    <p class="muted sm">Elige cómo quieres que funcione el mentor. La app funciona sin IA; con IA corrige, da pistas y revisa tu plan.</p>
    <div class="stack" style="margin-top:14px">
      ${opt('anthropic', 'Claude (tu clave de API)', 'La mejor calidad y con búsqueda web para novedades. Consume tu crédito de API.', c.provider)}
      ${opt('webllm', 'IA gratuita en tu navegador', 'Sin clave ni coste. Necesita Chrome/Edge con WebGPU y descarga un modelo de cientos de MB la primera vez. Calidad menor.', c.provider)}
      ${opt('openai', 'Otro servicio compatible (Groq, OpenRouter…)', 'Con tu propia clave, a menudo con plan gratuito.', c.provider)}
      ${opt('none', 'Sin IA', 'La app te da el prompt para que lo pegues en cualquier chat.', c.provider)}
    </div>
    <div id="cfg" style="margin-top:6px"></div>
    <div class="callout sm" style="margin-top:16px">${icon('lock', 15)} <b>Tu clave nunca va en el código.</b> Se guarda solo en esta pestaña (se borra al cerrarla) salvo que marques «Recordar en este equipo». Se envía únicamente al servicio que elijas. Crea una clave exclusiva para esta app en su propio proyecto y ponle un límite de gasto mensual en la consola de Anthropic.</div>
    <div class="sm muted" style="margin-top:12px">Este mes: ${u.calls} peticiones · ${u.input.toLocaleString('es-ES')} tokens de entrada · ${u.output.toLocaleString('es-ES')} de salida${u.searches ? ` · ${u.searches} búsquedas web` : ''}. Es una cuenta aproximada: el gasto real está en tu consola.</div>
  </div>
  <div class="card"><h2 style="margin-bottom:6px">Tus datos</h2><p class="muted sm">No hay cuenta ni servidor: todo está en este navegador. Haz copias de seguridad de vez en cuando.</p>
    <div class="row" style="margin-top:12px"><button class="btn" id="ex">${icon('download', 16)} Exportar copia</button><button class="btn" id="im">Importar copia</button><input type="file" id="fi" accept=".json" hidden><span class="sp"></span><button class="btn ghost" id="demo">Ver con datos de ejemplo</button><button class="btn ghost" id="rs" style="color:var(--bad)">Borrar todo</button></div></div>`;
  const cfg = () => {
    const p = store.get().settings.ai.provider, kk = store.getKeys(); const box = $('#cfg', root);
    if (p === 'anthropic') box.innerHTML = `<label class="f" for="ak">Clave de API de Anthropic</label><input type="password" id="ak" value="${esc(kk.anthropic || '')}" placeholder="sk-ant-…" autocomplete="off">
      <label class="f" for="am">Modelo para pistas y correcciones</label><select id="am"><option value="claude-haiku-5-5" ${c.anthropicModel === 'claude-haiku-5-5' ? 'selected' : ''}>Haiku 5.5 · rápido y barato (recomendado)</option><option value="claude-sonnet-5-5" ${c.anthropicModel === 'claude-sonnet-5-5' ? 'selected' : ''}>Sonnet 5.5 · más calidad</option></select>
      <div class="xs faint" style="margin-top:6px">Las revisiones largas del mentor usan Sonnet 5.5 automáticamente.</div>
      <label class="row sm" style="margin-top:12px;gap:8px"><input type="checkbox" id="rm" ${c.remember ? 'checked' : ''}> Recordar la clave en este equipo (se guarda sin cifrar en el navegador)</label>
      <div class="row" style="margin-top:12px"><button class="btn primary" id="sv">Guardar y probar</button><span id="tr" class="sm"></span></div>`;
    else if (p === 'openai') box.innerHTML = `<label class="f" for="ob">Dirección base de la API</label><input type="text" id="ob" value="${esc(c.oaBase)}"><label class="f" for="om">Modelo</label><input type="text" id="om" value="${esc(c.oaModel)}"><label class="f" for="ok">Clave</label><input type="password" id="ok" value="${esc(kk.openai || '')}" autocomplete="off">
      <label class="row sm" style="margin-top:12px;gap:8px"><input type="checkbox" id="rm" ${c.remember ? 'checked' : ''}> Recordar la clave en este equipo</label><div class="row" style="margin-top:12px"><button class="btn primary" id="sv">Guardar y probar</button><span id="tr" class="sm"></span></div>`;
    else if (p === 'webllm') box.innerHTML = `<div class="sm muted" style="margin-top:10px">${ai.webgpuOk() ? 'Tu navegador es compatible (WebGPU). El modelo se descarga al usar la IA por primera vez.' : '<b style="color:var(--bad)">Tu navegador no tiene WebGPU.</b> Usa Chrome o Edge actualizados, u otra opción.'}</div><div class="row" style="margin-top:12px"><button class="btn primary" id="wl" ${ai.webgpuOk() ? '' : 'disabled'}>Descargar y probar el modelo</button><span id="tr" class="sm"></span></div>`;
    else box.innerHTML = '';
    $('#sv', root)?.addEventListener('click', async () => {
      const remember = $('#rm', root).checked, tr = $('#tr', root);
      if (p === 'anthropic') { store.setKeys({ ...store.getKeys(), anthropic: $('#ak', root).value.trim() }, remember); store.update(st => { st.settings.ai.anthropicModel = $('#am', root).value; st.settings.ai.remember = remember; }); }
      else { store.setKeys({ ...store.getKeys(), openai: $('#ok', root).value.trim() }, remember); store.update(st => { Object.assign(st.settings.ai, { oaBase: $('#ob', root).value.trim(), oaModel: $('#om', root).value.trim(), remember }); }); }
      tr.innerHTML = '<span class="spin"></span> Probando…';
      try { const r = await ai.testKey(); tr.innerHTML = `<b style="color:var(--ok)">Conectado.</b> ${esc(r.slice(0, 30))}`; } catch (e) { tr.innerHTML = `<b style="color:var(--bad)">${esc(e.message)}</b>`; }
    });
    $('#wl', root)?.addEventListener('click', async () => { const tr = $('#tr', root); try { await ai.loadWebLLM((t, pr) => { tr.textContent = `${t} ${Math.round(pr * 100)} %`; }); tr.innerHTML = '<b style="color:var(--ok)">Modelo listo.</b>'; } catch (e) { tr.innerHTML = `<b style="color:var(--bad)">${esc(e.message)}</b>`; } });
  };
  root.querySelectorAll('input[name=prov]').forEach(r => r.addEventListener('change', () => { store.update(st => { st.settings.ai.provider = r.value; }); root.querySelectorAll('.choice').forEach(x => x.classList.toggle('on', x.querySelector('input').checked)); cfg(); }));
  cfg();
  const bind = (id, fn) => $(id, root).addEventListener('change', e => { fn(e.target.value); });
  bind('#nm', v => store.update(st => { st.profile.name = v; })); bind('#hl', v => store.update(st => { st.profile.headline = v; }));
  bind('#sp', v => { store.update(st => { st.profile.goal = v; }); toast('Ruta actualizada'); });
  bind('#hr', v => store.update(st => { st.profile.hours = +v; }));
  root.querySelectorAll('.theme').forEach(b => b.addEventListener('click', () => { const v = b.dataset.t; store.update(st => { st.settings.theme = v; st.settings.themeChosen = true; }); document.documentElement.dataset.theme = v; root.querySelectorAll('.theme').forEach(x => x.classList.toggle('on', x === b)); }));
  $('#ex', root).addEventListener('click', store.exportAll);
  $('#im', root).addEventListener('click', () => $('#fi', root).click());
  $('#fi', root).addEventListener('change', async e => { try { store.importAll(await e.target.files[0].text()); } catch (er) { toast('Archivo no válido'); } });
  $('#demo', root).addEventListener('click', () => store.setDemo(true));
  $('#rs', root).addEventListener('click', () => { if (confirm('Se borrará todo lo guardado en este navegador (progreso, notas, claves). ¿Seguro?')) store.resetAll(); });
}
function opt(v, t, d, cur) { return `<label class="choice ${cur === v ? 'on' : ''}"><input type="radio" name="prov" value="${v}" ${cur === v ? 'checked' : ''} style="margin-top:4px"><span><b>${t}</b><span>${d}</span></span></label>`; }
