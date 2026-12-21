---
tipo: triage
fecha: "{{date:YYYY-MM-DD}}"
hora: "{{time:HH:mm}}"
ticket: 
fuente: 
severidad: media
veredicto: pendiente
estado: abierto
mitre: 
---
# Triage · {{title}}

> [!warning] Confidencialidad
> Nunca escribas aquí nombres reales de clientes, usuarios, hosts ni IPs internas. Usa alias (`CLIENTE-A`, `HOST-01`, `USER-01`). El registro oficial vive en el sistema de tickets de la empresa; esta nota es tu copia personal y anonimizada para aprender.

## 1 · La alerta
| Campo | Dato |
|---|---|
| Nombre de la regla | |
| Fuente (SIEM / EDR / correo / otro) | |
| Hora (con zona horaria) | |
| Activos implicados (alias) | |
| Usuario implicado (alias) | |
| Número de ticket | |

## 2 · Contexto rápido
- [ ] ¿Es una alerta conocida o ruidosa? ¿Cuántas veces ha saltado antes?
- [ ] ¿El activo es crítico (servidor, directivo, dominio)?
- [ ] ¿Hay un cambio, mantenimiento o actividad planificada que lo explique?
- [ ] ¿El mismo usuario, host o IP aparece en otras alertas?

## 3 · Investigación
- [ ] Revisar los eventos justo antes y después de la alerta
- [ ] Comprobar la reputación de IPs, dominios y hashes (VirusTotal, AbuseIPDB)
- [ ] Mirar el EDR del host (procesos, conexiones, detecciones)
- [ ] Mirar el historial del usuario (inicios de sesión, ubicaciones, horarios)
- [ ] Comparar con casos anteriores parecidos

**Consulta o búsqueda usada:**
```
(pega aquí la consulta SPL/KQL sin datos reales)
```

## 4 · Hallazgos
-

## 5 · Veredicto
- [ ] Falso positivo
- [ ] Verdadero positivo benigno (actividad real pero legítima)
- [ ] Verdadero positivo malicioso
- [ ] Inconcluso, escalar

**Justificación (3 líneas máximo):**
-

## 6 · Acción
- [ ] Cerrar con nota clara
- [ ] Escalar a N2 (usar [[03 Escalado a N2]])
- [ ] Contener según playbook
- [ ] Proponer ajuste de la regla (usar [[09 Documentar detección]])

## 7 · Tiempo
Inicio: · Fin: · Duración:

## 8 · Qué he aprendido de este caso
-
