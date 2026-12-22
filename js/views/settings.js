import * as store from '../store.js';
import * as ai from '../ai.js';
import { $, esc, toast, modal } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { addMemory } from '../profile.js';
import { SPECIALTIES } from '../../data/specialties.js';

import { THEMES, applyTheme, effective } from '../themes.js';
import * as pub from '../publish.js';
import { play } from '../sound.js';
import * as cloud from '../cloud.js';
export function render(root) {
  const s = store.get(), c = s.settings.ai, k = store.getKeys(), u = ai.usageSummary(), pf = pub.cfg();
  root.innerHTML = pageH('Ajustes', 'Tu cuenta, tu perfil, la IA y tus datos.') + `
  <div class="card" style="margin-bottom:18px" id="acct"></div>
  <div class="card" style="margin-bottom:18px"><div class="row"><div style="flex:1"><h2>Sonidos</h2><p class="muted sm" style="margin:4px 0 0">Al acertar, fallar, completar un paso y subir de nivel.</p></div><label class="row sm" style="gap:8px"><input type="checkbox" id="snd" ${s.settings.sound !== false ? 'checked' : ''}> Activados</label><button class="btn sm" id="sndT">Probar</button></div></div>
  <div class="card"><h2 style="margin-bottom:6px">Apariencia</h2><p class="muted sm">Elige el aspecto de la app. Se guarda en este navegador.</p>
    <div class="themes">${THEMES.map(([id, n, d, bg, ac, mode]) => `<button class="theme ${effective(s) === id ? 'on' : ''}" data-t="${id}"><i style="background:linear-gradient(135deg,${bg} 52%,${ac})"><em style="background:${ac}"></em></i><b>${n}</b><span>${d}</span><small>${mode}</small></button>`).join('')}</div></div>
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
  <div class="card"><h2 style="margin-bottom:6px">Tu perfil y la memoria del mentor</h2>
    <p class="muted sm">El mentor usa tu cuestionario y lo que le cuentas en el chat para personalizar todo. Todo se guarda solo en este navegador.</p>
    <div class="row" style="margin:12px 0"><a class="btn" href="#/perfil">${s.profile.q?.completado ? 'Rehacer el cuestionario' : 'Hacer el cuestionario (2 min)'}</a>
      <label class="row sm" style="gap:8px;margin-left:8px"><input type="checkbox" id="shp" ${c.shareProfile === false ? '' : 'checked'}> Compartir mi perfil y mi memoria con la IA</label></div>
    <div class="xs faint" style="margin-bottom:8px">Memoria (${(s.memory || []).length}): datos que el mentor ha anotado de lo que le cuentas. Bórralos si ya no valen.</div>
    <div class="list" id="memList">${(s.memory || []).length ? s.memory.slice().reverse().map(m => `<div class="item"><span class="t"><b style="font-weight:550">${esc(m.t)}</b><span>${m.date} · ${m.src === 'chat' ? 'del chat' : 'añadido por ti'}</span></span><button class="btn ghost sm" data-del="${m.id}" aria-label="Borrar">${icon('trash', 15)}</button></div>`).join('') : '<div class="empty" style="padding:22px">Todavía no hay nada. Cuéntale cosas al mentor en el chat.</div>'}</div>
    <div class="row" style="margin-top:12px"><input type="text" id="memNew" placeholder="Añade algo que el mentor deba recordar…" style="flex:1;min-width:220px"><button class="btn" id="memAdd">Añadir</button></div>
  </div>
  <div class="card"><h2 style="margin-bottom:6px">Publicar tu progreso en tu portfolio</h2>
    <p class="muted sm">Si tienes una web o portfolio en GitHub, CiberRuta puede dejar allí un archivo con tu avance para que lo muestre siempre al día. Solo se publican porcentajes por módulo, tu nivel y tu especialidad. <b>Nunca</b> tu nombre, tus notas, tu memoria ni tus claves.</p>
    <div class="row" style="gap:12px;align-items:flex-end;flex-wrap:wrap">
      <span style="flex:1;min-width:160px"><label class="f" for="pfo">Usuario de GitHub</label><input type="text" id="pfo" value="${esc(pf.owner)}" placeholder="tu-usuario" autocomplete="off"></span>
      <span style="flex:1;min-width:160px"><label class="f" for="pfr">Repositorio</label><input type="text" id="pfr" value="${esc(pf.repo)}" placeholder="mi-portfolio" autocomplete="off"></span>
      <span style="flex:1;min-width:160px"><label class="f" for="pfp">Archivo</label><input type="text" id="pfp" value="${esc(pf.path)}" autocomplete="off"></span>
    </div>
    <label class="f" for="pft">Token de GitHub (solo para ese repositorio)</label><input type="password" id="pft" value="${esc(k.github || '')}" placeholder="github_pat_…" autocomplete="off">
    <div class="xs faint" style="margin-top:6px">Créalo en GitHub → Settings → Developer settings → Fine-grained tokens: acceso <b>solo a ese repositorio</b> y permiso <b>Contents: Read and write</b>. Se guarda igual que tu clave de IA: solo en este navegador.</div>
    <label class="row sm" style="margin-top:12px;gap:8px"><input type="checkbox" id="pfa" ${pf.auto ? 'checked' : ''}> Publicar automáticamente cuando avance (como mucho cada 10 minutos)</label>
    <div class="row" style="margin-top:12px"><button class="btn primary" id="pfs">Guardar y publicar ahora</button><button class="btn ghost" id="pfv">Ver qué se publica</button><span id="pfm" class="sm">${pf.err ? `<b style="color:var(--bad)">${esc(pf.err)}</b>` : pf.last ? `Última publicación: ${esc(pf.last)}` : ''}</span></div>
  </div>
  <div class="card"><h2 style="margin-bottom:6px">Tus datos</h2><p class="muted sm">Sin cuenta, todo está en este navegador. Haz copias de seguridad de vez en cuando.</p>
    <div class="row" style="margin-top:12px"><button class="btn" id="ex">${icon('download', 16)} Exportar copia</button><button class="btn" id="im">Importar copia o perfil</button><input type="file" id="fi" accept=".json" hidden><span class="sp"></span><button class="btn ghost" id="demo">Ver con datos de ejemplo</button><button class="btn ghost" id="rs" style="color:var(--bad)">Borrar todo</button></div></div>`;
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
    drawAccount($('#acct', root));
    $('#snd', root)?.addEventListener('change', e => { store.update(st => { st.settings.sound = e.target.checked; }); play('ok'); });
    $('#sndT', root)?.addEventListener('click', () => play('done'));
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
  root.querySelectorAll('.theme').forEach(b => b.addEventListener('click', () => { const v = b.dataset.t; store.update(st => { st.settings.theme = v; st.settings.themeChosen = true; }); applyTheme(v); root.querySelectorAll('.theme').forEach(x => x.classList.toggle('on', x === b)); }));
  $('#shp', root).addEventListener('change', e => { store.update(st => { st.settings.ai.shareProfile = e.target.checked; }); toast(e.target.checked ? 'El mentor usará tu perfil' : 'El mentor ya no recibirá tu perfil'); });
  root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => { store.update(st => { st.memory = (st.memory || []).filter(m => m.id !== b.dataset.del); }); render(root); }));
  const addMem = () => { const v = $('#memNew', root).value.trim(); if (!v) return; addMemory(v, 'manual'); render(root); };
  $('#memAdd', root).addEventListener('click', addMem); $('#memNew', root).addEventListener('keydown', e => { if (e.key === 'Enter') addMem(); });
  $('#pfv', root).addEventListener('click', () => modal(`<h2 style="margin-bottom:8px">Esto es todo lo que se publica</h2><p class="muted sm">Un archivo público en tu repositorio con estos datos y nada más.</p><pre style="max-height:50vh;overflow:auto;font-size:12px;margin-top:12px">${esc(JSON.stringify(pub.snapshot(), null, 2))}</pre>`));
  $('#pfs', root).addEventListener('click', async () => {
    const m = $('#pfm', root), v = id => $(id, root).value.trim();
    const owner = v('#pfo').replace(/^@/, ''), repo = v('#pfr').replace(/^.*\//, ''), path = v('#pfp').replace(/^\/+/, '') || 'data/ciberruta.json';
    store.setKeys({ ...store.getKeys(), github: v('#pft') }, !!store.get().settings.ai.remember);
    store.update(st => { st.settings.portfolio = { ...pub.cfg(), owner, repo, path, auto: $('#pfa', root).checked }; });
    if (!pub.ready()) { m.innerHTML = '<b style="color:var(--bad)">Rellena usuario, repositorio y token.</b>'; return; }
    m.innerHTML = '<span class="spin"></span> Publicando…';
    try { await pub.publish({ force: true }); m.innerHTML = `<b style="color:var(--ok)">Publicado.</b> Tu portfolio lo mostrará en un minuto o dos.`; } catch (e) { m.innerHTML = `<b style="color:var(--bad)">${esc(e.message)}</b>`; }
  });
  $('#pfa', root).addEventListener('change', e => store.update(st => { st.settings.portfolio = { ...pub.cfg(), auto: e.target.checked }; }));
  $('#ex', root).addEventListener('click', store.exportAll);
  $('#im', root).addEventListener('click', () => $('#fi', root).click());
  $('#fi', root).addEventListener('change', async e => { try { store.importAll(await e.target.files[0].text()); } catch (er) { toast('Archivo no válido'); } });
  $('#demo', root).addEventListener('click', () => store.setDemo(true));
  $('#rs', root).addEventListener('click', () => { if (confirm('Se borrará todo lo guardado en este navegador (progreso, notas, claves). ¿Seguro?')) store.resetAll(); });
}
function opt(v, t, d, cur) { return `<label class="choice ${cur === v ? 'on' : ''}"><input type="radio" name="prov" value="${v}" ${cur === v ? 'checked' : ''} style="margin-top:4px"><span><b>${t}</b><span>${d}</span></span></label>`; }

