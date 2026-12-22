/* La guía: dónde aprender cada bloque a fondo y qué certificación toca en cada momento.
   CiberRuta no intenta enseñarlo todo: te dice qué estudiar, en qué orden y dónde está el mejor material.
   Enlaces comprobados el 2026-12-22 (responden). No se indican precios: cambian y la web oficial manda.
   coste: 'gratis' | 'parcial' (tiene parte gratuita) | 'pago'. idioma: 'es' | 'en'. */
const G = (t, url, kind, cost, lang, why) => ({ t, url, kind, cost, lang, why });

export const MODULE_GUIDE = {
  m1: [
    G('TryHackMe', 'https://tryhackme.com/', 'laboratorio', 'parcial', 'en', 'Sus rutas Pre Security y SOC Level 1 son la forma más guiada de empezar desde cero.'),
    G('LetsDefend: ruta de analista SOC', 'https://app.letsdefend.io/path/soc-analyst-learning-path', 'laboratorio', 'parcial', 'en', 'Simula el puesto: recibes alertas y las investigas como en un SOC.'),
    G('Cisco NetAcad: Introduction to Cybersecurity', 'https://www.netacad.com/courses/introduction-to-cybersecurity', 'curso', 'gratis', 'en', 'Curso corto y gratuito para tener el mapa general.'),
    G('Professor Messer', 'https://www.professormesser.com/', 'curso', 'gratis', 'en', 'Vídeos gratuitos que cubren el temario de Security+; la base teórica más usada.'),
    G('Google Cybersecurity Certificate', 'https://www.coursera.org/professional-certificates/google-cybersecurity', 'curso', 'pago', 'en', 'Programa completo para quien parte de cero y quiere estructura; se puede ver como oyente.'),
    G('roadmap.sh: Cyber Security', 'https://roadmap.sh/cyber-security', 'lectura', 'gratis', 'en', 'Mapa visual de todo lo que existe, para situarte.')
  ],
  m2: [
    G('Enciclopedia de eventos de Windows', 'https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/', 'docs', 'gratis', 'en', 'Qué significa cada Event ID, campo a campo. Para tenerla siempre abierta.'),
    G('13Cubed', 'https://www.youtube.com/@13Cubed', 'canal', 'gratis', 'en', 'Los mejores vídeos de forense de Windows: artefactos, memoria y líneas de tiempo.'),
    G('Blue Team Labs Online', 'https://blueteamlabs.online/', 'laboratorio', 'parcial', 'en', 'Investigaciones con logs y evidencias reales para resolver.'),
    G('OverTheWire: Bandit', 'https://overthewire.org/wargames/bandit/', 'práctica', 'gratis', 'en', 'Aprendes la terminal de Linux jugando, nivel a nivel.'),
    G('Linux Journey', 'https://linuxjourney.com/', 'curso', 'gratis', 'en', 'Linux desde cero, explicado con calma.')
  ],
  m3: [
    G('Cisco NetAcad: Networking Basics', 'https://www.netacad.com/courses/networking-basics', 'curso', 'gratis', 'en', 'La base de redes, con ejercicios.'),
    G('Malware-Traffic-Analysis.net', 'https://www.malware-traffic-analysis.net/', 'práctica', 'gratis', 'en', 'Capturas reales de infecciones con ejercicios y soluciones: así se aprende Wireshark.'),
    G('Capturas de ejemplo de Wireshark', 'https://wiki.wireshark.org/SampleCaptures', 'práctica', 'gratis', 'en', 'Tráfico de cada protocolo para abrirlo y mirarlo.'),
    G('Practical Packet Analysis (libro)', 'https://nostarch.com/packetanalysis3', 'lectura', 'pago', 'en', 'El libro de referencia para leer tráfico con criterio.')
  ],
  m4: [
    G('Formación gratuita de Splunk', 'https://www.splunk.com/en_us/training/free-courses/overview.html', 'curso', 'gratis', 'en', 'Cursos oficiales gratuitos; cubren lo que pide la certificación Power User.'),
    G('Boss of the SOC', 'https://github.com/splunk/botsv1', 'laboratorio', 'gratis', 'en', 'Un incidente completo para investigar en tu propio Splunk.'),
    G('Must Learn KQL', 'https://github.com/rod-trent/MustLearnKQL', 'curso', 'gratis', 'en', 'KQL desde cero, por si tu empresa usa Sentinel o Defender.'),
    G('Microsoft Learn: SC-200', 'https://learn.microsoft.com/credentials/certifications/security-operations-analyst/', 'curso', 'gratis', 'en', 'Ruta oficial gratuita de Sentinel y Defender.'),
    G('KC7', 'https://www.kc7cyber.com/', 'práctica', 'gratis', 'en', 'Juego de investigación con consultas KQL sobre intrusiones simuladas.'),
    G('Formación gratuita de Elastic', 'https://www.elastic.co/training/free', 'curso', 'gratis', 'en', 'Por si te toca Elastic como SIEM.')
  ],
  m5: [
    G('CyberDefenders', 'https://cyberdefenders.org/blue-team-training/', 'laboratorio', 'parcial', 'en', 'Casos de blue team por dificultad: phishing, malware, red y memoria.'),
    G('LetsDefend', 'https://app.letsdefend.io/path/soc-analyst-learning-path', 'laboratorio', 'parcial', 'en', 'Cola de alertas para practicar el triage con tiempo.'),
    G('PhishTool', 'https://www.phishtool.com/', 'práctica', 'parcial', 'en', 'Analiza cabeceras y contenido de un correo sospechoso de forma ordenada.'),
    G('ANY.RUN', 'https://any.run/', 'práctica', 'parcial', 'en', 'Sandbox interactivo para ver qué hace un adjunto o un enlace.'),
    G('The DFIR Report', 'https://thedfirreport.com/', 'lectura', 'gratis', 'en', 'Intrusiones reales contadas paso a paso: lee una a la semana.')
  ],
  m6: [
    G('NIST SP 800-61 (respuesta a incidentes)', 'https://csrc.nist.gov/pubs/sp/800/61/r3/final', 'docs', 'gratis', 'en', 'La guía que casi todas las empresas toman como base.'),
    G('INCIBE-CERT', 'https://www.incibe.es/incibe-cert', 'docs', 'gratis', 'es', 'Guías y avisos en español; referencia para notificar en España.'),
    G('The DFIR Report', 'https://thedfirreport.com/', 'lectura', 'gratis', 'en', 'Buenos ejemplos de cómo se redacta una investigación.')
  ],
  m7: [
    G('Splunk Attack Range', 'https://github.com/splunk/attack_range', 'laboratorio', 'gratis', 'en', 'Monta un entorno con ataques simulados y sus logs.'),
    G('Atomic Red Team', 'https://github.com/redcanaryco/atomic-red-team', 'práctica', 'gratis', 'en', 'Pruebas pequeñas por técnica ATT&CK para comprobar tus detecciones.'),
    G('GOAD', 'https://github.com/Orange-Cyberdefense/GOAD', 'laboratorio', 'gratis', 'en', 'Un Active Directory vulnerable completo para atacar y defender.')
  ],
  m8: [
    G('Antisyphon Training', 'https://www.antisyphontraining.com/', 'curso', 'parcial', 'en', 'Cursos de SOC y detección de profesionales en activo, varios de pago voluntario.'),
    G('TCM Security Academy', 'https://academy.tcm-sec.com/', 'curso', 'pago', 'en', 'Cursos prácticos y asequibles: SOC, Python, forense y pentesting.'),
    G('Automate the Boring Stuff with Python', 'https://automatetheboringstuff.com/', 'curso', 'gratis', 'en', 'Python útil desde el primer día; se lee gratis en la web.'),
    G('XINTRA', 'https://xintra.org/', 'laboratorio', 'pago', 'en', 'Laboratorios de intrusiones avanzadas para pasar de N1 a N2.'),
    G('SANS', 'https://www.sans.org/', 'curso', 'pago', 'en', 'La formación más reconocida y la más cara: pídela a tu empresa.'),
    G('Security Certification Roadmap', 'https://pauljerimy.com/security-certification-roadmap/', 'lectura', 'gratis', 'en', 'Todas las certificaciones ordenadas por área y nivel.')
  ],
  m9: [
    G('AWS Skill Builder', 'https://skillbuilder.aws/', 'curso', 'parcial', 'en', 'Formación oficial; los cursos base de cada certificación son gratuitos.'),
    G('Cursos de Adrian Cantrill', 'https://learn.cantrill.io/', 'curso', 'pago', 'en', 'Los más completos para entender AWS de verdad, no solo aprobar.'),
    G('flaws.cloud', 'http://flaws.cloud', 'práctica', 'gratis', 'en', 'Errores típicos de AWS para explotar paso a paso.'),
    G('flaws2.cloud', 'http://flaws2.cloud/', 'práctica', 'gratis', 'en', 'La continuación, con camino de atacante y de defensor.'),
    G('Pilar de seguridad de Well-Architected', 'https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html', 'docs', 'gratis', 'en', 'Cómo dice AWS que hay que diseñar la seguridad.')
  ],
  m15: [
    G('AWS Skill Builder', 'https://skillbuilder.aws/', 'curso', 'parcial', 'en', 'El curso base oficial de Cloud Practitioner está aquí y es gratuito.'),
    G('Documentación de AWS', 'https://docs.aws.amazon.com/', 'docs', 'gratis', 'es', 'La fuente que manda. Acostúmbrate a buscar aquí antes que en un blog.')
  ],
  m17: [
    G('Microsoft Learn: SC-200', 'https://learn.microsoft.com/credentials/certifications/security-operations-analyst/', 'curso', 'gratis', 'es', 'La formación oficial, gratuita y con evaluación de práctica.'),
    G('KC7', 'https://kc7cyber.com/', 'práctica', 'gratis', 'en', 'Investigaciones completas con KQL, sin licencia ni instalación.'),
    G('Azure Data Explorer gratuito', 'https://dataexplorer.azure.com/freecluster', 'práctica', 'gratis', 'en', 'Un clúster propio para cargar tus datos y practicar KQL.'),
    G('Graph Explorer', 'https://developer.microsoft.com/graph/graph-explorer', 'práctica', 'gratis', 'en', 'Prueba llamadas a Microsoft Graph con datos de ejemplo.')
  ],
  m16: [
    G('Cursos de Adrian Cantrill', 'https://learn.cantrill.io/', 'curso', 'pago', 'en', 'Los más completos para entender la arquitectura, no solo aprobar.'),
    G('Centro de arquitectura de AWS', 'https://aws.amazon.com/architecture/', 'lectura', 'gratis', 'en', 'Diagramas y patrones oficiales: intenta dibujarlos de memoria.'),
    G('AWS Well-Architected', 'https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html', 'docs', 'gratis', 'en', 'Los criterios con los que se juzga un diseño en el examen y en el trabajo.')
  ],
  m10: [
    G('Hack The Box Academy', 'https://academy.hackthebox.com/', 'curso', 'parcial', 'en', 'El temario más ordenado para pentesting, con laboratorio en cada módulo.'),
    G('TryHackMe', 'https://tryhackme.com/', 'laboratorio', 'parcial', 'en', 'La ruta Jr Penetration Tester va de cero a tu primera máquina.'),
    G('DockerLabs', 'https://dockerlabs.es/', 'laboratorio', 'gratis', 'es', 'Máquinas vulnerables en Docker, en español y sin coste.'),
    G('S4vitar', 'https://www.youtube.com/@s4vitar', 'canal', 'gratis', 'es', 'Resolución de máquinas explicada en español.'),
    G('Hack4u', 'https://hack4u.io/', 'curso', 'pago', 'es', 'Academia en español con cursos de introducción al hacking y Linux.'),
    G('IppSec', 'https://ippsec.rocks/', 'canal', 'gratis', 'en', 'Buscador de sus vídeos por técnica: encuentra cómo se explota cada cosa.'),
    G('Hack The Box', 'https://www.hackthebox.com/', 'laboratorio', 'parcial', 'en', 'Máquinas para practicar cuando ya tienes método.')
  ],
  m11: [
    G('PortSwigger Web Security Academy', 'https://portswigger.net/web-security', 'curso', 'gratis', 'en', 'El mejor material de seguridad web que existe, con laboratorios, y es gratuito.'),
    G('OWASP Juice Shop', 'https://owasp.org/www-project-juice-shop/', 'laboratorio', 'gratis', 'en', 'Aplicación vulnerable completa para montar en local.'),
    G('Hacker101', 'https://www.hacker101.com/', 'curso', 'gratis', 'en', 'Vídeos y retos pensados para bug bounty.'),
    G('OWASP Web Security Testing Guide', 'https://owasp.org/www-project-web-security-testing-guide/', 'docs', 'gratis', 'en', 'La metodología que usan las auditorías web.')
  ],
  m12: [
    G('GOAD', 'https://github.com/Orange-Cyberdefense/GOAD', 'laboratorio', 'gratis', 'en', 'El laboratorio de Active Directory más completo para practicar.'),
    G('The Hacker Recipes', 'https://www.thehacker.recipes/', 'docs', 'gratis', 'en', 'Cada ataque de AD explicado con sus comandos.'),
    G('ired.team', 'https://www.ired.team/', 'docs', 'gratis', 'en', 'Notas de red team con el detalle técnico de cada técnica.'),
    G('adsecurity.org', 'https://adsecurity.org/', 'lectura', 'gratis', 'en', 'Los artículos de referencia sobre seguridad de Active Directory.'),
    G('TCM Security Academy', 'https://academy.tcm-sec.com/', 'curso', 'pago', 'en', 'Su curso de pentesting práctico prepara la PNPT, muy centrada en AD.'),
    G('Altered Security', 'https://www.alteredsecurity.com/', 'curso', 'pago', 'en', 'Cursos y certificaciones específicas de ataque a Active Directory.')
  ],
  m13: [
    G('INCIBE', 'https://www.incibe.es/', 'docs', 'gratis', 'es', 'Guías prácticas en español para empresas.'),
    G('NIST SP 800-30 (evaluación de riesgos)', 'https://csrc.nist.gov/pubs/sp/800/30/r1/final', 'docs', 'gratis', 'en', 'Método de análisis de riesgos gratuito y muy citado.'),
    G('CIS Controls', 'https://www.cisecurity.org/controls', 'docs', 'gratis', 'en', 'Controles priorizados: por dónde empezar a proteger.'),
    G('FAIR Institute', 'https://www.fairinstitute.org/', 'lectura', 'gratis', 'en', 'Para medir el riesgo en dinero y no en colores.'),
    G('Simply Cyber', 'https://www.youtube.com/@SimplyCyber', 'canal', 'gratis', 'en', 'Canal muy orientado a GRC y a cómo entrar en el sector.')
  ],
  m14: [
    G('27001Academy (Advisera)', 'https://advisera.com/27001academy/', 'curso', 'parcial', 'en', 'Explicaciones claras de ISO 27001 con plantillas y cursos introductorios gratuitos.'),
    G('Esquema Nacional de Seguridad', 'https://ens.ccn.cni.es/es/', 'docs', 'gratis', 'es', 'Portal oficial del ENS: norma, guías y certificación.'),
    G('AEPD', 'https://www.aepd.es/', 'docs', 'gratis', 'es', 'Guías de RGPD, evaluaciones de impacto y brechas.'),
    G('NIS2 (texto oficial)', 'https://eur-lex.europa.eu/eli/dir/2022/2555/oj', 'docs', 'gratis', 'es', 'La directiva tal como se publicó.'),
    G('DORA (texto oficial)', 'https://eur-lex.europa.eu/eli/reg/2022/2554/oj', 'docs', 'gratis', 'es', 'El reglamento del sector financiero.'),
    G('NIST Cybersecurity Framework', 'https://www.nist.gov/cyberframework', 'docs', 'gratis', 'en', 'El marco más usado para evaluar madurez.')
  ]
};

