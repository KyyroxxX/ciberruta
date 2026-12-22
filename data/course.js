/* Curso: de cero a analista SOC (N1) y rumbo a N2 + base de AWS Security.
   Cada paso sigue el mismo ciclo: calentar → aprender → predecir → hacer → explicar → guardar.
   La práctica se hace en recursos reales (enlazados); la app te guía, comprueba y fija. */
import { BASICS } from './basics.js';
export const MODULES = [
  { id: 'm0', t: 'Informática desde cero', icon: '🧱', desc: 'Para quien no ha abierto nunca una terminal.' },
  { id: 'm1', t: 'Fundamentos del SOC', icon: '🧭', desc: 'Qué hace un SOC y cómo piensa un atacante.' },
  { id: 'm2', t: 'Logs de Windows y Sysmon', icon: '🪟', desc: 'Dónde queda el rastro de un ataque.' },
  { id: 'm3', t: 'Redes mínimas', icon: '🌐', desc: 'Lo justo para leer tráfico y logs.' },
  { id: 'm4', t: 'SIEM con Splunk', icon: '🔎', desc: 'Buscar, correlacionar y alertar.' },
  { id: 'm5', t: 'Triage y phishing', icon: '🎣', desc: 'Decidir rápido y justificarlo.' },
  { id: 'm6', t: 'Informes y escalado', icon: '📝', desc: 'Comunicar como un profesional.' },
  { id: 'm7', t: 'Proyecto: escenario espejo', icon: '🪞', desc: 'Tu mejor pieza de portfolio.' },
  { id: 'm8', t: 'Rumbo a N2', icon: '🚀', desc: 'Detección, hunting, automatización y entrevistas.' },
  { id: 'm9', t: 'Cloud y AWS Security', icon: '☁️', desc: 'Siguiente especialización mejor pagada.' },
  { id: 'm10', t: 'Pentesting: método y base ofensiva', icon: '🗡️', desc: 'Enumerar, explotar y escalar, siempre en laboratorio.' },
  { id: 'm11', t: 'Pentesting web', icon: '🕸️', desc: 'Las vulnerabilidades web que más se encuentran.' },
  { id: 'm12', t: 'Active Directory y post-explotación', icon: '🏰', desc: 'Lo que más pesa en un pentest interno.' },
  { id: 'm13', t: 'GRC: gobierno y gestión de riesgos', icon: '⚖️', desc: 'Decidir qué proteger y cuánto.' },
  { id: 'm14', t: 'GRC: normativa, auditoría y cumplimiento', icon: '📑', desc: 'ISO 27001, ENS, RGPD, NIS2 y cómo se audita.' },
  { id: 'm15', t: 'AWS desde la base', icon: '🌤️', desc: 'Qué hay en AWS, para qué sirve y cuánto cuesta. Prepara Cloud Practitioner.' },
  { id: 'm17', t: 'Microsoft Sentinel y Defender', icon: '🪁', desc: 'La plataforma de Microsoft para el SOC. Prepara SC-200.' },
  { id: 'm16', t: 'Arquitectura en AWS', icon: '🏗️', desc: 'Elegir bien: seguro, disponible, rápido y barato. Prepara Solutions Architect.' }
];

const S = (id, mod, t, min, kind, why, res, doIt, check, predict, explain, cards = [], extra = {}) =>
  ({ id, mod, t, min, kind, why, res, do: doIt, check, predict, explain, cards, ...extra });

