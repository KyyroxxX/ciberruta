/* Vídeos que se ven dentro de la app, sin salir de la sesión.
   Cada entrada está comprobada: el vídeo existe y permite incrustarse. `s` y `e` (segundos) recortan
   el tramo útil; se han fijado leyendo la transcripción de cada vídeo (fuera intros, promoción y despedidas).
   [id de YouTube, qué explica, canal, duración en segundos, idioma, inicio, fin] */
const V = (id, t, by, len, lang = 'es', s = 0, e = 0) => ({ id, t, by, len, lang, s, e });

const SOC = V('z2Qy4eUbK18', 'Qué es un SOC y qué hace un analista', 'Nazarí', 598);
const KC = V('qGh0spmfdxA', 'La Cyber Kill Chain en 5 minutos', 'Or4kM4c Ciberseguridad', 310, 'es', 28, 283);
const POP = V('UQtg9FeYMNQ', 'Pyramid of Pain: qué es y sus niveles', 'TiziMass', 1106, 'es', 26, 1020);
const MITRE = V('V9hviJX_0YI', 'MITRE ATT&CK: qué es y para qué sirve', 'Data Warden', 309, 'es', 10, 284);
const MITRE2 = V('RZL7YfDuq8E', 'Tácticas y técnicas de MITRE ATT&CK', 'VulnHunters', 426, 'es', 45, 400);
const EVT = V('qKEforVYibQ', 'El Visor de eventos de Windows', 'Auditoría Informática y Ciberseguridad', 413, 'es', 69, 374);
const WINEVENT = V('TZOtIs0zsKM', 'Get-WinEvent: sintaxis y filtros', 'CodeLucky', 341, 'en', 30, 276);
const SYSMON = V('TH_rJg6sLcQ', 'Activar Sysmon en Windows (clase de un curso de Wazuh)', 'Innovanet', 340, 'es', 11, 324);
const TCPIP = V('1pB2kan_AFk', 'El modelo TCP/IP y sus capas', 'Mastering IT', 412, 'es', 30, 393);
const DNS = V('gAstDaSaaWU', 'Cómo funciona DNS', 'RedesCiber', 753, 'es', 23, 722);
const WIRESHARK = V('tbu4XoYcfrk', 'Wireshark en 15 minutos', 'El Pingüino de Mario', 864, 'es', 41, 800);
const SPLUNK = V('mlkYzM2KoMM', 'Instalar Splunk paso a paso', 'Or4kM4c Ciberseguridad', 989, 'es', 73, 929);
const SPL = V('GWl-TuAAF-k', 'Búsquedas básicas en Splunk', 'Splunk How-To', 485, 'en', 9, 460);
const ALERTS = V('8jvEmAmQNug', 'Crear alertas en Splunk', 'Splunk How-To', 540, 'en', 9, 520);
const TRIAGE = V('k9c1PBynVpA', 'Triage de alertas: mentalidad y ejemplo', 'MyDFIR', 283, 'en', 53, 221);
const PHISH = V('7yslzbaIthA', 'Investigar un phishing: cabeceras y DMARC', 'Zero Day', 483, 'es', 0, 460);
const FP = V('n30XpgiiSpI', 'Qué es un falso positivo y cómo gestionarlo', 'Or4kM4c Ciberseguridad', 814, 'es', 31, 785);
const IR = V('Swzd-6pmnBk', 'Respuesta a incidentes: las fases', 'Aprende Sobre Ciberseguridad', 442, 'es', 46, 227);
const LOGS = V('WK0l4htEGUg', 'Análisis de logs: la idea básica', 'BitCrack', 261, 'es', 20, 215);
const SIGMA = V('1jzbpuJjvmo', 'Reglas Sigma para detectar ataques', 'CiberDefensa Explicada', 512, 'es', 0, 495);
const HUNT = V('ZLSZBQDaEXA', 'Usar ATT&CK para hacer hunting', 'The Hunt Log', 322, 'en', 0, 300);
const MFA = V('7Gy1Ps_vC80', 'MFA en AWS IAM', 'MaxCloud', 512, 'es', 0, 486);
const IAM = V('t51vW-BDwF0', 'AWS IAM explicado en 5 minutos', 'Marcia en Desplegando Cloud', 341, 'es', 31, 308);
const CT = V('lVSRU1MEV-8', 'CloudTrail: qué registra y cómo se lee', 'Camilo Betancourt', 652, 'es', 31, 229);
const GD = V('_1BKh6CuWvs', 'Introducción a Amazon GuardDuty', 'AWS Developers LATAM', 649, 'es', 31, 597);

