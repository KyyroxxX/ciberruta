/* Guía de carrera para quien ya no empieza de cero.
   LEAP: por cada etapa de cada ruta, qué te hace pasar a la siguiente (prueba) y cómo se da el salto (paso).
   Son criterios cualitativos, no promesas de empleo ni de sueldo.
   ADVANCED: práctica de nivel medio y alto. Enlaces comprobados el 2026-12-22 (responden). Sin precios: manda la web oficial. */
const A = (t, url, cost, why) => ({ t, url, cost, why, kind: 'práctica', lang: 'en' });

export const LEAP = {
  soc: {
    n1: { ev: 'Cierras alertas habituales sin ayuda y tus tickets se entienden sin preguntarte.', move: 'Pide los casos que nadie quiere, documenta cada investigación como write-up (sin datos reales) y aprende el SIEM de tu empresa hasta escribir tus propias consultas.' },
    n2: { ev: 'Investigas un incidente de principio a fin, propones mejoras a las reglas y enseñas a los N1.', move: 'Escribe detecciones y mídelas (falsos positivos antes y después). Haz hunting con una hipótesis por semana. Es lo que distingue a un N2 de un N1 con más años.' },
    n3: { ev: 'Diseñas detecciones, diriges incidentes graves o eres la referencia en un área (cloud, forense, hunting).', move: 'Elige una especialidad y hazla visible: charlas internas, reglas publicadas, un proyecto abierto. A este nivel te contratan por lo que se puede ver.' }
  },
  kyrox: {
    k1: { ev: 'Cierras alertas habituales sin ayuda y sabes cuándo escalar y con qué datos.', move: 'Apunta cada tipo de alerta nueva y cómo la resolviste. Al tercer mes deberías tener tu propio manual de triage.' },
    k2: { ev: 'Escribes consultas y detecciones propias, automatizas tareas con Python y llevas investigaciones completas.', move: 'Pide trabajo relacionado con cloud dentro del SOC (alertas de AWS o Azure). Es el puente más corto hacia seguridad cloud sin cambiar de empresa.' },
    k3: { ev: 'Montas y aseguras una cuenta de AWS desde cero y respondes a un incidente en ella.', move: 'Construye un laboratorio en tu cuenta (CloudTrail, GuardDuty, respuesta automática) y publícalo. Con eso y la certificación de arquitecto ya puedes optar a puestos de seguridad cloud.' }
  },
  detection: {
    d1: { ev: 'Lees logs de Windows y de red con soltura y consultas el SIEM sin plantillas.', move: 'Antes de escribir reglas, investiga muchas alertas: una buena detección sale de haber visto muchos falsos positivos.' },
    d2: { ev: 'Tus reglas llevan pruebas, datos de ejemplo y una estimación de ruido.', move: 'Reproduce técnicas con Atomic Red Team en tu laboratorio y escribe la detección de cada una. Publica las reglas en un repositorio: es tu portfolio.' },
    d3: { ev: 'Las detecciones se despliegan como código, con revisión y pruebas automáticas.', move: 'Monta un flujo completo: reglas en Git, validación automática y despliegue. Añade fuentes cloud, que es donde menos gente sabe detectar.' }
  },
  cloud: {
    c1: { ev: 'Entiendes redes, Linux y logs lo bastante para seguir un ataque de principio a fin.', move: 'No te saltes esta base por ir directo a AWS: sin ella la seguridad cloud se queda en marcar casillas.' },
    c2: { ev: 'Despliegas una arquitectura en AWS con IAM de mínimo privilegio, red segmentada y registros activos.', move: 'Resuelve flAWS y CloudGoat, y después arregla lo que has explotado. Atacar y corregir el mismo fallo es lo que más enseña.' },
    c3: { ev: 'Defines controles como código y respondes a incidentes en cloud con procedimientos propios.', move: 'Automatiza una respuesta real (aislar una instancia, revocar credenciales) y documenta la arquitectura. A este nivel se valora diseñar, no solo operar.' }
  },
  ir: {
    i1: { ev: 'Haces triage fiable y preservas evidencias sin estropearlas.', move: 'Practica con investigaciones completas (CyberDefenders, Blue Team Labs) y escribe siempre la línea de tiempo.' },
    i2: { ev: 'Analizas memoria y disco, reconstruyes la línea de tiempo y redactas un informe que entiende dirección.', move: 'Reproduce casos de The DFIR Report en tu laboratorio y compara tu análisis con el publicado.' }
  },
  pentest: {
    p1: { ev: 'Comprometes máquinas de dificultad media sin guía y explicas cada paso.', move: 'Escribe un informe de cada máquina como si fuera para un cliente. El informe es la mitad del trabajo y lo que menos gente practica.' },
    p2: { ev: 'Comprometes un dominio de Active Directory completo y encuentras fallos web no triviales.', move: 'Monta GOAD o haz un laboratorio grande de principio a fin. Especialízate en web o en directorio activo: el perfil generalista tiene techo.' }
  },
  grc: {
    g1: { ev: 'Haces un análisis de riesgos y redactas una política que se puede aplicar de verdad.', move: 'Haz el análisis de riesgos de una organización inventada pero realista y recórrelo control a control.' },
    g2: { ev: 'Preparas una auditoría y defiendes las evidencias ante el auditor.', move: 'Participa en una auditoría real, aunque sea recogiendo evidencias. La experiencia de auditoría es lo que más se pide y lo que no se aprende leyendo.' }
  }
};

