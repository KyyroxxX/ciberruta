# Guía de redacción de notas e informes

> Un analista bueno no es solo el que investiga bien: es el que lo cuenta de forma que otro lo entienda en 30 segundos.

## Principios
1. **Lo importante, primero.** Veredicto y acción en la primera línea.
2. **Hechos, no opiniones.** Separa lo que **sabes** de lo que **crees**.
3. **Cada afirmación, con evidencia.** Consulta, log o captura.
4. **Hora siempre con zona horaria** (mejor UTC).
5. **Una idea por frase.** Frases cortas, sin relleno.
6. **Cualquiera debe poder repetirlo.** Apunta la consulta que usaste.
7. **Sin culpas.** Describe lo ocurrido, no a las personas.
8. **Sin datos innecesarios.** Menos es más, y nunca datos sensibles fuera de su sitio.

## Estructura de una nota de cierre (4 líneas)
1. **Qué era:** alerta y activo implicado.
2. **Qué comprobé:** 2 o 3 puntos.
3. **Conclusión:** falso positivo / verdadero positivo y por qué.
4. **Acción:** cierre, escalado o contención.

**Ejemplo:**
> Alerta de fuerza bruta contra el servidor HOST-01. Revisados los inicios de sesión de las últimas 2 horas: 14 fallos desde una IP interna del equipo de sistemas, seguidos de un acceso correcto de la cuenta de servicio habitual. Coincide con el cambio de contraseña planificado según el ticket. Falso positivo. Se cierra sin acción y se propone excluir la cuenta de servicio de la regla.

## Frases útiles (ES / EN)
| Español | English |
|---|---|
| Se ha detectado actividad sospechosa en… | Suspicious activity was detected on… |
| No hay evidencia de compromiso | There is no evidence of compromise |
| Se recomienda escalar porque… | Escalation is recommended because… |
| Pendiente de confirmación por… | Pending confirmation from… |
| Se ha contenido el equipo afectado | The affected host has been contained |
| Falso positivo causado por… | False positive caused by… |
| Causa raíz probable | Probable root cause |
| Impacto: bajo / medio / alto | Impact: low / medium / high |
| Se requiere acción por parte de… | Action is required from… |
| A la espera de respuesta del usuario | Awaiting user response |

## Errores frecuentes
- Escribir "parece raro" sin decir por qué.
- Cerrar sin explicar el razonamiento.
- Escalar sin resumen ni evidencias.
- Mezclar horas de zonas distintas.
- Copiar una conclusión sin comprobarla.

## Checklist antes de cerrar un caso
- [ ] El veredicto está claro y justificado
- [ ] Hay evidencias y la consulta usada
- [ ] Horas con zona horaria
- [ ] Si hay acción pendiente, tiene responsable
- [ ] Alguien ajeno lo entendería en 30 segundos
