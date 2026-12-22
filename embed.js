/* CiberRuta: tarjeta de progreso para pegar en cualquier web.
   <script src="https://kyyroxxx.github.io/ciberruta/embed.js" data-user="tu-usuario" async></script>
   Opcional: data-theme="light" · data-lang="en" · data-modules="no"
   Solo lee el resumen que el usuario ha decidido hacer público. Sin cookies ni rastreo. */
(function () {
  var API = 'https://qkeiajxyynvpybctxxuv.supabase.co/rest/v1/';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFrZWlhanh5eW52cHliY3R4eHV2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxMjgxODQsImV4cCI6MjA5MTcwNDE4NH0.JTeODgp_ho_XamO-2oR1h0HT-Sv-v9Fe2vpn4KFgOpE';
  var APP = 'https://kyyroxxx.github.io/ciberruta/';
  var me = document.currentScript; if (!me) return;
  var user = String(me.getAttribute('data-user') || '').trim().replace(/[^A-Za-z0-9_.-]/g, '').slice(0, 40);
  if (!user) return;
  var light = me.getAttribute('data-theme') === 'light';
  var en = (me.getAttribute('data-lang') || document.documentElement.lang || 'es').slice(0, 2).toLowerCase() === 'en';
  var showMods = me.getAttribute('data-modules') !== 'no';
  var T = en
    ? { done: 'Path completed', ses: 'Sessions', lvl: 'Level', cases: 'Hands-on cases', inv: 'Investigations', streak: 'Day streak', hrs: 'Hours studied', proven: 'proven', certs: 'Certifications', by: 'Progress on', upd: 'updated' }
    : { done: 'Ruta completada', ses: 'Sesiones', lvl: 'Nivel', cases: 'Casos prácticos', inv: 'Investigaciones', streak: 'Días seguidos', hrs: 'Horas estudiadas', proven: 'demostrado', certs: 'Certificaciones', by: 'Progreso en', upd: 'actualizado el' };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var num = function (v, max) { v = Math.round(+v || 0); return Math.max(0, Math.min(max || 1e7, v)); };

  var host = document.createElement('div'); host.className = 'ciberruta-card';
  me.parentNode.insertBefore(host, me);
  var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;

  var css = ':host{display:block;max-width:640px}*{box-sizing:border-box;margin:0}'
    + '.c{font:14px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;border-radius:14px;padding:18px 20px;border:1px solid var(--bd);background:var(--bg);color:var(--fg);'
    + (light ? '--bg:#fff;--fg:#1c1b22;--mu:#6b6878;--bd:#e3e1ea;--ac:#7c3aed;--tr:#ece9f5' : '--bg:#15141d;--fg:#e9e6f2;--mu:#9a96ab;--bd:#2a2836;--ac:#cba6f7;--tr:#252330') + '}'
    + '.h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}.h b{font-size:16px}.h span{color:var(--mu);font-size:12.5px}'
    + '.bar{height:8px;border-radius:99px;background:var(--tr);overflow:hidden;margin:12px 0 4px}.bar i{display:block;height:100%;background:var(--ac);border-radius:99px}'
    + '.k{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px;margin-top:12px}.k div{border:1px solid var(--bd);border-radius:10px;padding:9px 10px}'
    + '.k b{display:block;font-size:18px;font-variant-numeric:tabular-nums}.k span{color:var(--mu);font-size:11.5px}'
    + '.m{margin-top:14px;display:grid;gap:9px}.m .r{display:flex;justify-content:space-between;gap:10px;font-size:12.5px}.m em{font-style:normal;color:var(--mu);white-space:nowrap;font-variant-numeric:tabular-nums}'
    + '.m .bar{height:5px;margin:4px 0 0}'
    + '.t{margin-top:12px;display:flex;flex-wrap:wrap;gap:6px}.t span{font-size:11.5px;border:1px solid var(--bd);border-radius:99px;padding:3px 9px}'
    + '.f{margin-top:14px;color:var(--mu);font-size:11.5px}.f a{color:var(--ac);text-decoration:none}.f a:hover{text-decoration:underline}';

  fetch(API + 'ciberruta_public?select=*&username=ilike.' + encodeURIComponent(user.replace(/_/g, '\\_')) + '&limit=1', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (rows) {
      var d = rows && rows[0]; if (!d) { host.remove(); return; }
      var all = Array.isArray(d.modules) ? d.modules : [], hours = Math.round(all.reduce(function (a, m) { return a + (m && +m.h > 0 && +m.h < 20000 ? +m.h : 0); }, 0) * 10) / 10, fh = function (h) { return String(h >= 10 ? Math.round(h) : h).replace('.', en ? '.' : ',') + ' h'; };
      var pct = num(d.percent, 100), mods = showMods && Array.isArray(d.modules) ? d.modules.filter(function (m) { return m && +m.total > 0; }).slice(0, 20) : [];
      var certs = Array.isArray(d.certs) ? d.certs.slice(0, 12) : [];
      var kpi = function (v, l) { return '<div><b>' + esc(v) + '</b><span>' + esc(l) + '</span></div>'; };
      var date = ''; try { date = new Date(d.updated_at).toLocaleDateString(en ? 'en-GB' : 'es-ES', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { date = ''; }
      root.innerHTML = '<style>' + css + '</style><div class="c">'
        + '<div class="h"><b>' + esc(d.route || 'CiberRuta') + '</b><span>@' + esc(d.username) + '</span></div>'
        + '<div class="bar" role="img" aria-label="' + pct + ' %"><i style="width:' + pct + '%"></i></div>'
        + '<div class="k">' + kpi(pct + ' %', T.done)
        + kpi(num(d.sessions) + (num(d.sessions_total) ? '/' + num(d.sessions_total) : ''), T.ses)
        + (hours ? kpi(fh(hours), T.hrs) : '') + kpi(num(d.level) || 1, T.lvl) + kpi(num(d.cases), T.cases)
        + (num(d.investigations) ? kpi(num(d.investigations), T.inv) : '') + (num(d.streak) ? kpi(num(d.streak), T.streak) : '') + '</div>'
        + (mods.length ? '<div class="m">' + mods.map(function (m) { var p = num(m.pct, 100); return '<div><div class="r"><span>' + esc(m.t) + '</span><em>' + (m.ok ? T.proven + ' · ' : '') + num(m.done) + '/' + num(m.total) + ' · ' + p + ' %' + (+m.h > 0 ? ' · ' + fh(Math.round(+m.h * 10) / 10) : '') + '</em></div><div class="bar"><i style="width:' + p + '%"></i></div></div>'; }).join('') + '</div>' : '')
        + (certs.length ? '<div class="t" aria-label="' + T.certs + '">' + certs.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>' : '')
        + '<div class="f">' + T.by + ' <a href="' + APP + '" target="_blank" rel="noopener">CiberRuta</a>' + (date && date !== 'Invalid Date' ? ' · ' + T.upd + ' ' + esc(date) : '') + '</div></div>';
    })
    .catch(function () { host.remove(); });
})();
