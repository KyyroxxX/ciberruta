/* Preguntas de examen: prompt y validación compartidos entre el navegador y la tarea semanal (Node). Sin DOM. */
export const CQ_SYSTEM = 'Eres un redactor de exámenes de certificación de ciberseguridad y cloud, riguroso y actualizado. Escribes preguntas tipo examen oficial: escenarios breves y realistas, un solo enunciado claro, 4 opciones plausibles y exactamente UNA correcta. Todo debe ser técnicamente correcto y verificable en la documentación oficial; si no estás seguro de un dato concreto (cifra, límite, nombre de servicio), no lo uses. Datos sintéticos, nada de clientes reales. Respondes ÚNICAMENTE con un objeto JSON válido.';

export function buildQPrompt(cert, domain, n, lvl = 2, avoid = []) {
  const topics = (domain.topics || []).length ? `Subtemas oficiales del dominio (reparte las preguntas entre ellos): ${domain.topics.join('; ')}.` : '';
  return `Escribe ${n} preguntas de práctica para el examen "${cert.name}" (${cert.code}), dominio «${domain.t}» (peso oficial ${domain.w} %).
${topics}
Dificultad ${lvl}/3 (1 = recordar conceptos, 2 = aplicar en un escenario, 3 = analizar/elegir la MEJOR opción entre varias válidas parecidas).
Reglas:
- Estilo del examen real: ${cert.format || 'opción múltiple con una sola respuesta correcta'}.
- Las opciones incorrectas deben ser plausibles (errores típicos), de longitud similar a la correcta, sin «todas las anteriores» ni «ninguna».
- No repitas ni parafrasees estas preguntas ya hechas: ${avoid.slice(0, 12).map(x => `«${x.slice(0, 80)}»`).join(' ') || '(ninguna)'}.
- "why": 2-3 frases que expliquen por qué la correcta lo es y por qué falla cada una de las otras, citando el concepto (no inventes URLs).
- Español claro; deja en inglés los nombres oficiales de servicios, siglas y comandos.
Devuelve: {"qs":[{"q":"enunciado","o":["A","B","C","D"],"a":0,"why":"…","lvl":${lvl}}]} donde "a" es el índice (0-3) de la opción correcta.`;
}

export function parseObj(text) { const m = String(text).match(/\{[\s\S]*\}/); if (!m) return null; try { return JSON.parse(m[0]); } catch { return null; } }

const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
export function validateQs(obj, cert, domain) {
  const out = [], str = x => typeof x === 'string' && x.trim();
  for (const x of (obj && obj.qs) || []) {
    if (!x || !str(x.q) || !Array.isArray(x.o) || x.o.length !== 4 || !x.o.every(str) || !Number.isInteger(x.a) || x.a < 0 || x.a > 3 || !str(x.why)) continue;
    if (new Set(x.o.map(o => o.trim().toLowerCase())).size !== 4) continue;
    out.push({ id: `${cert.id}:${domain.id}:${hash(x.q)}`, d: domain.id, q: x.q.trim(), o: x.o.map(o => o.trim()), a: x.a, why: x.why.trim(), lvl: [1, 2, 3].includes(x.lvl) ? x.lvl : 2, src: 'ia' });
  }
  return out;
}
