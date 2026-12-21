# Windows Event IDs (Seguridad y Sysmon)

> Cheat sheet para memorizar con Anki. Verifica detalles en la documentación de Microsoft.

## Registro de Seguridad
| ID | Significado | Qué buscar |
|---|---|---|
| 4624 | Inicio de sesión correcto | Tipo de logon (2 interactivo, 3 red, 10 remoto), horas raras |
| 4625 | Inicio de sesión fallido | Muchos seguidos = fuerza bruta o password spraying |
| 4634 / 4647 | Cierre de sesión | Contexto de sesiones |
| 4648 | Logon con credenciales explícitas | Movimiento lateral |
| 4672 | Privilegios especiales asignados | Cuentas administrativas |
| 4688 | Proceso creado | Línea de comandos sospechosa (necesita auditoría activada) |
| 4720 | Cuenta de usuario creada | Persistencia |
| 4722 / 4725 | Cuenta habilitada / deshabilitada | Cambios inesperados |
| 4732 | Miembro añadido a grupo local | Escalada de privilegios |
| 1102 | Registro de auditoría borrado | Ocultación de rastros |

## Sysmon
| ID | Significado |
|---|---|
| 1 | Proceso creado (con línea de comandos y hash) |
| 3 | Conexión de red |
| 7 | Imagen (DLL) cargada |
| 8 | CreateRemoteThread (posible inyección) |
| 10 | Acceso a proceso (por ejemplo LSASS) |
| 11 | Archivo creado |
| 13 | Valor de registro modificado |
| 22 | Consulta DNS |

## Consulta rápida en PowerShell
```powershell
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 20
```

## Preguntas para repasar de memoria
- ¿Qué ID es un login fallido? → 4625
- ¿Qué ID de Sysmon muestra una conexión de red? → 3
- ¿Qué ID indica que borraron los logs? → 1102
