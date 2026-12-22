import { esc } from '../util.js';
import { icon } from '../icons.js';
import { pageH } from '../ui.js';
import { startTour } from '../tour.js';

const SECTIONS = [
  ['Cómo se aprende aquí', `Cada sesión sigue 6 fases. No te saltes la predicción ni la explicación: son lo que hace que se quede.
  <ol><li><b>Calentar:</b> respondes de memoria lo que ya viste.</li><li><b>Aprender:</b> lees lo justo y abres el recurso real.</li><li><b>Predecir:</b> escribes qué esperas que pase, antes de hacerlo.</li><li><b>Hacer:</b> lo haces tú, en un laboratorio o recurso gratuito. Si te atascas, pide una pista (no la solución).</li><li><b>Explicar:</b> lo cuentas con tus palabras y el mentor lo corrige.</li><li><b>Guardar:</b> se crean tus tarjetas de repaso y puedes hacer una nota con plantilla.</li></ol>`],
  ['Hoy', 'Tu plan del día. Siempre empieza por el repaso, después el contenido que el mentor elige según tu ruta y lo que más fallas, y termina dejando algo escrito. Si tienes más tiempo, «Quiero estudiar más hoy» añade bloques: nunca te quedas sin contenido.'],
  ['Mi ruta', 'La lista completa de módulos, pasos guiados y temas ampliados, con tu progreso. Puedes entrar en cualquier sesión, pero el orden está pensado para que cada cosa se apoye en la anterior.'],
  ['Cómo se supera un módulo', 'Leer no basta. Un módulo queda superado cuando terminas sus sesiones, resuelves su <b>investigación final</b> (varias fuentes y ninguna pregunta guía) y completas al menos un <a href="#/labs">laboratorio</a>: lo haces en tu equipo, pegas el resultado y la app lo comprueba. La ruta entera se cierra con el <a href="#/examen">examen final</a>.'],
  ['Si no empiezas de cero', 'En <a href="#/nivel">Prueba de nivel</a> demuestras los módulos que ya dominas con preguntas y un caso práctico, y la ruta se los salta. En <a href="#/carrera">Carrera</a> eliges el escalón en el que ya trabajas y ves qué te separa del siguiente: módulos, evidencia, certificación y práctica avanzada. Ahí están también tus horas estudiadas, por tema, sumando lo que apuntes de fuera.'],
  ['Repaso', 'Tarjetas con repaso espaciado. Elige «Otra vez», «Difícil», «Bien» o «Fácil» con sinceridad: la app programa la siguiente vez. Cinco minutos al día valen más que una hora el domingo. También puedes añadir tus propias tarjetas.'],
  ['Mis notas y Biblioteca', 'La Biblioteca tiene notas de referencia y 16 plantillas profesionales (triage, informe de incidente, escalado, traspaso de turno, detección…). Al usar una se crea tu propia nota, que puedes editar, exportar a Markdown o marcar para tu portfolio.'],
  ['Entrenador', 'Escenarios para practicar pensando en voz alta. Los casos «inventados» los crea la IA cada vez nuevos, con logs sintéticos. Al final puedes pedir una evaluación con nota y tareas para mejorar.'],
  ['Mercado', 'Novedades del sector y ofertas reales con sueldo cuando lo publican. Todo con fuente y fecha. Con tu clave de Claude puedes pulsar «Buscar novedades ahora».'],
  ['Portfolio', 'Reúne las notas que marques como públicas. Puedes exportarlo en Markdown o imprimirlo en PDF. Antes de compartirlo, revisa que no haya datos de ninguna empresa.'],
  ['El mentor (chat)', 'El botón «Mentor», abajo a la derecha, está en todas las pantallas. Sabe en qué sesión estás y te responde con la IA que tengas. Pídele pistas, ejemplos o preguntas de test. Si no hay IA, te da el prompt para copiarlo a cualquier chat.'],
  ['Conectar la IA', 'Ve a <a href="#/ajustes">Ajustes</a>. Tres opciones: <b>Claude</b> con tu clave de API (mejor calidad, búsqueda web, consume tu crédito), <b>IA gratuita en el navegador</b> (sin clave, necesita Chrome/Edge con WebGPU y descarga 1–2 GB la primera vez) u <b>otro servicio</b> compatible. Sin IA todo funciona, pero con menos ayuda.']
];
const FAQ = [
  ['¿Se guarda mi progreso?', 'Sí, en este navegador. Si cambias de equipo o borras los datos del navegador, lo pierdes: usa <b>Ajustes → Exportar copia</b> de vez en cuando.'],
  ['¿Quién ve lo que escribo?', 'Nadie. No hay servidor ni cuenta. Solo se envía texto a la IA que tú elijas cuando le preguntas algo. Aun así, no escribas datos reales de tu empresa ni de clientes.'],
  ['¿Cuánto cuesta la IA con mi clave?', 'Depende del uso y del modelo. Las pistas y correcciones usan el modelo pequeño; las revisiones largas, el grande. Pon un límite de gasto mensual en la consola de Anthropic.'],
  ['Los recursos externos piden pago, ¿qué hago?', 'Los planes gratuitos cambian. Cada recurso lleva su etiqueta (gratis, con límites o parte gratuita). Si algo es de pago, busca la alternativa o avísalo en Mercado.'],
  ['¿Puedo cambiar de especialidad?', 'Sí, en <a href="#/ajustes">Ajustes</a>. Tu progreso se conserva: lo ya hecho cuenta en las rutas que lo comparten.'],
  ['No me aparece contenido o algo falla', 'Recarga la página. Si sigue, exporta tu copia y bórralo todo desde Ajustes. Si usas la IA del navegador, comprueba que tu Chrome/Edge es reciente.']
];

export function render(root) {
  root.innerHTML = pageH('Guía', 'Todo lo que necesitas para sacarle partido a la app, explicado con calma.') + `
  <div class="card flat row" style="margin-bottom:16px"><div style="flex:1"><b>¿Quieres el recorrido guiado otra vez?</b><div class="muted sm">Un minuto, señalando cada parte de la pantalla.</div></div><button class="btn primary" id="tour">${icon('arrow', 16)} Repetir tutorial</button></div>
  ${SECTIONS.map(([t, d]) => `<div class="card"><h2 style="margin-bottom:8px">${esc(t)}</h2><div class="muted" style="line-height:1.7">${d}</div></div>`).join('')}
  <div class="mod-h"><h2>Preguntas frecuentes</h2></div>
  <div class="list">${FAQ.map(([q, a]) => `<details class="item" style="display:block;cursor:pointer"><summary style="font-weight:600">${esc(q)}</summary><div class="muted" style="margin-top:8px;cursor:auto">${a}</div></details>`).join('')}</div>`;
  root.querySelector('#tour').addEventListener('click', () => { location.hash = '#/'; setTimeout(startTour, 300); });
}