/* Hoja de ruta de certificaciones por camino, en orden.
   `cert` enlaza con el módulo de preparación de la app cuando existe. `after` = módulos que conviene llevar
   avanzados antes de prepararla; `pct` = fracción de sus sesiones. Formato y precio: siempre en la web oficial. */
const C = (name, vendor, url, after, pct, why, how, cert = null) => ({ name, vendor, url, after, pct, why, how, cert });
const METHOD = 'Haz el diagnóstico en Certificaciones, practica tu dominio más flojo cada día y reserva el examen cuando el simulacro te dé como «Listo».';

const SECPLUS = C('CompTIA Security+', 'CompTIA', 'https://www.comptia.org/', ['m1', 'm3', 'm4'], .6,
  'La base que más piden las ofertas de entrada. Demuestra que conoces el vocabulario y los conceptos.',
  ['Mira los vídeos gratuitos de Professor Messer siguiendo los objetivos oficiales.', 'Apunta cada dominio con tus palabras y pásalo a tarjetas de repaso.', METHOD], 'comptia-security-plus');
const BTL1 = C('Blue Team Level 1', 'Security Blue Team', 'https://www.securityblue.team/certifications/blue-team-level-1', ['m2', 'm3', 'm4', 'm5'], .6,
  'Examen práctico de investigación: lo más parecido al trabajo real de un N1. Muy valorada para tu primer puesto.',
  ['Completa los bloques de logs, SIEM y phishing de tu ruta.', 'Resuelve investigaciones en Blue Team Labs Online y CyberDefenders hasta hacerlas sin ayuda.', 'Practica escribir el informe de cada caso: el examen también lo pide.'], 'blue-team-level-1');
