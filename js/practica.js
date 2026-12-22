/* El hilo de cada sesión: qué sabrás hacer, qué mirar en el vídeo, su caso propio y cómo enlaza con las tareas.
   Vive en content/practica/<id>.json. Si falta, la sesión funciona igual, solo sin ese hilo. */
const cache = {};
export async function practica(id) { if (!(id in cache)) cache[id] = await fetch(`content/practica/${id}.json`).then(r => r.ok ? r.json() : null).catch(() => null); return cache[id]; }

/* Lección de los pasos guiados y aviso de qué parte cubre el vídeo: content/lecciones/<id>.json */
const lec = {};
let li = null;
export async function leccion(id) { li ||= fetch('content/lecciones/index.json').then(r => r.ok ? r.json() : []).catch(() => []); if (!(await li).includes(id)) return null; if (!(id in lec)) lec[id] = await fetch(`content/lecciones/${id}.json`).then(r => r.ok ? r.json() : null).catch(() => null); return lec[id]; }

/* Ampliación de una sesión para completar el temario: content/mas/<id>.json. El índice evita pedir las que no existen */
const mc = {}; let mi = null;
export async function mas(id) { mi ||= fetch('content/mas/index.json').then(r => r.ok ? r.json() : []).catch(() => []); if (!(await mi).includes(id)) return null; if (!(id in mc)) mc[id] = await fetch(`content/mas/${id}.json`).then(r => r.ok ? r.json() : null).catch(() => null); return mc[id]; }

/* Compara respuestas sin fijarse en mayúsculas, tildes, comillas ni espacios de más */
export const plain = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[«»“”"'`´]/g, '').replace(/\s+/g, ' ').replace(/\s*([,;:=()])\s*/g, '$1').trim().replace(/[.;,]+$/, '');
export const right = (q, v) => { if (q.o) return q.a.includes(v); const n = plain(v); return !!n && q.a.some(a => plain(a) === n || (/^-?\d+([.,]\d+)?$/.test(n) && /^-?\d+([.,]\d+)?$/.test(plain(a)) && +n.replace(',', '.') === +plain(a).replace(',', '.'))); };

/* Convierte el caso del archivo al formato común de los casos. Las opciones se barajan en cada visita. */
export function ownCase(p) {
  const c = p?.caso; if (!c?.q?.length) return null;
  return { own: true, title: c.t, intro: c.intro, files: c.files || [], questions: c.q.map(q => ({ q: q.q, hint: q.h || '', why: q.e || '', opts: q.o ? [...q.o].sort(() => Math.random() - .5) : null, ok: v => right(q, v) })) };
}
