# Comandos útiles para investigar

> [!warning] Usa esto solo en tu laboratorio o en sistemas donde tengas autorización. En el trabajo, sigue siempre los procedimientos del equipo y no ejecutes nada en equipos de clientes sin permiso. Son comandos de **lectura**, para investigar sin cambiar nada.

## Windows (PowerShell)
| Para qué | Comando |
|---|---|
| Procesos en ejecución | `Get-Process` |
| Ruta y línea de comandos de procesos | `Get-CimInstance Win32_Process \| Select Name, ProcessId, CommandLine` |
| Conexiones de red activas | `Get-NetTCPConnection \| Where State -eq Established` |
| Inicios de sesión fallidos | `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 50` |
| Procesos creados (4688) | `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4688} -MaxEvents 50` |
| Eventos de Sysmon | `Get-WinEvent -LogName 'Microsoft-Windows-Sysmon/Operational' -MaxEvents 50` |
| Hash de un archivo | `Get-FileHash .\archivo.exe -Algorithm SHA256` |
| Quién soy y con qué permisos | `whoami /all` |
| Usuarios locales | `Get-LocalUser` |
| Tareas programadas | `Get-ScheduledTask \| Where State -ne Disabled` |
| Servicios | `Get-Service \| Where Status -eq Running` |

## Windows (cmd)
| Para qué | Comando |
|---|---|
| Conexiones y proceso asociado | `netstat -ano` |
| Procesos | `tasklist` |
| Resolución DNS | `nslookup dominio.com` |
| Hash de un archivo | `certutil -hashfile archivo.exe SHA256` |

## Linux
| Para qué | Comando |
|---|---|
| Últimos accesos | `last -n 20` |
| Accesos fallidos | `lastb \| head` |
| Puertos en escucha | `ss -tulpn` |
| Procesos | `ps aux --sort=-%cpu \| head` |
| Logs de autenticación | `grep "Failed password" /var/log/auth.log` |
| Servicios y logs | `journalctl -u ssh --since "1 hour ago"` |
| Hash de un archivo | `sha256sum archivo` |

## Tratamiento de logs (muy útil para los scripts semanales)
| Para qué | Comando |
|---|---|
| IPs únicas con su recuento | `grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' log.txt \| sort \| uniq -c \| sort -nr` |
| Cabecera y columnas de un CSV | `head -n 5 datos.csv` |
| Campo concreto de un JSON | `jq '.campo' archivo.json` |

## Red y reputación
| Para qué | Comando o web |
|---|---|
| Consulta DNS | `dig dominio.com` |
| Información de registro | `whois dominio.com` |
| Cabeceras HTTP sin abrir la web | `curl -I https://dominio.com` (solo en laboratorio) |
| Reputación de IP, dominio o hash | VirusTotal, AbuseIPDB |

## Mis comandos
-
