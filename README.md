# CiberRuta

Mentor de carrera en ciberseguridad, gratuito y sin cuentas. Eliges una especialidad (SOC, detección/SIEM, cloud/AWS, respuesta a incidentes, pentesting, GRC) y la app te dice cada día qué aprender, qué practicar en recursos reales y gratuitos, qué repasar y qué certificación toca.

- **Sin servidor ni cuentas:** es una web estática (GitHub Pages). Tus datos viven en tu navegador y se exportan a JSON/Markdown.
- **Práctica real:** la app te guía y enlaza a laboratorios y cursos reales (TryHackMe, Splunk, AWS Skill Builder…), cada uno marcado como gratuito o con límites.
- **Método:** calentar → aprender → predecir → hacer → explicar → guardar, con repaso espaciado.
- **IA opcional:** Claude con tu propia clave (con búsqueda web), IA gratuita en el navegador (WebGPU), un servicio compatible con OpenAI, o ninguna (copias el prompt).
- **A tu medida:** un cuestionario inicial (estudios, certificaciones, experiencia, horas, objetivo) adapta la ruta y salta lo que ya dominas. El mentor recuerda lo que le cuentas.
- **Repaso activo:** preguntas de opción múltiple y de respuesta escrita, con experiencia, niveles y rachas, en vez de tarjetas que solo se destapan.
- **Certificaciones:** Security+, CySA+, AWS (CLF, SAA, Security Specialty), Splunk Core Power User y SC-200. Diagnóstico adaptativo por dominio que estima con un margen de error si estás listo para el examen, práctica del punto débil y simulacros cronometrados. Hay un banco de preguntas en `content/certs/` que funciona sin IA.
- **16 temas visuales** y diseño adaptado a móvil.
- **Portfolio al día:** opcionalmente publica un resumen de tu avance (solo porcentajes) en un repositorio tuyo de GitHub para que tu web lo muestre.
- **Siempre al día:** una tarea semanal de GitHub Actions busca novedades con fuente y fecha y actualiza `data/feed.json`.

## Privacidad
- No hay servidor: nada se envía a nadie salvo a la IA que tú elijas.
- La clave de API se guarda solo en tu navegador (por defecto solo en la pestaña). Nunca va en el código.
- No escribas datos reales de empresas o clientes en la app.

## Desarrollo local
```powershell
.\tools\serve.ps1   # http://localhost:8080
```

## Actualización semanal
Añade el secreto `ANTHROPIC_API_KEY` en *Settings → Secrets and variables → Actions* (usa una clave propia de la app, con límite de gasto). Sin él, la tarea solo comprueba enlaces.

## Aviso
Los sueldos de las rutas son estimaciones; los datos de mercado traen fuente y fecha. Confirma precios y condiciones en las webs oficiales.