/* Segunda tanda */
const N = {
  s15: [V('7S19K8Zqmxc', 'SPL: extraer campos con rex', 'CodeLucky', 243, 'en', 20, 228), V('6PI2o9eI-tc', 'SPL: series temporales con timechart', 'CodeLucky', 498, 'en', 45, 483)],
  s18: [V('G_4k09dqo6c', 'Boss of the SOC v1: primeras preguntas', 'Hoplite Security', 979, 'en', 16, 956)],
  s24: [V('o5gtQD94SMc', 'La técnica SBAR (ejemplo sanitario)', 'Aprende Anestesia', 272, 'es', 6, 249)],
  s33: [V('gPdQ8b1hgsY', 'Consejos para la entrevista de SOC', 'Kasiu Tech', 955, 'es', 63, 944), V('YETD8a6RFPY', 'Preguntas difíciles de entrevista SOC', 'Or4kM4c Ciberseguridad', 698, 'es', 57, 654)],
  s37: [V('wG2u20Ea1Ls', 'Rutas de certificación de AWS', 'Tech with Sleiman', 642, 'es', 38, 608)],
  't-sla': [V('1tOchInBuHk', 'MTTD y MTTR: los fundamentos', 'Ciberseguridad SV', 458, 'es', 59, 436)],
  't-malware-types': [V('WjBrRvqpw1Y', 'Tipos de malware en 8 minutos', 'Explicado en Minutos', 499, 'es', 0, 487)],
  't-vectors': [V('-0vfcK8NnXs', 'Cómo funciona un vector de ataque', 'HackMan', 294, 'es', 29, 271)],
  't-cia': [V('2IGpNK5tee8', 'La tríada CIA', 'Digital User', 374, 'es', 0, 348)],
  't-insider': [V('ozkOYP9cxCI', 'Insiders y el factor humano', 'Or4kM4c Ciberseguridad', 405, 'es', 28, 380)],
  't-cti': [V('DO9NkSr8B0o', 'Inteligencia de amenazas', 'Marcelo Felman', 564, 'es', 0, 546)],
  't-frameworks': [V('tPTMk9Oblic', 'ISO 27001 frente a NIST CSF', 'Ergo, Hackers.', 608, 'es', 40, 592)],
  't-diamond': [V('zht0IKkcwAg', 'El Modelo Diamante', 'Ciberseguridad en Español', 448, 'es', 5, 431)],
  't-zerotrust': [V('hWJKhOEt1IU', 'Qué es la arquitectura Zero Trust', 'Cibertips', 469, 'es', 2, 449)],
  't-win-proc': [V('CQIt9CYI0oQ', 'Los procesos de Windows, uno a uno', 'Tecno Fácil', 723, 'es', 51, 683)],
  't-win-auth': [V('QMxItT4ctZU', 'Kerberos: la idea básica', 'Ergo, Hackers.', 233, 'es', 12, 216)],
  't-ad': [V('Vqp-hNGHbcg', 'Active Directory en 5 minutos', 'Cookie conectada', 314, 'es', 10, 297), V('mhyA4b39YEQ', 'Active Directory: qué es y sus componentes', 'Rinku', 1145, 'es', 82, 805)],
  't-persist-reg': [V('tu5s3yT4AFM', 'Persistencia con claves Run', 'Insane Cyber', 639, 'en', 16, 245)],
  't-ps-logging': [V('D8rGAZEiRDs', 'Activar Script Block Logging', 'Infosec Wizard', 300, 'en')],
  't-lolbins': [V('esTLPUlKBq0', 'LOLBins: vivir de lo que ya hay', 'SOCDemystified', 328, 'en', 0, 295)],
  't-ad-events': [V('Bjx2CbY802o', 'Detectar Kerberoasting con el evento 4769', 'Cybersecurity Red Team', 584, 'en', 0, 557)],
  't-linux-logs': [V('n-zVXfHaBo4', 'Los logs de Linux con journalctl', 'kamilinux', 397, 'es', 0, 378)],
  't-auditd': [V('BmIV-mRK3L8', 'auditd: quién borró un archivo', 'The Lazy SysAdmin', 521, 'en', 0, 499)],
  't-dns-logs': [V('FhM6kSmPKcU', 'Logs de DNS para detectar amenazas', 'Cyber Shield', 449, 'en', 8)],
  't-forensic-light': [V('xNviGPUerzs', 'Forense en Windows: prefetch y marcas de tiempo', 'imesi net', 591)],
  't-subnet': [V('BvyLZX9tSvA', 'Subredes y CIDR desde cero', 'ASIRFacil', 456, 'es', 0, 440)],
  't-http': [V('PsyieyKimvA', 'HTTP en 3 minutos', 'Cookie conectada', 225, 'es', 10, 205), V('Evj9qRTNTl0', 'Las cabeceras HTTP', 'HackMan', 606, 'es', 9, 572)],
  't-tls': [V('6HJAWFenYx8', 'SSL, TLS y HTTPS', 'Profe Sang', 530, 'es', 0, 496)],
  't-dns-tunnel': [V('Bcr7nDDFHKM', 'Túneles DNS y cómo investigarlos', 'Cibertips', 901, 'es', 0, 869)],
  't-ids': [V('PHwaH6z0MJ0', 'IDS con Snort', 'DarFe', 495, 'es', 4, 461)],
  't-proxy': [V('4_pSZrFKk4o', 'Qué es un proxy', 'Tecnología 4.0', 330, 'es', 0, 313)],
  't-vpn': [V('30rY-LUAbPY', 'Cómo funciona una VPN', 'Teloexplicovideo', 350, 'es', 12, 250)],
  't-beacon': [V('h_iTmXVSVDU', 'Detectar C2 y beaconing en logs de red', 'Cyber Shield', 528, 'en', 8)],
  't-netflow': [V('Nq3kBKo0Em0', 'Zeek: el diario de la red', 'Zero Day', 508, 'es', 0, 493)],
  't-spl-lookup': [V('ccur_3ELE2k', 'SPL: enriquecer con lookups', 'Splunk How-To', 452, 'en', 9, 432)],
  't-spl-sub': [V('8ul1IVMEwys', 'SPL: el comando join', 'CodeLucky', 256, 'en', 24, 242)],
  't-spl-event': [V('-B0cceXSJGc', 'stats, eventstats y streamstats', 'Lame Creations', 665, 'en', 10, 641)],
  't-spl-trans': [V('L_lFgORoBTA', 'SPL: agrupar con transaction', 'CodeLucky', 237, 'en', 0, 222)],
  't-spl-tstats': [V('WBzKUYAfGsk', 'Modelos de datos de Splunk', 'Lame Creations', 563, 'en', 10, 549)],
  't-cim': [V('BR2uPHTAFSo', 'El CIM de Splunk, sin misterio', 'Splunk How-To', 558, 'en', 12, 531)],
  't-macros': [V('T3-DisGa6ZI', 'Macros en Splunk', 'Splunk How-To', 695, 'en', 12, 672)],
  't-dash': [V('uQUAvY5M3RU', 'Crear dashboards en Splunk', 'Splunk How-To', 763, 'en', 12, 739)],
  't-kql': [V('O0Uoi_ivKsQ', 'KQL básico', 'Cloud en Español', 518, 'es', 18, 504)],
  't-kql-adv': [V('anxCYDcC42A', 'KQL: los tipos de join', 'The Security Insider', 366, 'en', 39, 348)],
  't-det-brute': [V('YitgB-GAtl0', 'Fuerza bruta y password spraying en los logs', 'Cert Society', 580, 'en', 21, 558)],
  't-det-lateral': [V('I2lRv63G2zA', 'Movimiento lateral: cómo salta un atacante', 'programa con los ñeros', 286, 'es', 0, 270)],
  't-es': [V('Yc8zvJXW5jY', 'Alertas basadas en riesgo', 'Splunk How-To', 708, 'en', 50, 672)],
  't-sandbox': [V('OsngZzydjkQ', 'Lanzar un análisis en ANY.RUN', 'ANY.RUN', 245, 'en', 24, 210)],
  't-url-analysis': [V('wXcCl-QO1i0', 'Analizar URLs y archivos con VirusTotal', 'Fernando Juca Maldonado', 588, 'es', 29, 537)],
  't-bec': [V('DbOTWjdnokY', 'Así funciona el fraude del CEO', 'El Detective de las Estafas', 676, 'es', 0, 651)],
  't-ransom-resp': [V('9Q8437oJJnQ', 'Ransomware: 5 pasos de defensa', 'HackMan', 291, 'es', 21, 269)],
  't-edr-triage': [V('m6Nn2_s5Vek', 'EDR, XDR y MDR', 'Kasiu Tech', 474, 'es', 0, 450)],
  't-acct-comp': [V('-S5R8dvdDRQ', 'Los registros de inicio de sesión de Entra ID', 'Rio Hindle', 639, 'en', 0, 625)],
  't-fatigue': [V('6kwnn81xpGg', 'La fatiga de alertas', 'Dr. K Cybersecurity', 617, 'en', 0, 600)],
  't-osint': [V('ySbfQEY8UwA', 'OSINT de un dominio', 'The Hacker Way', 1251, 'es', 76, 505)],
  't-yara': [V('3BpIhbsDR_I', 'YARA: qué es y una regla simple', 'OALabs', 590, 'en', 137, 510)],
  't-hash': [V('o71IS0nk1Yw', 'Funciones hash', 'Ciberu', 418, 'es', 0, 389)],
  't-timeline': [V('K4c4F7OWtx4', 'Construir una línea de tiempo forense', 'Cybertrace Foundation', 700, 'en', 0, 670)],
  't-exec': [V('_0LjFPx8IOI', 'Escribir un informe ejecutivo de incidente', 'CyberVibeCheck', 933, 'en', 30, 905)],
  't-postmortem': [V('Fv0nwb1Qn6A', 'El post-mortem sin culpas', 'Clément Mihailescu', 563, 'en', 0, 540)],
  't-playbooks': [IR],
  't-evidence': [V('bIZrGJrkGBM', 'Cadena de custodia y hash', 'Alvaro Chirou', 542, 'es', 38, 492)],
  't-gdpr': [V('9HMAz-Dl3fI', 'Brechas de seguridad: cuándo se avisa', 'Tu Amiga DPO', 257)],
  't-lab-ad': [V('mVbehmUY6fQ', 'Laboratorio de Active Directory en VirtualBox', 'Zantech', 554)],
  't-lab-kerb': [V('WE4K6lXmwig', 'En qué consiste un Kerberoasting', 'El Pingüino de Mario', 644, 'es', 16, 595)],
  't-purple': [V('pIWnDhDZGmA', 'Introducción al Purple Team', 'NightCrew Security', 473, 'es', 11, 439)],
  't-readme': [V('aUbasIfag-E', 'Escribir un README desde cero', 'Mauro', 460, 'es', 0, 440)],
  't-py-regex': [V('qpwn3gRtxCo', 'Python: expresiones regulares', 'pildorasinformaticas', 751, 'es', 18, 725)],
  't-py-api': [V('pEWkgg-4obg', 'Python: el módulo requests', 'El Rincón de Python', 880, 'es', 41, 846)],
  't-py-parse': [V('wmNsecoZ_Go', 'Python: leer archivos CSV', 'ProCode Tv', 462, 'es', 13, 422)],
  't-bash': [V('8Bc3U-an1pA', 'grep en menos de 10 minutos', 'etercloud', 549), V('jn955R8Nk7k', 'Analizar logs con grep, awk, sort y uniq', 'TechTooniya', 433, 'en')],
  't-ps-adv': [V('Omg3hfp4m-4', 'Script de recogida con PowerShell', 'AISLabs AI', 406, 'en')],
  't-soar': [V('F0hQyAbub38', 'Qué es un SOAR, con Shuffle', 'Cyber Mario', 444, 'es', 33, 401)],
  't-sigma-conv': [V('wgX9MDh__XI', 'Sigma: una regla, cualquier SIEM', 'Foothold', 431, 'en', 0, 395)],
  't-hunt-hyp': [V('ZLSZBQDaEXA', 'Usar ATT&CK para hacer hunting', 'The Hunt Log', 322, 'en', 0, 300)],
  't-volatility': [V('seQks1w3Yx0', 'Volatility 3 paso a paso', 'Informática Forense y Más', 692, 'es', 18, 649)],
  't-misp': [V('qj94WjkIQ1M', 'Qué es MISP y para qué se usa', 'Adam Goss', 570, 'en', 0, 511)],
  't-cv': [V('hb7ddZa0rQ0', 'Un buen currículum para ciberseguridad', 'El Pingüino de Mario', 1313, 'es', 0, 1276)],
  't-interview': [V('gPdQ8b1hgsY', 'Consejos para la entrevista de SOC', 'Kasiu Tech', 955, 'es', 63, 944)],
  't-salary': [V('AWEJqBaXjh0', 'Negociar el salario en la entrevista', 'Miguel Burló', 656, 'es', 67)],
  't-aws-s3': [V('glRLO9Apq6I', 'Seguridad en S3: acceso y cifrado', 'Fernandoing', 867, 'es', 23, 248)],
  't-aws-vpc': [V('V-XS8DwRSX4', 'Security groups frente a NACL', 'Jean Reyes', 761, 'es', 24, 725)],
  't-aws-sh': [V('WNKbChjDGAE', 'Activar AWS Security Hub', 'AWS Developers LATAM', 389, 'es', 7, 373)],
  't-aws-kms': [V('Z8FacXPCkrI', 'Cómo protege KMS tus datos', 'AWS Developers LATAM', 485, 'es', 0, 463)],
  't-aws-cw': [V('48f2d-oM00Y', 'CloudWatch: métricas, logs y trazas', 'Marcia en Desplegando Cloud', 427, 'es', 70, 412)],
  't-aws-lambda': [V('g8JONtNfJQk', 'EventBridge: reglas, eventos y destinos', 'Joan Amengual', 1307, 'es', 40, 403)],
  't-aws-ir': [V('ihfKRaAHX7g', 'Respuesta automática a incidentes en AWS', 'Cybr', 353, 'en', 0, 330)],
  't-aws-waf': [V('3OFLUZC41U0', 'Tu primera ACL en AWS WAF', 'AWS Developers LATAM', 457, 'es', 25, 421)],
  't-terraform': [V('ZGrf9eCnPXY', 'Qué es Terraform', 'Jean Reyes', 601, 'es', 23, 560)],
  't-container': [V('ZKKBXWhGQbw', 'Seguridad en contenedores y Kubernetes', 'CCN', 938, 'es', 19, 923)]
};

