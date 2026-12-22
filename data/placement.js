/* Preguntas de la prueba de nivel para los módulos sin pasos guiados suficientes.
   Nivel intermedio: quien trabaja en ello las responde sin dudar. Formato: [pregunta, respuesta correcta].
   Las opciones falsas salen de las demás respuestas del mismo módulo, así que todas tienen forma parecida. */
export const PLACEMENT = {
  m6: [
    ['¿Qué debe ir en la primera línea de un informe de incidente para dirección?', 'El impacto para el negocio y la decisión que se necesita, sin jerga técnica.'],
    ['¿Qué diferencia un hecho de una hipótesis en un informe?', 'El hecho está respaldado por una evidencia citada; la hipótesis se marca como tal y dice qué falta por comprobar.'],
    ['¿Qué datos mínimos necesita quien recibe un escalado?', 'Qué ha pasado, a quién afecta, qué evidencias hay, qué se ha hecho ya y qué se pide exactamente.'],
    ['¿Para qué sirve la línea de tiempo en un informe?', 'Para ordenar los eventos con su hora y su fuente, de modo que cualquiera pueda reconstruir el incidente.'],
    ['¿Cuándo se escala sin terminar la investigación?', 'Cuando hay indicios de impacto grave o de propagación y esperar aumenta el daño.'],
    ['¿Qué es un traspaso de turno bien hecho?', 'Un resumen escrito de lo abierto, lo pendiente y lo decidido, que no obliga al siguiente a preguntarte.'],
    ['¿Por qué se anota la zona horaria de cada evidencia?', 'Porque mezclar horas locales y UTC rompe la línea de tiempo y lleva a conclusiones falsas.'],
    ['¿Qué va en las lecciones aprendidas de un incidente?', 'Qué falló en la detección o la respuesta y qué cambio concreto se hará, con responsable y fecha.']
  ],
  m8: [
    ['¿Qué mide la precisión de una regla de detección?', 'Qué proporción de las alertas que genera corresponden a actividad maliciosa de verdad.'],
    ['¿Qué es una hipótesis de hunting?', 'Una suposición comprobable sobre una técnica de ataque, con los datos donde debería verse si ocurriera.'],
    ['¿Por qué detectar comportamiento aguanta más que detectar indicadores?', 'Porque cambiar una IP o un hash le cuesta poco al atacante, y cambiar su técnica le cuesta mucho.'],
    ['¿Qué es Sigma?', 'Un formato genérico para escribir detecciones una vez y convertirlas a la sintaxis de cada SIEM.'],
    ['¿Cómo se prueba una detección antes de ponerla en producción?', 'Ejecutando la técnica en laboratorio y pasando la regla sobre datos históricos para medir el ruido.'],
    ['¿Qué problema tiene una regla que busca solo el nombre de un ejecutable?', 'Que se evita renombrando el archivo; conviene apoyarse en la línea de comandos o en el proceso padre.'],
    ['¿Qué tarea de un SOC conviene automatizar primero?', 'El enriquecimiento repetitivo de alertas: reputación de IP, dominio y hash antes de que las vea el analista.'],
    ['¿Qué indica un proceso de Office que lanza PowerShell?', 'Una relación padre-hijo anómala, típica de un documento con macro o de un exploit.']
  ],
  m9: [
    ['¿Cómo se evalúa una petición en IAM cuando hay un permitir y un denegar explícito?', 'Gana siempre el denegar explícito; sin ningún permitir, la petición se deniega por defecto.'],
    ['¿Qué diferencia un grupo de seguridad de una ACL de red en una VPC?', 'El grupo de seguridad tiene estado y se aplica a la instancia; la ACL no tiene estado y se aplica a la subred.'],
    ['¿Qué registra CloudTrail?', 'Las llamadas a la API de la cuenta: quién hizo qué, cuándo, desde dónde y con qué resultado.'],
    ['¿Qué hace GuardDuty?', 'Analiza CloudTrail, los registros de flujo de la VPC y el DNS para detectar actividad sospechosa.'],
    ['¿Por qué se prefieren roles a claves de acceso de larga duración?', 'Porque los roles entregan credenciales temporales que caducan solas y no se quedan en el código.'],
    ['¿Qué es lo primero ante una clave de acceso filtrada?', 'Desactivarla, revisar en CloudTrail qué se hizo con ella y revocar las sesiones que haya abierto.'],
    ['¿Qué significa el modelo de responsabilidad compartida?', 'El proveedor asegura la infraestructura; el cliente responde de su configuración, sus datos y sus accesos.'],
    ['¿Para qué sirve una política de control de servicios en una organización de AWS?', 'Para fijar el máximo de permisos de las cuentas, por encima de lo que conceda IAM dentro de ellas.']
  ],
  m10: [
    ['¿Qué diferencia un escaneo SYN de uno de conexión completa?', 'El SYN no termina el saludo de tres pasos, así que es más rápido y deja menos rastro en la aplicación.'],
    ['¿Qué es una shell inversa?', 'La máquina víctima inicia la conexión hacia el atacante, lo que esquiva los filtros de entrada.'],
    ['¿Qué se busca primero para escalar privilegios en Linux?', 'Permisos de sudo, binarios con SUID, tareas programadas editables y credenciales en archivos.'],
    ['¿Qué diferencia un exploit de un payload?', 'El exploit aprovecha el fallo para ejecutar código; el payload es el código que se ejecuta después.'],
    ['¿Por qué se enumera antes de explotar?', 'Porque la versión exacta de cada servicio decide qué fallo aplica y evita lanzar ataques a ciegas.'],
    ['¿Qué es un ataque de diccionario contra un hash?', 'Calcular el hash de cada palabra de una lista y compararlo con el robado hasta que coincide.'],
    ['¿Qué delimita el alcance de un pentest?', 'Qué sistemas, técnicas y horarios están autorizados por escrito; fuera de eso no se toca nada.'],
    ['¿Para qué sirve hacer pivoting?', 'Para usar una máquina comprometida como puente hacia redes a las que no se llega directamente.']
  ],
  m11: [
    ['¿Cuál es la defensa de fondo contra la inyección SQL?', 'Consultas parametrizadas, que separan el código SQL de los datos que envía el usuario.'],
    ['¿Qué diferencia un XSS almacenado de uno reflejado?', 'El almacenado queda guardado en el servidor y afecta a quien visite la página; el reflejado viaja en la petición.'],
    ['¿Qué es un IDOR?', 'Acceder a un objeto ajeno cambiando su identificador, porque el servidor no comprueba a quién pertenece.'],
    ['¿Qué permite un SSRF?', 'Hacer que el servidor lance peticiones a destinos internos a los que el atacante no llega por sí mismo.'],
    ['¿Cómo protege un token anti-CSRF?', 'Exige en cada petición un valor imprevisible que otra web no puede leer ni adivinar.'],
    ['¿Qué riesgo tiene aceptar el algoritmo «none» en un JWT?', 'Que el servidor dé por bueno un token sin firma y cualquiera pueda falsificar su contenido.'],
    ['¿Qué permite una inclusión local de archivos?', 'Leer archivos del servidor manipulando una ruta, y a veces ejecutar código si se incluye uno controlado.'],
    ['¿Por qué no basta validar la extensión de un archivo subido?', 'Porque se falsifica fácilmente; hay que validar el contenido y guardarlo donde no se pueda ejecutar.']
  ],
  m12: [
    ['¿En qué consiste el Kerberoasting?', 'Pedir tiques de servicio de cuentas con SPN y descifrarlos sin conexión para sacar su contraseña.'],
    ['¿Qué hace vulnerable a una cuenta al AS-REP roasting?', 'Tener desactivada la preautenticación de Kerberos, lo que permite pedir material descifrable sin contraseña.'],
    ['¿Qué es pass-the-hash?', 'Autenticarse con el hash NTLM de una cuenta sin necesidad de conocer su contraseña en claro.'],
    ['¿Para qué sirve BloodHound?', 'Para dibujar las relaciones del dominio y encontrar caminos de ataque hasta cuentas privilegiadas.'],
    ['¿Qué permite un ataque DCSync?', 'Hacerse pasar por un controlador de dominio y pedir por replicación los hashes de cualquier cuenta.'],
    ['¿Qué es un tique dorado?', 'Un TGT falsificado con el hash de la cuenta krbtgt, válido para suplantar a cualquier usuario del dominio.'],
    ['¿Por qué es peligrosa la delegación sin restricciones?', 'Porque el servidor guarda los TGT de quien se conecta, y comprometerlo permite reutilizarlos.'],
    ['¿Qué mitiga LAPS?', 'La reutilización de la misma contraseña de administrador local en todos los equipos del dominio.']
  ],
  m13: [
    ['¿Cómo se calcula el riesgo en un análisis cualitativo?', 'Combinando la probabilidad de que ocurra la amenaza con el impacto que tendría sobre el activo.'],
    ['¿Cuáles son las cuatro opciones de tratamiento de un riesgo?', 'Mitigarlo con controles, transferirlo a un tercero, evitarlo dejando la actividad o aceptarlo.'],
    ['¿Qué es el riesgo residual?', 'El que queda después de aplicar los controles, y que la dirección debe aceptar expresamente.'],
    ['¿Qué es el apetito de riesgo?', 'El nivel de riesgo que la organización está dispuesta a asumir para lograr sus objetivos.'],
    ['¿Quién es el propietario de un riesgo?', 'La persona con autoridad para decidir su tratamiento y responder de él, no quien opera el control.'],
    ['¿Qué diferencia una política de un procedimiento?', 'La política dice qué se exige y por qué; el procedimiento explica paso a paso cómo cumplirlo.'],
    ['¿Para qué sirve un análisis de impacto en el negocio?', 'Para saber qué procesos son críticos y cuánto tiempo y cuántos datos se pueden perder sin daño grave.'],
    ['¿Qué diferencia el RTO del RPO?', 'El RTO es el tiempo máximo para recuperar el servicio; el RPO, la cantidad máxima de datos que se puede perder.']
  ],
  m14: [
    ['¿Qué es la declaración de aplicabilidad en ISO 27001?', 'El documento que lista los controles del anexo A, cuáles se aplican, cuáles no y por qué.'],
    ['¿Qué plazo da el RGPD para notificar una brecha a la autoridad?', '72 horas desde que se tiene constancia, salvo que sea improbable que suponga un riesgo.'],
    ['¿A quién obliga el Esquema Nacional de Seguridad?', 'Al sector público español y a los proveedores que le prestan servicios o soluciones.'],
    ['¿Qué diferencia una no conformidad mayor de una menor?', 'La mayor es un fallo que pone en duda el sistema de gestión; la menor, un incumplimiento puntual.'],
    ['¿Qué es una evidencia de auditoría?', 'Un registro verificable de que un control funciona, no la afirmación de que funciona.'],
    ['¿Qué añade NIS2 respecto a la directiva anterior?', 'Más sectores obligados, responsabilidad de la dirección y plazos estrictos de notificación de incidentes.'],
    ['¿Quién es el encargado del tratamiento en el RGPD?', 'Quien trata datos personales por cuenta del responsable y siguiendo sus instrucciones.'],
    ['¿Qué ciclo sigue un sistema de gestión ISO 27001?', 'Planificar, hacer, verificar y actuar, con revisión por la dirección y mejora continua.']
  ]
};
