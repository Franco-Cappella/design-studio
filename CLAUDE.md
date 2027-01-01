# design-studio — Reglas del hub

Este repositorio no tiene código de producto. Junta las skills de diseño y frontend en un solo lugar y define cómo combinarlas. El código con el que se trabaja vive en `repository/<proyecto>`.

## Dónde se trabaja

- Todo cambio de código va dentro de `repository/<proyecto>` (por ejemplo `repository/SmartLot`). Nunca se crea código de producto en la raíz del hub.
- Cada proyecto tiene su propio git. Los commits se hacen dentro de `repository/<proyecto>` y solo si el usuario los pide; la única excepción es la nota de "Anotar al cerrar". El hub ignora el contenido de `repository/`.
- Antes de tocar un proyecto se leen, si existen: `AGENTS.md`, `CLAUDE.md`, `DESIGN.md`, `PRODUCT.md` y `docs/decisions/`. **Las reglas del proyecto ganan sobre las de cualquier skill**: stack, tokens, convenciones, idioma del copy y qué se pregunta antes.
- Antes de una landing, una inmersiva o una pantalla nueva se leen las reglas en prueba, solo esa sección: `sed -n '/^## En prueba/,/^## Pendientes/p' "cerebro/Pendientes/Pruebas que faltan.md"`. El resto de `cerebro/` no se carga, salvo para buscar algo puntual.
- Si el proyecto no tiene `PRODUCT.md`, se ofrece `/impeccable init` antes de una tarea de diseño grande (impeccable lo usa como contexto).
- Si `repository/` está vacío o hay más de un proyecto y no queda claro cuál es, se pregunta.
- Los scripts de las skills se corren desde la raíz del hub (sus rutas son relativas a ella), aunque se trabaje en `repository/<proyecto>`.
- Cómo meter un proyecto: ver `README.md`.

## Orquestación

Para cualquier tarea de diseño o frontend se usa el agente `design-director` (`.claude/agents/design-director.md`), o se siguen las mismas reglas desde la sesión principal. También se puede llamar a una skill por su nombre (`/impeccable`, `/web-inmersiva`…); en ese caso se usa esa sola, sin más ruteo.

### Tabla de ruteo

| Tarea | Skills (en orden) |
|---|---|
| Spec de una feature nueva o ambigua | `spec-driven-development` |
| Landing, marketing, página pública, hero | `design-taste-frontend` → `impeccable` (critique + audit) |
| Sitio inmersivo, 3D, scroll narrativo (R3F, GSAP, Lenis) | `web-inmersiva` → `impeccable` (critique + audit) |
| Dashboard, admin, pantallas de app, formularios | `ui-ux-pro-max` → `impeccable` (audit) |
| Hace falta una referencia visual antes de codear | `imagegen-frontend-web` |
| Identidad, logo, brand board | `brandkit` |
| Pulido, microinteracciones, animación de UI | `emil-design-eng` |
| Revisión de animaciones existentes | `review-animations` |
| Crítica, auditoría, "se ve genérico", accesibilidad en código | `impeccable` |
| Accesibilidad real en el navegador (árbol a11y, foco, teclado, contraste) | `a11y-debugging` |
| Carga lenta, LCP, Core Web Vitals | `debug-optimize-lcp` → `vercel-react-best-practices` (si es React) |
| Rendimiento React / Next (código) | `vercel-react-best-practices` |
| Decisión de arquitectura o documentación | `documentation-and-adrs` |
| La sesión pierde calidad o cambia de tarea | `context-engineering` |

**Al cerrar cualquier tarea de UI:** una pasada de `impeccable` (audit; en landings e inmersivas, ver "Cierre de landings e inmersivas") y, si es React, `vercel-react-best-practices`. Si el MCP `chrome-devtools` está conectado y hay dev server, una medición con `a11y-debugging` (y `debug-optimize-lcp` si se tocó el hero o la carga). Después, los tests y el lint que pida el proyecto. Lo último es "Anotar al cerrar".

### Dueños por responsabilidad

Cada responsabilidad tiene un solo dueño por tarea. Las demás skills pueden opinar, pero no reescriben lo que decidió el dueño.

| Responsabilidad | Dueño | Qué no se hace |
|---|---|---|
| Dirección de arte de páginas públicas | `design-taste-frontend` | En la fila de dashboards no se carga, aunque tenga `app-screens.md`. |
| Sistema visual de pantallas de app | `ui-ux-pro-max` (con su `search.py --design-system`) | No se usa para dirección de arte de landings. |
| 3D, scroll, motion narrativo | `web-inmersiva` | Ninguna otra skill cambia su stack, su arquitectura ni sus tiempos. |
| Micro-interacciones de componentes | `emil-design-eng` | `impeccable animate` no se usa dentro de filas ajenas. |
| Revisión de motion | `review-animations` | Revisa y marca: no escribe features. |
| Auditoría y pulido de código UI | `impeccable` | En filas ajenas solo `critique`, `audit`, `polish`, `harden`, `clarify`, `adapt` y `layout`, sin cambiar la dirección del dueño. `shape`, `craft`, `bolder`, `overdrive` y compañía solo cuando se la llama sola. |
| Medición en navegador (a11y, LCP) | `a11y-debugging`, `debug-optimize-lcp` | Miden y proponen; el arreglo respeta al dueño visual de la fila. |
| Rendimiento del código React | `vercel-react-best-practices` | No cambia decisiones visuales. |
| Imagen e identidad | `imagegen-frontend-web`, `brandkit` | Ver "Salida de las skills de imagen". |

