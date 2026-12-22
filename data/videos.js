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

/* Segunda tanda */
const N = {
  s15: [V('7S19K8Zqmxc', 'SPL: extraer campos con rex', 'CodeLucky', 243, 'en'), V('6PI2o9eI-tc', 'SPL: series temporales con timechart', 'CodeLucky', 498, 'en')],
  s18: [V('G_4k09dqo6c', 'Boss of the SOC v1: primeras preguntas', 'Hoplite Security', 979, 'en')],
  s24: [V('o5gtQD94SMc', 'La técnica SBAR (ejemplo sanitario)', 'Aprende Anestesia', 272)],
  s33: [V('gPdQ8b1hgsY', 'Consejos para la entrevista de SOC', 'Kasiu Tech', 955), V('YETD8a6RFPY', 'Preguntas difíciles de entrevista SOC', 'Or4kM4c Ciberseguridad', 698)],
  s37: [V('wG2u20Ea1Ls', 'Rutas de certificación de AWS', 'Tech with Sleiman', 642)],
  't-sla': [V('1tOchInBuHk', 'MTTD y MTTR: los fundamentos', 'Ciberseguridad SV', 458)],
  't-malware-types': [V('WjBrRvqpw1Y', 'Tipos de malware en 8 minutos', 'Explicado en Minutos', 499)],
  't-vectors': [V('-0vfcK8NnXs', 'Cómo funciona un vector de ataque', 'HackMan', 294)],
  't-cia': [V('2IGpNK5tee8', 'La tríada CIA', 'Digital User', 374)],
  't-insider': [V('ozkOYP9cxCI', 'Insiders y el factor humano', 'Or4kM4c Ciberseguridad', 405)],
  't-cti': [V('DO9NkSr8B0o', 'Inteligencia de amenazas', 'Marcelo Felman', 564)],
  't-frameworks': [V('tPTMk9Oblic', 'ISO 27001 frente a NIST CSF', 'Ergo, Hackers.', 608)],
  't-diamond': [V('zht0IKkcwAg', 'El Modelo Diamante', 'Ciberseguridad en Español', 448)],
  't-zerotrust': [V('hWJKhOEt1IU', 'Qué es la arquitectura Zero Trust', 'Cibertips', 469)],
  't-win-proc': [V('CQIt9CYI0oQ', 'Los procesos de Windows, uno a uno', 'Tecno Fácil', 723, 'es', 93)],
  't-win-auth': [V('QMxItT4ctZU', 'Kerberos: la idea básica', 'Ergo, Hackers.', 233)],
  't-ad': [V('Vqp-hNGHbcg', 'Active Directory en 5 minutos', 'Cookie conectada', 314), V('mhyA4b39YEQ', 'Active Directory: qué es y sus componentes', 'Rinku', 1145, 'es', 82, 805)],
  't-persist-reg': [V('tu5s3yT4AFM', 'Persistencia con claves Run', 'Insane Cyber', 639, 'en', 16, 245)],
  't-ps-logging': [V('D8rGAZEiRDs', 'Activar Script Block Logging', 'Infosec Wizard', 300, 'en')],
  't-lolbins': [V('esTLPUlKBq0', 'LOLBins: vivir de lo que ya hay', 'SOCDemystified', 328, 'en')],
  't-ad-events': [V('Bjx2CbY802o', 'Detectar Kerberoasting con el evento 4769', 'Cybersecurity Red Team', 584, 'en')],
  't-linux-logs': [V('n-zVXfHaBo4', 'Los logs de Linux con journalctl', 'kamilinux', 397)],
  't-auditd': [V('BmIV-mRK3L8', 'auditd: quién borró un archivo', 'The Lazy SysAdmin', 521, 'en')],
  't-dns-logs': [V('FhM6kSmPKcU', 'Logs de DNS para detectar amenazas', 'Cyber Shield', 449, 'en')],
  't-forensic-light': [V('xNviGPUerzs', 'Forense en Windows: prefetch y marcas de tiempo', 'imesi net', 591)],
  't-subnet': [V('BvyLZX9tSvA', 'Subredes y CIDR desde cero', 'ASIRFacil', 456)],
  't-http': [V('PsyieyKimvA', 'HTTP en 3 minutos', 'Cookie conectada', 225), V('Evj9qRTNTl0', 'Las cabeceras HTTP', 'HackMan', 606)],
  't-tls': [V('6HJAWFenYx8', 'SSL, TLS y HTTPS', 'Profe Sang', 530)],
  't-dns-tunnel': [V('Bcr7nDDFHKM', 'Túneles DNS y cómo investigarlos', 'Cibertips', 901)],
  't-ids': [V('PHwaH6z0MJ0', 'IDS con Snort', 'DarFe', 495)],
  't-proxy': [V('4_pSZrFKk4o', 'Qué es un proxy', 'Tecnología 4.0', 330)],
  't-vpn': [V('30rY-LUAbPY', 'Cómo funciona una VPN', 'Teloexplicovideo', 350)],
  't-beacon': [V('h_iTmXVSVDU', 'Detectar C2 y beaconing en logs de red', 'Cyber Shield', 528, 'en')],
  't-netflow': [V('Nq3kBKo0Em0', 'Zeek: el diario de la red', 'Zero Day', 508)],
  't-spl-lookup': [V('ccur_3ELE2k', 'SPL: enriquecer con lookups', 'Splunk How-To', 452, 'en')],
  't-spl-sub': [V('8ul1IVMEwys', 'SPL: el comando join', 'CodeLucky', 256, 'en')],
  't-spl-event': [V('-B0cceXSJGc', 'stats, eventstats y streamstats', 'Lame Creations', 665, 'en')],
  't-spl-trans': [V('L_lFgORoBTA', 'SPL: agrupar con transaction', 'CodeLucky', 237, 'en')],
  't-spl-tstats': [V('WBzKUYAfGsk', 'Modelos de datos de Splunk', 'Lame Creations', 563, 'en')],
  't-cim': [V('BR2uPHTAFSo', 'El CIM de Splunk, sin misterio', 'Splunk How-To', 558, 'en')],
  't-macros': [V('T3-DisGa6ZI', 'Macros en Splunk', 'Splunk How-To', 695, 'en')],
  't-dash': [V('uQUAvY5M3RU', 'Crear dashboards en Splunk', 'Splunk How-To', 763, 'en')],
  't-kql': [V('O0Uoi_ivKsQ', 'KQL básico', 'Cloud en Español', 518)],
  't-kql-adv': [V('anxCYDcC42A', 'KQL: los tipos de join', 'The Security Insider', 366, 'en')],
  't-det-brute': [V('YitgB-GAtl0', 'Fuerza bruta y password spraying en los logs', 'Cert Society', 580, 'en')],
  't-det-lateral': [V('I2lRv63G2zA', 'Movimiento lateral: cómo salta un atacante', 'programa con los ñeros', 286)],
  't-es': [V('Yc8zvJXW5jY', 'Alertas basadas en riesgo', 'Splunk How-To', 708, 'en')],
  't-sandbox': [V('OsngZzydjkQ', 'Lanzar un análisis en ANY.RUN', 'ANY.RUN', 245, 'en')],
  't-url-analysis': [V('wXcCl-QO1i0', 'Analizar URLs y archivos con VirusTotal', 'Fernando Juca Maldonado', 588)],
  't-bec': [V('DbOTWjdnokY', 'Así funciona el fraude del CEO', 'El Detective de las Estafas', 676)],
  't-ransom-resp': [V('9Q8437oJJnQ', 'Ransomware: 5 pasos de defensa', 'HackMan', 291)],
  't-edr-triage': [V('m6Nn2_s5Vek', 'EDR, XDR y MDR', 'Kasiu Tech', 474)],
  't-acct-comp': [V('-S5R8dvdDRQ', 'Los registros de inicio de sesión de Entra ID', 'Rio Hindle', 639, 'en')],
  't-fatigue': [V('6kwnn81xpGg', 'La fatiga de alertas', 'Dr. K Cybersecurity', 617, 'en')],
  't-osint': [V('ySbfQEY8UwA', 'OSINT de un dominio', 'The Hacker Way', 1251, 'es', 76, 505)],
  't-yara': [V('3BpIhbsDR_I', 'YARA: qué es y una regla simple', 'OALabs', 590, 'en', 137, 510)],
  't-hash': [V('o71IS0nk1Yw', 'Funciones hash', 'Ciberu', 418)],
  't-timeline': [V('K4c4F7OWtx4', 'Construir una línea de tiempo forense', 'Cybertrace Foundation', 700, 'en')],
  't-exec': [V('_0LjFPx8IOI', 'Escribir un informe ejecutivo de incidente', 'CyberVibeCheck', 933, 'en')],
  't-postmortem': [V('Fv0nwb1Qn6A', 'El post-mortem sin culpas', 'Clément Mihailescu', 563, 'en')],
  't-playbooks': [V('nVD8873XE6s', 'Respuesta a incidentes', 'Cyber Panda', 482)],
  't-evidence': [V('bIZrGJrkGBM', 'Cadena de custodia y hash', 'Alvaro Chirou', 542)],
  't-gdpr': [V('9HMAz-Dl3fI', 'Brechas de seguridad: cuándo se avisa', 'Tu Amiga DPO', 257)],
  't-lab-ad': [V('mVbehmUY6fQ', 'Laboratorio de Active Directory en VirtualBox', 'Zantech', 554)],
  't-lab-kerb': [V('WE4K6lXmwig', 'En qué consiste un Kerberoasting', 'El Pingüino de Mario', 644)],
  't-purple': [V('pIWnDhDZGmA', 'Introducción al Purple Team', 'NightCrew Security', 473)],
  't-readme': [V('aUbasIfag-E', 'Escribir un README desde cero', 'Mauro', 460)],
  't-py-regex': [V('qpwn3gRtxCo', 'Python: expresiones regulares', 'pildorasinformaticas', 751)],
  't-py-api': [V('pEWkgg-4obg', 'Python: el módulo requests', 'El Rincón de Python', 880)],
  't-py-parse': [V('wmNsecoZ_Go', 'Python: leer archivos CSV', 'ProCode Tv', 462)],
  't-bash': [V('8Bc3U-an1pA', 'grep en menos de 10 minutos', 'etercloud', 549), V('jn955R8Nk7k', 'Analizar logs con grep, awk, sort y uniq', 'TechTooniya', 433, 'en')],
  't-ps-adv': [V('Omg3hfp4m-4', 'Script de recogida con PowerShell', 'AISLabs AI', 406, 'en')],
  't-soar': [V('F0hQyAbub38', 'Qué es un SOAR, con Shuffle', 'Cyber Mario', 444)],
  't-sigma-conv': [V('wgX9MDh__XI', 'Sigma: una regla, cualquier SIEM', 'Foothold', 431, 'en')],
  't-hunt-hyp': [V('ZLSZBQDaEXA', 'Usar ATT&CK para hacer hunting', 'The Hunt Log', 322, 'en')],
  't-volatility': [V('seQks1w3Yx0', 'Volatility 3 paso a paso', 'Informática Forense y Más', 692)],
  't-misp': [V('qj94WjkIQ1M', 'Qué es MISP y para qué se usa', 'Adam Goss', 570, 'en')],
  't-cv': [V('hb7ddZa0rQ0', 'Un buen currículum para ciberseguridad', 'El Pingüino de Mario', 1313)],
  't-interview': [V('gPdQ8b1hgsY', 'Consejos para la entrevista de SOC', 'Kasiu Tech', 955)],
  't-salary': [V('AWEJqBaXjh0', 'Negociar el salario en la entrevista', 'Miguel Burló', 656, 'es', 67)],
  't-aws-s3': [V('glRLO9Apq6I', 'Seguridad en S3: acceso y cifrado', 'Fernandoing', 867, 'es', 23, 248)],
  't-aws-vpc': [V('V-XS8DwRSX4', 'Security groups frente a NACL', 'Jean Reyes', 761)],
  't-aws-sh': [V('WNKbChjDGAE', 'Activar AWS Security Hub', 'AWS Developers LATAM', 389)],
  't-aws-kms': [V('Z8FacXPCkrI', 'Cómo protege KMS tus datos', 'AWS Developers LATAM', 485)],
  't-aws-cw': [V('48f2d-oM00Y', 'CloudWatch: métricas, logs y trazas', 'Marcia en Desplegando Cloud', 427)],
  't-aws-lambda': [V('g8JONtNfJQk', 'EventBridge: reglas, eventos y destinos', 'Joan Amengual', 1307, 'es', 40, 403)],
  't-aws-ir': [V('ihfKRaAHX7g', 'Respuesta automática a incidentes en AWS', 'Cybr', 353, 'en')],
  't-aws-waf': [V('3OFLUZC41U0', 'Tu primera ACL en AWS WAF', 'AWS Developers LATAM', 457)],
  't-terraform': [V('ZGrf9eCnPXY', 'Qué es Terraform', 'Jean Reyes', 601)],
  't-container': [V('ZKKBXWhGQbw', 'Seguridad en contenedores y Kubernetes', 'CCN', 938)]
};

export const VIDEOS = {
  ...N,
  s01: [SOC], s02: [KC], s03: [POP], s04: [MITRE, MITRE2], s05: [EVT], s06: [WINEVENT], s07: [SYSMON], s09: [MITRE2],
  s10: [TCPIP, DNS], s11: [WIRESHARK], s12: [LOGS], s13: [SPLUNK], s14: [SPL], s17: [ALERTS],
  s19: [TRIAGE], s20: [PHISH], s22: [FP], s23: [IR], s30: [LOGS], s31: [SIGMA], s32: [HUNT],
  s34: [MFA], s35: [IAM], s36: [CT, GD],
  't-ir-cycle': [IR], 't-osi': [TCPIP], 't-mailproto': [PHISH], 't-alert-tune': [ALERTS],
  't-aws-iam': [IAM], 't-aws-ct': [CT], 't-aws-gd': [GD]
};
export const videosFor = id => VIDEOS[id] || [];