/* Práctica de nivel medio y alto, por módulo */
export const ADVANCED = {
  m2: [A('CyberDefenders', 'https://cyberdefenders.org/blueteam-ctf-challenges/', 'parcial', 'Investigaciones forenses completas con evidencias descargables.'), A('The DFIR Report', 'https://thedfirreport.com/', 'gratis', 'Intrusiones reales explicadas paso a paso: intenta reconstruirlas tú.')],
  m4: [A('Splunk Boss of the SOC', 'https://bots.splunk.com/', 'gratis', 'Conjuntos de datos de incidentes enteros para investigar con SPL.'), A('Security Datasets (OTRF)', 'https://github.com/OTRF/Security-Datasets', 'gratis', 'Registros de técnicas reales para cargar en tu SIEM y practicar consultas.')],
  m5: [A('Blue Team Labs Online', 'https://blueteamlabs.online/', 'parcial', 'Investigaciones de dificultad creciente, parecidas al trabajo de un N2.'), A('The DFIR Report', 'https://thedfirreport.com/', 'gratis', 'Lee un caso por semana y escribe qué habrías detectado tú y cuándo.')],
  m8: [A('Atomic Red Team', 'https://github.com/redcanaryco/atomic-red-team', 'gratis', 'Ejecuta una técnica, mira qué deja en los logs y escribe la detección.'), A('Reglas Sigma', 'https://github.com/SigmaHQ/sigma', 'gratis', 'Miles de detecciones reales para leer, adaptar y mejorar.'), A('Detection Engineering Weekly', 'https://www.detectionengineering.net/', 'gratis', 'Boletín semanal para estar al día en ingeniería de detección.'), A('Elastic Security Labs', 'https://www.elastic.co/security-labs', 'gratis', 'Análisis de amenazas con sus detecciones publicadas.')],
  m9: [A('flAWS', 'http://flaws.cloud/', 'gratis', 'Reto clásico de errores de configuración en AWS, con pistas.'), A('flAWS 2', 'http://flaws2.cloud/', 'gratis', 'Continúa el anterior, con camino de atacante y de defensor.'), A('CloudGoat', 'https://github.com/RhinoSecurityLabs/cloudgoat', 'gratis', 'Escenarios vulnerables que despliegas en tu propia cuenta.'), A('Talleres de seguridad de AWS', 'https://workshops.aws/categories/Security', 'gratis', 'Laboratorios oficiales guiados sobre servicios de seguridad.'), A('Modelo de madurez de seguridad de AWS', 'https://maturitymodel.security.aws.dev/en/', 'gratis', 'Qué asegurar primero y qué después en una cuenta real.'), A('Prowler', 'https://github.com/prowler-cloud/prowler', 'gratis', 'Audita tu cuenta y arregla lo que encuentre: práctica directa.')],
  m11: [A('PortSwigger Web Security Academy', 'https://portswigger.net/web-security', 'gratis', 'Los laboratorios de nivel «practitioner» y «expert» son la mejor práctica web que existe.')],
  m12: [A('GOAD', 'https://github.com/Orange-Cyberdefense/GOAD', 'gratis', 'Un dominio de Active Directory vulnerable completo para montar en casa.'), A('Hack The Box: Pro Labs', 'https://www.hackthebox.com/hacker/pro-labs', 'pago', 'Redes corporativas enteras para comprometer de principio a fin.'), A('OffSec: laboratorios', 'https://www.offsec.com/labs/', 'pago', 'Máquinas del estilo del examen OSCP.')],
  m10: [A('Hack The Box Academy', 'https://academy.hackthebox.com/', 'parcial', 'Módulos con teoría y práctica evaluada, de nivel medio a alto.')],
  m1: [A('MITRE ATT&CK: recursos', 'https://attack.mitre.org/resources/', 'gratis', 'Formación oficial para usar ATT&CK en detección e inteligencia.'), A('Pósteres y chuletas de SANS', 'https://www.sans.org/posters/', 'gratis', 'Referencias profesionales para tener a mano.')],
  m6: [A('NIST SP 800-61', 'https://csrc.nist.gov/pubs/sp/800/61/r3/final', 'gratis', 'La guía de referencia de respuesta a incidentes.')],
  m14: [A('ISACA: recursos', 'https://www.isaca.org/resources', 'parcial', 'Artículos y guías de auditoría y gobierno.')]
};

/* Horas medias ESTIMADAS de lo que haces fuera. Son orientativas: al apuntarlo, cámbialas por las tuyas. */
export const KIND_H = { curso: 20, laboratorio: 15, 'práctica': 10, canal: 6, lectura: 3, docs: 2 };
export const CERT_H = { 'CompTIA Security+': 60, 'Blue Team Level 1': 60, 'Splunk Core Certified Power User': 30, 'Microsoft SC-200': 50, 'CompTIA CySA+': 60, 'GIAC GCIH': 80, 'AWS Cloud Practitioner': 20,
  'AWS Solutions Architect Associate': 60, 'AWS Security Specialty': 80, 'eJPT': 60, 'PNPT': 100, 'Burp Suite Certified Practitioner': 100, 'OSCP': 300, 'ISO 27001 Lead Implementer / Lead Auditor': 40, 'CISA': 100, 'CISM': 100 };