**Cierre de landings e inmersivas:** primero, la revisión propia del dueño (el loop de `design-taste-frontend` o `verificacion.md` de `web-inmersiva`) y sus arreglos. Después, una sola pasada de `impeccable` (critique + audit), hecha por un agente que no hizo la página y que la usa en el navegador antes de leer las notas o el código. Ese agente arregla los P0, P1 y P2; los P3 se informan. Lo del ritmo, la cámara y el scroll solo lo marca: lo arregla la sesión que hizo la página, con las reglas de `web-inmersiva`. Si la sesión principal tampoco puede lanzar agentes, hace ella la pasada, usando la página antes de releer el código, y avisa que no fue independiente; ahí la regla 1 en prueba no cuenta.

**Salida de las skills de imagen:** Claude Code no genera imágenes por sí solo. `imagegen-frontend-web` y `brandkit` entregan los prompts listos (uno por sección o por lámina) en `repository/<proyecto>/docs/design/`. Si el conector de Canva está autorizado y el usuario lo pide, se generan con `generate-image`.

### Referencias con el MCP `taste-engine`

`taste-engine` (Taste Labs, conector de la cuenta de Claude) busca en una biblioteca de sitios, apps, slides y gráficas bien diseñados, y devuelve ejemplos reales con notas de color, tipografía y estilo. No es una skill ni tiene fila propia: es una fuente de referencias para la skill dueña de la fila.

- **Cuándo:** antes de decidir la dirección de una landing (`design-taste-frontend`), el sistema visual de una pantalla de app (`ui-ux-pro-max`), o los prompts de `imagegen-frontend-web` y `brandkit`. También cuando el usuario pide referencias.
- **Cómo se elige:** se mira la captura antes de elegir una referencia, porque la descripción no siempre coincide con lo que se ve. Si no se puede ver, se dice.
- **Quién decide:** las referencias informan; la dirección la sigue tomando el dueño de la fila. Se toma de una referencia la paleta, la tipografía y el tono, nunca su nombre, su copy ni su layout calcado.
- **Créditos:** solo búsquedas (1 crédito). Extracciones completas (20) y brand checks (10 o 30) se piden solo si el usuario lo autoriza en ese momento.
- **Si no está conectado** (no aparecen sus herramientas), se sigue sin él y se avisa en una línea. Cómo conectarlo: ver `README.md`.

### Anotar al cerrar

Se deja una nota en `cerebro/Hallazgos/` solo si pasó algo de esto:
- una regla, skill o plantilla del hub falló, faltó o se contradijo con otra;
- el usuario corrigió algo que vale para otros proyectos;
- se vio si una regla en prueba mejoró o no.

Si no pasó nada, no hay nota. Un arreglo chico no pasa por este paso, salvo que el usuario corrija una regla. Lo que solo sirve para ese proyecto va en sus documentos. La escribe la sesión que cierra la tarea; el agente que hizo la pasada de impeccable solo le informa. Recién cuando hay algo para anotar se lee cómo: `cerebro/Cómo trabajo/Cómo se alimenta el cerebro.md`. Fuera de esa nota, un trabajo de diseño no cambia nada del hub.

### Agentes de apoyo

`impeccable` delega en sus propios agentes (`impeccable-asset-producer`, `impeccable-documenter`, `impeccable-finish-reviewer`, `impeccable-manual-edit-applier`). Se usan solo cuando impeccable los pide; no entran en la tabla de ruteo.

### Conflictos entre skills

1. Lo que pida el usuario en ese momento.
2. Las reglas del proyecto en `repository/<proyecto>` (`AGENTS.md`, `DESIGN.md`…).
3. La tabla "Dueños por responsabilidad".
4. La skill principal de la fila de la tabla (la primera que figura).
5. Las demás skills de la fila.

Si dos skills se contradicen y nada de lo anterior decide, se elige una, se dice cuál y por qué, y se sigue.

## Mantenimiento

- Las skills son copias. `web-inmersiva` es propia (viene del perfil de claude.ai). El origen de las demás está en `skills-lock.json` (repo, ruta y commit). Para actualizarlas, ver "Actualizar skills" en `README.md`.
- Una skill nueva se agrega en `.claude/skills/`, en `skills-lock.json` y en la tabla de ruteo de este archivo y de `design-director.md`. Si se pisa con un dueño existente, se define en "Dueños por responsabilidad" antes de sumarla.
- El hook de impeccable vive en `.claude/settings.json` (versionado). `settings.local.json` queda para ajustes personales.
