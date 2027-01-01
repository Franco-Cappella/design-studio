# Código de referencia

El código vive en `templates/src/` como archivos reales. Se copia al proyecto y se adapta; no se reemplaza por otro patrón.

**Probado** con three 0.187.0 · R3F 9.8.2 · drei 10.7.9 · postprocessing 3.2.4 / 6.39.7 · gsap 3.15.1 · lenis 1.3.32 · zustand 5.1.1 · React 19.3.1 · TypeScript 7.1.2 · Vite 8.4.6: `tsc --strict` sin errores, chunk DOM de 126 KB gzip, 3D de 244 KB más 41 KB de postprocesado (solo tier alto) y todas las pruebas de `templates/pruebas/` en verde, en Chromium con 3D por software. No se probó en un celular ni en una placa de video reales.

## Mapa de archivos

| Archivo | Qué hace | Nivel |
|---|---|---|
| `content/site.ts` | Tipos `Section`, `Shot`, `SceneFx` y el contenido. `cameraPortrait` es obligatoria | 3 (el 2 usa una parte) |
| `scroll/rig.ts` | Estado continuo (`cam`, `light`, `fx`, `snap`, `cuts`, `requestFrame`). El director suma 1 a `cuts` cuando la cámara tiene que saltar en vez de viajar. `camOf` y `fxOf` calculan el estado de cada sección | 2 y 3 |
| `scroll/smoothScroll.ts` | Lenis movido por `gsap.ticker`, `ignoreMobileResize`, `scrollToSection` (viaja), `jumpTo` (corta), enlaces internos con teclado sin viaje, `pauseScroll` / `resumeScroll` | 1, 2 y 3 |
| `scroll/useStoryTimeline.ts` | El director corto: el único que escribe `rig`. Cámara en la entrada, `fx` en la estadía, saltos con reduced motion. Al recargar vuelve a la misma sección | 3 |
| `state/store.ts` | zustand para lo discreto. `initialTier()` mira WebGL2, ahorro de datos, memoria y núcleos. `isFlat` dice si la página se lee sin lienzo | 2 y 3 |
| `three/Experience.tsx` | Canvas fijo, medidor de calidad, `FrameBridge`, fundido al primer frame, contexto perdido → `static`, efectos solo en el tier alto | 3 |
| `three/monitor.ts` | El medidor: recibe lo que tardó cada cuadro y dice si conviene bajar un escalón | 3 |
| `three/Lights.tsx` | La luz, leída de `rig.light`. Con el director corto queda fija | 3 |
| `three/Effects.tsx` | Posprocesado (Bloom, viñeta, tone mapping) en su propio chunk, solo tier "high". Va dentro de `<Canvas>` | 3 |
| `three/CameraRig.tsx` | Lee `rig.cam` y amortigua con `damp3`. Con `rig.snap`, o cuando cambia `rig.cuts`, salta | 3 |
| `three/InlineStage.tsx` | Canvas contenido: se monta cerca y se pausa fuera de pantalla | 2 |
| `three/draco.ts` | `useModel` / `preloadModel` con el decodificador de Draco local | 2 y 3 |
| `three/scenes/FlowAlong.tsx` | Partículas instanciadas sobre una curva, con `glow()` para el Bloom | 2 y 3 |
| `three/scenes/RevealPlane.tsx` + `three/shaders/` | Shader propio manejado por `rig.fx.reveal` | 2 y 3 |
| `ui/Section.tsx` | Sección sticky, SplitText, fundido corto con reduced motion, póster en la versión sin 3D. La primera sección lleva el `h1` y no se anima: se ve desde el primer render | 1, 2 y 3 |
| `App.tsx` | Capa DOM: `lazy(Experience)`, no la monta con `tier: "static"`, con `no3d` ni antes de `initialized` (así el chunk no se pide), enlace para saltar al contenido y la barra fija con «Ver sin 3D» y la acción principal | 3 |
| `styles/structure.css` | `.stage` fijo con fundido, secciones por `--weight`, versión sin 3D, celular | 2 y 3 |

## Relatos largos (más de 8 secciones)

Se copia `templates/src/` y encima `templates/largo/src/`: `cp -r templates/largo/src/. src/`. Reemplaza cuatro archivos y agrega dos:

| Archivo | Qué cambia |
|---|---|
| `content/site.ts` | Cada sección trae `texts` (`from`, `to`) y `moves` (cámara, luz y `fx`), medidos en pantallas desde su inicio. Dos movimientos del mismo valor no se pueden pisar: avisa al cargar |
| `scroll/story.ts` | Nuevo. `storyAt(punto, { portrait, still })` → `{ section, text, cam, light, fx }`. No toca el DOM: se puede probar sola |
| `scroll/useStoryTimeline.ts` | Pasa el scroll a un punto del relato y aplica lo que dice `storyAt`. Guarda el punto en `history.state`, así que recargar, cambiar de tamaño o apagar el 3D vuelven al mismo lugar. Un enlace a más de 2 pantallas, o con teclado, corta en vez de viajar |
| `scroll/rig.ts` | El mismo `rig`, sin `camOf` ni `fxOf` |
| `ui/Section.tsx` + `styles/story.css` | Los textos comparten lugar y se turnan. `story.css` es nuevo |

Si algún texto no entra en la ventana (letra al 200 %), la página pasa sola a la versión sin 3D (`tight`). En un celular acostado tiene que entrar: lo revisa `pruebas/pagina.cjs`.

## Cómo se adapta

- **Nivel 1:** solo `smoothScroll.ts`, `Section.tsx` y el CSS. Sin `three/`, sin `rig`.
- **Nivel 2:** `InlineStage` en la sección que lo necesita. El progreso de esa sección se escribe en su propio `rig` con un ScrollTrigger (`scrub: true`) y la escena lo lee en `useFrame`: el mismo patrón que el nivel 3, en chico.
- **Nivel 3:** todo.
- **SceneFx:** las claves `reveal`, `explode` y `highlight` son de ejemplo. Cada sitio define las suyas.
- **Draco:** una vez por proyecto, `cp -r node_modules/three/examples/jsm/libs/draco public/draco`.
- **Shaders con `?raw`:** es de Vite. En Next se importan como string con un loader o se escriben en un `.ts`.
- **SSR (Next / Astro):** `Experience` va con `dynamic(..., { ssr: false })` o `client:only="react"`. `initUIFromBrowser()` ya corre dentro de un efecto.

## Navegación por teclado y modo presentación (opcional)

Sirve para mostrar el sitio en una charla o una demo:
- `P` activa o desactiva el modo presentación.
- `→` y `←` llaman a `scrollToSection(site.sections[section ± 1].id)`.
- `?presentacion` en la URL lo activa al cargar.

El salto entre secciones del modo presentación es narrativo (hasta 1.2 s).
