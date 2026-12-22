/* Contenido compartido entre usuarios: lecciones y preguntas generadas con IA.
   Solo se lee lo aprobado. Lo que sube un administrador queda aprobado; lo de los demás, pendiente. */
import * as cloud from './cloud.js';

const okQ = q => q && typeof q.id === 'string' && typeof q.d === 'string' && typeof q.q === 'string' && Array.isArray(q.o) && q.o.length === 4 && q.o.every(x => typeof x === 'string') && Number.isInteger(q.a) && q.a >= 0 && q.a < 4;
const enc = encodeURIComponent;

export async function lesson(id) {
  try { const r = await cloud.publicGet(`ciberruta_shared?select=data&kind=eq.lesson&key=eq.${enc(id)}&approved=eq.true&order=created_at.desc&limit=1`); return r[0]?.data || null; } catch { return null; }
}
export async function questions(certId) {
  try { const r = await cloud.publicGet(`ciberruta_shared?select=data&kind=eq.questions&key=like.${enc(certId)}:*&approved=eq.true&order=created_at.desc&limit=200`); return r.flatMap(x => Array.isArray(x.data) ? x.data : []).filter(okQ).map(q => ({ ...q, src: 'compartida' })); } catch { return []; }
}
/* Subir es silencioso: si no hay sesión o falla, no pasa nada */
export async function share(kind, key, data) {
  if (!cloud.session()) return false;
  try { await cloud.write('ciberruta_shared', { kind, key, data }); return true; } catch { return false; }
}
