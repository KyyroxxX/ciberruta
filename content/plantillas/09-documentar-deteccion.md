---
tipo: deteccion
fecha: "{{date:YYYY-MM-DD}}"
estado: borrador
severidad: media
mitre: 
fuente_datos: 
---
# Detección · {{title}}

## 1 · Objetivo
¿Qué comportamiento malicioso quiere detectar y por qué importa?

## 2 · Hipótesis
*"Si un atacante hace X, veremos Y en la fuente Z."*

## 3 · Técnica MITRE ATT&CK
| Táctica | Técnica | ID |
|---|---|---|
| | | |

## 4 · Fuentes de datos necesarias
- [ ] Windows Security (IDs:)
- [ ] Sysmon (IDs:)
- [ ] EDR
- [ ] Firewall / proxy / DNS
- [ ] CloudTrail / GuardDuty
- [ ] Otra:

## 5 · Lógica de la detección
**Consulta (SPL, KQL o Sigma):**
```
(pega aquí la lógica)
```
**Umbrales y ventana de tiempo:**

## 6 · Falsos positivos conocidos
| Causa | Cómo distinguirlo | Exclusión propuesta |
|---|---|---|
| | | |

## 7 · Pruebas
- Cómo he generado la actividad de prueba (en mi laboratorio):
- Resultado: [ ] Detecta  [ ] No detecta  [ ] Detecta con ruido
- Capturas o enlace a [[13 Laboratorio write-up]]:

## 8 · Respuesta recomendada
Qué debe hacer el analista cuando salta (pasos cortos):
1.
2.
3.

## 9 · Severidad y prioridad
-

## 10 · Historial de cambios
| Fecha | Cambio | Motivo |
|---|---|---|
| {{date:YYYY-MM-DD}} | Creada | |