/* Pentesting y GRC */
const P = {
  'p-ethics': [V('igtVB0WZ_MU', 'Planificación: alcance y reglas', 'NightCrew Security', 455, 'es', 10, 418)],
  'p-method': [V('x49doCJqtco', 'Las fases de un pentest', 'Felipe Sec', 706, 'es', 0, 684)],
  'p-lab': [V('6DjOa3XPsLQ', 'Laboratorio de hacking con Kali y VirtualBox', 'Contando Bits', 1167, 'es', 0, 1131)],
  'p-linux': [V('iQ049TWV0_4', 'SUID, SGID y sticky bit', 'Marcos Bueno', 943, 'es', 0, 920)],
  'p-recon-passive': [V('vQsgxymA86k', 'Reconocimiento pasivo', 'NightCrew Security', 455, 'es', 4, 425)],
  'p-nmap': [V('sy15AHyYPSI', 'Nmap en 10 minutos', 'Try2Sec', 640, 'es', 33, 598)],
  'p-enum-services': [V('UbCjBsfJEME', 'Enumerar SMB desde cero', 'Try2Sec', 900, 'es', 16, 887), V('IxzTzKiauqE', 'Enumerar FTP desde cero', 'Try2Sec', 543, 'es', 28, 530)],
  'p-vuln-scan': [V('qI6JX7K3KD8', 'Qué parchear primero: CVE, CVSS y KEV', 'programa con los ñeros', 268, 'es', 27, 231)],
  'p-exploit-public': [V('yl5ny6c39_4', 'Buscar exploits con searchsploit', 'El Pingüino de Mario', 583, 'es', 14, 545)],
  'p-metasploit': [V('Ipkf7hi3J1Q', 'Metasploit en Kali', 'El Pingüino de Mario', 521, 'es', 7, 506)],
  'p-shells': [V('CTaSfs1QdR8', 'Tratamiento de la TTY', 'PlaSysX', 363, 'es', 14, 348)],
  'p-passwords': [V('KvC_5sw28Yo', 'John the Ripper y Hashcat', 'Zakayuka', 423, 'es', 24, 407)],
  'p-privesc-linux': [V('qREvD-iH9ek', 'Escalar privilegios en Linux', 'El Pingüino de Mario', 628, 'es', 16, 587)],
  'p-privesc-win': [V('xXBWoEWECQA', 'Escalada en Windows con tareas programadas', 'Código Axolotl', 435)],
  'p-pivoting': [V('scUTMxZTqxA', 'Pivoting con Chisel y Socat', 'Hardsoft Security', 1245, 'es', 21, 1216)],
  'p-transfer': [V('lLcbbXdl-PE', 'Transferir archivos en Linux', 'Osmin Oliva', 342)],
  'p-report': [V('Tlw6r9VMnw8', 'Crear informes de pentest', 'Dani Fraile', 578, 'es', 8, 540)],
  'p-ctf-method': [V('jTEU0Xj5sG8', 'Resolver una máquina fácil de Hack The Box', 'Mai Shadow', 408, 'es', 8, 383)],
  'p-cert-plan': [V('lSgONDAcSmI', 'Preparar la OSCP en 90 días', 'Rinku', 1150, 'es', 0, 1118)],
  'w-http-proxy': [V('KT6McmK0FgA', 'Burp Suite en Kali', 'El Pingüino de Mario', 465, 'es', 6, 435)],
  'w-recon': [V('d-XZ0Ds4bQw', 'Fuzzing web con Gobuster', 'Bits of Alber', 608, 'es', 0, 560)],
  'w-owasp': [V('vf9Waxh3I04', 'OWASP Top 10 en 8 minutos', 'Rinku', 509, 'es', 0, 485)],
  'w-sqli': [V('qLeeLRn9Z78', 'Inyección SQL paso a paso', 'El Pingüino de Mario', 684, 'es', 7, 644)],
  'w-xss': [V('_IO8Sm-tWPs', 'Qué es XSS', 'Rinku', 499, 'es', 0, 476)],
  'w-auth': [V('TjBHMWy0fns', 'Autenticación rota (OWASP)', 'Ergo, Hackers.', 1408, 'es', 8, 1367)],
  'w-access': [V('jvDFiIyNW_o', 'IDOR: qué es y cómo funciona', 'Rinku', 765, 'es', 0, 746)],
  'w-csrf': [V('kZ0x5K3msWg', 'CSRF paso a paso', 'El Pingüino de Mario', 537, 'es', 7, 498)],
  'w-ssrf': [V('1-UTT8OeY8E', 'SSRF: qué es y cómo funciona', 'Rinku', 1054, 'es', 0, 1034)],
  'w-upload': [V('MR1qmDLGMMo', 'Subida de archivos insegura con Burp', 'El Pingüino de Mario', 359, 'es', 5, 336)],
  'w-lfi': [V('8r1HQVZZ6hU', 'LFI y path traversal', 'xerosec', 737, 'es', 0, 708)],
  'w-cmdi': [V('dE-_tLSQcbU', 'Inyección de comandos: laboratorio resuelto', 'El Pingüino de Mario', 426, 'es', 31, 390)],
  'w-ssti': [V('fx7WGNKJG20', 'SSTI paso a paso', 'El Pingüino de Mario', 662, 'es', 8, 638)],
  'w-deserial': [V('dvsc9zrzktM', 'Deserialización insegura en PHP y Python', 'Diseo', 853, 'es', 6, 838)],
  'w-api': [V('P8i2ily6tyE', 'Qué es JWT', 'TodoCode', 603, 'es', 13, 572)],
  'w-logic': [V('HLS2-kGHupU', 'Fallos de lógica de negocio', 'Rana Khalil', 1137, 'en', 0, 1099)],
  'w-waf': [V('Evj9qRTNTl0', 'Las cabeceras HTTP', 'HackMan', 606, 'es', 9, 572)],
  'ad-lab-attack': [V('IGYv2m1GtDA', 'Montar un laboratorio de Active Directory', 'Kr4k3n', 1236, 'es', 35, 1219)],
  'ad-enum': [V('eQLEjmg8DzU', 'Enumerar usuarios de Active Directory', 'Braiant Giraldo Villa', 545, 'es', 10, 521)],
  'ad-bloodhound': [V('RhdhLwZHZmU', 'Enumerar Active Directory con BloodHound', 'Tyler Ramsbey', 683, 'en', 0, 662)],
  'ad-llmnr': [V('Fg2gvk0qgjM', 'Envenenamiento LLMNR/NBT-NS', 'The Cyber Mentor', 496, 'en', 4, 473)],
  'ad-kerberoast': [V('GVBEibZ7e1s', 'AS-REP roasting', 'CiberDefensa Explicada', 506, 'es', 9), V('WE4K6lXmwig', 'En qué consiste un Kerberoasting', 'El Pingüino de Mario', 644, 'es', 16, 595)],
  'ad-delegation': [V('aak6ADgcEU0', 'La delegación Kerberos explicada', 'Ostorlab Academy', 535, 'en', 0, 499)],
  'ad-dcsync': [V('kpw2UW7F1_c', 'DCSync: el ataque y cómo se detecta', 'SOC Mindset', 1121, 'en', 46, 1098)],
  'ad-adcs': [V('7zbgZm55CQM', 'AD CS: de ESC1 a ESC8', 'Ostorlab Academy', 482, 'en', 0, 453)],
  'ad-defense': [V('7EUJZ9B_uYk', 'Cómo funciona LAPS', 'SoyITPro', 979, 'es', 0, 944)],
  'g-what': [V('PXMhwx0AuAo', 'Qué es GRC', 'AlbertoLopez TECH TIPS', 646, 'es', 52, 615)],
  'g-governance': [V('2qRH78b61rQ', 'En qué consiste el trabajo de un CISO', 'IMF Business School', 268, 'es', 21, 228)],
  'g-assets': [V('JaFZ-LRMqdA', 'Inventario de activos y controles', 'Luis Yanes', 528, 'es', 0, 516)],
  'g-risk-basics': [V('5OLeuzwEeng', 'Vulnerabilidad, amenaza y riesgo', 'Quanti Media Group', 226, 'es', 43, 200)],
  'g-risk-method': [V('wVo05OqzLLo', 'ISO 27005 e ISO 27001: gestión de riesgos', 'Joan Gregorio Pérez', 433, 'es', 0, 421)],
  'g-risk-matrix': [V('96vi3jPEY1U', 'Cómo se construye una matriz de riesgos', 'Grupo Fraga', 300, 'es', 0, 284)],
  'g-risk-quant': [V('8nMfIR57tLg', 'La metodología FAIR', 'Riesgos cuantitativos en español', 319, 'es', 3, 289)],
  'g-risk-treat': [V('rqO9-2JtOTk', 'Tratamiento de los riesgos (ISO 31000)', 'Ingeniería de Gestión y Control', 376, 'es', 42, 341)],
  'g-controls': [V('ByF3_CbAJFM', 'Los 18 controles CIS', 'Guía Maestra', 403)],
  'g-policies': [V('t66HqJ9aCfI', 'Redactar una política de seguridad', 'Pirani', 367, 'es', 0, 329)],
  'g-awareness': [V('AFYZSFWD-Qo', 'Kit de concienciación para empresas', 'INCIBE', 243, 'es', 8)],
  'g-thirdparty': [V('wDtrZZfEb7Y', 'Gestión de riesgos de terceros', 'Marcelo Felman', 540, 'es', 0, 522)],
  'g-bcp': [V('Dcxf5cV-f18', 'RPO y RTO', 'Asesores en Licenciamiento', 406, 'es', 0, 374), V('VeHJWm56XBc', 'Análisis de impacto en el negocio (BIA)', 'Darsux', 359)],
  'g-vuln-mgmt': [V('fBPn8Lw9Y6Q', 'Qué es la gestión de vulnerabilidades', 'InfoSeq Consulting', 570, 'es', 0, 535)],
  'g-incident-gov': [IR],
  'g-iso-overview': [V('UoSjTzkLWFI', 'Qué es un SGSI', 'UniversiK', 346, 'es', 9, 320)],
  'g-iso-scope': [V('EslS2hpJ1GY', 'Definir el alcance del SGSI', 'Field-Tested GRC', 437, 'es', 5, 413)],
  'g-iso-annex': [V('NHwkUr-u_DM', 'Los controles de ISO 27001', 'Universidad ISO', 571, 'es', 0, 524)],
  'g-iso-soa': [V('29kXfU2EDo8', 'La declaración de aplicabilidad', 'FOA ACE', 275, 'es', 7, 264)],
  'g-iso-audit-int': [V('fyXaVsexD4s', 'Tipos de auditoría', 'Seguridad Cero', 279, 'es', 7, 251)],
  'g-iso-nc': [V('bKaM6gF6w0o', 'No conformidades y acciones correctivas (ejemplo ISO 9001)', 'Global Quality Corp', 276, 'es', 17, 249)],
  'g-ens': [V('QUi0XEvh0Oc', 'El Esquema Nacional de Seguridad', 'Consultores ISO', 553)],
  'g-rgpd': [V('w7wJv4z3dbs', 'El RGPD en España', 'Julián Montero', 1087, 'es', 0, 1074)],
  'g-breach': [V('9HMAz-Dl3fI', 'Brechas de seguridad: cuándo se avisa', 'Tu Amiga DPO', 257)],
  'g-nis2': [V('eSvIbJK2I3U', 'NIS2: quién está obligado en España', 'IA en Regla', 209, 'es', 4, 182)],
  'g-dora': [V('0IOQNK9uWWU', 'DORA y la resiliencia digital', 'BillyelNinja', 478, 'es', 8, 461)],
  'g-nist-csf': [V('-IbueTZ04o0', 'Las 6 funciones del NIST CSF', 'Misión Cyber', 484, 'es', 0, 468)],
  'g-pci': [V('7IdWSlq6V1A', 'Qué es PCI DSS', 'AlbertoLopez TECH TIPS', 493)],
  'g-audit-soft': [V('Dk6DZPJsrOo', 'Entrevistar en una auditoría', 'Auditoria Interna', 599, 'es', 3)]
};

export const VIDEOS = {
  ...N, ...P,
  s01: [SOC], s02: [KC], s03: [POP], s04: [MITRE, MITRE2], s05: [EVT], s06: [WINEVENT], s07: [SYSMON], s09: [MITRE2],
  s10: [TCPIP, DNS], s11: [WIRESHARK], s12: [LOGS], s13: [SPLUNK], s14: [SPL], s17: [ALERTS],
  s19: [TRIAGE], s20: [PHISH], s22: [FP], s23: [IR], s30: [LOGS], s31: [SIGMA], s32: [HUNT],
  s34: [MFA], s35: [IAM], s36: [CT, GD],
  't-ir-cycle': [IR], 't-osi': [TCPIP], 't-mailproto': [PHISH], 't-alert-tune': [ALERTS],
  't-aws-iam': [IAM], 't-aws-ct': [CT], 't-aws-gd': [GD]
};
export const videosFor = id => VIDEOS[id] || [];
