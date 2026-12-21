/* Recursos reales (externos). gratis: 'si' | 'parcial' | 'mixto'.
   Los precios y planes gratuitos cambian: comprueba cada enlace antes de empezar.
   `chk` = fecha de la última comprobación manual (null = sin comprobar). */
const R = (id, t, url, gratis, nota = '', chk = null) => ({ id, t, url, gratis, nota, chk });
export const RESOURCES = [
  R('mitre', 'MITRE ATT&CK', 'https://attack.mitre.org', 'si', 'Base de conocimiento de tácticas y técnicas.'),
  R('navigator', 'ATT&CK Navigator', 'https://mitre-attack.github.io/attack-navigator/', 'si', 'Para marcar qué técnicas cubres.'),
  R('lockheed-kc', 'Cyber Kill Chain (Lockheed Martin)', 'https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html', 'si', 'Explicación original de las 7 fases.'),
  R('pop', 'The Pyramid of Pain (David Bianco)', 'https://detect-respond.blogspot.com/2013/03/the-pyramid-of-pain.html', 'si', 'Artículo original, corto.'),
  R('thm-free', 'TryHackMe: plan de aprendizaje gratuito', 'https://tryhackme.com/resources/blog/free-cyber-security-learning-plan', 'mixto', 'Algunas salas son Premium: si ves la corona, busca alternativa.'),
  R('sysmon', 'Sysmon (Microsoft Sysinternals)', 'https://learn.microsoft.com/sysinternals/downloads/sysmon', 'si', 'Documentación y descarga.'),
  R('sysmon-cfg', 'Configuración de Sysmon (SwiftOnSecurity)', 'https://github.com/SwiftOnSecurity/sysmon-config', 'si', 'Lee el XML: explica qué filtra y por qué.'),
  R('win-events', 'Enciclopedia del registro de seguridad de Windows', 'https://www.ultimatewindowssecurity.com/securitylog/encyclopedia/', 'si', 'Consulta cada Event ID.'),
  R('virtualbox', 'VirtualBox', 'https://www.virtualbox.org', 'si', 'Para tu laboratorio aislado.'),
  R('win-eval', 'Centro de evaluación de Microsoft', 'https://www.microsoft.com/evalcenter/', 'parcial', 'Versiones de evaluación de Windows (tiempo limitado).'),
  R('wireshark', 'Wireshark', 'https://www.wireshark.org', 'si', 'Captura y análisis de tráfico.'),
  R('splunk-dl', 'Splunk Enterprise (descarga)', 'https://www.splunk.com/en_us/download/splunk-enterprise.html', 'parcial', 'Prueba y luego licencia gratuita con límite diario. Revisa los límites actuales.'),
  R('splunk-courses', 'Cursos gratuitos de Splunk', 'https://www.splunk.com/en_us/training/free-courses.html', 'si', 'Orden: "What is Splunk?", "Intro to Splunk", "Using Fields". El catálogo cambia.'),
  R('botsv1', 'Boss of the SOC v1 (dataset)', 'https://github.com/splunk/botsv1', 'si', 'Usa la versión pequeña (solo ataques) si tu disco es limitado.'),
  R('vt', 'VirusTotal', 'https://www.virustotal.com', 'si', 'Solo con muestras públicas: lo que subes lo ven otros.'),
  R('abuseipdb', 'AbuseIPDB', 'https://www.abuseipdb.com', 'si', 'Reputación de IPs.'),
  R('urlscan', 'urlscan.io', 'https://urlscan.io', 'si', 'Análisis de URLs sospechosas (público).'),
  R('mxtoolbox', 'Analizador de cabeceras de correo', 'https://mxtoolbox.com/EmailHeaders.aspx', 'si', 'Pega solo cabeceras de ejemplo, nunca reales.'),
  R('sigma', 'SigmaHQ: reglas de detección', 'https://github.com/SigmaHQ/sigma', 'si', 'Formato abierto de reglas.'),
  R('atomic', 'Atomic Red Team', 'https://github.com/redcanaryco/atomic-red-team', 'si', 'Pruebas de técnicas ATT&CK, solo en tu laboratorio.'),
  R('letsdefend', 'LetsDefend', 'https://letsdefend.io', 'mixto', 'Simulador de SOC. Parte gratuita limitada.'),
  R('cyberdefenders', 'CyberDefenders', 'https://cyberdefenders.org', 'mixto', 'Retos blue team. Parte gratuita.'),
  R('netacad', 'Cisco Networking Academy', 'https://www.netacad.com', 'mixto', 'Cursos de redes; varios gratuitos.'),
  R('portswigger', 'Web Security Academy (PortSwigger)', 'https://portswigger.net/web-security', 'si', 'Opcional: entender cómo se ataca la web.'),
  R('sans-cheat', 'Hojas de referencia de SANS', 'https://www.sans.org/blog/the-ultimate-list-of-sans-cheat-sheets/', 'si', 'PDFs descargables.'),
  R('aws-sb', 'AWS Skill Builder', 'https://skillbuilder.aws', 'mixto', 'Cursos oficiales; hay contenido gratuito y de suscripción.'),
  R('aws-free', 'Capa gratuita de AWS', 'https://aws.amazon.com/free/', 'parcial', 'Con límites. Activa alertas de presupuesto antes de crear nada.'),
  R('aws-iam', 'IAM: buenas prácticas (AWS)', 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html', 'si', 'Privilegio mínimo, MFA, roles.'),
  R('aws-ct', 'CloudTrail (AWS)', 'https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html', 'si', 'Registro de llamadas a la API.'),
  R('aws-gd', 'GuardDuty (AWS)', 'https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html', 'si', 'Detección de amenazas gestionada.'),
  R('flaws', 'flAWS.cloud', 'http://flaws.cloud', 'si', 'Reto de errores de configuración en AWS.'),
  R('cloudgoat', 'CloudGoat (Rhino Security)', 'https://github.com/RhinoSecurityLabs/cloudgoat', 'si', 'Escenarios vulnerables en TU cuenta de AWS: vigila los costes.'),
  R('pwnedlabs', 'Pwned Labs', 'https://pwnedlabs.io', 'mixto', 'Laboratorios de cloud; parte gratuita.')
];
export const resById = Object.fromEntries(RESOURCES.map(r => [r.id, r]));