const SPLUNK = C('Splunk Core Certified Power User', 'Splunk', 'https://www.splunk.com/en_us/training/free-courses/overview.html', ['m4'], .7,
  'Acredita que sabes buscar y construir en el SIEM más extendido.',
  ['Haz los cursos gratuitos oficiales de Splunk.', 'Resuelve Boss of the SOC en tu propio Splunk.', METHOD], 'splunk-core-power-user');
const SC200 = C('Microsoft SC-200', 'Microsoft', 'https://learn.microsoft.com/credentials/certifications/security-operations-analyst/', ['m4', 'm5', 'm7'], .7,
  'La alternativa si tu empresa trabaja con Sentinel y Defender.',
  ['Sigue la ruta gratuita de Microsoft Learn.', 'Aprende KQL con Must Learn KQL y practica en KC7.', METHOD], 'microsoft-sc-200');
const CYSA = C('CompTIA CySA+', 'CompTIA', 'https://www.comptia.org/', ['m5', 'm6', 'm8'], .5,
  'El siguiente escalón de analista: detección, respuesta y gestión de vulnerabilidades.',
  ['Prepárala cuando lleves unos meses trabajando o practicando casos.', 'Refuerza gestión de vulnerabilidades e informes, que pesan mucho.', METHOD], 'comptia-cysa-plus');