export const STEPS = [
...BASICS,
/* ---------- M1 ---------- */
S('s01', 'm1', 'Qué hace un SOC y qué hace cada nivel', 30, 'aprender',
  'Sin este mapa mental todo lo demás son piezas sueltas. Vas a poder explicar quién hace qué y cuándo se escala.',
  ['sans-cheat'], [
    'Lee la nota **Roles del SOC** de la biblioteca.',
    'Dibuja en papel el flujo: fuente de logs → SIEM → alerta → analista N1 → N2/N3 → cierre.',
    'Escribe qué decide un N1 y qué no.'],
  ['Puedo explicar N1, N2 y N3 sin mirar', 'Sé qué es un SIEM, un EDR, un ticket y un SLA'],
  'Antes de leer: ¿qué crees que hace un analista N1 en un día normal? ¿Y qué no hace?',
  'Explica con tus palabras, a alguien que no sabe nada, qué hace un SOC y cuándo escala un N1.',
  [['¿Qué hace un analista SOC N1?', 'Vigila alertas, hace el triaje inicial, decide falso/verdadero positivo y escala lo que no puede resolver.'],
   ['¿Qué es un SIEM?', 'Plataforma que recoge y correlaciona logs de muchas fuentes para generar alertas (p. ej. Splunk, Sentinel).'],
   ['¿Qué es un EDR?', 'Herramienta en el equipo final que registra procesos y actividad, detecta comportamiento sospechoso y permite aislar el host.'],
   ['¿Qué es un falso positivo?', 'Una alerta que ha saltado pero no es una amenaza real.']],
  { lib: ['roles-del-soc', 'glosario-soc'], tpl: '12-nota-de-estudio' }),

S('s02', 'm1', 'Cyber Kill Chain: las 7 fases', 30, 'aprender',
  'Te da un esquema para situar cualquier alerta: ¿en qué punto del ataque estamos?',
  ['lockheed-kc'], [
    'Lee la explicación de las 7 fases.',
    'Escribe un ejemplo de ataque de phishing recorriendo las 7 fases.',
    'Haz lo mismo con un ransomware, de memoria.'],
  ['Digo las 7 fases en orden sin mirar', 'Tengo un ejemplo por fase'],
  '¿Cuántas fases crees que son y en qué orden aparecería "el correo con el enlace"?',
  'Cuenta un ataque de phishing de principio a fin usando las 7 fases y di en cuál lo podrías haber parado.',
  [['Fases de la Cyber Kill Chain', '1 Reconocimiento, 2 Armamento, 3 Entrega, 4 Explotación, 5 Instalación, 6 Mando y control (C2), 7 Acciones sobre el objetivo.'],
   ['¿En qué fase está un correo de phishing llegando al buzón?', 'Entrega.'],
   ['¿Qué es el C2?', 'Canal por el que el atacante controla el equipo comprometido (mando y control).']],
  { lib: ['kill-chain-y-mitre'], tpl: '12-nota-de-estudio' }),

S('s03', 'm1', 'Pyramid of Pain, IOC y TTP', 25, 'aprender',
  'Entender por qué bloquear un hash es débil y detectar comportamiento es fuerte cambia cómo escribes detecciones.',
  ['pop'], [
    'Lee el artículo de la Pyramid of Pain.',
    'Apunta 2 ejemplos de IOC y 2 de TTP.',
    'Ordena de más fácil a más difícil de cambiar para el atacante: hash, IP, dominio, herramienta, TTP.'],
  ['Explico por qué un hash es trivial de cambiar', 'Distingo IOC de TTP con ejemplos'],
  '¿Qué crees que es más molesto para un atacante: que le bloqueen una IP o que detecten su forma de moverse?',
  'Explica por qué detectar TTPs es mejor que bloquear hashes.',
  [['¿Qué es un IOC?', 'Indicador de compromiso: dato concreto observable (hash, IP, dominio, URL).'],
   ['¿Qué es un TTP?', 'Táctica, técnica y procedimiento: cómo actúa el atacante.'],
   ['Pyramid of Pain, de la base a la cima', 'Hashes, IPs, dominios, artefactos de red/host, herramientas, TTPs.']],
  { tpl: '12-nota-de-estudio' }),

S('s04', 'm1', 'MITRE ATT&CK', 40, 'practicar',
  'Es el idioma común para describir ataques. Lo vas a ver en alertas, informes y entrevistas.',
  ['mitre', 'navigator'], [
    'Entra en attack.mitre.org y mira las tácticas.',
    'Busca T1566 (phishing), T1059 (intérpretes de comandos) y T1110 (fuerza bruta).',
    'Lee la táctica Initial Access y apunta 5 técnicas más.'],
  ['Sé qué es una táctica y qué es una técnica', 'Reconozco T1566, T1059 y T1110'],
  '¿Qué crees que es una "táctica" y qué una "técnica"? ¿Cuál es el objetivo y cuál el método?',
  'Escribe un ejemplo real: una técnica, a qué táctica pertenece y cómo se vería en un log.',
  [['T1566', 'Phishing (acceso inicial).'], ['T1059', 'Command and Scripting Interpreter (ejecución).'], ['T1110', 'Brute Force (acceso a credenciales).'],
   ['Táctica vs técnica en ATT&CK', 'La táctica es el objetivo (el porqué); la técnica es el método (el cómo).']],
  { lib: ['kill-chain-y-mitre'], tpl: '13-laboratorio-write-up' }),

/* ---------- M2 ---------- */
S('s05', 'm2', 'Event IDs de seguridad de Windows', 40, 'practicar',
  'La mayoría de alertas de endpoints Windows se resuelven leyendo estos eventos.',
  ['win-events'], [
    'Lee la nota **Windows Event IDs**.',
    'Abre el Visor de eventos de tu PC y localiza un 4624 real.',
    'Encuentra 5 eventos de Seguridad distintos y apunta qué significa cada uno.'],
  ['Digo de memoria 4624, 4625, 4688, 4672, 4720 y 1102', 'He localizado un 4624 real'],
  '¿Cuál de estos IDs crees que significa "fallo de inicio de sesión": 4624 o 4625?',
  'Explica qué sospecharías si ves 50 eventos 4625 seguidos y luego un 4624.',
  [['4624', 'Inicio de sesión correcto.'], ['4625', 'Inicio de sesión fallido.'], ['4688', 'Proceso creado (requiere auditoría activada).'],
   ['4672', 'Privilegios especiales asignados a un inicio de sesión.'], ['4720', 'Cuenta de usuario creada.'], ['1102', 'Registro de auditoría borrado.'],
   ['Muchos 4625 seguidos y luego un 4624', 'Posible fuerza bruta o password spraying que acabó acertando.']],
  { lib: ['windows-event-ids'], tpl: '13-laboratorio-write-up' }),

S('s06', 'm2', 'PowerShell para consultar logs', 30, 'practicar',
  'Poder sacar eventos desde la línea de comandos te acelera y es muy preguntado en entrevistas.',
  ['win-events'], [
    'Abre PowerShell y prueba: `Get-WinEvent -FilterHashtable @{LogName=\'Security\';Id=4624} -MaxEvents 5`.',
    'Cambia el ID, limita la búsqueda a las últimas 24 horas con `StartTime` y cuenta cuántos eventos hay de cada tipo.',
    'Guarda 3 comandos útiles en tu biblioteca personal.'],
  ['Saco eventos por ID desde PowerShell', 'Sé filtrar por rango de tiempo'],
  '¿Qué esperas que devuelva el comando con Id=4625 en tu PC si nunca has fallado un login?',
  'Explica qué hace cada parte de un Get-WinEvent con FilterHashtable.',
  [['Comando para listar 5 eventos 4624', "Get-WinEvent -FilterHashtable @{LogName='Security';Id=4624} -MaxEvents 5"]],
  { lib: ['comandos-de-triage'], tpl: '12-nota-de-estudio' }),

S('s07', 'm2', 'Sysmon: qué registra y por qué', 40, 'aprender',
  'Sysmon añade lo que Windows no registra bien: procesos con línea de comandos, red, ficheros y registro.',
  ['sysmon', 'sysmon-cfg'], [
    'Lee la página de Sysmon de Microsoft.',
    'Mira el evento 1 de la lección y señala qué programa se creó, quién lo lanzó, con qué línea de comandos y con qué hash.',
    'Escribe qué evento (1, 3, 7, 8, 11 o 13) mirarías para saber con qué IP habló ese programa, qué archivo dejó y si arrancará solo.',
    'Descarga la configuración de SwiftOnSecurity y busca qué hace con los eventos 1 y 3: qué guarda, qué descarta y por qué.'],
  ['Leo un evento 1 y digo proceso, padre, comando y hash', 'Sé qué registran los eventos Sysmon 1, 3, 11 y 13', 'Entiendo para qué sirve una configuración'],
  '¿Qué dato crees que es el más útil que Sysmon da y Windows por defecto no: la línea de comandos o el nombre de usuario?',
  'Explica a un compañero por qué instalarías Sysmon en un servidor.',
  [['Sysmon ID 1', 'Proceso creado (con línea de comandos y hash).'], ['Sysmon ID 3', 'Conexión de red.'], ['Sysmon ID 11', 'Fichero creado.'],
   ['Sysmon ID 13', 'Valor de registro modificado.'], ['Sysmon ID 8', 'CreateRemoteThread (posible inyección).']],
  { lib: ['windows-event-ids'], tpl: '12-nota-de-estudio' }),

S('s08', 'm2', 'Laboratorio: máquina Windows + Sysmon', 90, 'practicar',
  'Aquí fijas todo lo anterior generando tú los eventos. Es tu primer laboratorio propio.',
  ['virtualbox', 'win-eval', 'sysmon', 'sysmon-cfg'], [
    'Instala una VM de Windows en VirtualBox (NO uses tu PC principal) con la red en NAT, nunca en modo puente.',
    'Descarga e instala en ella Sysmon con la configuración de SwiftOnSecurity.',
    'Haz una conexión de red desde PowerShell con `Test-NetConnection www.example.com -Port 443` y localiza el Sysmon 3.',
    'Aísla la VM: cambia el adaptador a **Red interna**, quita las carpetas compartidas, comprueba que ya no llega a internet ni a tu router y haz una instantánea.',
    'Provoca un login fallido y abre un programa; localiza ambos eventos.',
    'Lanza un comando de PowerShell raro y localiza el Sysmon 1.'],
  ['Mi VM está en red interna y no llega ni a mi router ni a internet', 'He encontrado los 4 eventos que provoqué'],
  'Antes de provocarlos: ¿qué IDs esperas ver y en qué registro (Seguridad o Sysmon)?',
  'Describe qué hiciste, qué evento esperabas y qué viste. ¿Coincidió?',
  [['¿Por qué usar una VM para laboratorios?', 'Para aislar el riesgo: lo que rompes o ejecutas no afecta a tu equipo ni a tus datos.']],
  { tpl: '13-laboratorio-write-up' }),

S('s09', 'm2', 'Del evento a MITRE: tu primer write-up', 45, 'proyecto',
  'Documentar convierte lo hecho en conocimiento y en prueba para el portfolio.',
  ['mitre'], [
    'Elige uno de los eventos de tu laboratorio y mapéalo a una técnica de ATT&CK.',
    'Escribe un write-up con la plantilla: objetivo, qué esperabas, qué viste, qué aprendiste.',
    'No incluyas datos reales: solo tu laboratorio.'],
  ['Mi write-up se entiende sin conocerme', 'Incluye al menos una técnica MITRE justificada'],
  '¿Qué técnica de ATT&CK crees que describe mejor lo que provocaste?',
  'Revisa tu write-up: ¿qué duda tendría alguien que lo lee sin contexto?',
  [], { tpl: '13-laboratorio-write-up', portfolio: true }),

/* ---------- M3 ---------- */
S('s10', 'm3', 'Puertos, DNS, HTTP y TCP', 35, 'aprender',
  'No necesitas ser ingeniero de redes, pero sí reconocer qué es normal y qué no.',
  ['netacad'], [
    'Apunta 10 puertos comunes y su servicio.',
    'Explica el saludo de tres vías de TCP.',
    'Explica qué pasa entre escribir una URL y ver la página (DNS, TCP, HTTP).'],
  ['Sé los puertos 22, 25, 53, 80, 88, 135, 389, 443, 445, 3389', 'Explico DNS y TCP en pocas frases'],
  '¿Qué puerto crees que usa RDP y cuál SMB?',
  'Explica qué pasa desde que escribes una URL hasta que ves la web.',
  [['Puerto 22', 'SSH.'], ['Puerto 53', 'DNS.'], ['Puerto 80 / 443', 'HTTP / HTTPS.'], ['Puerto 445', 'SMB.'], ['Puerto 3389', 'RDP.'], ['Puerto 389', 'LDAP.'],
   ['TCP: saludo de tres vías', 'SYN, SYN-ACK, ACK.']],
  { lib: ['glosario-soc'], tpl: '12-nota-de-estudio' }),

S('s11', 'm3', 'Wireshark básico', 50, 'practicar',
  'Ver el tráfico con tus ojos hace que los logs de red dejen de ser abstractos.',
  ['wireshark'], [
    'Instala Wireshark y captura 2 minutos de tráfico navegando.',
    'Filtra por `ip.addr==TU_IP`, por `dns` y por `http`.',
    'Localiza la consulta DNS de una web que visitaste.'],
  ['Sé aplicar 3 filtros', 'Localizo una consulta DNS y su respuesta'],
  'Si abres una web, ¿qué crees que verás primero en la captura: DNS o la conexión TCP?',
  'Describe una captura tuya: qué filtraste y qué encontraste.',
  [['Filtro de Wireshark para DNS', 'dns'], ['Filtro de Wireshark por IP', 'ip.addr==1.2.3.4']],
  { tpl: '13-laboratorio-write-up' }),

S('s12', 'm3', 'Tu primer script: contar IPs únicas de un log', 40, 'practicar',
  'Automatizar lo repetitivo es lo que te separa de "mirar alertas". Hazlo primero tú, sin IA.',
  [], [
    'Crea un archivo de log de ejemplo con IPs repetidas (sintético, nada real).',
    'Escribe un script (bash, PowerShell o Python) que cuente las IPs únicas y las ordene por frecuencia.',
    'Solo después, pide a una IA que lo mejore y compara.'],
  ['Mi script funciona', 'Entiendo cada línea'],
  '¿Qué pasos crees que necesitas: leer, extraer la IP, contar, ordenar?',
  'Explica tu script línea por línea. ¿Qué cambiaría la IA y por qué?',
  [], { lib: ['comandos-de-triage'], tpl: '13-laboratorio-write-up', portfolio: true }),

/* ---------- M4 ---------- */
S('s13', 'm4', 'Instalar Splunk y primeros pasos', 60, 'practicar',
  'Splunk es el SIEM más pedido y su lenguaje (SPL) se aprende haciendo.',
  ['splunk-dl', 'splunk-courses'], [
    'Instala Splunk Enterprise en tu equipo y ábrelo en localhost:8000.',
    'Haz el curso gratuito "What is Splunk?".',
    'Sube un log de ejemplo y mira los campos detectados.'],
  ['Splunk abre en mi navegador', 'He cargado un log y veo sus campos'],
  '¿Qué campos crees que detectará Splunk automáticamente en un log de acceso web?',
  'Explica qué es un índice, un evento y un campo.',
  [['¿Qué es SPL?', 'Search Processing Language: el lenguaje de búsqueda de Splunk.']],
  { lib: ['spl-cheatsheet'], tpl: '12-nota-de-estudio' }),

S('s14', 'm4', 'SPL básico: buscar y resumir', 60, 'practicar',
  'Con search, table, stats, sort y where ya resuelves la mayoría de triages.',
  ['splunk-courses'], [
    'Curso "Intro to Splunk".',
    'Practica `search`, `table`, `stats count by`, `sort` y `where` sobre tus datos.',
    'Escribe 5 consultas y guárdalas en tu biblioteca.'],
  ['Escribo 5 consultas sin mirar', 'Sé qué hace `stats count by`'],
  '¿Qué devolverá `stats count by src_ip` si tu log tiene 3 IPs distintas?',
  'Explica una de tus consultas pipe a pipe.',
  [['SPL: contar eventos por IP', '... | stats count by src_ip'], ['SPL: ordenar de mayor a menor', '... | sort - count'], ['SPL: mostrar columnas', '... | table _time, src_ip, user']],
  { lib: ['spl-cheatsheet'], tpl: '09-documentar-deteccion' }),

S('s15', 'm4', 'SPL intermedio: rex, eval y timechart', 60, 'practicar',
  'Los logs reales vienen desordenados: extraer campos y ver tendencias es el día a día.',
  ['splunk-courses'], [
    'Curso "Using Fields".',
    'Usa `rex` para extraer un campo de un log sin estructura.',
    'Crea un campo con `eval` y un gráfico con `timechart`.'],
  ['Extraigo un campo con rex', 'Genero un timechart'],
  '¿Qué parte de este log extraerías con rex: "Failed password for root from 10.0.0.5"?',
  'Explica cuándo usarías rex frente a eval.',
  [['SPL: extraer con expresión regular', '... | rex field=_raw "from (?<ip>\\d+\\.\\d+\\.\\d+\\.\\d+)"'], ['SPL: gráfico por tiempo', '... | timechart count by user']],
  { lib: ['spl-cheatsheet'], tpl: '09-documentar-deteccion' }),

S('s16', 'm4', 'Encontrar tu propio ataque en Splunk', 60, 'practicar',
  'Cerrar el círculo: generas un evento y lo encuentras en el SIEM, igual que en el trabajo.',
  ['splunk-dl'], [
    'Monta un servidor web de pruebas (Apache en una VM de Linux de la imagen que usaste en «Tu laboratorio», o cualquier Linux sin escritorio) en la red interna de tu laboratorio.',
    'Atácalo tú, y solo a él: pide 50 rutas que no existan con el bucle de `curl` de la lección y descarga un archivo que hayas puesto. Apunta la hora de inicio y de fin.',
    'Sube su `access.log` a Splunk y encuentra la IP atacante, sus 404 y el archivo descargado.',
    'Guarda la consulta y documenta qué demuestra y qué no.',
    'Ampliación opcional: sube también el registro de Seguridad de tu VM de Windows y busca el 4625 que provocaste en el paso 8.'],
  ['Encuentro mi ataque web en Splunk y coincide con la hora que apunté', 'Mi consulta está documentada'],
  '¿Por qué campos empezarías para encontrar tu propio ataque en el log web: IP, código de respuesta, hora?',
  'Explica cómo llegaste a tu ataque y qué otra consulta lo habría encontrado.',
  [], { tpl: '09-documentar-deteccion', portfolio: true }),

S('s17', 'm4', 'Alertas y dashboards', 50, 'practicar',
  'Una detección es una búsqueda que se ejecuta sola y avisa.',
  ['splunk-dl'], [
    'Crea una alerta: más de 10 fallos de login (4625) en 5 minutos.',
    'Crea un dashboard con intentos fallidos por hora.',
    'Documenta la detección con la plantilla.'],
  ['Mi alerta salta cuando provoco 10 fallos', 'Dashboard guardado'],
  '¿Qué umbral pondrías para que no salte con un usuario que se equivoca de contraseña 2 veces?',
  'Explica qué falsos positivos podría generar tu alerta y cómo los reducirías.',
  [], { lib: ['spl-cheatsheet'], tpl: '09-documentar-deteccion', portfolio: true }),

S('s18', 'm4', 'Boss of the SOC v1: investigación guiada', 90, 'practicar',
  'Un caso real de investigación con preguntas: lo más parecido al trabajo.',
  ['botsv1', 'splunk-dl'], [
    'Descarga el dataset (versión pequeña) y cárgalo en Splunk.',
    'Contesta las 5 primeras preguntas documentando cada consulta.',
    'Mapea lo visto a técnicas de MITRE.'],
  ['Documenté la consulta de cada respuesta', 'Mapeé lo visto a MITRE'],
  'Antes de cada pregunta: ¿qué fuente de datos y qué campo usarías?',
  'Elige una pregunta y explica tu razonamiento paso a paso.',
  [], { tpl: '13-laboratorio-write-up', portfolio: true }),

/* ---------- M5 ---------- */
S('s19', 'm5', 'El método de triage', 40, 'aprender',
  'Un buen triage es repetible: contexto, investigación, veredicto y acción.',
  [], [
    'Lee la plantilla **01 Triage de alerta** y la nota **Guía de redacción**.',
    'Memoriza los 4 veredictos: falso positivo, verdadero positivo benigno, verdadero positivo malicioso e inconcluso.',
    'Practica rellenando la plantilla con una alerta inventada.'],
  ['Conozco los 4 veredictos', 'Justifico en 3 líneas'],
  'Una alerta de login desde otro país: ¿qué tres preguntas harías antes de decidir?',
  'Explica por qué "inconcluso, escalar" es un veredicto válido y no un fracaso.',
  [['Los 4 veredictos del triage', 'Falso positivo, verdadero positivo benigno, verdadero positivo malicioso e inconcluso (se escala).'],
   ['¿Cuándo escalar?', 'Cuando no puedes decidir con lo que tienes, o es malicioso y requiere contención o más análisis.']],
  { lib: ['guia-de-redaccion'], tpl: '01-triage-de-alerta' }),

S('s20', 'm5', 'Anatomía de un phishing', 45, 'aprender',
  'Es la alerta más común: aprender a leerla bien ahorra mucho tiempo.',
  ['mxtoolbox', 'vt', 'urlscan'], [
    'Lee la nota **Checklist phishing**.',
    'Abre las cabeceras de un correo de ejemplo público y apunta la IP que lo entregó, el From, el Return-Path y el Reply-To.',
    'En ese correo, busca Authentication-Results y explica qué dice cada resultado de SPF, DKIM y DMARC.',
    'Comprueba un enlace sin abrirlo: compara el texto visible con su `href`, separa el dominio real y búscalo en urlscan.io o VirusTotal.'],
  ['Sé revisar remitente, enlaces, adjuntos y cabeceras', 'Explico SPF, DKIM y DMARC con un correo delante', 'Digo a qué dominio lleva un enlace sin abrirlo'],
  '¿Qué señal te haría sospechar más: un remitente con dominio parecido o el tono urgente?',
  'Enumera 5 señales de phishing y cómo comprobarías cada una.',
  [['SPF', 'Indica qué servidores pueden enviar correo en nombre de un dominio.'], ['DKIM', 'Firma criptográfica que demuestra que el mensaje no se modificó.'],
   ['DMARC', 'Política que dice qué hacer si SPF/DKIM fallan.']],
  { lib: ['checklist-phishing'], tpl: '05-analisis-de-phishing' }),

S('s21', 'm5', 'Analiza 3 phishing y decide', 60, 'practicar',
  'Practicar la decisión es lo que se entrena: justificarla en pocas líneas.',
  ['vt', 'abuseipdb', 'urlscan'], [
    'Busca 3 ejemplos de phishing públicos (nada de correos reales de nadie).',
    'Analiza cada uno con la plantilla y decide: falso positivo, verdadero positivo o escalar.',
    'Consulta los indicadores en VirusTotal y AbuseIPDB (solo muestras públicas).'],
  ['3 análisis completos con veredicto justificado'],
  'Antes de analizar el primero: ¿qué indicio te haría decir "verdadero positivo" de inmediato?',
  'Elige un análisis y defiéndelo como si te lo cuestionara tu N2.',
  [], { tpl: '05-analisis-de-phishing', portfolio: true }),

S('s22', 'm5', 'Falsos positivos y ajuste de reglas', 40, 'aprender',
  'Reducir ruido es una de las mejores aportaciones de un analista.',
  [], [
    'Lee la plantilla **09 Documentar detección**.',
    'Piensa en una alerta ruidosa y propón un ajuste (excepción, umbral, contexto).',
    'Escribe el riesgo de cada ajuste: qué podrías dejar de ver.'],
  ['Propongo un ajuste con su riesgo'],
  '¿Qué ocurre si subes demasiado el umbral de una alerta de fuerza bruta?',
  'Explica el equilibrio entre menos ruido y menos cobertura.',
  [['Riesgo de afinar una regla', 'Dejar de detectar un ataque real: cada excepción debe justificarse y revisarse.']],
  { tpl: '09-documentar-deteccion' }),

/* ---------- M6 ---------- */
S('s23', 'm6', 'Informe de incidente en 5 minutos', 50, 'practicar',
  'Lo que no está bien escrito no existe. Un informe claro vale tanto como encontrar el ataque.',
  [], [
    'Lee la plantilla del informe y la guía de redacción.',
    'Completa 3 informes de incidentes ficticios en 5 minutos cada uno.',
    'Pide a otra persona (o IA) que identifique lo que no se entiende.'],
  ['Cada informe responde: qué pasó, impacto, qué hice, qué falta'],
  '¿Qué 4 cosas debe responder cualquier informe de incidente?',
  'Reescribe un párrafo confuso de tu informe de forma que lo entienda un directivo.',
  [['Contenido mínimo de un informe', 'Qué pasó, cuándo, qué activos afecta, impacto, acciones realizadas y siguientes pasos.']],
  { lib: ['guia-de-redaccion', 'plantilla-informe-de-incidente'], tpl: '02-informe-de-incidente', portfolio: true }),

S('s24', 'm6', 'Escalar a N2 con SBAR', 30, 'aprender',
  'Un buen escalado ahorra tiempo a todos y demuestra criterio.',
  [], [
    'Lee la plantilla **03 Escalado a N2**.',
    'Escribe 2 escalados con formato SBAR (situación, contexto, evaluación, recomendación).'],
  ['Mis escalados se entienden en 30 segundos'],
  '¿Qué información echaría de menos un N2 si solo le dices "tengo una alerta rara"?',
  'Explica por qué un escalado debe incluir tu recomendación.',
  [['SBAR', 'Situación, contexto (Background), evaluación (Assessment) y recomendación.']],
  { tpl: '03-escalado-a-n2' }),

S('s25', 'm6', 'Traspaso de turno y diario de trabajo', 25, 'aprender',
  'En SOC se trabaja por turnos: el traspaso evita que algo se pierda.',
  [], [
    'Lee las plantillas **04 Traspaso de turno** y **07 Diario de trabajo SOC**.',
    'Simula un traspaso con 3 alertas abiertas y una cerrada.'],
  ['Mi traspaso permite continuar sin preguntarme nada'],
  '¿Qué dato crees que más se olvida al pasar el turno?',
  'Escribe el traspaso de un turno ficticio y revisa que se entienda solo.',
  [], { tpl: '04-traspaso-de-turno' }),

/* ---------- M7 ---------- */
S('s26', 'm7', 'Escenario espejo 1: diseña tu entorno', 90, 'proyecto',
  'Una empresa pequeña simulada, con sus fallos, es el proyecto que más destaca: no se puede copiar de un tutorial.',
  ['virtualbox', 'win-eval', 'sysmon'], [
    'Monta un entorno de laboratorio AISLADO: al menos una VM Windows con Sysmon y tu Splunk recibiendo sus logs.',
    'Si puedes, añade un Active Directory pequeño con usuarios y algún permiso mal puesto.',
    'Dibuja el diagrama y anota qué fuentes de logs hay.'],
  ['Mi entorno está aislado y envía logs a Splunk', 'Tengo un diagrama'],
  '¿Qué fuentes de logs necesitas para poder ver un login, un proceso nuevo y una conexión de red?',
  'Explica tu diseño: qué ves y qué no ves.',
  [], { tpl: '13-laboratorio-write-up', portfolio: true }),

S('s27', 'm7', 'Escenario espejo 2: escribe tus detecciones', 90, 'proyecto',
  'Tú decides qué es sospechoso en tu entorno. Eso es lo que hace un detection engineer.',
  ['sigma', 'mitre'], [
    'Escribe 5 detecciones (Splunk o Sigma) ligadas a técnicas de ATT&CK.',
    'Documenta cada una: qué detecta, falsos positivos esperados y fuente de datos.'],
  ['5 detecciones documentadas con técnica MITRE'],
  '¿Qué 5 comportamientos pondrías a vigilar primero en tu entorno y por qué?',
  'Explica por qué elegiste esas 5 y cuál te preocupa que dé falsos positivos.',
  [], { tpl: '09-documentar-deteccion', portfolio: true }),

S('s28', 'm7', 'Escenario espejo 3: ataca tu propio entorno', 90, 'proyecto',
  'Comprobar qué detectas y qué no es lo que convierte un laboratorio en experiencia.',
  ['atomic', 'mitre'], [
    'SOLO en tu laboratorio aislado y con tus propias máquinas.',
    'Ejecuta pruebas de técnicas conocidas (por ejemplo con Atomic Red Team).',
    'Anota qué alertas saltaron y cuáles no.'],
  ['Todo se hizo en mi laboratorio aislado', 'Tengo una tabla: técnica / ¿detectada? / evidencia'],
  'Antes de atacar: ¿cuáles de tus 5 detecciones crees que saltarán?',
  'Compara tus predicciones con el resultado. ¿Qué te sorprendió?',
  [], { tpl: '13-laboratorio-write-up', portfolio: true }),

S('s29', 'm7', 'Escenario espejo 4: evade, mejora y publica', 90, 'proyecto',
  'Intentar saltarte tus propias reglas y explicar por qué una pilló y otra no es lo que defiende tu criterio en entrevista.',
  [], [
    'Repite el ataque intentando que no salte ninguna detección.',
    'Mejora tus reglas para cubrir lo que se escapó.',
    'Escribe el informe final y márcalo como público para tu portfolio (sin datos sensibles).'],
  ['Explico por qué una regla funcionó y otra no', 'Informe final publicado en mi portfolio'],
  '¿Qué cambio mínimo crees que haría que tu mejor regla dejara de saltar?',
  'Defiende tu proyecto como en una entrevista, en 2 minutos.',
  [], { tpl: '13-laboratorio-write-up', portfolio: true }),

/* ---------- M8 ---------- */
S('s30', 'm8', 'Python para SOC', 90, 'practicar',
  'Automatizar enriquecimiento y parseo es lo que separa a un N1 de un N2.',
  ['vt', 'abuseipdb'], [
    'Escribe un script que lea un log, extraiga IPs y las cuente. Mete a propósito una línea con otro formato: debe terminar y decir cuántas líneas ha descartado.',
    'Amplíalo para consultar una API de reputación con tu propia clave (sin subirla a ningún repositorio).',
    'Si usas IA, pide revisión y entiende cada cambio.'],
  ['Mi script funciona con datos de ejemplo y no se para con una línea rara', 'Mi clave no está en el código'],
  '¿Qué crees que falla primero si el log tiene líneas con formato distinto?',
  'Explica un fallo de tu script y cómo lo arreglaste.',
  [], { tpl: '13-laboratorio-write-up', portfolio: true }),

S('s31', 'm8', 'Detection engineering con Sigma', 60, 'practicar',
  'Sigma te permite escribir una vez y convertir a varios SIEM.',
  ['sigma'], [
    'Lee 3 reglas de SigmaHQ y explica qué detectan.',
    'Escribe una regla propia y conviértela a SPL a mano.',
    'Mide su cobertura en el Navigator.'],
  ['Escribí una regla Sigma válida', 'La traduje a SPL'],
  '¿Qué campos pondrías en una regla que detecte un PowerShell con parámetro codificado?',
  'Explica qué ventaja tiene un formato común frente a una regla propia de cada SIEM.',
  [['¿Qué es Sigma?', 'Formato abierto para describir reglas de detección independiente de la plataforma de SIEM.']],
  { tpl: '09-documentar-deteccion', portfolio: true }),

S('s32', 'm8', 'Threat hunting básico', 60, 'practicar',
  'Cazar es buscar sin que haya saltado ninguna alarma: el trabajo de más valor.',
  ['mitre', 'splunk-dl'], [
    'Elige una técnica de ATT&CK y formula una hipótesis.',
    'Escribe la búsqueda en tu laboratorio y revisa los resultados.',
    'Documenta: hipótesis, datos, resultado y qué detección crearías.'],
  ['Tengo hipótesis, búsqueda y conclusión'],
  '¿Qué esperas encontrar si tu hipótesis es correcta? ¿Y si no lo es?',
  'Explica la diferencia entre responder a una alerta y cazar.',
  [['Threat hunting', 'Búsqueda proactiva de actividad maliciosa a partir de una hipótesis, sin que haya saltado ninguna alerta.']],
  { tpl: '13-laboratorio-write-up', portfolio: true }),

S('s33', 'm8', 'Entrevista y currículum', 60, 'practicar',
  'Las entrevistas técnicas piden pensar en voz alta con logs delante.',
  [], [
    'Revisa la sección **Ofertas** de esta app y apunta qué se repite.',
    'Adapta tu CV al título exacto del puesto con las palabras de la oferta (sin mentir).',
    'Practica en el **Coach**: escenario "acceso a las 3 de la mañana".'],
  ['Mi CV usa las palabras de la oferta', 'Contesto un escenario en voz alta con método'],
  'Alguien entra en la cuenta del director a las 3 de la mañana desde otro país: ¿qué pasos das antes de cambiar la contraseña?',
  'Resume tu método de investigación en 5 pasos.',
  [], { tpl: '15-candidatura-a-oferta' }),

/* ---------- M9 ---------- */
S('s34', 'm15', 'AWS: fundamentos y cuenta segura', 90, 'aprender',
  'Cloud security es una de las especializaciones mejor pagadas. Empieza sin gastar y sin sustos.',
  ['aws-sb', 'aws-free', 'aws-iam'], [
    'Crea una cuenta de AWS y activa MFA en el usuario raíz.',
    'Configura una alerta de presupuesto antes de crear ningún recurso.',
    'Haz un curso gratuito de fundamentos en Skill Builder.'],
  ['MFA activado', 'Alerta de presupuesto creada'],
  '¿Por qué no deberías usar el usuario raíz en el día a día?',
  'Explica el modelo de responsabilidad compartida con un ejemplo.',
  [['Responsabilidad compartida en AWS', 'AWS protege la infraestructura de la nube; tú proteges lo que pones en ella (datos, accesos, configuración).'],
   ['¿Qué es el usuario raíz?', 'La cuenta original con permisos totales: se protege con MFA y no se usa a diario.']],
  { tpl: '12-nota-de-estudio' }),

S('s35', 'm15', 'IAM y privilegio mínimo', 75, 'practicar',
  'La mayoría de incidentes cloud nacen de permisos de más.',
  ['aws-iam', 'flaws'], [
    'Lee las buenas prácticas de IAM.',
    'Crea un usuario con una política de solo lectura de un bucket y comprueba que no puede más.',
    'Coge una política demasiado amplia (por ejemplo, `s3:*` sobre todos los recursos), recórtala a lo que pide una tarea concreta y anota qué has quitado y por qué.',
    'Pasa la versión recortada por el simulador de políticas de IAM: leer ese bucket debe salir permitido; subir, borrar y leer otro bucket, denegado.',
    'Ampliación opcional: el nivel 1 de flaws.cloud, que va de buckets mal configurados.'],
  ['Mi usuario no puede hacer nada más que lo permitido', 'He recortado una política y he probado lo que debe fallar'],
  '¿Qué ocurrirá si le das al usuario "AdministratorAccess" por comodidad?',
  'Explica qué es el privilegio mínimo con un ejemplo de tu laboratorio.',
  [['Privilegio mínimo', 'Dar solo los permisos imprescindibles para la tarea, durante el tiempo necesario.']],
  { tpl: '13-laboratorio-write-up', portfolio: true }),

S('s36', 'm15', 'CloudTrail y GuardDuty', 75, 'practicar',
  'CloudTrail es el "log de seguridad" de AWS: aprender a leerlo es el equivalente a los Event IDs.',
  ['aws-ct', 'aws-gd'], [
    'Crea y borra un recurso sin coste, como un bucket vacío. El historial de eventos de CloudTrail ya viene activado.',
    'Encuentra tus dos acciones en el historial y apunta quién, qué, cuándo, desde qué IP y sobre qué recurso.',
    'Mira el precio y la prueba gratuita de GuardDuty, actívalo en una región y genera los hallazgos de ejemplo (Settings > Generate sample findings).',
    'Abre 3 hallazgos [SAMPLE] y escribe de cada uno el recurso afectado, la gravedad y qué mirarías primero en CloudTrail.',
    'Desactiva GuardDuty al terminar para que no te cobre después de la prueba.'],
  ['Encuentro mi acción en CloudTrail', 'Leo un hallazgo de GuardDuty y digo recurso, gravedad y primer paso', 'GuardDuty queda desactivado'],
  '¿Qué campo de un evento de CloudTrail te dice quién hizo la acción?',
  'Explica un evento de CloudTrail como si fuera un 4624 de Windows.',
  [['CloudTrail', 'Servicio que registra las llamadas a la API de AWS (quién, qué, cuándo, desde dónde).']],
  { tpl: '13-laboratorio-write-up', portfolio: true }),

S('s37', 'm15', 'Plan de certificaciones AWS', 30, 'aprender',
  'Elegir bien y en orden evita gastar dinero y tiempo.',
  ['aws-sb'], [
    'Revisa el orden: Cloud Practitioner, Solutions Architect Associate y Security Specialty.',
    'Fija una fecha objetivo en tu calendario y planifica los simulacros. Una certificación a la vez, y no reserves ni pagues el examen hasta superar el 80 % en dos simulacros seguidos.',
    'Comprueba precios y requisitos en la web oficial.'],
  ['Tengo orden, fecha objetivo y simulacros planificados'],
  '¿Qué certificación tiene más sentido primero si hoy no sabes nada de AWS?',
  'Explica por qué conviene fijar una fecha objetivo y no pagar el examen hasta cumplir la regla del 80 %.',
  [], { tpl: '16-examen-y-simulacros' })
];

export const stepById = Object.fromEntries(STEPS.map(s => [s.id, s]));
export const modById = Object.fromEntries(MODULES.map(m => [m.id, m]));
export const stepsOf = id => STEPS.filter(s => s.mod === id);
