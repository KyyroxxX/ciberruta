/* Vídeos que se ven dentro de la app, sin salir de la sesión.
   Cada entrada está comprobada: el vídeo existe y permite incrustarse. `s` y `e` (segundos) recortan
   el fragmento útil y solo se ponen cuando el propio vídeo marca sus capítulos; si no, se ve entero.
   [id de YouTube, qué explica, canal, duración en segundos, idioma, inicio, fin] */
const V = (id, t, by, len, lang = 'es', s = 0, e = 0) => ({ id, t, by, len, lang, s, e });

const SOC = V('z2Qy4eUbK18', 'Qué es un SOC y qué hace un analista', 'Nazarí', 598);
const KC = V('qGh0spmfdxA', 'La Cyber Kill Chain en 5 minutos', 'Or4kM4c Ciberseguridad', 310);
const POP = V('UQtg9FeYMNQ', 'Pyramid of Pain: qué es y sus niveles', 'TiziMass', 1106, 'es', 32, 1007);
const MITRE = V('V9hviJX_0YI', 'MITRE ATT&CK: qué es y para qué sirve', 'Data Warden', 309);
const MITRE2 = V('RZL7YfDuq8E', 'Tácticas y técnicas de MITRE ATT&CK', 'VulnHunters', 426);
const EVT = V('qKEforVYibQ', 'El Visor de eventos de Windows', 'Auditoría Informática y Ciberseguridad', 413);
const WINEVENT = V('TZOtIs0zsKM', 'Get-WinEvent: sintaxis y filtros', 'CodeLucky', 341, 'en', 71, 276);
const SYSMON = V('TH_rJg6sLcQ', 'Activar Sysmon en Windows', 'Innovanet', 340);
const TCPIP = V('1pB2kan_AFk', 'El modelo TCP/IP y sus capas', 'Mastering IT', 412);
const DNS = V('gAstDaSaaWU', 'Cómo funciona DNS', 'RedesCiber', 753);
const WIRESHARK = V('tbu4XoYcfrk', 'Wireshark en 15 minutos', 'El Pingüino de Mario', 864);
const SPLUNK = V('mlkYzM2KoMM', 'Instalar Splunk paso a paso', 'Or4kM4c Ciberseguridad', 989);
const SPL = V('GWl-TuAAF-k', 'Búsquedas básicas en Splunk', 'Splunk How-To', 485, 'en');
const ALERTS = V('8jvEmAmQNug', 'Crear alertas en Splunk', 'Splunk How-To', 540, 'en');
const TRIAGE = V('k9c1PBynVpA', 'Triage de alertas: mentalidad y ejemplo', 'MyDFIR', 283, 'en', 0, 220);
const PHISH = V('7yslzbaIthA', 'Investigar un phishing: cabeceras y DMARC', 'Zero Day', 483);
const FP = V('n30XpgiiSpI', 'Qué es un falso positivo y cómo gestionarlo', 'Or4kM4c Ciberseguridad', 814);
const IR = V('Swzd-6pmnBk', 'Respuesta a incidentes: las fases', 'Aprende Sobre Ciberseguridad', 442);
const LOGS = V('WK0l4htEGUg', 'Análisis de logs: la idea básica', 'BitCrack', 261);
const SIGMA = V('1jzbpuJjvmo', 'Reglas Sigma para detectar ataques', 'CiberDefensa Explicada', 512);
const HUNT = V('tRLG9qsOcEA', 'Threat hunting: por dónde empezar', 'SeguridadSi', 687);
const MFA = V('7Gy1Ps_vC80', 'MFA en AWS IAM', 'MaxCloud', 512);
const IAM = V('t51vW-BDwF0', 'AWS IAM explicado en 5 minutos', 'Marcia en Desplegando Cloud', 341);
const CT = V('lVSRU1MEV-8', 'CloudTrail: qué registra y cómo se lee', 'Camilo Betancourt', 652, 'es', 31, 229);
const GD = V('_1BKh6CuWvs', 'Introducción a Amazon GuardDuty', 'AWS Developers LATAM', 649);

export const VIDEOS = {
  s01: [SOC], s02: [KC], s03: [POP], s04: [MITRE, MITRE2], s05: [EVT], s06: [WINEVENT], s07: [SYSMON], s09: [MITRE2],
  s10: [TCPIP, DNS], s11: [WIRESHARK], s12: [LOGS], s13: [SPLUNK], s14: [SPL], s17: [ALERTS],
  s19: [TRIAGE], s20: [PHISH], s22: [FP], s23: [IR], s30: [LOGS], s31: [SIGMA], s32: [HUNT],
  s34: [MFA], s35: [IAM], s36: [CT, GD],
  't-ir-cycle': [IR], 't-osi': [TCPIP], 't-mailproto': [PHISH], 't-alert-tune': [ALERTS],
  't-aws-iam': [IAM], 't-aws-ct': [CT], 't-aws-gd': [GD]
};
export const videosFor = id => VIDEOS[id] || [];