const GCIH = C('GIAC GCIH', 'GIAC / SANS', 'https://www.giac.org/certifications/certified-incident-handler-gcih/', ['m8'], .7,
  'Referencia en respuesta a incidentes. Es cara: lo habitual es que la pague la empresa.',
  ['Pídela como formación en tu empresa cuando ya seas N2.', 'Va ligada a un curso de SANS; prepárala con sus libros y un índice propio.'], 'giac-gcih');
const CCP = C('AWS Cloud Practitioner', 'AWS', 'https://aws.amazon.com/certification/', ['m15'], .3,
  'Visión general de AWS. Útil si empiezas de cero en cloud; si ya lo manejas, puedes saltar a la siguiente.',
  ['Haz el curso base gratuito de AWS Skill Builder.', METHOD], 'aws-cloud-practitioner');
const SAA = C('AWS Solutions Architect Associate', 'AWS', 'https://aws.amazon.com/certification/', ['m15', 'm16'], .6,
  'La certificación de AWS más pedida: demuestra que entiendes cómo se construye en la nube.',
  ['Sigue un curso completo (Skill Builder o Cantrill) montando cada servicio en tu cuenta.', 'Dibuja de memoria las arquitecturas típicas.', METHOD], 'aws-solutions-architect-associate');
const SCS = C('AWS Security Specialty', 'AWS', 'https://aws.amazon.com/certification/', ['m9', 'm4'], .8,
  'La especialización en seguridad cloud, la mejor pagada de la ruta.',
  ['Prepárala con experiencia real o de laboratorio en IAM, registros y respuesta.', 'Resuelve flaws.cloud y CloudGoat antes del examen.', METHOD], 'aws-security-specialty');
