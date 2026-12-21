# Checklist de análisis de phishing

> Úsala solo con muestras públicas o de práctica, nunca subas datos reales de clientes a servicios externos sin permiso.

## 1. Remitente
- [ ] ¿El `From` coincide con el `Return-Path` y el dominio real?
- [ ] ¿Dominio parecido al legítimo (typosquatting)?
- [ ] ¿Respuesta a una dirección distinta (`Reply-To`)?

## 2. Autenticación del correo
- [ ] SPF: pass / fail
- [ ] DKIM: pass / fail
- [ ] DMARC: pass / fail

## 3. Contenido
- [ ] Urgencia, miedo o premio
- [ ] Faltas, tono raro, saludo genérico
- [ ] Petición de credenciales, pagos o datos

## 4. Enlaces
- [ ] Pasar el ratón sin hacer clic y comparar texto y destino
- [ ] Consultar la URL y el dominio en VirusTotal
- [ ] Revisar la antigüedad del dominio

## 5. Adjuntos
- [ ] Tipo de archivo sospechoso (macros, ejecutables, comprimidos con contraseña)
- [ ] Hash consultado en VirusTotal

## 6. Decisión
- [ ] Falso positivo
- [ ] Verdadero positivo: bloquear, avisar al usuario, buscar otros afectados
- [ ] Escalar

## Justificación (3 líneas)
-
