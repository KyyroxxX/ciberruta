# Cyber Kill Chain y MITRE ATT&CK

## Cyber Kill Chain (Lockheed Martin): 7 fases
1. **Reconocimiento:** el atacante investiga a la víctima.
2. **Armamentización:** prepara el malware o el exploit.
3. **Entrega:** lo envía (correo de phishing, USB, web).
4. **Explotación:** se ejecuta la vulnerabilidad o el engaño.
5. **Instalación:** deja persistencia en el equipo.
6. **Comando y control (C2):** el equipo infectado se comunica con el atacante.
7. **Acciones sobre el objetivo:** roba datos, cifra, destruye.

**Ejemplo de phishing:** investiga al empleado → crea un adjunto malicioso → lo envía por correo → el empleado lo abre → se instala → conecta con el servidor del atacante → exfiltra datos.

## Pyramid of Pain (de lo más fácil a lo más difícil para el atacante)
Hashes → direcciones IP → nombres de dominio → artefactos de red/host → herramientas → **TTPs**.
Idea clave: bloquear un hash molesta poco; detectar TTPs obliga al atacante a cambiar su forma de operar.

## MITRE ATT&CK
Base de conocimiento de tácticas y técnicas reales. Web: attack.mitre.org.

| Técnica | Nombre | Dónde se ve |
|---|---|---|
| T1566 | Phishing | Correos, adjuntos, enlaces |
| T1059 | Command and Scripting Interpreter | PowerShell, cmd (Sysmon 1, 4688) |
| T1110 | Brute Force | Muchos 4625 |

## Técnicas que he mapeado a alertas reales
(Anonimiza siempre. No pongas datos de clientes.)
-
-
-