const EJPT = C('eJPT', 'INE Security', 'https://ine.com/security/certifications/ejpt-certification', ['m10'], .5,
  'Primera certificación práctica de pentesting: valida que sabes enumerar y explotar con método.',
  ['Completa el bloque de base ofensiva y resuelve máquinas fáciles sin mirar soluciones.', 'Practica pivoting y enumeración web, que son lo que más aparece.'], 'ine-ejpt');
const PNPT = C('PNPT', 'TCM Security', 'https://certifications.tcm-sec.com/pnpt/', ['m10', 'm12'], .6,
  'Examen práctico que simula un encargo real, con Active Directory e informe. Buen paso previo a OSCP.',
  ['Haz los cursos prácticos de TCM Security Academy.', 'Monta GOAD y compromete el dominio de principio a fin varias veces.', 'Escribe el informe de cada práctica: es parte del examen.'], 'tcm-pnpt');
const BSCP = C('Burp Suite Certified Practitioner', 'PortSwigger', 'https://portswigger.net/web-security/certification', ['m11'], .8,
  'Acredita nivel real en pentesting web. Encaja si te inclinas por auditoría web o bug bounty.',
  ['Completa los laboratorios de PortSwigger Academy hasta el nivel Practitioner.', 'Haz sus exámenes de práctica con tiempo.'], 'portswigger-bscp');
