import * as store from '../store.js';
import * as cloud from '../cloud.js';
import { $, esc, toast } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { leaderboard, publishProfile, unpublish, isPublic, summary, bxfProgress } from '../community.js';

export async function render(root) {
  const s = cloud.session(), me = s?.uid;
  root.innerHTML = pageH('Comunidad', 'La misma cuenta que Breaker x Fixer: tu progreso, la clasificación y los retos.') + `
  <div class="card" style="margin-bottom:18px" id="me"></div>
  <div class="mod-h" style="margin-top:0"><h2>Clasificación</h2><span class="sp"></span><span class="xs faint">Quien ha decidido aparecer</span></div>
  <div id="lb"><div class="empty"><span class="spin"></span></div></div>
  <div class="mod-h"><h2>Retos en Breaker x Fixer</h2><span class="sp"></span><a class="sm" href="${cloud.SITE}ctf.html" target="_blank" rel="noopener">Abrir los retos</a></div>
  <div id="bx"><div class="empty"><span class="spin"></span></div></div>`;
  const drawMe = () => {
    const el = $('#me', root);
    if (store.isDemo()) { el.innerHTML = '<b>Modo demo</b><div class="muted sm">Sal del modo demo y entra con tu cuenta para participar.</div>'; return; }
    if (!s) { el.innerHTML = `<div class="row"><div style="flex:1"><b>Entra con tu cuenta para participar</b><div class="muted sm">Es la misma de Breaker x Fixer.</div></div><a class="btn primary" href="#/ajustes">Entrar ${icon('arrow', 16)}</a></div>`; return; }
    const m = summary();
    el.innerHTML = `<div class="row"><div style="flex:1"><b>${esc(s.username)}</b><div class="muted sm">${esc(m.route)} · ${m.percent} % · nivel ${m.level} · ${m.cases} casos · ${m.investigations} investigaciones</div></div>
      <label class="row sm" style="gap:8px"><input type="checkbox" id="pub" ${isPublic() ? 'checked' : ''}> Aparecer en la clasificación</label></div>
      <div class="xs faint" style="margin-top:8px">Si lo activas, se publican tu usuario, ruta, porcentaje, nivel, racha, casos y certificaciones. Nada de notas ni respuestas.</div>`;
    $('#pub', el).addEventListener('change', async e => { store.update(x => { x.settings.publicProfile = e.target.checked; }); if (e.target.checked) { toast((await publishProfile()) ? 'Perfil publicado' : 'No se pudo publicar: ¿has ejecutado el SQL 18?'); } else { await unpublish(); toast('Has dejado de aparecer'); } load(); });
  };
  const load = async () => {
    try {
      const rows = await leaderboard();
      $('#lb', root).innerHTML = rows.length ? `<div class="list">${rows.map((r, i) => `<div class="item" ${r.user_id === me ? 'style="background:var(--acc-bg)"' : ''}><span class="dot" style="font:600 12px var(--mono)">${i + 1}</span><span class="t"><b>${esc(r.username || 'anónimo')}${r.user_id === me ? ' · tú' : ''}</b><span>${esc(r.route)} · ${r.percent} % · ${r.cases} casos · ${r.investigations} investigaciones${r.streak ? ' · racha ' + r.streak : ''}${(r.certs || []).length ? ' · ' + esc(r.certs.join(', ')) : ''}</span></span><span class="pill">Nivel ${r.level}</span><span class="pill acc">${r.xp} XP</span></div>`).join('')}</div>`
        : '<div class="card empty">Todavía no hay nadie. Activa «Aparecer en la clasificación» y sé el primero.</div>';
    } catch (e) { $('#lb', root).innerHTML = `<div class="callout warn sm">${esc(e.message)}</div>`; }
  };
  drawMe(); load();
  try {
    const b = await bxfProgress(), cats = Object.entries(b.by).sort((a, c) => c[1].total - a[1].total);
    $('#bx', root).innerHTML = `<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${cats.map(([k, v]) => `<div class="kpi"><div class="big" style="font-size:24px">${b.logged ? v.solved + '<span class="faint" style="font-size:15px">/' + v.total + '</span>' : v.total}</div><div class="bar" style="margin-top:10px"><i style="width:${b.logged && v.total ? Math.round(v.solved / v.total * 100) : 0}%"></i></div><div class="lbl">${esc(k)}</div></div>`).join('')}</div>
      <div class="xs faint" style="margin-top:10px">${b.logged ? `Has resuelto ${b.solved} de ${b.total} retos.` : `${b.total} retos. Entra con tu cuenta para ver los que has resuelto.`}</div>`;
  } catch (e) { $('#bx', root).innerHTML = `<div class="callout warn sm">No se pudieron cargar los retos: ${esc(e.message)}</div>`; }
}
