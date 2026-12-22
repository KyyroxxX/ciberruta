/* Datos de certificaciones verificados en fuentes oficiales el 2026-12-21. Los precios y versiones cambian: la página oficial manda. */
export const CERTS = [
    {
        "id":  "comptia-security-plus",
        "name":  "CompTIA Security+",
        "short":  "Security+",
        "vendor":  "CompTIA",
        "code":  "SY0-801",
        "level":  "Fundamental",
        "route":  [
                      "soc",
                      "grc",
                      "ir",
                      "detection"
                  ],
        "nq":  90,
        "nqText":  "hasta 90",
        "mins":  90,
        "passText":  "750 en escala 100-900",
        "price":  "Precio: consúltalo en CompTIA",
        "valid":  null,
        "format":  "Opción múltiple y preguntas prácticas (PBQ); en inglés",
        "prereq":  "Ninguno obligatorio. Recomendado ~2 años de experiencia como administrador de seguridad (V8); V7: Network+ y 2 años de experiencia.",
        "url":  "https://www.comptia.org/en-us/certifications/security/v8/",
        "objUrl":  "https://lecbyo.files.cmp.optimizely.com/download/77f3bd3223ac11f180820e495f189928",
        "checked":  "2026-12-21",
        "target":  0.8,
        "domains":  [
                        {
                            "id":  "general-security-concepts",
                            "t":  "General Security Concepts",
                            "w":  16
                        },
                        {
                            "id":  "threats-vulnerabilities-and-attacks",
                            "t":  "Threats, Vulnerabilities, and Attacks",
                            "w":  24
                        },
                        {
                            "id":  "security-architecture",
                            "t":  "Security Architecture",
                            "w":  19
                        },
                        {
                            "id":  "security-operations",
                            "t":  "Security Operations",
                            "w":  27
                        },
                        {
                            "id":  "security-program-management-and-oversight",
                            "t":  "Security Program Management and Oversight",
                            "w":  14
                        }
                    ],
        "courses":  [
                        {
                            "t":  "Professor Messer CompTIA Security+ SY0-801 (curso gratuito en vídeo)",
                            "by":  "Professor Messer",
                            "url":  "https://www.professormesser.com/sy0-801-certification-course/",
                            "type":  "freemium",
                            "price":  "",
                            "lang":  "inglés",
                            "verdict":  "Mejor punto de partida gratuito: la página carga, está actualizada a V8 y es el recurso gratis más recomendado de forma habitual; en la página consultada algunos enlaces (study group, pop quiz) aún apuntan a SY0-701. Base: página oficial del curso; no encontré comparativa independiente fiable."
                        },
                        {
                            "t":  "Professor Messer SY0-701 course (vídeos, V7)",
                            "by":  "Professor Messer",
                            "url":  "https://www.professormesser.com/security-plus/sy0-701/sy0-701-video/sy0-701-comptia-security-plus-course/",
                            "type":  "gratis",
                            "price":  "gratis",
                            "lang":  "inglés",
                            "verdict":  "Solo útil si vas a examinarte de SY0-701 antes del 2027-06-11; 121 vídeos, ~15 h según la página. Base: página del curso."
                        },
                        {
                            "t":  "CompTIA Security+ (SY0-801) Complete Certification Course",
                            "by":  "Jason Dion / Dion Training",
                            "url":  "https://www.diontraining.com/products/comptia-security-sy0-801-complete-certification-course",
                            "type":  "pago",
                            "price":  "349 USD",
                            "lang":  "inglés",
                            "verdict":  "Completo pero caro frente a opciones gratis; vale la pena solo si quieres vídeo + banco grande de preguntas en un paquete. Base: contenido de la ficha del producto; no verificadas reseñas independientes."
                        },
                        {
                            "t":  "Dion Training SY0-801 Practice Exam Pack",
                            "by":  "Jason Dion / Dion Training",
                            "url":  "https://www.diontraining.com/products/comptia-security-sy0-801-practice-exam-pack",
                            "type":  "pago",
                            "price":  "29.99 USD",
                            "lang":  "inglés",
                            "verdict":  "Opción barata para entrenar formato de examen tras estudiar con Messer; sin reseñas verificadas, valoración provisional."
                        }
                    ]
    },
    {
        "id":  "comptia-cysa-plus",
        "name":  "CompTIA Cybersecurity Analyst (CySA+)",
        "short":  "CySA+",
        "vendor":  "CompTIA",
        "code":  "CS0-004",
        "level":  "Intermedio",
        "route":  [
                      "soc",
                      "detection",
                      "ir"
                  ],
        "nq":  85,
        "nqText":  "hasta 85",
        "mins":  165,
        "passText":  "750 en escala 100-900",
        "price":  "425 USD (según CompTIA; terceros dicen 439)",
        "valid":  "3 años desde la obtención; renovación por CompTIA Continuing Education (una actividad cual…",
        "format":  "Opción múltiple y preguntas prácticas (PBQ)",
        "prereq":  "Ninguno obligatorio. Recomendado ~4 años en rol SOC/vulnerabilidades (V4); V3: Network+, Security+ o conocimiento equivalente.",
        "url":  "https://www.comptia.org/en-us/certifications/cybersecurity-analyst/v4/",
        "objUrl":  "https://lecbyo.files.cmp.optimizely.com/download/68b1eae88e5011f08868a275d699e612",
        "checked":  "2026-12-21",
        "target":  0.8,
        "domains":  [
                        {
                            "id":  "security-operations",
                            "t":  "Security Operations",
                            "w":  34
                        },
                        {
                            "id":  "vulnerability-management",
                            "t":  "Vulnerability Management",
                            "w":  26
                        },
                        {
                            "id":  "incident-response-and-management",
                            "t":  "Incident Response and Management",
                            "w":  24
                        },
                        {
                            "id":  "reporting-and-communication",
                            "t":  "Reporting and Communication",
                            "w":  16
                        }
                    ],
        "courses":  [
                        {
                            "t":  "CompTIA CySA+ (CS0-004) Complete Certification Course",
                            "by":  "Jason Dion / Dion Training",
                            "url":  "https://diontraining.com/products/comptia-cysa-cs0-004-complete-certification-course",
                            "type":  "pago",
                            "price":  "399 USD",
                            "lang":  "inglés",
                            "verdict":  "Opción de pago con contenido V4 verificable por búsqueda; caro, y no encontré reseñas independientes de la versión CS0-004."
                        },
                        {
                            "t":  "CompTIA CySA+ Video Course CS0-004",
                            "by":  "Cyberkraft Training",
                            "url":  "https://cyberkrafttraining.com/product/comptia-cysa-video-course-cs0-004/",
                            "type":  "pago",
                            "price":  "97 USD",
                            "lang":  "inglés",
                            "verdict":  "Alternativa barata, proveedor menos conocido; sin reseñas verificadas, tratar como provisional."
                        }
                    ]
    },
    {
        "id":  "aws-cloud-practitioner",
        "name":  "AWS Certified Cloud Practitioner",
        "short":  "Cloud Practitioner",
        "vendor":  "AWS",
        "code":  "CLF-C02",
        "level":  "Fundamental",
        "route":  [
                      "cloud"
                  ],
        "nq":  65,
        "nqText":  "65 (50 puntúan)",
        "mins":  90,
        "passText":  "700 en escala 100-1000 (modelo compensatorio)",
        "price":  "100 USD",
        "valid":  "3 años",
        "format":  "Opción múltiple y respuesta múltiple",
        "prereq":  "Ninguno; hasta 6 meses de exposición a AWS recomendada.",
        "url":  "https://aws.amazon.com/certification/certified-cloud-practitioner/",
        "objUrl":  "https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html",
        "checked":  "2026-12-21",
        "target":  0.8,
        "domains":  [
                        {
                            "id":  "cloud-concepts",
                            "t":  "Cloud Concepts",
                            "w":  24
                        },
                        {
                            "id":  "security-and-compliance",
                            "t":  "Security and Compliance",
                            "w":  30
                        },
                        {
                            "id":  "cloud-technology-and-services",
                            "t":  "Cloud Technology and Services",
                            "w":  34
                        },
                        {
                            "id":  "billing-pricing-and-support",
                            "t":  "Billing, Pricing, and Support",
                            "w":  12
                        }
                    ],
        "courses":  [
                        {
                            "t":  "AWS Certified Cloud Practitioner CLF-C02 Practice Exams",
                            "by":  "Tutorials Dojo",
                            "url":  "https://portal.tutorialsdojo.com/courses/aws-certified-cloud-practitioner-practice-exams/",
                            "type":  "pago",
                            "price":  "11.99 USD",
                            "lang":  "inglés",
                            "verdict":  "Muy barato y específico para CLF-C02; valoración basada solo en la ficha (modos timed/review, 65 preguntas aleatorias), no en reseñas verificadas."
                        },
                        {
                            "t":  "AWS Skill Builder (cursos digitales gratis y Cloud Practitioner Essentials)",
                            "by":  "AWS",
                            "url":  "https://skillbuilder.aws/",
                            "type":  "freemium",
                            "price":  "29 USD",
                            "lang":  "inglés",
                            "verdict":  "Imprescindible gratis como fuente oficial; el contenido de exam prep y practice exams requiere suscripción (según guía de AWS Builder). La URL raíz carga pero no pude verificar el curso concreto."
                        }
                    ]
    },
    {
        "id":  "aws-solutions-architect-associate",
        "name":  "AWS Certified Solutions Architect - Associate",
        "short":  "Solutions Architect Associate",
        "vendor":  "AWS",
        "code":  "SAA-C03",
        "level":  "Associate",
        "route":  [
                      "cloud"
                  ],
        "nq":  65,
        "nqText":  "65 (50 puntúan)",
        "mins":  130,
        "passText":  "720 en escala 100-1000 (modelo compensatorio)",
        "price":  "150 USD",
        "valid":  "3 años; se renueva aprobando la última versión o la Professional.",
        "format":  "Opción múltiple y respuesta múltiple",
        "prereq":  "Ninguno formal; recomendado 1 año de experiencia diseñando soluciones en AWS.",
        "url":  "https://aws.amazon.com/certification/certified-solutions-architect-associate/",
        "objUrl":  "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html",
        "checked":  "2026-12-21",
        "target":  0.8,
        "domains":  [
                        {
                            "id":  "design-secure-architectures",
                            "t":  "Design Secure Architectures",
                            "w":  30
                        },
                        {
                            "id":  "design-resilient-architectures",
                            "t":  "Design Resilient Architectures",
                            "w":  26
                        },
                        {
                            "id":  "design-high-performing-architectures",
                            "t":  "Design High-Performing Architectures",
                            "w":  24
                        },
                        {
                            "id":  "design-cost-optimized-architectures",
                            "t":  "Design Cost-Optimized Architectures",
                            "w":  20
                        }
                    ],
        "courses":  [
                        {
                            "t":  "AWS Certified Solutions Architect Associate (SAA-C03)",
                            "by":  "Adrian Cantrill (learn.cantrill.io)",
                            "url":  "https://learn.cantrill.io/p/aws-certified-solutions-architect-associate-saa-c03",
                            "type":  "pago",
                            "price":  "40 USD",
                            "lang":  "inglés",
                            "verdict":  "Reputado como el más profundo con demos prácticas y barato; base: precio/alcance de la página oficial y reputación general; no verifiqué reseñas independientes en esta consulta."
                        },
                        {
                            "t":  "AWS Certified Solutions Architect Associate Practice Exams (SAA-C03)",
                            "by":  "Tutorials Dojo",
                            "url":  "https://portal.tutorialsdojo.com/courses/aws-certified-solutions-architect-associate-practice-exams/",
                            "type":  "pago",
                            "price":  "11.99 USD",
                            "lang":  "inglés",
                            "verdict":  "Banco de práctica barato y alineado a SAA-C03 según la ficha; sin reseñas verificadas en esta consulta."
                        },
                        {
                            "t":  "AWS Skill Builder (Exam Prep y cursos gratuitos)",
                            "by":  "AWS",
                            "url":  "https://skillbuilder.aws/",
                            "type":  "freemium",
                            "price":  "29 USD",
                            "lang":  "inglés",
                            "verdict":  "Fuente oficial; la raíz carga pero no pude verificar el curso concreto de Exam Prep."
                        }
                    ]
    },
    {
        "id":  "aws-security-specialty",
        "name":  "AWS Certified Security - Specialty",
        "short":  "Security Specialty",
        "vendor":  "AWS",
        "code":  "SCS-C03",
        "level":  "Especialidad",
        "route":  [
                      "cloud",
                      "detection",
                      "ir"
                  ],
        "nq":  65,
        "nqText":  "65 (50 puntúan)",
        "mins":  170,
        "passText":  "750 en escala 100-1000 (modelo compensatorio)",
        "price":  "300 USD",
        "valid":  "3 años; se renueva aprobando la última versión.",
        "format":  "Opción múltiple, respuesta múltiple, ordenar y emparejar",
        "prereq":  "Ninguno obligatorio; recomendado 5 años seguridad IT y 2+ años seguridad AWS (página); guía: 3-5 años asegurando soluciones cloud.",
        "url":  "https://aws.amazon.com/certification/certified-security-specialty/",
        "objUrl":  "https://docs.aws.amazon.com/aws-certification/latest/security-specialty-03/security-specialty-03.html",
        "checked":  "2026-12-21",
        "target":  0.8,
        "domains":  [
                        {
                            "id":  "detection",
                            "t":  "Detection",
                            "w":  16
                        },
                        {
                            "id":  "incident-response",
                            "t":  "Incident Response",
                            "w":  14
                        },
                        {
                            "id":  "infrastructure-security",
                            "t":  "Infrastructure Security",
                            "w":  18
                        },
                        {
                            "id":  "identity-and-access-management",
                            "t":  "Identity and Access Management",
                            "w":  20
                        },
                        {
                            "id":  "data-protection",
                            "t":  "Data Protection",
                            "w":  18
                        },
                        {
                            "id":  "security-foundations-and-governance",
                            "t":  "Security Foundations and Governance",
                            "w":  14
                        }
                    ],
        "courses":  [
                        {
                            "t":  "AWS Certified Security - Specialty",
                            "by":  "Adrian Cantrill (learn.cantrill.io)",
                            "url":  "https://learn.cantrill.io/p/aws-certified-security-specialty",
                            "type":  "pago",
                            "price":  "80 USD",
                            "lang":  "inglés",
                            "verdict":  "ADVERTENCIA: la página no confirma cobertura de SCS-C03 (el C02 está retirado); no recomendar sin comprobar con el autor."
                        },
                        {
                            "t":  "AWS Skill Builder - Security Specialty (Exam Prep/cursos)",
                            "by":  "AWS",
                            "url":  "https://skillbuilder.aws/",
                            "type":  "freemium",
                            "price":  "29 USD",
                            "lang":  "inglés",
                            "verdict":  "Fuente oficial más segura para SCS-C03; no verifiqué el curso concreto."
                        }
                    ]
    },
    {
        "id":  "splunk-core-power-user",
        "name":  "Splunk Core Certified Power User",
        "short":  "Splunk Power User",
        "vendor":  "Splunk",
        "code":  "Splunk Core Certified Power User",
        "level":  "Intermedio",
        "route":  [
                      "soc",
                      "detection"
                  ],
        "nq":  65,
        "nqText":  "65",
        "mins":  60,
        "passText":  null,
        "price":  "130 USD",
        "valid":  null,
        "format":  "Opción múltiple",
        "prereq":  "Ninguno (sin exámenes previos).",
        "url":  "https://www.splunk.com/en_us/training/certification-track/splunk-core-certified-power-user.html",
        "objUrl":  "https://www.splunk.com/en_us/pdfs/training/splunk-test-blueprint-power-user.pdf",
        "checked":  "2026-12-21",
        "target":  0.8,
        "domains":  [
                        {
                            "id":  "using-transforming-commands-for-visualizations",
                            "t":  "Using Transforming Commands for Visualizations",
                            "w":  5
                        },
                        {
                            "id":  "filtering-and-formatting-results",
                            "t":  "Filtering and Formatting Results",
                            "w":  10
                        },
                        {
                            "id":  "correlating-events",
                            "t":  "Correlating Events",
                            "w":  15
                        },
                        {
                            "id":  "creating-and-managing-fields",
                            "t":  "Creating and Managing Fields",
                            "w":  10
                        },
                        {
                            "id":  "creating-field-aliases-and-calculated-fields",
                            "t":  "Creating Field Aliases and Calculated Fields",
                            "w":  10
                        },
                        {
                            "id":  "creating-tags-and-event-types",
                            "t":  "Creating Tags and Event Types",
                            "w":  10
                        },
                        {
                            "id":  "creating-and-using-macros",
                            "t":  "Creating and Using Macros",
                            "w":  10
                        },
                        {
                            "id":  "creating-and-using-workflow-actions",
                            "t":  "Creating and Using Workflow Actions",
                            "w":  10
                        },
                        {
                            "id":  "creating-data-models",
                            "t":  "Creating Data Models",
                            "w":  10
                        },
                        {
                            "id":  "using-the-common-information-model-cim-add-on",
                            "t":  "Using the Common Information Model (CIM) Add-On",
                            "w":  10
                        }
                    ],
        "courses":  [
                        {
                            "t":  "Splunk Free Training (Search, Fields, Knowledge Objects, Data Models, SPL2)",
                            "by":  "Splunk Education",
                            "url":  "https://www.splunk.com/en_us/training/free-courses/overview.html",
                            "type":  "gratis",
                            "price":  "gratis",
                            "lang":  "inglés",
                            "verdict":  "Primera opción: oficial, gratis y alineado con el blueprint, salvo CIM; base: lista de cursos de la página y la lista de formación sugerida del blueprint."
                        },
                        {
                            "t":  "Splunk How-To YouTube Channel y Splunk Docs",
                            "by":  "Splunk",
                            "url":  "https://docs.splunk.com/",
                            "type":  "gratis",
                            "price":  "gratis",
                            "lang":  "inglés",
                            "verdict":  "Recomendados explícitamente por el blueprint oficial como preparación; no comprobé la URL de Docs."
                        }
                    ]
    },
    {
        "id":  "microsoft-sc-200",
        "name":  "Microsoft Certified: Security Operations Analyst Associate",
        "short":  "SC-200",
        "vendor":  "Microsoft",
        "code":  "SC-200",
        "level":  "Associate",
        "route":  [
                      "soc",
                      "detection",
                      "ir"
                  ],
        "nq":  null,
        "nqText":  null,
        "mins":  100,
        "passText":  "700 (escala 1-1000 estándar de Microsoft)",
        "price":  "Depende del país",
        "valid":  "12 meses; renovación gratuita con evaluación online en Microsoft Learn.",
        "format":  "Opción múltiple y casos de estudio",
        "prereq":  "Ninguno obligatorio.",
        "url":  "https://learn.microsoft.com/en-us/credentials/certifications/exams/sc-200/",
        "objUrl":  "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-200",
        "checked":  "2026-12-21",
        "target":  0.8,
        "domains":  [
                        {
                            "id":  "manage-a-security-operations-environment",
                            "t":  "Manage a security operations environment",
                            "w":  42.5
                        },
                        {
                            "id":  "respond-to-security-incidents",
                            "t":  "Respond to security incidents",
                            "w":  37.5
                        },
                        {
                            "id":  "perform-threat-hunting",
                            "t":  "Perform threat hunting",
                            "w":  22.5
                        }
                    ],
        "courses":  [
                        {
                            "t":  "Study guide SC-200 + learning paths en Microsoft Learn (autoestudio)",
                            "by":  "Microsoft Learn",
                            "url":  "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-200",
                            "type":  "gratis",
                            "price":  "gratis",
                            "lang":  "inglés",
                            "verdict":  "Punto de partida obligatorio y gratuito; es la fuente oficial de los objetivos de la versión de octubre 2026."
                        },
                        {
                            "t":  "Practice Assessment oficial (AI Skills Navigator) y Exam Sandbox",
                            "by":  "Microsoft",
                            "url":  "https://aka.ms/SC200-PA",
                            "type":  "gratis",
                            "price":  "gratis",
                            "lang":  "inglés",
                            "verdict":  "Microsoft recomienda esta nueva evaluación de práctica y avisa de que la antigua de Learn ya no se actualiza; requiere iniciar sesión."
                        },
                        {
                            "t":  "Course SC-200T00-A: Defend against cyberthreats with Microsoft\u0027s security operations platform",
                            "by":  "Microsoft Learn (instructor-led, 4 días)",
                            "url":  "https://learn.microsoft.com/en-us/training/courses/sc-200t00",
                            "type":  "freemium",
                            "price":  "",
                            "lang":  "español/inglés",
                            "verdict":  "El material gratuito es suficiente para la mayoría; el instructor-led solo si tu empresa lo paga."
                        },
                        {
                            "t":  "Practice tests SC-200 (varios autores)",
                            "by":  "Udemy / Tutorials Dojo",
                            "url":  "https://tutorialsdojo.com/?p=32888",
                            "type":  "pago",
                            "price":  "",
                            "lang":  "inglés",
                            "verdict":  "Hay muchos bancos en Udemy, pero con calidad desigual y marketing; sin reseñas verificadas, no puedo recomendar uno concreto. No hay pruebas de que los de 2025 reflejen los objetivos de octubre 2026."
                        }
                    ]
    },
    /* ---- Añadidas el 2026-12-22. Solo figuran los datos leídos ese día en la página oficial de cada una;
       lo que la página no dice queda vacío. `note` avisa cuando el examen es práctico. ---- */
    { "id": "blue-team-level-1", "name": "Blue Team Level 1", "short": "BTL1", "vendor": "Security Blue Team", "code": "BTL1", "level": "Práctica · entrada", "route": ["soc", "ir", "detection"],
      "nq": null, "nqText": "", "mins": null, "passText": "Consúltalo en la web oficial", "price": "Precio: consúltalo en Security Blue Team", "valid": null,
      "format": "Examen práctico de investigación de un incidente", "prereq": "Ninguno. La propia entidad recomienda completar antes todos los laboratorios del curso.",
      "url": "https://www.securityblue.team/certifications/blue-team-level-1", "objUrl": "", "checked": "2026-12-22", "target": 0.8,
      "note": "El examen es práctico y no publica pesos por área: el reparto es orientativo. Estas preguntas miden la teoría de cada área; la preparación real es resolver investigaciones completas.",
      "domains": [{ "id": "security-fundamentals", "t": "Security Fundamentals", "w": 10 }, { "id": "phishing-analysis", "t": "Phishing Analysis", "w": 18 }, { "id": "threat-intelligence", "t": "Threat Intelligence", "w": 18 }, { "id": "digital-forensics", "t": "Digital Forensics", "w": 18 }, { "id": "siem", "t": "SIEM", "w": 18 }, { "id": "incident-response", "t": "Incident Response", "w": 18 }],
      "courses": [{ "t": "Curso oficial BTL1 (incluido con la certificación)", "by": "Security Blue Team", "url": "https://www.securityblue.team/certifications/blue-team-level-1", "type": "pago", "price": "", "lang": "inglés", "verdict": "El material oficial; la página indica unas 30 horas de contenido." },
                  { "t": "Blue Team Labs Online", "by": "Security Blue Team", "url": "https://blueteamlabs.online/", "type": "freemium", "price": "", "lang": "inglés", "verdict": "Investigaciones del mismo estilo que el examen." },
                  { "t": "CyberDefenders", "by": "CyberDefenders", "url": "https://cyberdefenders.org/blue-team-training/", "type": "freemium", "price": "", "lang": "inglés", "verdict": "Más casos de práctica por dificultad." }] },
    { "id": "giac-gcih", "name": "GIAC Certified Incident Handler", "short": "GCIH", "vendor": "GIAC", "code": "GCIH", "level": "Intermedio", "route": ["soc", "ir"],
      "nq": 106, "nqText": "106", "mins": 240, "passText": "69 % mínimo (confírmalo en tu cuenta de GIAC)", "price": "Precio: consúltalo en GIAC", "valid": null,
      "format": "Un examen supervisado de opción múltiple con parte práctica en laboratorio (CyberLive)", "prereq": "Ninguno obligatorio.",
      "url": "https://www.giac.org/certifications/certified-incident-handler-gcih/", "objUrl": "", "checked": "2026-12-22", "target": 0.8,
      "note": "GIAC publica las áreas que cubre el examen, pero no su peso: aquí se reparten a partes iguales.",
      "domains": [{ "id": "incident-handling", "t": "Incident handling and computer crime investigation", "w": 34 }, { "id": "hacker-exploits", "t": "Computer and network hacker exploits", "w": 33 }, { "id": "hacker-tools", "t": "Hacker tools (Nmap, Metasploit and Netcat)", "w": 33 }],
      "courses": [{ "t": "Página oficial de GCIH", "by": "GIAC", "url": "https://www.giac.org/certifications/certified-incident-handler-gcih/", "type": "pago", "price": "", "lang": "inglés", "verdict": "Va ligada a un curso de SANS; lo habitual es que la pague la empresa." }] },
    { "id": "ine-ejpt", "name": "eJPT (Junior Penetration Tester)", "short": "eJPT", "vendor": "INE Security", "code": "eJPT", "level": "Práctica · entrada", "route": ["pentest"],
      "nq": null, "nqText": "", "mins": null, "passText": "Consúltalo en la web oficial", "price": "Precio: consúltalo en INE", "valid": "3 años",
      "format": "Examen práctico sobre un entorno simulado", "prereq": "Ninguno. Hace falta una suscripción a INE y un vale de examen; el vale caduca a los 180 días e incluye un reintento.",
      "url": "https://ine.com/security/certifications/ejpt-certification", "objUrl": "", "checked": "2026-12-22", "target": 0.8,
      "note": "El examen es práctico. Los dominios y sus pesos son los oficiales; estas preguntas miden la teoría, y la preparación real es resolver máquinas.",
      "domains": [{ "id": "assessment-methodologies", "t": "Assessment Methodologies", "w": 25 }, { "id": "host-network-auditing", "t": "Host and Networking Auditing", "w": 25 }, { "id": "host-network-pentesting", "t": "Host and Network Penetration Testing", "w": 35 }, { "id": "web-app-pentesting", "t": "Web Application Penetration Testing", "w": 15 }],
      "courses": [{ "t": "Página oficial de eJPT", "by": "INE Security", "url": "https://ine.com/security/certifications/ejpt-certification", "type": "pago", "price": "", "lang": "inglés", "verdict": "El curso preparatorio oficial está en la suscripción de INE." },
                  { "t": "TryHackMe", "by": "TryHackMe", "url": "https://tryhackme.com/", "type": "freemium", "price": "", "lang": "inglés", "verdict": "La ruta Jr Penetration Tester cubre lo mismo con más práctica guiada." },
                  { "t": "DockerLabs", "by": "DockerLabs", "url": "https://dockerlabs.es/", "type": "gratis", "price": "", "lang": "español", "verdict": "Máquinas gratuitas en español para coger soltura." }] },
    { "id": "tcm-pnpt", "name": "Practical Network Penetration Tester", "short": "PNPT", "vendor": "TCM Security", "code": "PNPT", "level": "Práctica · intermedio", "route": ["pentest"],
      "nq": null, "nqText": "", "mins": null, "passText": "Comprometer el controlador de dominio, entregar el informe y defenderlo", "price": "Precio: consúltalo en TCM Security", "valid": "No caduca",
      "format": "Práctico: 5 días para el pentest, 2 días para el informe y una defensa en directo de 15 minutos", "prereq": "Ninguno obligatorio. Incluye un reintento gratuito.",
      "url": "https://certifications.tcm-sec.com/pnpt/", "objUrl": "", "checked": "2026-12-22", "target": 0.8,
      "note": "El examen es práctico y no tiene dominios con peso oficial: esta división sale de lo que la web dice que hay que hacer.",
      "domains": [{ "id": "osint", "t": "OSINT y reconocimiento", "w": 20 }, { "id": "external-pentest", "t": "Pentest externo y acceso inicial", "w": 25 }, { "id": "active-directory", "t": "Explotación de Active Directory", "w": 35 }, { "id": "reporting", "t": "Informe y defensa", "w": 20 }],
      "courses": [{ "t": "TCM Security Academy", "by": "TCM Security", "url": "https://academy.tcm-sec.com/", "type": "pago", "price": "", "lang": "inglés", "verdict": "La formación de la propia entidad; la web indica más de 45 horas incluidas con el vale." },
                  { "t": "GOAD", "by": "Orange Cyberdefense", "url": "https://github.com/Orange-Cyberdefense/GOAD", "type": "gratis", "price": "", "lang": "inglés", "verdict": "Laboratorio de Active Directory para practicar la parte que más pesa." }] },
    { "id": "portswigger-bscp", "name": "Burp Suite Certified Practitioner", "short": "BSCP", "vendor": "PortSwigger", "code": "BSCP", "level": "Práctica · intermedio", "route": ["pentest"],
      "nq": null, "nqText": "", "mins": 240, "passText": "Completar las dos aplicaciones en el tiempo", "price": "Precio: consúltalo en PortSwigger", "valid": "5 años",
      "format": "Práctico: 4 horas, dos aplicaciones vulnerables que se resuelven por etapas", "prereq": "Suscripción activa a Burp Suite Professional y verificación de identidad.",
      "url": "https://portswigger.net/web-security/certification", "objUrl": "https://portswigger.net/web-security/certification/how-it-works", "checked": "2026-12-22", "target": 0.8,
      "note": "El examen es práctico y no tiene dominios con peso oficial: esta división agrupa las clases de vulnerabilidad de la Academy.",
      "domains": [{ "id": "server-side", "t": "Vulnerabilidades del lado del servidor", "w": 40 }, { "id": "client-side", "t": "Vulnerabilidades del lado del cliente", "w": 30 }, { "id": "advanced", "t": "Temas avanzados y encadenamiento", "w": 30 }],
      "courses": [{ "t": "PortSwigger Web Security Academy", "by": "PortSwigger", "url": "https://portswigger.net/web-security", "type": "gratis", "price": "", "lang": "inglés", "verdict": "El temario del examen es este, y es gratuito." }] },
    { "id": "offsec-oscp", "name": "OffSec Certified Professional (OSCP+)", "short": "OSCP", "vendor": "OffSec", "code": "PEN-200", "level": "Práctica · avanzado", "route": ["pentest"],
      "nq": null, "nqText": "", "mins": 1425, "passText": "Puntuación escalada desde el 1-12-2026: ya no hay una suma fija de puntos para aprobar", "price": "Precio: consúltalo en OffSec", "valid": "La designación OSCP+ caduca a los 3 años",
      "format": "Práctico y supervisado: 23 h 45 min sobre 3 máquinas independientes (60 puntos brutos) y un conjunto de Active Directory (40 puntos brutos), más 24 h para entregar el informe", "prereq": "Ninguno obligatorio.",
      "url": "https://www.offsec.com/courses/pen-200/", "objUrl": "https://help.offsec.com/hc/en-us/articles/360040165632-OSCP-Exam-Guide", "checked": "2026-12-22", "target": 0.8,
      "note": "El examen es práctico. El reparto de puntos es el oficial (60 % máquinas independientes, 40 % Active Directory); la división por temas es orientativa.",
      "domains": [{ "id": "enumeration", "t": "Enumeración y recogida de información", "w": 20 }, { "id": "exploitation", "t": "Explotación y acceso inicial", "w": 20 }, { "id": "privilege-escalation", "t": "Escalada de privilegios en Linux y Windows", "w": 20 }, { "id": "active-directory", "t": "Active Directory", "w": 40 }],
      "courses": [{ "t": "PEN-200 (curso oficial)", "by": "OffSec", "url": "https://www.offsec.com/courses/pen-200/", "type": "pago", "price": "", "lang": "inglés", "verdict": "El curso y el laboratorio oficiales." },
                  { "t": "Hack The Box Academy", "by": "Hack The Box", "url": "https://academy.hackthebox.com/", "type": "freemium", "price": "", "lang": "inglés", "verdict": "Buena base previa, módulo a módulo." },
                  { "t": "IppSec", "by": "IppSec", "url": "https://ippsec.rocks/", "type": "gratis", "price": "", "lang": "inglés", "verdict": "Busca cualquier técnica y mira cómo se aplica en una máquina." }] },
    { "id": "pecb-iso-27001-li", "name": "ISO/IEC 27001 Lead Implementer", "short": "ISO 27001", "vendor": "PECB", "code": "ISO/IEC 27001 LI", "level": "Intermedio", "route": ["grc"],
      "nq": 80, "nqText": "80", "mins": null, "passText": "70 %", "price": "Precio: consúltalo en PECB o en el centro de formación", "valid": "3 años",
      "format": "Opción múltiple con tres respuestas, sueltas y por escenarios. Se puede consultar la norma impresa y el material del curso", "prereq": "Para la credencial de Lead Implementer PECB pide 5 años de experiencia (2 en gestión de seguridad de la información) y 300 horas de proyecto; hay credenciales de menor nivel con menos requisitos.",
      "url": "https://pecb.com/en/education-and-certification-for-individuals/iso-iec-27001/iso-iec-27001-lead-implementer", "objUrl": "https://pecb.com/pdf/candidate-handbooks/pecb-candidate-handbook-iso-27001-lead-implementer-mc.pdf", "checked": "2026-12-22", "target": 0.8,
      "note": "Los siete dominios y su número de preguntas son los del manual oficial de PECB. Otras entidades certifican la misma norma con condiciones distintas.",
      "domains": [{ "id": "fundamentals", "t": "Fundamental principles and concepts of an ISMS", "w": 19 }, { "id": "requirements", "t": "ISMS requirements", "w": 15 }, { "id": "planning", "t": "Planning of an ISMS implementation", "w": 22 }, { "id": "implementation", "t": "Implementation of an ISMS", "w": 17 }, { "id": "monitoring", "t": "Monitoring and measurement of an ISMS", "w": 13 }, { "id": "improvement", "t": "Continual improvement of an ISMS", "w": 8 }, { "id": "audit-preparation", "t": "Preparation for an ISMS certification audit", "w": 6 }],
      "courses": [{ "t": "27001Academy", "by": "Advisera", "url": "https://advisera.com/27001academy/", "type": "freemium", "price": "", "lang": "inglés", "verdict": "Explicaciones claras de la norma y cursos introductorios gratuitos." }] },
    { "id": "isaca-cisa", "name": "Certified Information Systems Auditor", "short": "CISA", "vendor": "ISACA", "code": "CISA", "level": "Avanzado", "route": ["grc"],
      "nq": 150, "nqText": "150", "mins": null, "passText": "Consúltalo en ISACA", "price": "Precio: consúltalo en ISACA", "valid": null,
      "format": "Examen de opción múltiple", "prereq": "Para obtener la certificación hacen falta 5 o más años de experiencia profesional en auditoría, control o seguridad de sistemas, verificada, y solicitarla en los 5 años siguientes a aprobar.",
      "url": "https://www.isaca.org/credentialing/cisa", "objUrl": "https://www.isaca.org/credentialing/cisa/cisa-exam-content-outline", "checked": "2026-12-22", "target": 0.8,
      "domains": [{ "id": "auditing-process", "t": "Information Systems Auditing Process", "w": 18 }, { "id": "governance-management-it", "t": "Governance & Management of IT", "w": 18 }, { "id": "acquisition-development", "t": "Information Systems Acquisition, Development & Implementation", "w": 12 }, { "id": "operations-resilience", "t": "Information Systems Operations & Business Resilience", "w": 26 }, { "id": "protection-assets", "t": "Protection of Information Assets", "w": 26 }],
      "courses": [{ "t": "Página oficial de CISA", "by": "ISACA", "url": "https://www.isaca.org/credentialing/cisa", "type": "pago", "price": "", "lang": "inglés", "verdict": "El manual y el banco de preguntas oficiales se compran ahí." }] },
    { "id": "isaca-cism", "name": "Certified Information Security Manager", "short": "CISM", "vendor": "ISACA", "code": "CISM", "level": "Avanzado", "route": ["grc"],
      "nq": 150, "nqText": "150", "mins": null, "passText": "Consúltalo en ISACA", "price": "Precio: consúltalo en ISACA", "valid": null,
      "format": "Examen de opción múltiple", "prereq": "Exige experiencia laboral verificada en gestión de seguridad: comprueba cuánta en ISACA.",
      "url": "https://www.isaca.org/credentialing/cism", "objUrl": "https://www.isaca.org/credentialing/cism/cism-exam-content-outline", "checked": "2026-12-22", "target": 0.8,
      "domains": [{ "id": "governance", "t": "Information Security Governance", "w": 18 }, { "id": "risk-management", "t": "Information Security Risk Management", "w": 20 }, { "id": "security-program", "t": "Information Security Program", "w": 33 }, { "id": "incident-management", "t": "Incident Management", "w": 29 }],
      "courses": [{ "t": "Página oficial de CISM", "by": "ISACA", "url": "https://www.isaca.org/credentialing/cism", "type": "pago", "price": "", "lang": "inglés", "verdict": "El material oficial de estudio se compra ahí." }] }
];
