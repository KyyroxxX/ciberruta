import * as store from './store.js';
import { uid, today } from './util.js';
import { SPECIALTIES } from '../data/specialties.js';

export const AREAS = [['redes', 'Redes (TCP/IP, DNS, HTTP, subredes)'], ['windows', 'Windows y Active Directory'], ['linux', 'Linux y línea de comandos'], ['scripting', 'Scripting (bash, Python, PowerShell)'], ['siem', 'SIEM y logs (Splunk, Sentinel…)'], ['cloud', 'Cloud y AWS'], ['ofensivo', 'Hacking ofensivo / pentesting'], ['forense', 'Respuesta a incidentes y forense']];
export const LEVELS = ['Nada', 'Básico', 'Sólido', 'Avanzado'];
export const CERTS = ['eJPT / eJPTv2', 'Security+', 'Network+', 'CCNA', 'AWS Cloud Practitioner', 'AWS Solutions Architect Associate', 'Splunk Core Certified Power User', 'CEH', 'OSCP', 'BTL1', 'Azure (AZ-900/SC-900)', 'Ninguna todavía'];
export const STUDIES = ['ESO / Bachillerato', 'FP grado medio (p. ej. SMR)', 'FP grado superior (p. ej. ASIR)', 'Grado universitario', 'Máster', 'Autodidacta / cursos online'];
export const MEANS = ['Tengo un laboratorio con máquinas virtuales', 'Cuenta de TryHackMe', 'Cuenta de AWS', 'Splunk instalado', 'Cuenta de LetsDefend o CyberDefenders', 'Cuenta de GitHub', 'Ordenador potente (16 GB de RAM o más)'];
export const PRIORITIES = ['Cobrar lo máximo posible', 'Trabajo 100 % remoto', 'Estabilidad', 'Aprender rápido', 'Trabajar en producto/tecnología', 'Consultoría (variedad de clientes)', 'Poder cambiar de empresa fácil'];
export const LEARN = ['Vídeo', 'Leer', 'Practicar directamente', 'Retos con tiempo', 'Que me expliquen y preguntar'];
export const STRUGGLE = ['Olvido lo que estudio', 'Me atasco y no sé seguir', 'Falta de tiempo', 'Me cuesta la constancia', 'Me falta una guía clara', 'Programar', 'Inglés técnico'];

export const getQ = () => store.get().profile.q || null;

/* Nivel efectivo por área: lo que declara, con suelo mínimo según las certificaciones */
export function levels() {
  const q = getQ(); if (!q) return {};
  const l = { ...(q.niveles || {}) }; const c = (q.certs || []).join('|');
  const floor = (a, v) => { l[a] = Math.max(+l[a] || 0, v); };
  if (/eJPT/.test(c)) { floor('ofensivo', 2); floor('redes', 2); }
  if (/CEH|OSCP/.test(c)) { floor('ofensivo', 2); }
  if (/OSCP/.test(c)) { floor('ofensivo', 3); floor('linux', 2); }
  if (/Security\+/.test(c)) { floor('redes', 1); }
  if (/Network\+|CCNA/.test(c)) floor('redes', 2);
  if (/CCNA/.test(c)) floor('redes', 3);
  if (/AWS Cloud Practitioner/.test(c)) floor('cloud', 1);
  if (/Solutions Architect/.test(c)) floor('cloud', 2);
  if (/Splunk/.test(c)) floor('siem', 2);
  if (/BTL1/.test(c)) { floor('siem', 2); floor('forense', 2); }
  if ((q.estudios || []).some(x => /superior|Grado|Máster/.test(x))) { floor('redes', 1); floor('windows', 1); floor('linux', 1); }
  if (/superior \(p\. ej\. ASIR\)/.test((q.estudios || []).join('|'))) { floor('windows', 2); floor('redes', 2); }
  return l;
}
/* Módulo del temario → nivel del usuario en esa materia (null = no aplica) */
export function moduleLevel(mod) {
  const l = levels(), q = getQ(); if (!q) return null;
  const exp = { ninguna: 0, practicas: 1, menos1: 1, '1a3': 2, mas3: 3 }[q.experiencia] ?? 0;
  const m = { m1: exp, m2: Math.round(((+l.windows || 0) + (+l.linux || 0)) / 2), m3: +l.redes || 0, m4: +l.siem || 0, m5: exp, m6: exp, m8: +l.scripting || 0, m9: +l.cloud || 0, m15: +l.cloud || 0, m16: +l.cloud || 0 };
  return mod in m ? m[mod] : null;
}
/* Módulo cero: se añade solo a quien declara no tener base; se puede forzar o quitar desde Mi ruta */
export function needsZero() {
  const p = store.get().profile, q = p.q; if (p.zero === true || p.zero === false) return p.zero; if (!q?.completado || !q.niveles) return false;
  const l = levels(); return (+l.redes || 0) + (+l.windows || 0) + (+l.linux || 0) <= 1 && !(q.estudios || []).some(x => /FP|Grado|Máster/.test(x)) && (q.experiencia || 'ninguna') === 'ninguna' && !['it', 'ciber'].includes(q.situacion);
}
/* Se considera «ya sabido» un tema de nivel base si declaras nivel avanzado en esa materia */
export const isKnown = (mod, lv) => { const r = moduleLevel(mod); return r !== null && lv === 1 && r >= 3; };