const OSCP = C('OSCP', 'OffSec', 'https://www.offsec.com/courses/pen-200/', ['m10', 'm11', 'm12'], .8,
  'La certificación que más filtran las ofertas de pentester. Exigente y práctica.',
  ['Prepárala cuando resuelvas máquinas de dificultad media sin ayuda.', 'Trabaja el laboratorio del curso oficial y lleva notas propias de cada técnica.', 'Ensaya el examen completo con tiempo, incluido el informe.'], 'offsec-oscp');
const ISO = C('ISO 27001 Lead Implementer / Lead Auditor', 'PECB y otras entidades', 'https://pecb.com/en/education-and-certification-for-individuals/iso-iec-27001/iso-iec-27001-lead-implementer', ['m13', 'm14'], .6,
  'La acreditación más pedida en consultoría y auditoría en España.',
  ['Estudia la norma con el bloque de normativa y con 27001Academy.', 'Haz un SGSI de ejemplo completo: alcance, riesgos y declaración de aplicabilidad.', 'Elige entidad certificadora y compara temario y condiciones en su web.'], 'pecb-iso-27001-li');
const CISA = C('CISA', 'ISACA', 'https://www.isaca.org/credentialing/cisa', ['m14'], .8,
  'Referencia mundial en auditoría de sistemas. Exige experiencia laboral: compruébalo en ISACA.',
  ['Plantéala cuando lleves tiempo trabajando en auditoría o cumplimiento.', 'Usa el manual y el banco de preguntas oficiales de ISACA.'], 'isaca-cisa');
const CISM = C('CISM', 'ISACA', 'https://www.isaca.org/credentialing/cism', ['m13', 'm14'], .8,
  'Orientada a gestionar la seguridad. Es el paso hacia puestos de responsable. También exige experiencia.',
  ['Prepárala cuando ya gestiones riesgos o un programa de seguridad.', 'Usa el material oficial de ISACA.'], 'isaca-cism');

export const CERT_PATH = {
  kyrox: [SECPLUS, BTL1, SPLUNK, SC200, SAA, SCS],
  soc: [SECPLUS, BTL1, SPLUNK, SC200, CYSA, GCIH],
  detection: [SECPLUS, SPLUNK, SC200, CYSA, SCS],
  cloud: [CCP, SAA, SECPLUS, SCS],
  ir: [SECPLUS, BTL1, CYSA, GCIH],
  pentest: [EJPT, PNPT, BSCP, OSCP],
  grc: [SECPLUS, ISO, CISA, CISM]
};
