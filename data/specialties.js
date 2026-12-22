/* Especialidades y rutas de carrera.
   Los sueldos son ESTIMACIONES orientativas (euros brutos/año, España salvo que se indique), no datos verificados:
   se contrastan con ofertas reales en la sección Mercado. Las certificaciones y precios hay que confirmarlos en la web oficial. */
export const SPECIALTIES = {
  soc: {
    t: 'Analista SOC → N2 → N3', icon: '🛡️', blurb: 'Vigilar, investigar y responder a alertas. Puerta de entrada más común.',
    pay: 'N1 24–30k · N2 38–55k · N3/lead 55–75k (estimación)',
    stages: [
      { id: 'n1', t: 'Base y N1', months: '0–12', skills: ['Triage', 'Windows/Sysmon', 'Splunk o Sentinel', 'MITRE', 'Informes'], steps: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'], certs: ['Splunk Core Certified Power User', 'AWS Cloud Practitioner'] },
      { id: 'n2', t: 'N2 y criterio', months: '12–36', skills: ['Detección (Sigma/SPL)', 'Hunting básico', 'Python', 'Forense ligero'], steps: ['m7', 'm8'], certs: ['Una cert de blue team práctica (p. ej. BTL1)', 'GCIH (si la empresa la paga)'] },
      { id: 'n3', t: 'Especialización', months: '36+', skills: ['Detection engineering', 'IR', 'Cloud'], steps: ['m15', 'm9'], certs: ['AWS Security Specialty'] }
    ]
  },
  kyrox: {
    t: 'Plan Kyrox: de SOC N1 a AWS Security', icon: '🚀', blurb: 'Entras por un SOC, subes a N2 con criterio y saltas a seguridad cloud, donde hay más sueldo y más remoto.',
    pay: 'N1 24–30k · N2 38–55k · cloud security 55–75k en España (estimación)',
    stages: [
      { id: 'k1', t: 'Rendir desde el primer día en el SOC', months: '0–6', skills: ['Triage', 'Logs de Windows', 'SIEM', 'Informes y escalado'], steps: ['m1', 'm5', 'm2', 'm4', 'm6'], certs: ['Security+', 'Blue Team Level 1'] },
      { id: 'k2', t: 'Camino a N2', months: '6–18', skills: ['Redes a fondo', 'Detección', 'Hunting', 'Python', 'Proyecto propio'], steps: ['m3', 'm7', 'm8'], certs: ['Splunk Power User o SC-200, según el SIEM de tu empresa'] },
      { id: 'k3', t: 'Salto a AWS Security', months: '18–36', skills: ['IAM', 'VPC', 'CloudTrail y GuardDuty', 'Respuesta en cloud', 'Seguridad como código'], steps: ['m15', 'm16', 'm9'], certs: ['AWS Solutions Architect Associate', 'AWS Security Specialty'] }
    ]
  },
  detection: {
    t: 'Detection / SIEM Engineer', icon: '🎯', blurb: 'Diseñar y mantener las detecciones y la plataforma SIEM. Muy valorado.',
    pay: '50–70k (estimación); más en producto o remoto',
    stages: [
      { id: 'd1', t: 'Base SOC', months: '0–12', skills: ['Logs', 'SPL/KQL', 'MITRE'], steps: ['m1', 'm2', 'm4'], certs: ['Splunk Core Certified Power User'] },
      { id: 'd2', t: 'Detección', months: '12–30', skills: ['Sigma', 'Regex', 'Python', 'Pruebas de detección'], steps: ['m7', 'm8'], certs: ['Splunk Core Certified Advanced Power User o Splunk Enterprise Security (comprobar vigentes)'] },
      { id: 'd3', t: 'Ingeniería', months: '30+', skills: ['CI/CD de reglas', 'Cloud logging', 'Automatización'], steps: ['m15', 'm9'], certs: ['AWS Security Specialty'] }
    ]
  },
  cloud: {
    t: 'Cloud Security (AWS)', icon: '☁️', blurb: 'Proteger entornos en la nube. Salario alto y más opciones de trabajo remoto.',
    pay: '55–75k en España; 70–120k remoto europeo (estimación)',
    stages: [
      { id: 'c1', t: 'Base', months: '0–12', skills: ['Redes', 'Linux', 'Logs', 'Conceptos de seguridad'], steps: ['m1', 'm15', 'm2', 'm3'], certs: ['AWS Cloud Practitioner'] },
      { id: 'c2', t: 'AWS práctico', months: '12–24', skills: ['IAM', 'VPC', 'CloudTrail', 'GuardDuty', 'Terraform básico'], steps: ['m16', 'm4', 'm9'], certs: ['AWS Solutions Architect Associate'] },
      { id: 'c3', t: 'Especialista', months: '24+', skills: ['Seguridad como código', 'Respuesta cloud', 'Arquitectura'], steps: ['m8'], certs: ['AWS Security Specialty'] }
    ]
  },
  ir: {
    t: 'Respuesta a incidentes / DFIR', icon: '🚨', blurb: 'Contener y analizar incidentes. Mucha presión y muy bien valorado.',
    pay: '45–70k (estimación)',
    stages: [
      { id: 'i1', t: 'Base SOC', months: '0–18', skills: ['Triage', 'Windows', 'Red'], steps: ['m1', 'm2', 'm3', 'm5', 'm6'], certs: [] },
      { id: 'i2', t: 'Forense e IR', months: '18–36', skills: ['Memoria', 'Disco', 'Línea temporal', 'Malware básico'], steps: ['m7', 'm8'], certs: ['GCIH o equivalente'] }
    ]
  },
  pentest: {
    t: 'Pentesting / Red team', icon: '⚔️', blurb: 'Atacar para mejorar. Ya tienes eJPT: buena base.',
    pay: '28–50k junior; 45–70k senior (estimación; ofertas reales en Mercado)',
    stages: [
      { id: 'p1', t: 'Base ofensiva', months: '0–12', skills: ['Web', 'Redes', 'Linux', 'AD básico'], steps: ['m3', 'm10', 'm11'], certs: ['eJPT (ya)', 'PNPT o equivalente'] },
      { id: 'p2', t: 'Pentester', months: '12–30', skills: ['Active Directory', 'Web avanzada', 'Informes'], steps: ['m12', 'm2'], certs: ['OSCP (muy pedida en ofertas)'] }
    ]
  },
  grc: {
    t: 'GRC / Gestión de riesgos', icon: '📋', blurb: 'Normativa, auditoría y riesgos. Menos técnico, buena progresión.',
    pay: '35–60k (estimación)', stages: [
      { id: 'g1', t: 'Base y riesgos', months: '0–12', skills: ['Riesgos', 'Controles', 'Políticas'], steps: ['m1', 'm13'], certs: ['ISO 27001 Foundation (comprobar)'] },
      { id: 'g2', t: 'Normativa y auditoría', months: '12–30', skills: ['ISO 27001', 'ENS', 'RGPD', 'NIS2', 'Auditoría'], steps: ['m14', 'm6'], certs: ['ISO 27001 Lead Implementer/Auditor (comprobar)'] }
    ]
  }
};

/* Hábito diario de mentor: cada día algo de cada tipo, adaptado al tiempo disponible */
export const DAILY_RULES = {
  warm: 'Repasa 5–10 minutos tarjetas pendientes antes de nada nuevo.',
  focus: 'Un paso del curso (el siguiente de tu ruta).',
  output: 'Termina dejando algo escrito: una nota, una consulta o un write-up.',
  weekly: 'Una vez por semana: revisa objetivos, mira Mercado y ajusta la ruta.'
};
