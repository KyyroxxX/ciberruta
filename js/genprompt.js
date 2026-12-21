/* Generación de sesiones: prompt y validación compartidos entre el navegador y la tarea semanal (Node). Sin dependencias del DOM. */
import { RESOURCES } from '../data/resources.js';

export const GEN_SYSTEM = 'Eres un profesor y mentor de ciberseguridad muy exigente que diseña sesiones de estudio prácticas para una persona de España que quiere trabajar en el sector. Todo debe ser real, verificable y gratuito. No inventes cifras, herramientas, precios ni URLs. Solo datos sintéticos: nada de clientes reales. Respondes ÚNICAMENTE con un objeto JSON válido.';

export function buildPrompt(topic, ctx = {}) {
  const res = RESOURCES.map(r => `${r.id}: ${r.t} (${r.gratis})`).join('\n');
  return `Diseña una sesión de estudio de ${topic.min || 60} minutos sobre: "${topic.t}".
Módulo: ${ctx.moduleTitle || topic.mod}. Nivel ${topic.lv}/3 (1 base, 2 intermedio, 3 avanzado). Ruta del alumno: ${ctx.route || 'Analista SOC'}.
Idea de práctica de partida: ${topic.doIt || '—'}
${ctx.done ? `Ya domina o ha hecho: ${ctx.done}. No repitas eso.` : ''}
${ctx.weak ? `Sus puntos débiles según su repaso: ${ctx.weak}. Refuérzalos si encajan.` : ''}

Recursos permitidos (usa solo estos ids en "res", entre 0 y 3, los que encajen de verdad):
${res}

Devuelve un JSON con EXACTAMENTE estas claves:
{
 "t": "título de la sesión",
 "why": "1-2 frases: por qué importa para trabajar en esto",
 "min": ${topic.min || 60},
 "kind": "aprender|practicar|proyecto",
 "lesson": "lección en Markdown, 250-450 palabras, clara y concreta: conceptos clave, un ejemplo con datos sintéticos, errores típicos del principiante y cómo lo preguntarían en una entrevista",
 "res": ["ids permitidos"],
 "predict": "pregunta de predicción para responder ANTES de practicar",
 "do": ["5-7 tareas prácticas concretas, ejecutables y progresivas, con un criterio de éxito cada una. Al menos una debe hacerse en un laboratorio propio o en un recurso gratuito"],
 "check": ["3-4 criterios de autocomprobación medibles"],
 "explain": "pregunta para explicar con sus palabras, de nivel exigente",
 "cards": [["pregunta","respuesta corta y exacta"], ... entre 6 y 8 tarjetas de repaso],
 "tpl": "12-nota-de-estudio|13-laboratorio-write-up|09-documentar-deteccion|05-analisis-de-phishing|01-triage-de-alerta|02-informe-de-incidente"
}`;
}

export function validate(o, topic) {
  if (!o || typeof o !== 'object') return null;
  const ids = new Set(RESOURCES.map(r => r.id)), str = x => typeof x === 'string' && x.trim();
  const arr = (a, min) => Array.isArray(a) && a.filter(str).length >= min ? a.filter(str).map(s => s.trim()) : null;
  const cards = Array.isArray(o.cards) ? o.cards.filter(c => Array.isArray(c) && str(c[0]) && str(c[1])).map(c => [c[0].trim(), c[1].trim()]) : [];
  const doIt = arr(o.do, 3), check = arr(o.check, 2);
  if (!str(o.t) || !str(o.lesson) || !doIt || !check || !str(o.predict) || !str(o.explain) || cards.length < 4) return null;
  const tpls = ['12-nota-de-estudio', '13-laboratorio-write-up', '09-documentar-deteccion', '05-analisis-de-phishing', '01-triage-de-alerta', '02-informe-de-incidente'];
  return {
    id: topic.id, mod: topic.mod, generated: true, t: o.t.trim().slice(0, 140), why: String(o.why || '').slice(0, 400), min: Math.max(15, Math.min(180, +o.min || topic.min || 60)),
    kind: ['aprender', 'practicar', 'proyecto'].includes(o.kind) ? o.kind : 'practicar', lesson: o.lesson.trim().slice(0, 6000),
    res: (Array.isArray(o.res) ? o.res : []).filter(r => ids.has(r)).slice(0, 3), predict: o.predict.trim(), do: doIt.slice(0, 8), check: check.slice(0, 5), explain: o.explain.trim(),
    cards: cards.slice(0, 10), tpl: tpls.includes(o.tpl) ? o.tpl : '12-nota-de-estudio', lib: [], portfolio: topic.lv >= 2 && /proyecto|lab|detecci|informe/i.test(o.t + ' ' + o.kind)
  };
}
export function parseJSON(text) { const m = String(text).match(/\{[\s\S]*\}/); if (!m) return null; try { return JSON.parse(m[0]); } catch { return null; } }

/* Sesión de respaldo, sin IA: plantilla de estudio con la práctica del temario */
export function fallbackStep(topic) {
  return {
    id: topic.id, mod: topic.mod, generated: false, fallback: true, t: topic.t, min: topic.min || 30 + topic.lv * 15, kind: 'practicar',
    why: 'Tema del temario ampliado. Esta es la versión básica sin IA; con IA recibirás una lección completa, ejercicios nuevos y tarjetas a medida.',
    lesson: `### ${topic.t}\n\nEsta es la versión **sin IA** de la sesión. Haz el siguiente trabajo de investigación:\n\n1. Busca en los recursos de abajo (o en la documentación oficial) una definición clara de **${topic.t}** y apunta 5 hechos concretos.\n2. Escribe un ejemplo propio con datos inventados.\n3. Apunta 3 preguntas que te harían en una entrevista sobre este tema y respóndelas.\n\nPara una lección completa, ejercicios y tarjetas creadas por el mentor, conecta una IA en **Ajustes**.`,
    res: topic.res || [], predict: `Antes de investigar: escribe lo que ya sabes de "${topic.t}" y qué crees que no sabes.`,
    do: [topic.doIt, 'Busca en los recursos y apunta 5 hechos clave con su fuente.', 'Crea 3 tarjetas de repaso propias en Repaso.', 'Escribe en tu nota un ejemplo con datos sintéticos.'].filter(Boolean),
    check: ['Puedo explicarlo sin mirar mis apuntes', 'He aplicado el tema en un laboratorio o ejemplo propio', 'Tengo al menos 3 tarjetas de este tema'],
    explain: `Explica "${topic.t}" a un compañero que no lo conoce, con un ejemplo.`, cards: [], tpl: '12-nota-de-estudio', lib: [], portfolio: topic.lv >= 2
  };
}