/* Cuenta compartida con Breaker x Fixer */
function drawAccount(el) {
  if (!el) return;
  const s = cloud.session(), st = cloud.getStatus();
  if (store.isDemo()) { el.innerHTML = '<h2>Tu cuenta</h2><p class="muted sm" style="margin:4px 0 0">En modo demo no se guarda nada. Sal del modo demo para entrar con tu cuenta.</p>'; return; }
  if (!s) {
    el.innerHTML = `<h2>Tu cuenta</h2><p class="muted sm" style="margin:4px 0 12px">Entra con tu usuario de Breaker x Fixer y tu progreso se guardará en tu cuenta, no solo en este navegador. Es opcional.</p>
      <div class="row" style="align-items:flex-end;gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:160px"><label class="f" for="cu">Usuario</label><input type="text" id="cu" autocomplete="username"></div>
      <div style="flex:1;min-width:160px"><label class="f" for="cp">Contraseña</label><input type="password" id="cp" autocomplete="current-password"></div><button class="btn primary" id="cin">Entrar</button></div>
      <div class="xs faint" style="margin-top:10px">¿No tienes cuenta? <a href="${cloud.SITE}" target="_blank" rel="noopener">Créala en Breaker x Fixer</a> y vuelve. Las claves de IA nunca se suben.</div><div class="sm" id="cm" style="margin-top:8px;color:var(--bad)">${esc(st.msg || '')}</div>`;
    const go = async () => { const b = $('#cin', el); b.disabled = true; b.textContent = 'Entrando…'; try { const r = await cloud.signIn($('#cu', el).value, $('#cp', el).value); if (r !== 'descargado') { toast(r === 'error' ? cloud.getStatus().msg : 'Sesión iniciada: tu progreso ya se guarda en tu cuenta'); location.reload(); } } catch (e) { $('#cm', el).textContent = e.message; b.disabled = false; b.textContent = 'Entrar'; } };
    $('#cin', el).addEventListener('click', go); $('#cp', el).addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    return;
  }
  const line = () => { const x = cloud.getStatus(); return x.state === 'error' ? `<span style="color:var(--bad)">${esc(x.msg)}</span>` : x.state === 'saving' ? 'Guardando…' : x.at ? `Guardado a las ${new Date(x.at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}` : 'Conectado'; };
  el.innerHTML = `<div class="row"><div style="flex:1"><h2>Tu cuenta</h2><div class="sm" style="margin-top:4px">Conectado como <b>${esc(s.username)}</b> · <span id="cs" class="muted">${line()}</span></div></div><button class="btn" id="cnow">Guardar ahora</button><button class="btn ghost" id="cout">Cerrar sesión</button></div>
    <div class="xs faint" style="margin-top:10px">Es la misma cuenta de <a href="${cloud.SITE}" target="_blank" rel="noopener">Breaker x Fixer</a>. Se guarda tu progreso, notas y ajustes; las claves de IA se quedan en este navegador.</div>`;
  const off = cloud.onStatus(() => { const c = $('#cs', el); if (c) c.innerHTML = line(); else off(); });
  $('#cnow', el).addEventListener('click', async () => toast((await cloud.push()) ? 'Guardado en tu cuenta' : cloud.getStatus().msg));
  $('#cout', el).addEventListener('click', async () => { await cloud.signOut(); toast('Sesión cerrada. Tus datos siguen en este navegador'); location.reload(); });
}
