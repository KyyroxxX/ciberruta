/* Cuenta compartida con Breaker x Fixer (Supabase). Opcional: sin sesión, todo sigue en el navegador.
   Con sesión, el progreso se guarda en tu cuenta y te sigue a cualquier equipo.
   La dirección del proyecto y la clave «anon» son públicas por diseño: quien manda es la seguridad por filas
   de la base de datos, que solo deja a cada usuario leer y escribir su propia fila. Las claves de IA nunca se suben. */
import * as store from './store.js';

const API = 'https://qkeiajxyynvpybctxxuv.supabase.co';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFrZWlhanh5eW52cHliY3R4eHV2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYxMjgxODQsImV4cCI6MjA5MTcwNDE4NH0.JTeODgp_ho_XamO-2oR1h0HT-Sv-v9Fe2vpn4KFgOpE';
export const SITE = 'https://breakerxfixer.online/';
const SK = 'ciberruta:session', TK = 'ciberruta:synced', MAX = 2_500_000;

let status = { state: 'off', at: null, msg: '' };
const subs = new Set();
const set = s => { status = { ...status, ...s }; subs.forEach(f => f(status)); };
export const getStatus = () => status;
export const onStatus = f => { subs.add(f); return () => subs.delete(f); };

export const session = () => { try { return JSON.parse(localStorage.getItem(SK) || 'null'); } catch { return null; } };
const keep = j => { const s = { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid: j.user?.id, username: j.user?.user_metadata?.username || (j.user?.email || '').split('@')[0] }; localStorage.setItem(SK, JSON.stringify(s)); return s; };
const synced = () => +(localStorage.getItem(TK) || 0);

async function auth(path, body, token) {
  const r = await fetch(`${API}/auth/v1/${path}`, { method: 'POST', headers: { apikey: ANON, 'content-type': 'application/json', ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(/invalid login/i.test(j.error_description || j.msg || '') ? 'Usuario o contraseña incorrectos' : (j.error_description || j.msg || `Error ${r.status} al iniciar sesión`));
  return j;
}
async function token() {
  let s = session(); if (!s) throw new Error('Sin sesión');
  if (s.exp - Date.now() < 60_000) {
    try { s = keep(await auth('token?grant_type=refresh_token', { refresh_token: s.refresh })); }
    catch { localStorage.removeItem(SK); set({ state: 'off', msg: 'La sesión ha caducado: vuelve a entrar' }); throw new Error('La sesión ha caducado'); }
  }
  return s;
}
async function rest(path, opts = {}) {
  const s = await token();
  const r = await fetch(`${API}/rest/v1/${path}`, { ...opts, headers: { apikey: ANON, authorization: 'Bearer ' + s.access, 'content-type': 'application/json', ...(opts.headers || {}) } });
  if (r.status === 404) throw new Error('La base de datos aún no tiene la tabla de CiberRuta: falta ejecutar el SQL 17 en Supabase');
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(j?.message || `Error ${r.status} al guardar en tu cuenta`);
  return j;
}

/* Mismo esquema que Breaker x Fixer: el usuario se convierte en una dirección interna */
export async function signIn(username, password) {
  const u = String(username || '').trim(); if (!u || !password) throw new Error('Escribe usuario y contraseña');
  keep(await auth('token?grant_type=password', { email: `${u}@bxf.internal`, password }));
  return sync({ interactive: true });
}
export async function signOut() {
  const s = session(); try { if (s) await auth('logout', {}, s.access); } catch { /* da igual: se borra en local */ }
  localStorage.removeItem(SK); localStorage.removeItem(TK); set({ state: 'off', msg: '', at: null });
}

const payload = () => { const d = { ...store.get() }; return d; };
export async function push() {
  const s = session(); if (!s || store.isDemo()) return false;
  const data = payload(), size = JSON.stringify(data).length;
  if (size > MAX) { set({ state: 'error', msg: 'Tus datos ocupan demasiado para la cuenta: exporta una copia y borra notas o sesiones antiguas' }); return false; }
  set({ state: 'saving' });
  try {
    await rest('ciberruta_state?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: s.uid, data, updated_at: new Date().toISOString() }) });
    localStorage.setItem(TK, String(data._t || Date.now())); set({ state: 'ok', at: Date.now(), msg: '' }); return true;
  } catch (e) { set({ state: 'error', msg: e.message }); return false; }
}
async function pull() { const s = await token(); const r = await rest(`ciberruta_state?select=data,updated_at&user_id=eq.${s.uid}`); return r && r[0] ? r[0] : null; }

const hasWork = d => !!d && (d.onboarded || Object.keys(d.progress || {}).length > 0 || (d.notes || []).length > 0);
const doneOf = d => Object.values(d?.progress || {}).filter(p => p.done).length;

/* Decide qué versión vale: la de la cuenta o la de este navegador */
export async function sync({ interactive = false } = {}) {
  if (!session() || store.isDemo()) return 'off';
  set({ state: 'saving' });
  try {
    const row = await pull(), local = store.get(), lt = local._t || 0, st = synced();
    if (!row || !hasWork(row.data)) { await push(); return 'subido'; }
    const rt = row.data._t || Date.parse(row.updated_at) || 0;
    if (rt === lt || (rt <= st && lt <= st)) { localStorage.setItem(TK, String(Math.max(rt, lt))); set({ state: 'ok', at: Date.now(), msg: '' }); return 'igual'; }
    const localChanged = lt > st && hasWork(local), remoteChanged = rt > st;
    if (remoteChanged && !localChanged) { localStorage.setItem(TK, String(rt)); store.adopt(row.data); return 'descargado'; }
    if (localChanged && !remoteChanged) { await push(); return 'subido'; }
    /* Hay cambios en los dos lados: lo decide la persona; si no puede, gana lo más reciente */
    const useRemote = interactive
      ? confirm(`Hay progreso en tu cuenta (${doneOf(row.data)} sesiones completadas) y también en este navegador (${doneOf(local)}).\n\nAceptar: usar el de tu cuenta.\nCancelar: quedarte con el de este navegador y subirlo.`)
      : rt > lt;
    if (useRemote) { localStorage.setItem(TK, String(rt)); store.adopt(row.data); return 'descargado'; }
    await push(); return 'subido';
  } catch (e) { set({ state: 'error', msg: e.message }); return 'error'; }
}

/* ---------- Comunidad: lecturas públicas y escrituras del propio usuario ---------- */
export async function publicGet(path) {
  const r = await fetch(`${API}/rest/v1/${path}`, { headers: { apikey: ANON, authorization: 'Bearer ' + ANON } });
  if (!r.ok) throw new Error(r.status === 404 ? 'Falta ejecutar el SQL 18 en Supabase' : `Error ${r.status}`);
  return r.json();
}
export const mine = path => rest(path);
export const write = (path, body, prefer = 'return=minimal') => rest(path, { method: 'POST', headers: { Prefer: prefer }, body: JSON.stringify(body) });
export const remove = path => rest(path, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
export async function isAdmin() { try { const s = await token(); const r = await fetch(`${API}/rest/v1/rpc/is_admin`, { method: 'POST', headers: { apikey: ANON, authorization: 'Bearer ' + s.access, 'content-type': 'application/json' }, body: '{}' }); return r.ok && (await r.json()) === true; } catch { return false; } }

export function init() {
  if (!session() || store.isDemo()) return;
  set({ state: 'ok', msg: '' });
  sync();
  let timer = null;
  store.onChange(() => { if (!session()) return; clearTimeout(timer); timer = setTimeout(push, 4000); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && session() && (store.get()._t || 0) > synced()) push(); });
}
