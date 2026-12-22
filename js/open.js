/* Investigaciones abiertas: varias fuentes y ninguna pregunta guía. Tú decides qué ha pasado y lo declaras como hallazgos.
   Cada caso devuelve truth (hechos que hay que encontrar), neutral (elementos relacionados que no restan) y actions (primera decisión).
   Todo es sintético y cambia en cada intento. */
import { build } from './cases.js';
import { kit } from './cases2.js';

export const ROLES = { origen: 'Origen del ataque', cuenta: 'Cuenta comprometida, creada o abusada', equipo: 'Equipo afectado', destino: 'Destino externo (C2, descarga o extracción)', archivo: 'Archivo, programa o recurso', hora: 'Hora clave (UTC, HH:MM)', hallazgo: 'Elemento que hay que tratar (id, usuario o equipo)' };
export const PASS = .8;

const clean = s => String(s ?? '').trim().toLowerCase().replace(/^["'`«]+|["'`».,;]+$/g, '');
/* Formas equivalentes de escribir lo mismo: con dominio, con ruta, con http://… */
function forms(v) {
  const n = clean(v), out = new Set([n]);
  out.add(n.replace('::ffff:', '')); out.add(n.replace(/^.*\\/, '')); out.add(n.replace(/^https?:\/\//, '').replace(/[/?].*$/, '')); out.add(n.replace(/:\d+$/, ''));
  if (n.includes('@')) out.add(n.split('@')[0]);
  if (/^\d\d:\d\d(:\d\d)?$/.test(n)) out.add(n.slice(0, 5));
  if (n.startsWith('/')) out.add(n.split('?')[0].replace(/\/+$/, ''));
  out.delete(''); return out;
}
const hit = (v, aliases) => { const f = forms(v); return aliases.some(a => f.has(clean(a))); };

/* Corrige una entrega sin decir qué fila falla: solo cuánto falta y de qué tipo */
export function gradeOpen(c, rows, act) {
  const used = new Set(); let misrole = 0, wrong = 0; const seen = new Set();
  rows.filter(r => clean(r.v)).forEach(r => {
    const i = c.truth.findIndex(t => hit(r.v, t.v));
    if (i >= 0) { if (c.truth[i].r === r.r) used.add(i); else { const other = c.truth.findIndex((t, j) => j !== i && t.r === r.r && hit(r.v, t.v)); if (other >= 0) used.add(other); else seen.add(i); } return; }
    if (!hit(r.v, c.neutral || [])) wrong++;
  });
  seen.forEach(i => { if (!used.has(i)) misrole++; });
  const total = c.truth.length, score = Math.max(0, Math.min(1, (used.size + misrole * .5 - wrong * .5) / total)), actOk = !!c.actions[act]?.ok, miss = {};
  c.truth.forEach((t, i) => { if (!used.has(i) && !seen.has(i)) miss[t.r] = (miss[t.r] || 0) + 1; });
  return { found: used.size, total, misrole, wrong, miss, score, actOk, pass: score >= PASS && actOk };
}

const T = (r, v, why) => ({ r, v: Array.isArray(v) ? v : [v], why });
const act = (k, ok, ...bad) => k.shuffle([{ t: ok, ok: true }, ...bad.map(t => ({ t }))]);
const uniq = a => [...new Set(a)];

/* m1: una cola de alertas y el contexto que decide cuáles son reales */
function queue(seed) {
  const k = kit(seed), users = k.shuffle(['a.ruiz', 'm.soler', 'c.vidal', 'j.ortega', 'l.pons', 'r.marin', 's.luna', 't.rey']), [vic, trav, adm, u4, u5, u6] = users;
  const bad = k.pub(), travIp = k.pub(), scanIp = k.priv(), scanBad = k.priv(), bk = 'SRV-BACKUP01', h0 = k.int(1, 4), tm = (h, m) => `${k.p2(h)}:${k.p2(m)}`;
  const wsV = `PC-${k.int(100, 199)}`, wsA = `PC-${k.int(200, 299)}`, srv = k.pick(['SRV-FIN02', 'SRV-RRHH01']), newA = k.pick(['soporte_tmp', 'adm_aux', 'svc_sync2']);
  const real = [
    { t: h0 * 60 + 5, r: 'Inicio de sesión desde un país no habitual', s: 'media', u: vic, e: '-', ip: bad, d: 'MFA aprobado al sexto aviso en 4 minutos' },
    { t: h0 * 60 + 19, r: 'Regla de buzón creada', s: 'baja', u: vic, e: '-', ip: bad, d: 'Mueve a Fuentes RSS los correos con «factura» o «IBAN»' },
    { t: h0 * 60 + 41, r: 'Descarga masiva de documentos', s: 'media', u: vic, e: '-', ip: bad, d: `${k.int(400, 900)} archivos de Finanzas en 11 minutos` },
    { t: 2 * 60 + 47, r: 'Cuenta de administrador creada', s: 'media', u: adm, e: srv, ip: '-', d: `Nueva cuenta ${newA} añadida a Administradores` },
    { t: 15 * 60 + k.int(0, 40), r: 'Escaneo de puertos interno', s: 'media', u: '-', e: '-', ip: scanBad, d: '1.000 puertos contra 14 servidores' }];
  const noise = [
    { t: 23 * 60 + 10, r: 'Escaneo de puertos interno', s: 'alta', u: '-', e: '-', ip: scanIp, d: '65.535 puertos contra 40 servidores' },
    { t: 9 * 60 + 12, r: 'Inicio de sesión desde un país no habitual', s: 'alta', u: trav, e: `PC-${k.int(300, 399)}`, ip: travIp, d: 'MFA correcto al primer aviso, equipo corporativo' },
    { t: 3 * 60 + 5, r: 'Transferencia de datos inusual', s: 'alta', u: 'svc_backup', e: bk, ip: '10.0.8.20', d: '1,8 TB hacia el NAS de copias' },
    { t: 11 * 60 + 30, r: 'PowerShell codificado', s: 'alta', u: 'SYSTEM', e: wsA, ip: '-', d: 'Proceso padre CcmExec.exe (despliegue de software)' },
    { t: 22 * 60 + 25, r: 'Cuenta de administrador creada', s: 'alta', u: adm, e: 'SRV-ERP01', ip: '-', d: 'Nueva cuenta svc_erp_mig añadida a Administradores' },
    { t: 10 * 60 + 2, r: 'Varios fallos de inicio de sesión', s: 'media', u: u4, e: wsV, ip: '-', d: '6 fallos y un acierto en 2 minutos, mismo equipo' },
    { t: 13 * 60 + 44, r: 'Ejecutable bloqueado por el antivirus', s: 'media', u: u5, e: `PC-${k.int(400, 499)}`, ip: '-', d: 'EICAR-Test-File en la carpeta de pruebas del equipo de seguridad' },
    { t: 16 * 60 + 20, r: 'Dominio registrado hace menos de 30 días', s: 'baja', u: u6, e: `PC-${k.int(500, 599)}`, ip: '-', d: 'Web de la feria anual del sector' }];
  const all = [...real.map(x => ({ ...x, real: 1 })), ...noise].sort((a, b) => a.t - b.t).map((x, i) => ({ ...x, id: `AL-${501 + i}` }));
  const csv = ['id;hora_utc;regla;severidad;usuario;equipo;ip_origen;detalle', ...all.map(a => `${a.id};${tm(Math.floor(a.t / 60), a.t % 60)};${a.r};${a.s};${a.u};${a.e};${a.ip};${a.d}`)].join('\n');
  const ctx = `# Contexto operativo (todas las horas en UTC)\n\n## Escáner de vulnerabilidades autorizado\nIP ${scanIp}, todas las noches de 23:00 a 00:30.\n\n## Cambios aprobados para hoy\nCHG-2210 · 22:00-23:30 · ${adm} · SRV-ERP01 · migración del ERP, incluye crear la cuenta svc_erp_mig\nCHG-2214 · 11:00-13:00 · equipo de sistemas · despliegue de software con SCCM en los puestos\n\n## Viajes comunicados\n${trav}: feria fuera del país toda la semana, con su portátil corporativo\n\n## Tareas programadas\nCopia completa semanal de ${bk} al NAS 10.0.8.20, de 02:00 a 06:00\n\n## Notas del turno anterior\n${adm} avisa de que hoy no trabaja de madrugada: solo entra para el cambio de las 22:00\nEl equipo de seguridad prueba el antivirus con el archivo EICAR esta tarde`;
  const ids = all.filter(a => a.real);
  return { title: 'La cola del lunes', intro: 'Trece alertas y poco tiempo. La severidad que pone la herramienta no es de fiar: decide tú cuáles son reales, quién está comprometido y desde dónde. Un aviso falso que escales también cuenta en contra.',
    files: [{ name: 'alertas.csv', text: csv }, { name: 'contexto.md', text: ctx }],
    truth: [...ids.map(a => T('hallazgo', a.id, `${a.r}: ${a.d}. No hay cambio, viaje ni tarea que lo explique.`)), T('cuenta', vic, 'Aprobó el MFA por cansancio y después hubo regla de buzón y descarga.'), T('cuenta', adm, 'Su cuenta creó un administrador a las 02:47, cuando dijo que no trabajaba.'), T('origen', bad, 'Las tres acciones sobre la cuenta salen de esa IP.')],
    neutral: [newA, srv, scanBad], actions: act(k, `Revocar las sesiones de ${vic} y ${adm}, y bloquear sus cuentas`, 'Cerrar todas las alertas de severidad media y baja', `Pedir a ${trav} que vuelva de su viaje`, 'Apagar el servidor de copias', 'Esperar a que acabe el turno para agruparlas'),
    facts: `Reales: ${ids.map(a => a.id).join(', ')}. ${vic} comprometido por fatiga de MFA desde ${bad}; ${adm} usado a las 02:47 para crear ${newA} en ${srv}; escaneo no autorizado desde ${scanBad}. El resto tiene explicación en el contexto.` };
}

const W = (s, w) => [T('origen', w.src, 'Un solo origen prueba contraseñas contra muchas cuentas.'), T('cuenta', w.victim, 'Es la única que inicia sesión desde ese origen.'), T('cuenta', w.newAcc, 'Creada después desde el mismo origen (evento 4720).')];
const S = s => [T('cuenta', s.user, 'Abrió el documento.'), T('destino', s.domain, 'Sale al decodificar el Base64 del comando.'), T('destino', s.c2, 'Conexión de red del PowerShell (evento 3).'), T('archivo', s.drop, 'Ejecutable dejado en disco (evento 11).')];
const mergeT = l => l.filter((t, i) => l.findIndex(x => x.r === t.r && x.v[0] === t.v[0]) === i);

function m2(seed) {
  const k = kit(seed + 5), s = build('sysmon', seed, 3), w = build('winlogon', seed + 101, 3, { victim: s.facts.user });
  return { title: 'De un documento a administrador', intro: 'Un puesto de usuario se comporta raro y, poco después, cambian cuentas en el dominio. Tienes el Sysmon del equipo y el registro de seguridad del controlador. Reconstruye el ataque entero.', files: [s.files[0], w.files[0]],
    truth: mergeT([...S(s.facts), ...W(s.facts, w.facts)]), neutral: [s.facts.office, w.facts.group, 'powershell.exe', 'updater'],
    actions: act(k, `Aislar el equipo y desactivar ${s.facts.user} y ${w.facts.newAcc}`, 'Reinstalar el equipo de inmediato', `Bloquear la cuenta ${w.facts.noisy}, que es la que más fallos tiene`, 'Borrar el ejecutable y cerrar el caso', 'Cambiar la contraseña de todos los usuarios antes de investigar'),
    facts: `${s.facts.user} abrió un documento; ${s.facts.office} lanzó PowerShell codificado que descargó de ${s.facts.domain}, conectó con ${s.facts.c2}, dejó ${s.facts.drop} y persistencia en Run. Desde ${w.facts.src} se probaron contraseñas; con ${w.facts.victim} se creó ${w.facts.newAcc} y se añadió a ${w.facts.group}. Los fallos de ${w.facts.noisy} son una tarea con contraseña caducada.` };
}
function m3(seed) {
  const k = kit(seed + 5), c = build('flow', seed, 4), f = c.facts, txt = c.files[0].text, ips = uniq(txt.match(/\b10\.\d+\.\d+\.\d+\b/g)), bk = (txt.split('\n').map(l => l.match(/-> (10\.\S+):445 bytes=(\d+)/)).find(m => m && +m[2] > 1e8) || [])[1];
  const name = {}, usr = k.shuffle(['a.gil', 'b.mora', 'c.leal', 'd.paz', 'e.roca', 'f.sanz', 'g.vera', 'h.cobo', 'i.rios', 'j.pena', 'k.cruz', 'l.soto', 'm.tena', 'n.luz', 'o.bas', 'p.rey', 'q.mas', 'r.ber']); let n = 0;
  ips.forEach(ip => { name[ip] = ip.endsWith('.2') && ip !== f.target ? 'DNS01' : ip === bk ? 'NAS-COPIAS' : ip === f.target ? k.pick(['SRV-DOCS', 'SRV-CRM', 'SRV-NOMINAS']) : `PC-${k.int(10, 99)}${n}`; n++; });
  const inv = ['ip;equipo;usuario;funcion', ...k.shuffle(ips).map(ip => `${ip};${name[ip]};${/^PC/.test(name[ip]) ? usr[ips.indexOf(ip) % usr.length] : '-'};${name[ip] === 'DNS01' ? 'resolutor interno' : name[ip] === 'NAS-COPIAS' ? 'copias de seguridad, ventana de 02:00 a 04:00' : ip === f.target ? 'servidor interno' : 'puesto de usuario'}`)].join('\n');
  return { title: 'Algo sale de la red', intro: 'Un proveedor avisa de tráfico extraño que sale de tu empresa, sin más detalles. Tienes el cortafuegos interno del día y el inventario. Averigua qué equipos están implicados y a dónde va el tráfico. Puede haber más de un problema.', files: [c.files[0], { name: 'inventario.csv', text: inv }],
    truth: [T('origen', [f.scanner, name[f.scanner]], 'Recorre los puertos de un servidor interno y recibe decenas de DENY.'), T('equipo', [f.target, name[f.target]], 'Lo escanean y después envía decenas de MB fuera.'), T('destino', f.exfil, 'Recibe todas las conexiones salientes de más de 10 MB.'), T('equipo', [f.beaconHost, name[f.beaconHost]], 'Conexiones pequeñas e iguales a intervalos fijos.'), T('destino', f.c2, `Baliza cada ${f.interval} segundos.`)],
    neutral: [], actions: act(k, `Aislar los tres equipos implicados conservando su memoria y bloquear las dos IP externas`, 'Cortar la salida a internet de toda la empresa durante el día', 'Parar el NAS de copias, que es quien más datos mueve', 'Reiniciar los equipos para cortar las conexiones', 'Bloquear solo la IP que recibe más datos'),
    facts: `${f.scanner} escanea ${f.target}; ese servidor extrae datos a ${f.exfil} (${f.big} conexiones grandes). Aparte, ${f.beaconHost} tiene una baliza con ${f.c2} cada ${f.interval} s. El tráfico grande hacia ${bk} son copias de seguridad legítimas.` };
}
function m4(seed) {
  const k = kit(seed + 5), w = build('web', seed, 4), a = build('auth', seed + 101, 4, { attacker: w.facts.scanner });
  return { title: 'Del escaneo al acceso', intro: `El servidor ${a.facts.host} publica una web y tiene SSH abierto. Cárgalo en tu SIEM o analízalo con la terminal: quién, cómo, qué se llevó y con qué cuenta entró.`, files: [w.files[0], a.files[0]],
    truth: [T('origen', w.facts.scanner, 'Escanea la web y después ataca SSH desde la misma IP.'), T('archivo', [w.facts.loot, w.facts.loot.split('/').pop()], 'Única descarga grande con código 200 del atacante.'), T('cuenta', a.facts.victim, '«Accepted password» desde la IP atacante.'), T('hora', a.facts.time.slice(0, 5), 'Hora de ese acceso.'), T('equipo', a.facts.host, 'Es el servidor donde inicia sesión.')],
    neutral: [a.facts.decoy, w.facts.agent.split('/')[0].toLowerCase(), w.facts.agent], actions: act(k, `Aislar ${a.facts.host}, preservar evidencias y desactivar ${a.facts.victim}`, `Bloquear ${a.facts.decoy} y cerrar el caso`, 'Borrar el archivo descargado del servidor', 'Reiniciar el servicio SSH', 'Avisar a los clientes antes de confirmar qué se llevaron'),
    facts: `${w.facts.scanner} (${w.facts.agent}) escaneó la web y descargó ${w.facts.loot}; con ${a.facts.fails} fallos de SSH entró como ${a.facts.victim} a las ${a.facts.time} en ${a.facts.host}. ${a.facts.decoy} también probó contraseñas, pero no entró.` };
}
function m5(seed) {
  const k = kit(seed + 5), p = build('phish', seed, 4), s = build('sysmon', seed + 101, 4, { domain: p.facts.link });
  return { title: 'Un correo que alguien abrió', intro: 'Un usuario avisa de un correo sospechoso… después de haberlo abierto. Tienes el correo y el Sysmon de su equipo. Determina de dónde vino, qué hizo y qué hay que contener.', files: [p.files[0], s.files[0]],
    truth: [T('origen', p.facts.ip, 'Última IP que registra tu propio servidor de correo.'), T('origen', p.facts.reply, 'Dirección a la que irían las respuestas.'), ...S(s.facts)], neutral: [s.facts.office, p.facts.fake, 'powershell.exe'],
    actions: act(k, `Aislar el equipo, revocar las sesiones de ${s.facts.user} y retirar el correo de los demás buzones`, 'Contestar al remitente para confirmar que es falso', 'Borrar el correo y dar el caso por cerrado', `Bloquear ${p.facts.fake}, la primera IP de las cabeceras`, 'Pasar el antivirus y devolver el equipo al usuario'),
    facts: `Correo que suplanta a ${p.facts.brand} entregado desde ${p.facts.ip} (la cabecera con ${p.facts.fake} es falsa); respuestas a ${p.facts.reply}. ${s.facts.user} abrió el documento: PowerShell descargó de ${s.facts.domain}, conectó con ${s.facts.c2} y dejó ${s.facts.drop}. Los PowerShell de svc_despliegue son legítimos.` };
}
function m6(seed) {
  const k = kit(seed + 5), c = build('timeline', seed, 4), f = c.facts;
  return { title: 'El informe que te piden a las ocho', intro: 'Dirección quiere saber qué pasó, cuándo y qué está afectado. Las evidencias vienen de fuentes con zonas horarias distintas y dos relojes desajustados. Declara los hechos con la hora UTC real y escribe el informe.', files: c.files,
    truth: [T('hora', f.dl, 'Descarga del documento, corregidos el reloj del proxy y su zona.'), T('hora', f.exec, 'Ejecución del PowerShell, de UTC+1 a UTC.'), T('equipo', f.host, 'Puesto donde empieza todo.'), T('equipo', f.srv, 'Segundo equipo: acceso con la misma cuenta y persistencia.'), T('cuenta', f.usr, 'Cuenta usada en los dos equipos.'), T('destino', f.c2, 'Control y destino de los datos.')], neutral: ['/tmp/.cache/sync.sh', 'sync.sh'],
    actions: act(k, `Aislar también ${f.srv}: solo se ha aislado el puesto`, 'Dar el incidente por cerrado, porque el puesto ya está aislado', 'Enviar a dirección el registro completo sin resumir', 'Volver a conectar el puesto para seguir observando', 'Corregir los relojes de los equipos afectados antes de recoger evidencias'),
    facts: `Orden real: ${f.order}. Descarga ${f.dl}, ejecución ${f.exec} UTC en ${f.host}; con ${f.usr} se saltó a ${f.srv}, donde quedó un cron y salieron 480 MB a ${f.c2}. Solo se aisló el puesto.` };
}
function m7(seed) {
  const k = kit(seed + 5), p = build('phish', seed, 4), s = build('sysmon', seed + 101, 4, { domain: p.facts.link }), w = build('winlogon', seed + 202, 4, { victim: s.facts.user });
  return { title: 'Escenario espejo: la cadena completa', intro: 'El caso que después reproducirás en tu laboratorio: correo, equipo y dominio. Tres fuentes, un solo ataque y ruido en todas. Encuentra cada eslabón.', files: [p.files[0], s.files[0], w.files[0]],
    truth: mergeT([T('origen', p.facts.ip, 'IP que entregó el correo.'), ...S(s.facts), ...W(s.facts, w.facts)]), neutral: [p.facts.reply, p.facts.fake, s.facts.office, w.facts.group, 'powershell.exe'],
    actions: act(k, `Contener a la vez el equipo, ${s.facts.user} y ${w.facts.newAcc}`, 'Contener solo el equipo y revisar el dominio mañana', `Desactivar ${w.facts.noisy}`, 'Bloquear el dominio del correo y cerrar', 'Restaurar el controlador de dominio desde una copia sin investigar'),
    facts: `Correo desde ${p.facts.ip}; ${s.facts.user} lo abre; PowerShell descarga de ${s.facts.domain}, C2 ${s.facts.c2}, deja ${s.facts.drop}; desde ${w.facts.src} se prueban contraseñas, se usa ${w.facts.victim} y se crea ${w.facts.newAcc} en ${w.facts.group}.` };
}
function m8(seed) {
  const k = kit(seed + 5), c = build('detect', seed, 4), f = c.facts, lines = c.files[1].text.split('\n'), first = lines.find(l => l.includes(`host=${f.victim} `) && l.includes(`parent=${f.parent} `) && l.includes('-enc'));
  return { title: 'Caza sin alerta', intro: 'No ha saltado nada. Partes de una hipótesis: «alguien usa PowerShell codificado desde una aplicación de ofimática». Tienes un día de creación de procesos. Confírmala o descártala y averigua qué hizo después para esquivar una regla que solo mira el nombre del ejecutable. Sistemas despliega software con SCCM.', files: [c.files[1]],
    truth: [T('equipo', f.victim, 'Único equipo donde Office lanza PowerShell codificado.'), T('cuenta', f.vUser, 'Usuario de esos procesos.'), T('archivo', f.parent, 'Proceso padre anómalo.'), T('archivo', 'svchost32.exe', 'PowerShell renombrado: lo delata el campo original.'), T('hora', first.match(/T(\d\d:\d\d)/)[1], 'Primera ejecución.')], neutral: ['powershell.exe', 'powershell'],
    actions: act(k, `Aislar ${f.victim} y escribir una detección por nombre original y proceso padre`, 'Bloquear PowerShell en toda la empresa', 'Desinstalar SCCM, que es quien más comandos codificados lanza', 'Añadir svchost32.exe a una lista de bloqueo y cerrar', 'Subir la severidad de la regla actual'),
    facts: `En ${f.victim}, ${f.vUser} abrió ${f.parent}, que lanzó PowerShell codificado; luego usó un PowerShell renombrado a svchost32.exe y -EncodedCommand. Los ${f.fp} comandos de CcmExec son legítimos.` };
}
function m9(seed) {
  const k = kit(seed + 5), c = build('cloudtrail', seed, 4), f = c.facts, ev = c.files[0].text.split('\n').map(l => JSON.parse(l)), tv = ev.find(e => e.sourceIPAddress === f.travel)?.userIdentity.userName;
  const ctx = `# Notas del equipo de plataforma\n\n- Salida de la oficina: ${f.office}\n- ${tv} trabaja esta semana desde un hotel; ha avisado\n- Hoy se incorpora una persona nueva: ops-admin le crea el usuario nuevo.empleado en el grupo lectura\n- Nadie tiene previsto tocar IAM, CloudTrail ni los buckets de datos de madrugada`;
  return { title: 'La factura no es el problema', intro: 'Alguien ha usado la cuenta de AWS de madrugada. Tienes los eventos de CloudTrail del día y las notas del equipo. Averigua qué credencial cayó, qué dejó montado el atacante, qué se llevó y si sigue dentro.', files: [c.files[0], { name: 'notas.md', text: ctx }],
    truth: [T('cuenta', f.victim, 'Su clave se usa desde una IP nueva para tocar IAM.'), T('origen', f.attacker, 'Primera IP del atacante.'), T('cuenta', f.backdoor, 'Usuario creado con permisos de administrador.'), T('origen', f.attacker2, 'Desde aquí se usa después la puerta trasera.'), T('archivo', f.bucket, 'Lecturas en ráfaga.'), T('archivo', f.trail, 'Registro que dejó de grabar.')], neutral: ['administratoraccess'],
    actions: act(k, `Desactivar las claves de ${f.victim} y ${f.backdoor}, y volver a activar ${f.trail}`, `Desactivar solo la clave de ${f.victim}`, `Bloquear a ${tv}, que se conecta desde una IP nueva`, `Borrar el bucket ${f.bucket}`, 'Cerrar la cuenta de AWS y abrir otra'),
    facts: `Clave de ${f.victim} usada desde ${f.attacker}; paró ${f.trail}, creó ${f.backdoor} como administrador y leyó ${f.n} objetos de ${f.bucket}; después usó ${f.backdoor} desde ${f.attacker2}. ${tv} y nuevo.empleado son legítimos.` };
}
function m10(seed) {
  const k = kit(seed + 5), c = build('nmap', seed, 4), f = c.facts, hosts = c.files[0].text.split('Nmap scan report for ').slice(1).map(b => ({ ip: b.split('\n')[0].trim(), t: b })), dev = hosts.find(h => new RegExp(`^${f.web8}/tcp`, 'm').test(h.t)), weak = hosts.filter(h => /but not required/.test(h.t)), out = k.pick(weak), inW = weak.filter(h => h !== out);
  const scope = `# Alcance y criterios\n\nCliente: laboratorio interno. Autorizado por escrito.\n\nDentro del alcance: toda la red escaneada, EXCEPTO ${out.ip} (producción de un tercero, sin permiso).\n\nHay que informar de los equipos con:\n1. Administración remota sin cifrar\n2. SMB sin firma obligatoria\n3. Aplicaciones web de desarrollo en puertos no habituales\n\nInformar de un equipo fuera de alcance como si se fuera a atacar es un incumplimiento.`;
  return { title: 'Qué va en el informe y qué no se toca', intro: 'Pentest interno autorizado. Tienes el escaneo y el documento de alcance. Señala los equipos con hallazgos según los criterios acordados y el controlador de dominio, que es el objetivo final.', files: [c.files[0], { name: 'alcance.md', text: scope }],
    truth: [T('hallazgo', f.legacy, 'Telnet abierto.'), T('hallazgo', dev.ip, `Aplicación web en ${f.web8}.`), ...inW.map(h => T('hallazgo', h.ip, 'SMB sin firma obligatoria.')), T('equipo', f.dc, 'Kerberos, LDAP y DNS: controlador de dominio.')], neutral: [String(f.web8)],
    actions: act(k, `Documentar que ${out.ip} queda fuera y no lanzar nada contra él`, `Explotar ${out.ip} primero, porque también tiene SMB sin firma`, 'Lanzar exploits contra todos los equipos a la vez', 'Pedir permiso después de haberlo probado', 'Apagar el equipo con Telnet para proteger al cliente'),
    facts: `En alcance: ${f.legacy} (Telnet), ${dev.ip} (web en ${f.web8}), ${inW.map(h => h.ip).join(', ')} (SMB sin firma obligatoria). DC: ${f.dc}. Fuera de alcance: ${out.ip}.` };
}
/* m11: tres ataques distintos en un log web; hay que ver cuál funcionó */
function m11(seed) {
  const k = kit(seed), A = k.pub(), B = k.pub(), C = k.pub(), Z = k.pub(), usr = k.pick(['lucia84', 'marc.p', 'nuria_v']), prod = k.pick(['/producto', '/noticia', '/tienda/ficha']), api = k.pick(['/api/pedidos', '/api/facturas', '/api/tickets']), own = k.int(3000, 6000), ev = [];
  const ua = ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0', 'Mozilla/5.0 (X11; Linux x86_64) Firefox/127.0', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5) Mobile/15E148'];
  const add = (s, ip, u, m, uri, st, by, a) => ev.push({ s, l: `${ip} - ${u} [14/May/2026:${k.hms(s)} +0000] "${m} ${uri} HTTP/1.1" ${st} ${by} "${a}"` }), size = k.int(5200, 6100);
  const cl = Array.from({ length: 14 }, () => k.pub()), us = ['-', '-', '-', 'pau.r', 'ines_m', 'dani.g'];
  for (let i = 0; i < 230; i++) { const u = k.pick(us), s = k.int(7, 21) * 3600 + k.int(0, 3599); if (u !== '-' && k.r() < .3) add(s, k.pick(cl), u, 'GET', `${api}/${1000 + u.length * 7}`, 200, k.int(700, 1100), k.pick(ua)); else add(s, k.pick(cl), u, 'GET', k.pick(['/', '/contacto', '/static/app.js', `${prod}?id=${k.int(1, 60)}`, `${prod}?id=${k.int(1, 60)}`, '/buscar?q=camiseta']), 200, k.int(size - 90, size + 90), k.pick(ua)); }
  let t = k.int(9, 11) * 3600; const pay = ["12'", "12'--+-", '12+AND+1=1', '12+AND+1=2', '12+ORDER+BY+5--+-', '12+ORDER+BY+9--+-', '12+UNION+SELECT+1,2,3,4,5--+-', '12+UNION+SELECT+1,table_name,3,4,5+FROM+information_schema.tables--+-'];
  pay.forEach((p, i) => { t += k.int(8, 60); add(t, A, '-', 'GET', `${prod}?id=${encodeURI(p)}`, i === 0 || i === 5 ? 500 : 200, i === 3 ? 1840 : i < 6 ? size : size + 9000 + i * 700, ua[1]); });
  t += k.int(20, 90); const dump = t; add(t, A, '-', 'GET', `${prod}?id=12+UNION+SELECT+1,concat(email,0x3a,hash),3,4,5+FROM+usuarios--+-`, 200, k.int(410000, 880000), ua[1]);
  let b = k.int(13, 14) * 3600; for (let i = 0; i < 24; i++) { b += k.int(1, 5); add(b, B, '-', 'GET', `/descargar?f=${'../'.repeat(k.int(2, 7))}${k.pick(['etc/passwd', 'etc/shadow', 'var/www/.env', 'proc/self/environ'])}`, 403, 199, 'python-requests/2.31.0'); }
  let c = k.int(16, 17) * 3600; add(c, C, usr, 'POST', '/login', 302, 0, ua[0]); add(c + 5, C, usr, 'GET', `${api}/${own}`, 200, 912, ua[0]); c += 40; const n = k.int(45, 80); for (let i = 1; i <= n; i++) { c += k.int(1, 3); add(c, C, usr, 'GET', `${api}/${own + i}`, 200, k.int(700, 1100), ua[0]); }
  let z = 6 * 3600; for (let i = 0; i < 40; i++) { z += k.int(1, 4); add(z, Z, '-', 'GET', `${k.pick([prod, '/buscar', '/login'])}?id=${k.pick(["1'", '<script>1</script>', '../../etc/passwd'])}`, k.pick([400, 403, 404]), 320, 'Escaner-Autorizado/3.2'); }
  ev.sort((x, y) => x.s - y.s);
  return { title: 'Tres ataques, dos aciertos', intro: 'La tienda registra peticiones raras durante todo el día. No basta con encontrar ataques: hay que saber cuáles funcionaron. Declara el origen y el recurso vulnerable de cada ataque con éxito, la cuenta de cliente abusada si la hay y la hora en que salieron datos de la base de datos.', files: [{ name: 'access.log', text: ev.map(e => e.l).join('\n') }, { name: 'contexto.md', text: `# Contexto\n\n- Análisis de seguridad contratado: IP ${Z}, de 06:00 a 07:00 UTC\n- ${api}/<número> devuelve el documento de un cliente; cada cliente solo debería ver los suyos\n- Tamaño habitual de una respuesta de ${prod}: entre 5 y 6 KB\n- El cortafuegos web devuelve 403 cuando bloquea` }],
    truth: [T('origen', A, 'Inyección SQL paso a paso hasta un UNION con respuesta enorme.'), T('archivo', prod, 'Parámetro id inyectable.'), T('origen', C, 'Recorre identificadores consecutivos con una sesión válida.'), T('archivo', api, 'Referencia directa insegura: devuelve 200 con documentos ajenos.'), T('cuenta', usr, 'Sesión con la que se recorrieron.'), T('hora', k.hms(dump).slice(0, 5), 'Respuesta de cientos de KB en una página de 5.')], neutral: [B, '/descargar', 'usuarios', 'python-requests'],
    actions: act(k, `Corregir ${prod} con consultas parametrizadas y comprobar el propietario en ${api}`, `Bloquear ${B}, que es quien más errores genera`, `Bloquear ${Z} de forma permanente`, 'Ocultar los errores 500 y dejar el resto igual', 'Cambiar los identificadores por otros más largos sin comprobar el propietario'),
    facts: `${A} explotó una inyección SQL en ${prod} y extrajo la tabla usuarios a las ${k.hms(dump)}. ${C}, con la cuenta ${usr}, recorrió ${n} documentos ajenos de ${api} (IDOR). ${B} intentó una inclusión de archivos y fue bloqueado. ${Z} es el análisis contratado.` };
}
function m12(seed) {
  const k = kit(seed + 5), c = build('kerb', seed, 4), f = c.facts, ips = uniq(c.files[0].text.match(/\b10\.\d+\.\d+\.\d+\b/g)), nm = {}; ips.forEach((ip, i) => { nm[ip] = `EQ-${k.int(10, 99)}${String(i).padStart(2, '0')}`; });
  return { title: 'Alguien está pidiendo tiques', intro: 'El equipo de sistemas nota lento el controlador de dominio. Tienes sus eventos de Kerberos y de inicio de sesión, y el inventario. Averigua si hay un ataque, quién lo hace, desde dónde y qué consiguió. Ojo: que algo use RC4 no lo convierte en ataque.', files: [c.files[0], { name: 'inventario.csv', text: ['ip;equipo', ...k.shuffle(ips).map(ip => `${ip};${nm[ip]}`)].join('\n') }, { name: 'notas.md', text: `# Notas\n\n- ${f.legacy} es una aplicación antigua que solo entiende RC4. Está en el plan de renovación\n- Las cuentas svc_* solo deberían iniciar sesión en sus servidores` }],
    truth: [T('cuenta', f.roaster, 'Pide en segundos tiques RC4 de muchos servicios.'), T('origen', [f.ip, nm[f.ip]], 'Equipo desde el que se piden.'), T('cuenta', f.cracked, 'Cuenta de servicio que después inicia sesión desde ese puesto.'), T('cuenta', f.noPre, 'Sin preautenticación: PreAuthType 0.')], neutral: [],
    actions: act(k, `Aislar el equipo, desactivar ${f.roaster} y cambiar la contraseña de ${f.cracked}`, `Desactivar ${f.legacy}, que lleva todo el día usando RC4`, 'Reiniciar el controlador de dominio', 'Cambiar la contraseña de krbtgt una vez y cerrar', 'Subir el umbral de la alerta para que no moleste'),
    facts: `${f.roaster} desde ${f.ip} hizo Kerberoasting sobre ${f.n} cuentas y AS-REP roasting de ${f.noPre}; rompió ${f.cracked} y la usó desde su puesto. ${f.legacy} es un falso positivo conocido.` };
}
function m13(seed) {
  for (let i = 0; ; i++) {
    const s = seed + i * 31, k = kit(s + 5), c = build('risk', s, 4), Tm = c.facts.T, rows = c.files[0].text.split('\n').slice(1).map(l => l.split(';')), over = rows.filter(r => r[5] * r[6] > Tm).map(r => r[0]), under = rows.filter(r => r[5] * r[6] <= Tm).map(r => r[0]);
    if ((over.length < 4 || over.length > 7 || !under.length) && i < 300) continue;
    const o = k.shuffle(over), okx = o[0], exp = o[1], who = o[2], low = under[0];
    const acc = `# Aceptaciones de riesgo registradas (hoy es 2026-05-14)\n\nLa política solo admite aceptar un riesgo por encima del apetito si lo firma la dirección y la firma tiene menos de 12 meses.\n\n- ${okx}: aceptado por la dirección el 2026-02-10\n- ${exp}: aceptado por la dirección el 2025-01-20\n- ${who}: aceptado por el administrador del sistema el 2026-04-02\n- ${low}: aceptado por la dirección el 2026-03-15`;
    const find = over.filter(x => x !== okx);
    return { title: 'Qué sube al comité', intro: `Preparas el comité de riesgos. El apetito aprobado es ${Tm} (probabilidad × impacto residual). Señala los riesgos que el comité tiene que tratar: los que superan el apetito sin una aceptación válida. Lleva también el riesgo cuyo control propuesto compensa más económicamente, como «Archivo, programa o recurso».`, files: [c.files[0], { name: 'aceptaciones.md', text: acc }],
      truth: [...find.map(x => T('hallazgo', x, x === exp ? 'La aceptación ha caducado.' : x === who ? 'Quien firmó no podía aceptarlo.' : 'Supera el apetito y nadie lo ha aceptado.')), T('archivo', rows.map(r => [r[0], r[7] * (r[8] - r[10]) - r[9]]).sort((a, b) => b[1] - a[1])[0][0], 'Mayor SLE × (ARO − ARO con control) − coste.')], neutral: [],
      actions: act(k, 'Pedir al comité una decisión por riesgo: tratar, transferir, evitar o aceptar, con responsable y fecha', 'Subir el apetito de riesgo para que todos queden por debajo', 'Aceptarlos tú mismo para no alargar la reunión', 'Presentar solo los de mayor riesgo inherente', 'Bajar la probabilidad en el registro hasta que cumplan'),
      facts: `Por encima de ${Tm}: ${over.join(', ')}. ${okx} tiene aceptación válida; la de ${exp} caducó y la de ${who} no la firmó la dirección.` };
  }
}
function m14(seed) {
  for (let i = 0; ; i++) {
    const s = seed + i * 37, k = kit(s + 5), c = build('audit', s, 4), L = c.files[0].text.split('\n').slice(1).map(l => l.split(';')), per = L.filter(r => r[8] === 'persona');
    const leav = per.filter(r => r[2] === 'baja' && r[3] === 'activa').map(r => r[0]), mfa = per.filter(r => r[6] === 'admin' && r[3] === 'activa' && r[5] === 'no' && !leav.includes(r[0])).map(r => r[0]), sod = c.facts.sod, orph = L.filter(r => r[8] === 'servicio' && !r[9]).map(r => r[0]);
    if ((mfa.length < 2 || leav.length + mfa.length + orph.length > 9 || !orph.length || mfa.includes(sod)) && i < 400) continue;
    const exc = k.pick(mfa), find = uniq([...leav, ...mfa.filter(x => x !== exc), sod, ...orph]);
    const why = x => leav.includes(x) ? 'Baja en RR. HH. con la cuenta activa.' : x === sod ? 'Puede crear proveedores y aprobar pagos.' : orph.includes(x) ? 'Cuenta de servicio sin responsable.' : 'Administrador sin MFA y sin excepción.';
    return { title: 'Auditoría de accesos', intro: `${c.intro} Las revisiones caducadas ya están en otro plan: no las incluyas. Señala cada cuenta con una no conformidad y ninguna más: un hallazgo sin base se cae en la reunión de cierre.`, files: [c.files[0], { name: 'excepciones.md', text: `# Excepciones aprobadas\n\n- ${exc}: cuenta de emergencia sin MFA, custodiada en sobre sellado y con alerta en cada uso. Aprobada por la dirección, vigente hasta 2027-03-31` }],
      truth: find.map(x => T('hallazgo', x, why(x))), neutral: [],
      actions: act(k, 'Desactivar hoy las cuentas de las bajas y abrir un plan con responsable y fecha para el resto', 'Corregir las cuentas antes de enseñar la evidencia al auditor', `Marcar como no conformidad la cuenta ${exc}`, 'Borrar las cuentas de servicio sin responsable de inmediato', 'Esperar al informe final para empezar a corregir'),
      facts: `Bajas activas: ${leav.join(', ')}. Administradores sin MFA: ${mfa.filter(x => x !== exc).join(', ') || 'ninguno'} (${exc} tiene excepción válida). Segregación de funciones: ${sod}. Servicios sin responsable: ${orph.join(', ')}.` };
  }
}

const GEN = { m1: queue, m2, m3, m4, m5, m6, m7, m8, m9, m10, m11, m12, m13, m14 };
export const INVESTIGABLE = Object.keys(GEN);
export function investigation(mod, seed) { const c = GEN[mod]?.(seed >>> 0); return c ? { mod, ...c } : null; }
