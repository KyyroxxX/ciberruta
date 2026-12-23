import * as store from './store.js';
import { profileContext } from './profile.js';

/* Proveedores:
   - anthropic : tu clave de Claude, llamada directa desde el navegador (la clave NO sale de tu equipo salvo hacia api.anthropic.com)
   - webllm    : IA gratuita que corre en tu navegador (necesita WebGPU; primera descarga de cientos de MB)
   - openai    : cualquier servicio compatible con la API de OpenAI (p. ej. un plan gratuito de Groq u OpenRouter), con tu propia clave
   - none      : sin IA; la app te da el prompt para copiar a cualquier chat */
export const MODELS = { fast: 'claude-haiku-5-5', deep: 'claude-sonnet-5-5' };
export const WEBLLM_DEFAULT = 'Llama-3.2-3B-Instruct-q4f16_1-MLC';

let engine = null, engineModel = '';

export function provider() { return store.get().settings.ai.provider; }
export function hasAI() {
  const p = provider(), k = store.getKeys();
  if (p === 'anthropic') return !!k.anthropic;
  if (p === 'openai') return !!k.openai;
  if (p === 'webllm') return true;
  return false;
}
export const canWebSearch = () => provider() === 'anthropic' && !!store.getKeys().anthropic;

function logUse(kind, usage) {
  if (store.isDemo() || !usage) return;
  store.update(s => {
    s.aiLog.push({ d: new Date().toISOString().slice(0, 10), kind, i: usage.input_tokens || usage.prompt_tokens || 0, o: usage.output_tokens || usage.completion_tokens || 0, w: usage.server_tool_use?.web_search_requests || 0 });
    if (s.aiLog.length > 500) s.aiLog = s.aiLog.slice(-500);
  });
}
export function usageSummary() {
  const log = store.get().aiLog || []; const m = new Date().toISOString().slice(0, 7);
  const cur = log.filter(x => x.d.startsWith(m));
  return { calls: cur.length, input: cur.reduce((a, x) => a + x.i, 0), output: cur.reduce((a, x) => a + x.o, 0), searches: cur.reduce((a, x) => a + x.w, 0) };
}

const THINK_ROOM = 6000;
function emptyReason(stop) {
  if (stop === 'refusal' || stop === 'content_filter') return 'El filtro de seguridad de la IA no ha querido responder a este texto. Pasa a veces con temas de ataques. Aclara que es un ejercicio con datos inventados y vuelve a probar.';
  if (stop === 'max_tokens') return 'La IA se quedó sin espacio antes de escribir la respuesta. Vuelve a pulsar; si se repite, acorta tu texto.';
  return 'La IA devolvió una respuesta vacía. Vuelve a probar en unos segundos.';
}

async function callAnthropic({ system, messages, tier, web, maxTokens }) {
  const key = store.getKeys().anthropic;
  const model = tier === 'deep' ? MODELS.deep : (store.get().settings.ai.anthropicModel || MODELS.fast);
  /* Los modelos actuales piensan antes de escribir y eso gasta del mismo límite: se deja margen para que siempre quede sitio para la respuesta */
  const body = { model, max_tokens: (maxTokens || 1200) + THINK_ROOM, system, messages };
  if (tier !== 'deep' && /^claude-(haiku|sonnet|opus)-5/.test(model)) body.output_config = { effort: 'low' };
  if (web) body.tools = [{ type: 'web_search_20250305', name: 'web_search', max_uses: 4 }];
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify(body)
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error?.message || `Error ${r.status} de la API de Anthropic`);
  logUse(tier || 'fast', j.usage);
  const text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  if (!text.trim()) throw new Error(emptyReason(j.stop_reason));
  const sources = []; (j.content || []).forEach(b => (b.citations || []).forEach(c => c.url && !sources.find(s => s.url === c.url) && sources.push({ url: c.url, title: c.title })));
  return { text, sources, truncated: j.stop_reason === 'max_tokens' };
}

async function callOpenAI({ system, messages, maxTokens }) {
  const k = store.getKeys().openai, cfg = store.get().settings.ai;
  const r = await fetch(cfg.oaBase.replace(/\/$/, '') + '/chat/completions', {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + k },
    body: JSON.stringify({ model: cfg.oaModel, max_tokens: maxTokens || 1200, messages: [{ role: 'system', content: system }, ...messages] })
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error?.message || `Error ${r.status}`);
  logUse('openai', j.usage);
  const text = j.choices?.[0]?.message?.content || '';
  if (!text.trim()) throw new Error(emptyReason(j.choices?.[0]?.finish_reason === 'length' ? 'max_tokens' : j.choices?.[0]?.finish_reason));
  return { text, sources: [], truncated: j.choices?.[0]?.finish_reason === 'length' };
}

export const webgpuOk = () => !!navigator.gpu;
export async function loadWebLLM(onProgress) {
  if (!webgpuOk()) throw new Error('Tu navegador no tiene WebGPU. Usa Chrome o Edge recientes, o pon una clave de API.');
  const model = store.get().settings.ai.webllmModel || WEBLLM_DEFAULT;
  if (engine && engineModel === model) return engine;
  if (!localStorage.getItem('ciberruta:webllm-ok') && !confirm('La IA gratuita se ejecuta en tu navegador y necesita descargar un modelo de entre 1 y 2 GB (solo la primera vez; luego queda en caché). ¿Descargarlo ahora?')) throw new Error('Descarga cancelada. Puedes usar otra opción en Ajustes.');
  localStorage.setItem('ciberruta:webllm-ok', '1');
  const webllm = await import('https://esm.run/@mlc-ai/web-llm');
  engine = await webllm.CreateMLCEngine(model, { initProgressCallback: p => onProgress && onProgress(p.text || '', p.progress || 0) });
  engineModel = model; return engine;
}
async function callWebLLM({ system, messages, maxTokens, onProgress }) {
  const e = await loadWebLLM(onProgress);
  const r = await e.chat.completions.create({ messages: [{ role: 'system', content: system }, ...messages], max_tokens: maxTokens || 700, temperature: 0.4 });
  return { text: r.choices[0].message.content, sources: [] };
}

export async function ask(opts) {
  if (store.isDemo()) return { text: opts.demo || 'Modo demo: aquí la IA respondería. Conecta tu clave en Ajustes para usarla de verdad.', sources: [] };
  const p = provider();
  if (p === 'anthropic' && store.getKeys().anthropic) return callAnthropic(opts);
  if (p === 'openai' && store.getKeys().openai) return callOpenAI(opts);
  if (p === 'webllm') return callWebLLM(opts);
  throw new Error('No hay IA configurada. Ve a Ajustes o usa «Copiar prompt».');
}
export async function testKey() {
  const r = await ask({ system: 'Responde solo con la palabra OK.', messages: [{ role: 'user', content: 'ping' }], maxTokens: 10 });
  return r.text;
}

/* Contexto que se envía a la IA: sin datos personales ni nada de empresa */
export const SAFETY = 'Reglas: responde en español, claro y concreto. No inventes cifras, certificaciones, precios ni ofertas: si no lo sabes o no está en los datos, dilo. Cita siempre fuente y fecha para datos de mercado. No pidas ni uses datos reales de clientes ni de la empresa del usuario.';

export function mentorSystem(extra = '') {
  return `Eres el mentor de carrera en ciberseguridad de una persona que está empezando. Das siempre pasos pequeños y accionables, exiges que intente antes de dar la solución (pistas progresivas) y verificas lo que dice. ${SAFETY} ${extra}${profileContext()}`;
}
