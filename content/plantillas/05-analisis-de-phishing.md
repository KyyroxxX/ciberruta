---
tipo: phishing
fecha: "{{date:YYYY-MM-DD}}"
ticket: 
severidad: media
veredicto: pendiente
estado: abierto
mitre: T1566
---
# Análisis de phishing · {{title}}

> [!warning] Seguridad
> No abras enlaces ni adjuntos en tu equipo. Escribe las URL y dominios "defanged" (`hxxps://dominio[.]com`). Con muestras reales, analiza solo en las herramientas aprobadas por la empresa.

## 1 · Datos del correo
| Campo | Valor |
|---|---|
| Asunto | |
| Remitente visible (`From`) | |
| `Return-Path` | |
| `Reply-To` | |
| Origen técnico (primer `Received` fiable) | |
| Fecha y hora | |
| Destinatarios afectados (nº, alias) | |

## 2 · Autenticación
| SPF | DKIM | DMARC |
|---|---|---|
| pass / fail | pass / fail | pass / fail |

## 3 · Indicadores en el cuerpo
- [ ] Urgencia, miedo o premio
- [ ] Saludo genérico o tono extraño
- [ ] Petición de credenciales, pago o datos
- [ ] Suplantación de marca o persona
- [ ] Dominio parecido (typosquatting)

## 4 · URLs
| URL (defanged) | Reputación | Observaciones |
|---|---|---|
| | | |

## 5 · Adjuntos
| Nombre | Tipo | SHA256 | Reputación |
|---|---|---|---|
| | | | |

## 6 · Alcance
- ¿Alguien ha hecho clic? [ ] Sí [ ] No [ ] No se sabe
- ¿Se ha abierto o ejecutado el adjunto? [ ] Sí [ ] No [ ] No se sabe
- ¿Se han introducido credenciales? [ ] Sí [ ] No [ ] No se sabe
- ¿Otros destinatarios con el mismo correo?

## 7 · Veredicto
- [ ] Falso positivo (correo legítimo)
- [ ] Spam o marketing, sin riesgo
- [ ] Phishing sin interacción
- [ ] Phishing con interacción (escalar)

**Justificación:**

## 8 · Acciones
- [ ] Bloquear remitente, dominio y URLs
- [ ] Eliminar el correo de los buzones (según procedimiento)
- [ ] Forzar cambio de credenciales si hubo interacción
- [ ] Avisar al usuario y al equipo de seguridad
- [ ] Registrar IOCs en [[06 Registro de IOCs]]
- [ ] Escalar a N2 con [[03 Escalado a N2]]

## 9 · Respuesta modelo al usuario
> Hola, hemos revisado el correo que nos reenviaste. Es un intento de phishing, así que no hagas clic ni abras adjuntos. Ya lo hemos retirado y bloqueado. Gracias por avisar: reportarlo ayuda a proteger a todos.
