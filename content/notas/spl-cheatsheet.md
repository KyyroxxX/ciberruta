# SPL cheatsheet (Splunk)

> Añade aquí tus propias consultas a medida que las uses. Estas son plantillas básicas.

## Estructura
`búsqueda base | comando | comando`

## Comandos que debes dominar
| Comando | Para qué | Ejemplo |
|---|---|---|
| `search` / filtro base | Filtrar eventos | `index=main EventCode=4625` |
| `stats count by` | Contar por campo | `... \| stats count by src_ip` |
| `table` | Mostrar columnas | `... \| table _time, user, src_ip` |
| `sort` | Ordenar | `... \| sort - count` |
| `where` | Filtrar tras calcular | `... \| where count > 10` |
| `rex` | Extraer con regex | `... \| rex "user=(?<usuario>\w+)"` |
| `eval` | Crear/transformar campos | `... \| eval hora=strftime(_time,"%H")` |
| `timechart` | Serie temporal | `... \| timechart span=1h count` |
| `dedup` | Quitar duplicados | `... \| dedup src_ip` |
| `top` | Valores más frecuentes | `... \| top limit=10 src_ip` |

## Patrón: fuerza bruta (login fallido repetido)
```
index=main EventCode=4625
| stats count by src_ip, user
| where count > 10
| sort - count
```

## Patrón: procesos sospechosos con Sysmon
```
index=main EventCode=1 Image="*\\powershell.exe"
| table _time, host, User, CommandLine
```

## Mis consultas guardadas
-
-
-
