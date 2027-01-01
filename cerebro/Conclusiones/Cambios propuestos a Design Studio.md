---
tipo: decision
resumen: "Los siete cambios al hub que salieron del experimento, con qué hay hoy, qué cambia, dónde y con qué evidencia."
estado: aplicada
evidencia:
  - comprobado
  - medido
  - opinión
fuente:
  - "[[Experimento de landings completo]]"
herramientas:
  - "[[impeccable]]"
  - "[[web-inmersiva]]"
  - "[[design-director]]"
creado: 2026-12-30
revisado: 2027-01-01
tags:
  - decision
  - hub
---
# Cambios propuestos a Design Studio

**Aplicados el 01/01/2027:** los siete están en main (commit `810fa6c`), hechos por la sesión «Design Studio mejoras». La segunda pasada aplicó los seis ajustes (commit `8df8223`). El Taste MCP quedó afuera. Lo que sigue describe el hub de antes: «Hoy» es el commit b4a9b39. Lo leído en la revisión: los dos errores están bien resueltos; el piso de 38 fps es alto para celulares (la propia skill acepta 30) así que quedó en 28 en táctil y 38 en el resto.

Revisado con las tres oleadas terminadas, contra el `design-studio` de GitHub (commit b4a9b39, 15/11/2026). Ordenados por cuánto aportan. Ninguno suma una skill nueva.

De dónde sale cada evidencia:
- **Comprobado:** lo verifiqué en el código.
- **Medido:** lo midió la sesión de Claude Code con sus pruebas.
- **Opinión:** nota o juicio de la sesión.

## 1. impeccable cierra de verdad · confirmado, con un ajuste
- **Hoy:** en filas ajenas solo `critique`, `audit`, `polish` y `harden`. El cierre es una sola pasada de `audit`, y en landings se arreglan solo P0 y P1.
- **Cambio:** el cierre de una landing o inmersiva es `critique` + `audit`, lo hace un agente que no hizo la página y que la usa antes de leer las notas. Puede `clarify`, `adapt` y `layout`, y arregla también los P2. Lo del ritmo y la cámara lo marca, y se arregla con las reglas de [[web-inmersiva]], que es su dueña: `animate` sigue afuera.
- **Dónde:** `CLAUDE.md` (dueños, cierre, orden de crítica y la fila de sitio inmersivo) y `design-director.md`.
- **Evidencia:** en las seis landings largas encontró fallas serias en páginas que parecían terminadas. En las inmersivas, su puntaje subió de 22 a 27, de 23 a 28 (sobre 32) y de 23 a 29 (sobre 36). **Opinión:** se los puso el mismo agente que arregló. **Medido:** las mejoras de abajo.

## 2. Dos errores en la plantilla de web-inmersiva · nuevo
**a) Reemplazar el `PerformanceMonitor` de drei.**
- **Comprobado:** con `flipflops={3}` y `onFallback`, drei también cuenta las mediciones buenas. Lo simulé con su código: a 60 cuadros por segundo cae a calidad baja a los 11 s, a 120 a los 10,5 s, y no vuelve. Con movimiento reducido también baja, porque ahí se dibuja a pedido.
- **Cambio:** poner en su lugar un medidor propio de unas 20 líneas. El de Doblez (`src/three/monitor.ts`) ya trae su prueba: la corrí y no baja nunca a 60 cuadros por segundo, y a 30 baja a los 2 s. Las tres landings dejaron de usar el de la plantilla como viene.
- **Dónde:** `templates/src/three/Experience.tsx` (líneas 58 y 59), `SKILL.md` (línea 298), `references/codigo.md`, el comentario de `store.ts` y la eval 5, que hoy espera ese monitor.

**b) «Ver sin 3D» no tiene vuelta.**
- **Comprobado en el código:** al sacar el lienzo, React Three Fiber suelta el contexto a propósito. La plantilla lo toma por una falla, pasa a la versión estática y el botón ya no devuelve el 3D. En Punta Ausente pasó de verdad.
- **Cambio:** una línea: ignorar la pérdida si el lienzo ya no está en la página.

## 3. Textos que se leen · nuevo
- **Hoy:** la skill no dice cuánto dura un texto ni prohíbe atar su opacidad al scroll.
- **Cambio:** la regla de [[Un texto sobre el scroll está o no está]], en la sección 9 de la skill y en `verificacion.md`.
- **Medido:** de 16 % y 13 % del recorrido con texto a medias, a 0. Afectó a dos de las tres; en la tercera el problema eran los tramos vacíos.

## 4. Celular completo y pieza que siempre contesta · nuevo
- **Hoy:** la skill deja la acción principal para la última sección, con permiso para repetirla en la portada. En 30 pantallas no alcanza.
- **Cambio:** la regla de [[En el celular no se pierde ninguna función]], en las secciones 5, 10 y 11 de la skill.
- **Evidencia:** falla grave en vertical en las tres. **Medido** en las tres.

## 5. Errores de 3D que la nube esconde · nuevo
- **Hoy:** `references/errores.md` no menciona cuentas inválidas en shaders.
- **Cambio:** tres filas en `errores.md`: `pow()` con base negativa, `smoothstep` con los bordes al revés, y el lienzo que Chromium recorta si una franja opaca lo tapa de lado a lado (pasó en Hervor y en Doblez; se evita con 99 % de opacidad). Y un paso en `verificacion.md`: probar con placa estricta y reloj simulado.
- **Medido** con una placa imitada, no con una real. Ver [[Que ande acá no prueba que ande en un equipo real]].
- **Ojo:** la prueba de placa estricta de Hervor y Punta Ausente no está en GitHub (carpeta `trabajo/`). Hay que pedírsela a la sesión o rehacerla. Las de Doblez sí están, en `pruebas/`.

## 6. Director para recorridos largos · nuevo, es un reemplazo
- **Hoy:** `useStoryTimeline.ts` encadena una animación por sección.
- **Cambio:** para más de 8 secciones, una segunda plantilla que calcula todo desde el punto del relato y lo guarda al recargar. La actual queda para recorridos cortos.
- **Comprobado:** las tres la reescribieron así. Ver [[Un recorrido largo se calcula desde el scroll]].
- Es el que más trabajo lleva de la lista.

## 7. design-director respeta el estilo impuesto · sigue igual
- **Hoy:** propone su propia idea (fidelidad 8,64, la segunda más baja).
- **Cambio:** si el pedido fija un estilo, se toma como restricción. Ver [[design-studio para estilos que se ven genéricos]].
- **Evidencia:** solo la primera oleada, y es **opinión**. Las inmersivas no lo prueban: la dirección ya venía en el encargo.

---

## Bajaron después de las inmersivas
- **gsap-skills: no instalarla por ahora.** El 30/12 era la única recomendada, por los plugins que el hub no documenta. En todo el experimento no se importó ninguno de esos plugins: solo ScrollTrigger, SplitText y useGSAP, que la skill ya explica. Y ninguna falla grave fue por no conocer GSAP. Sigue sin pisarse con nada, pero no está probado que sume. Ver [[Repos de animación para sumar]].
- **Motion en los ejemplos de emil: opcional.** La contradicción existe, pero las tres usaron las dos skills y ninguna instaló Motion. Si se toca `CLAUDE.md` por otra cosa, es una línea.
- **El MCP de Chrome con `cmd /c`: opcional.** Solo importa si corrés el hub en la nube o en Mac. El experimento no lo prueba: el encargo ya decía que lo saltearan.

Para la próxima tanda, el mensaje se arma con [[Cómo le pido trabajo a Claude Code]] y se revisa antes de mandarlo.
