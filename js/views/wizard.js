import * as store from '../store.js';
import { $, $$, esc, today } from '../util.js';
import { icon } from '../icons.js';
import { SPECIALTIES } from '../../data/specialties.js';
import { AREAS, LEVELS, CERTS, STUDIES, MEANS, PRIORITIES, LEARN, STRUGGLE, recommend } from '../profile.js';

const SPEC_ICON = { soc: 'shield', detection: 'target', cloud: 'chart', ir: 'flame', pentest: 'lock', grc: 'file' };
const chk = (name, opts, sel = []) => opts.map((o, i) => `<label class="check"><input type="checkbox" name="${name}" value="${esc(o)}" ${sel.includes(o) ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('');
const rad = (name, opts, sel) => opts.map(([v, t, d]) => `<label class="choice ${sel === v ? 'on' : ''}" style="margin-bottom:8px"><input type="radio" name="${name}" value="${v}" ${sel === v ? 'checked' : ''} style="margin-top:4px"><span><b>${esc(t)}</b>${d ? `<span>${esc(d)}</span>` : ''}</span></label>`).join('');

/* Cada pantalla: título, ayuda, HTML y cómo leer las respuestas */
const SCREENS = [
  { t: 'Empecemos por ti', h: 'Cuanto más sepa el mentor, más a tu medida será todo. Puedes saltarte lo que no quieras contar.',
    html: q => `<label class="f" for="nm">¿Cómo te llamas? <span class="faint">(opcional)</span></label><input type="text" id="nm" value="${esc(store.get().profile.name)}" placeholder="Tu nombre">
    <label class="f">¿Cuál es tu situación ahora mismo?</label>${rad('situacion', [['estudiante', 'Estudio', 'FP, grado u otra formación'], ['it', 'Trabajo en informática', 'Soporte, sistemas, desarrollo… pero no en ciberseguridad'], ['ciber', 'Ya trabajo en ciberseguridad', 'Quiero crecer o especializarme'], ['ninguna', 'Parto de cero', 'Sin formación ni trabajo en el sector']], q.situacion)}`,
    read: (q, r) => { store.get().profile.name = $('#nm', r).value.trim(); q.situacion = val(r, 'situacion'); } },
  { t: 'Tu formación', h: 'Marca todo lo que tengas, aunque esté a medias.',
    html: q => `${chk('estudios', STUDIES, q.estudios)}<label class="f" for="tit">Titulación o áreas que has estudiado <span class="faint">(opcional)</span></label><input type="text" id="tit" value="${esc(q.titulacion || '')}" placeholder="Ej.: SMR + ASIR, con prácticas en…">`,
    read: (q, r) => { q.estudios = vals(r, 'estudios'); q.titulacion = $('#tit', r).value.trim(); } },
  { t: 'Certificaciones', h: 'Las que ya has conseguido. Sirven para no hacerte repetir lo que sabes.',
    html: q => `${chk('certs', CERTS, q.certs)}<label class="f" for="co">Otras certificaciones o cursos importantes <span class="faint">(opcional)</span></label><input type="text" id="co" value="${esc(q.certsOtras || '')}" placeholder="Ej.: cursos de ciberseguridad, bootcamp, Cisco NetAcad…">`,
    read: (q, r) => { q.certs = vals(r, 'certs'); q.certsOtras = $('#co', r).value.trim(); } },
  { t: 'Experiencia y próximo paso', h: 'Si ya sabes dónde vas a trabajar o hacer prácticas, cuéntaselo al mentor: lo preparará para eso.',
    html: q => `<label class="f">¿Cuánta experiencia laboral tienes en este campo?</label>${rad('experiencia', [['ninguna', 'Ninguna'], ['practicas', 'Solo prácticas o FCT'], ['menos1', 'Menos de un año'], ['1a3', 'Entre 1 y 3 años'], ['mas3', 'Más de 3 años']], q.experiencia)}
    <label class="f" for="dest">¿Tienes ya algo en el horizonte? <span class="faint">(opcional)</span></label><input type="text" id="dest" value="${esc(q.destino || '')}" placeholder="Ej.: voy a empezar de SOC N1 en una consultora grande">
    <label class="f" for="ini">¿Cuándo empiezas? <span class="faint">(opcional)</span></label><input type="date" id="ini" value="${esc(q.inicio || '')}" style="max-width:220px">`,
    read: (q, r) => { q.experiencia = val(r, 'experiencia'); q.destino = $('#dest', r).value.trim(); q.inicio = $('#ini', r).value; } },
  { t: 'Tu nivel real, área por área', h: 'Sé sincero: si dices «avanzado» en algo, el mentor te saltará lo básico de esa materia.',
    html: q => AREAS.map(([k, n]) => `<div style="margin:14px 0 4px;font-weight:600;font-size:14px">${esc(n)}</div><div class="seg" data-area="${k}">${LEVELS.map((l, i) => `<button type="button" data-v="${i}" class="${(+(q.niveles?.[k] ?? 0)) === i ? 'on' : ''}">${l}</button>`).join('')}</div>`).join(''),
    bind: r => $$('.seg', r).forEach(sg => sg.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', sg).forEach(x => x.classList.toggle('on', x === b)); })),
    read: (q, r) => { q.niveles = {}; $$('.seg', r).forEach(sg => { q.niveles[sg.dataset.area] = +($('button.on', sg)?.dataset.v || 0); }); } },
  { t: 'Con qué cuentas', h: 'Para proponerte prácticas que puedas hacer de verdad.',
    html: q => chk('medios', MEANS, q.medios),
    read: (q, r) => { q.medios = vals(r, 'medios'); } },
  { t: 'Hacia dónde quieres ir', h: 'Elige tu especialidad. Si dudas, el mentor te recomienda una según tus respuestas.',
    html: q => `<div class="stack" style="margin-top:4px">${Object.entries(SPECIALTIES).map(([id, v]) => `<label class="choice ${q.objetivo === id ? 'on' : ''}"><input type="radio" name="objetivo" value="${id}" ${q.objetivo === id ? 'checked' : ''} style="margin-top:4px"><span class="e" style="color:var(--acc)">${icon(SPEC_ICON[id] || 'shield', 20)}</span><span><b>${esc(v.t)}</b><span>${esc(v.blurb)}</span></span></label>`).join('')}
      <label class="choice ${q.objetivo === 'auto' ? 'on' : ''}"><input type="radio" name="objetivo" value="auto" ${q.objetivo === 'auto' ? 'checked' : ''} style="margin-top:4px"><span><b>No lo sé: recomiéndame</b><span>El mentor elige según tu perfil y puedes cambiarlo cuando quieras.</span></span></label></div>
    <label class="f">¿Qué es lo que más te importa? <span class="faint">(marca varias)</span></label>${chk('prioridades', PRIORITIES, q.prioridades)}
    <div class="grid g2"><div><label class="f" for="rem">Modalidad de trabajo</label><select id="rem">${['', 'Presencial sin problema', 'Híbrido', 'Solo 100 % remoto'].map(v => `<option ${q.remoto === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    <div><label class="f" for="ubi">Dónde vives <span class="faint">(país/región)</span></label><input type="text" id="ubi" value="${esc(q.ubicacion || '')}" placeholder="Ej.: Cataluña, España"></div></div>
    <label class="f" for="plz">¿En cuánto tiempo quieres conseguirlo? <span class="faint">(opcional)</span></label><input type="text" id="plz" value="${esc(q.plazo || '')}" placeholder="Ej.: llegar a N2 en 18 meses">`,
    read: (q, r) => { q.objetivo = val(r, 'objetivo') || q.objetivo; q.prioridades = vals(r, 'prioridades'); q.remoto = $('#rem', r).value; q.ubicacion = $('#ubi', r).value.trim(); q.plazo = $('#plz', r).value.trim(); } },
  { t: 'Tu tiempo y tu forma de aprender', h: 'Con esto el mentor ajusta el plan diario y cómo te explica las cosas.',
    html: q => `<div class="grid g2"><div><label class="f" for="hrs">Horas al día</label><select id="hrs">${[0.5, 1, 1.5, 2, 3, 4, 6, 8].map(h => `<option value="${h}" ${+(store.get().profile.hours) === h ? 'selected' : ''}>${h < 1 ? '30 minutos' : h + ' h'}</option>`).join('')}</select></div>
    <div><label class="f" for="dia">Días por semana</label><select id="dia">${[3, 4, 5, 6, 7].map(d => `<option ${+(q.dias || 5) === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div></div>
    <label class="f" for="ing">Nivel de inglés</label><select id="ing">${['', 'Básico (A1-A2)', 'Medio (B1)', 'Bueno (B2)', 'Alto (C1+)'].map(v => `<option ${q.ingles === v ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <label class="f">¿Cómo aprendes mejor?</label>${chk('aprende', LEARN, q.aprende)}
    <label class="f">¿Qué se te da peor o qué te frena?</label>${chk('dificultades', STRUGGLE, q.dificultades)}
    <label class="f" for="not">Cualquier otra cosa que el mentor deba saber <span class="faint">(opcional)</span></label><textarea id="not" style="min-height:90px" placeholder="Horarios raros, objetivos concretos, miedos, lo que quieras. Sin datos de clientes ni de tu empresa.">${esc(q.notas || '')}</textarea>`,
    read: (q, r) => { store.get().profile.hours = +$('#hrs', r).value; q.dias = +$('#dia', r).value; q.ingles = $('#ing', r).value; q.aprende = vals(r, 'aprende'); q.dificultades = vals(r, 'dificultades'); q.notas = $('#not', r).value.trim(); } }
];
const val = (r, n) => $(`input[name=${n}]:checked`, r)?.value || '';
const vals = (r, n) => $$(`input[name=${n}]:checked`, r).map(i => i.value);

/* Pantalla final: resumen + recomendación */
function summary(q) {
  const rec = recommend(); const chosen = q.objetivo && q.objetivo !== 'auto' ? q.objetivo : rec.id;
  return { chosen, html: `<div class="callout ok" style="margin-bottom:14px"><b>Te recomiendo: ${esc(SPECIALTIES[rec.id].t)}.</b><br>${esc(rec.why)}</div>
  <label class="f">Tu ruta será</label><select id="fin">${Object.entries(SPECIALTIES).map(([id, v]) => `<option value="${id}" ${id === chosen ? 'selected' : ''}>${esc(v.t)}</option>`).join('')}</select>
  <div class="callout sm" style="margin-top:16px">${icon('lock', 15)} <b>Privacidad.</b> Estas respuestas se guardan solo en tu navegador. Si activas una IA, se le envía un resumen de tu perfil para que te ayude mejor; puedes desactivarlo en Ajustes. Todo lo que cuentes al mentor en el chat también queda en su memoria, que puedes ver y borrar en Ajustes.</div>` };
}

export function run(root, { onDone, first = false } = {}) {
  const s = store.get(); s.profile.q = s.profile.q || {}; const q = s.profile.q; let i = 0; const N = SCREENS.length + 1;
  const draw = () => {
    const last = i === SCREENS.length, sc = SCREENS[i], sm = last ? summary(q) : null;
    root.innerHTML = `<div style="max-width:680px;margin:0 auto;padding:${first ? '48px' : '8px'} 4px 60px">
      ${first ? `<div class="logo" style="padding-left:0"><i>${icon('shield', 16)}</i>CiberRuta</div>` : ''}
      <div class="row" style="margin:${first ? '26px' : '0'} 0 10px"><span class="eyebrow" style="margin:0">Paso ${i + 1} de ${N}</span><span class="sp"></span><button class="btn ghost sm" id="skipAll">${first ? 'Saltar y configurar luego' : 'Cerrar'}</button></div>
      <div class="bar" style="margin-bottom:22px"><i style="width:${Math.round((i + 1) / N * 100)}%"></i></div>
      <h1 style="font-size:28px;margin-bottom:6px">${last ? 'Tu ruta a medida' : esc(sc.t)}</h1><p class="muted" style="margin:0 0 6px">${last ? 'Revisa y confirma. Podrás rehacer todo esto desde Ajustes.' : esc(sc.h)}</p>
      <div id="qbody">${last ? sm.html : sc.html(q)}</div>
      <div class="row" style="margin-top:28px">${i ? '<button class="btn" id="qb">Atrás</button>' : ''}<span class="sp"></span><button class="btn primary lg" id="qn">${last ? 'Crear mi ruta' : 'Siguiente'} ${icon('arrow', 18)}</button></div></div>`;
    const body = $('#qbody', root);
    sc?.bind?.(body); body.addEventListener('change', e => { if (e.target.type === 'radio') $$(`input[name=${e.target.name}]`, body).forEach(x => x.closest('.choice')?.classList.toggle('on', x.checked)); });
    $('#qb', root)?.addEventListener('click', () => { if (!last) sc.read(q, body); i--; draw(); window.scrollTo(0, 0); });
    $('#qn', root).addEventListener('click', () => {
      if (!last) { sc.read(q, body); i++; draw(); window.scrollTo(0, 0); return; }
      const goal = $('#fin', root).value; q.completado = today(); q.objetivo = q.objetivo === 'auto' ? 'auto' : q.objetivo;
      store.update(st => { st.profile.q = q; st.profile.goal = goal; st.onboarded = true; if (!st.profile.headline && q.titulacion) st.profile.headline = q.titulacion; });
      onDone && onDone();
    });
    $('#skipAll', root).addEventListener('click', () => { if (!last && sc) sc.read(q, body); store.update(st => { st.profile.q = q; st.onboarded = true; }); onDone && onDone(true); });
  };
  draw();
}