export function recommend() {
  const q = getQ() || {}, l = levels(), pr = (q.prioridades || []).join('|');
  let id = 'soc', why = 'Es la puerta de entrada más común y la que mejor te prepara para el resto.';
  if (/remoto|máximo/.test(pr) && (+l.cloud >= 1 || /AWS/.test((q.certs || []).join()))) { id = 'cloud'; why = 'Cloud security combina sueldo alto con más ofertas remotas, y ya tienes una base.'; }
  else if (/remoto|máximo/.test(pr)) { id = 'kyrox'; why = 'Empieza en SOC para tener experiencia comprobable y pivota a seguridad cloud: es el camino habitual hacia sueldos altos y remoto.'; }
  if (+l.ofensivo >= 2 && /Aprender|producto/.test(pr) && q.experiencia !== 'ninguna') { id = 'detection'; why = 'Tu base ofensiva es una ventaja para escribir buenas detecciones (purple team).'; }
  return { id, why, name: SPECIALTIES[id].t };
}

/* ---- Contexto para la IA (solo si el usuario lo permite) ---- */
const L = n => LEVELS[+n] || 'Nada';
export function profileContext() {
  const s = store.get(); if (s.settings.ai.shareProfile === false) return '';
  const p = s.profile, q = p.q; const lines = [];
  if (p.name) lines.push(`Nombre: ${p.name}.`);
  if (q) {
    const sit = { estudiante: 'estudiante', it: 'trabaja en informática (no ciberseguridad)', ciber: 'ya trabaja en ciberseguridad', ninguna: 'sin experiencia en el sector' }[q.situacion] || q.situacion;
    if (sit) lines.push(`Situación: ${sit}.`);
    if ((q.estudios || []).length) lines.push(`Formación: ${q.estudios.join(', ')}${q.titulacion ? ` (${q.titulacion})` : ''}.`);
    const certs = [...(q.certs || []).filter(x => x !== 'Ninguna todavía'), ...(q.certsOtras ? [q.certsOtras] : [])]; lines.push(`Certificaciones: ${certs.join(', ') || 'ninguna'}.`);
    const exp = { ninguna: 'sin experiencia laboral en el sector', practicas: 'prácticas/FCT', menos1: 'menos de 1 año', '1a3': '1–3 años', mas3: 'más de 3 años' }[q.experiencia]; if (exp) lines.push(`Experiencia: ${exp}.`);
    if (q.destino) lines.push(`Próximo paso laboral: ${q.destino}${q.inicio ? ` (inicio ${q.inicio})` : ''}.`);
    const lv = levels(); lines.push('Nivel por áreas (0-3): ' + AREAS.map(([k, n]) => `${n.split(' (')[0]} ${+lv[k] || 0}`).join('; ') + '.');
    if ((q.medios || []).length) lines.push(`Medios: ${q.medios.join('; ')}.`);
    lines.push(`Objetivo: ${SPECIALTIES[p.goal]?.t || p.goal}${q.plazo ? `, plazo ${q.plazo}` : ''}. Prioridades: ${(q.prioridades || []).join(', ') || 'no indicadas'}. Modalidad: ${q.remoto || 'no indicada'}${q.ubicacion ? `, ${q.ubicacion}` : ''}.`);
    lines.push(`Dedicación: ${p.hours} h/día${q.dias ? `, ${q.dias} días/semana` : ''}. Inglés: ${q.ingles || 'no indicado'}.`);
    if ((q.aprende || []).length) lines.push(`Aprende mejor con: ${q.aprende.join(', ')}.`);
    if ((q.dificultades || []).length) lines.push(`Le cuesta: ${q.dificultades.join(', ')}.`);
    if (q.notas) lines.push(`Notas suyas: ${q.notas}`);
    const pd = Object.entries(s.placed || {}).filter(([, v]) => v.pass).map(([m]) => m); if (pd.length) lines.push(`Módulos que ya ha demostrado dominar en la prueba de nivel (no se los expliques desde cero): ${pd.join(', ')}.`);
    if (p.rung && p.rung.goal === p.goal && p.rung.i >= 0) lines.push(`Ya trabaja en la etapa «${SPECIALTIES[p.goal]?.stages[p.rung.i]?.t || ''}» de su ruta: oriéntale al siguiente escalón, no a lo básico.`);
  }
  const mem = (s.memory || []).slice(-40).map(m => `- ${m.t}`).join('\n');
  return (lines.length ? `\nPERFIL DEL USUARIO (declarado por él, trátalo como información privada y úsalo para personalizar):\n${lines.join('\n')}` : '') + (mem ? `\nMEMORIA (cosas que el usuario te ha contado):\n${mem}` : '');
}
export const MEMORY_RULE = 'MEMORIA: si en este mensaje el usuario revela un dato personal duradero y útil para ayudarle (objetivo, situación, restricción, preferencia, logro, miedo, plazo), termina tu respuesta con una línea extra por cada dato con el formato exacto [[MEMORIA: dato en una frase]]. No guardes secretos, contraseñas ni datos de clientes o empresas. Si no hay nada nuevo, no añadas nada.';

export function addMemory(t, src = 'chat') {
  t = String(t).trim().slice(0, 240); if (!t || store.isDemo()) return;
  store.update(s => { s.memory = s.memory || []; if (!s.memory.some(m => m.t.toLowerCase() === t.toLowerCase())) { s.memory.push({ id: uid(), t, date: today(), src }); if (s.memory.length > 80) s.memory.shift(); } });
}
export function extractMemory(text) {
  const found = []; const clean = String(text).replace(/\[\[MEMORIA:\s*([^\]]+?)\s*\]\]/gi, (_, d) => { found.push(d); return ''; }).replace(/\n{3,}/g, '\n\n').trim();
  found.forEach(d => addMemory(d, 'chat')); return { clean, saved: found.length };
}
