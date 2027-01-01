---
tipo: repos
resumen: "gsap-skills queda en espera; los demás repos de animación se descartaron, con el motivo."
estado: revisado
criterio: "suma algo que el hub no tiene y no pisa a ningún dueño"
creado: 2026-12-30
revisado: 2027-01-01
tags:
  - repos
  - decision
---
# Repos de animación para sumar

Revisado archivo por archivo contra el `design-studio` de GitHub (último commit del 15/11/2026). Criterio: que sume algo que hoy no está y que no choque con un dueño de "Dueños por responsabilidad". Los cambios al hub que salieron de esta revisión están en [[Cambios propuestos a Design Studio]].

## En espera
**No instalar todavía.** Revisada con el experimento completo: ninguna landing importó los plugins que esta skill agregaría (solo ScrollTrigger, SplitText y useGSAP, que [[web-inmersiva]] ya cubre), y ninguna falla grave vino de no conocer GSAP. Las tres inmersivas resolvieron el arrastre a mano, y ahí Draggable u Observer podrían servir, pero no se probó. Instalarla cuando un proyecto pida uno de esos plugins.

**greensock/gsap-skills**, solo 6 de sus 8 skills: `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-react` y `gsap-utils`. MIT.
- **Qué suma:** la API exacta de GSAP y plugins que el hub no documenta en ningún lado: Flip, Draggable, Observer, DrawSVG, MorphSVG y ScrambleText.
- **Por qué no pisa:** es tu mismo stack, y `gsap-react` usa `useGSAP` y `contextSafe`, igual que [[web-inmersiva]].
- **Con una regla:** responde dudas de API; el stack y la arquitectura los decide [[web-inmersiva]]. `gsap-plugins` recomienda ScrollSmoother, y [[web-inmersiva]] lo prohíbe porque usa Lenis.
- **Afuera:** `gsap-frameworks` (Vue y Svelte, que no usás) y `gsap-performance` (lo cubren las reglas de rendimiento de [[web-inmersiva]]).

## Descartados
- **MengTo/Skills:** las que encajan con animación ya las tenés. `cinematic-gsap-lenis-motion-system`, `build-threejs-scroll-worlds` y `scroll-world-storytelling` hacen lo mismo que [[web-inmersiva]]. `masked-reveal`, `animation-on-scroll` y `scroll-scrubbed-visual-sequence` están en las recetas de motion de [[taste-skill]]. `no-ai-design-slop` es lo que hacen [[impeccable]] y los tells de [[taste-skill]].
- **DavidHDev/react-bits:** los textos animados repiten el SplitText que ya usa [[web-inmersiva]]. Los fondos (gradientes, partículas, brillos) son justo lo que los tells de [[taste-skill]] prohíben.
- **paper-design/shaders:** los filtros de imagen (grano, duotono, tramado) chocan con la regla de imágenes de [[taste-skill]], que es dueña de la dirección de arte. Solo valdría si el efecto es la idea, como el vidrio en Trasluz.
- **cloudai-x/threejs-skills:** son 18 skills que se activan con los mismos pedidos que [[web-inmersiva]]. Enseñan three.js sin React Three Fiber y apuntan a la r188, mientras que tu stack fija la 0.187. Sigue sirviendo para consultar en su repo, como ya dice la skill.
- **Rive y dotLottie:** necesitan archivos armados en otro editor, y Claude Code no los puede hacer.
- **Theatre.js:** el propio paquete avisa que su API puede cambiar sin aviso, y su editor de cámara compite con el `rig` de [[web-inmersiva]].
