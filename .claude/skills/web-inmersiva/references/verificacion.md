# Verificación y entrega

## Verificación (antes de decir "listo")

1. **Build:** `npm run build` sin errores de tipos y con los chunks dentro del presupuesto. Si `index-*.js` supera los 150 KB gzip, algo de la capa DOM importa three.
2. **Pruebas** (`templates/pruebas/`, al lado de `src/`; piden `playwright` y `npm run preview` andando; la dirección va como primer argumento). Dibujan por software: no dicen nada de la fluidez real.

   | Prueba | Qué marca |
   |---|---|
   | `node pruebas/pagina.cjs` | Textos a medio borrar al frenar, o que duran menos de 400 px. La barra, a mano en todo el recorrido. «Ver sin 3D», que va y vuelve a la misma sección. Recargar en el mismo lugar. Un enlace con Enter, que llega sin viajar. La portada, visible desde el primer render |
   | `node pruebas/glsl.cjs` | `pow()` con base negativa y `smoothstep()` con los bordes al revés: el píxel sale magenta |
   | `node pruebas/movimiento.cjs` | Un movimiento que depende de los cuadros: el mismo viaje a 12, 30, 60 y 144 fps con reloj simulado tiene que terminar igual |
   | `node --experimental-strip-types pruebas/monitor.ts` | El medidor. En computadora, a 60 fps no baja nunca y a 30 sí; en táctil, a 30 nunca y a 24 sí |
3. **Recorrido en el navegador** (Playwright, el navegador integrado o el MCP `chrome-devtools`, el que esté disponible):
   - Viewports de 390×844 (táctil), 768, 1440×900 y reduced motion.
   - Scroll hacia adelante, **hacia atrás** y con un tirón rápido: cada sección restaura su estado.
   - Consola limpia (solo el warning conocido de `THREE.Clock`).
   - Chromium headless con WebGL: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
   - Para Lenis se usa `page.mouse.wheel`; en táctil, `scrollTo` nativo.
   - Se revisan las capturas a ojo: encuadre, contraste y que el panel no tape el objeto.
4. **Versiones del sitio:** sin 3D (`?sin3d`), sin WebGL, reduced motion y presentación (si existe).
5. **Core Web Vitals en perfil móvil:** LCP < 2.5 s, CLS < 0.1, INP < 200 ms. Con Lighthouse, o con la skill `debug-optimize-lcp` si el MCP `chrome-devtools` está conectado (traza de rendimiento y desglose del LCP).
6. **Integridad:** cada dato coincide con la fuente que dio el usuario y la CTA funciona.
7. **Accesibilidad:** recorrido con teclado, contraste y lector de pantalla en al menos una sección. Con el MCP `chrome-devtools`, la skill `a11y-debugging` revisa el árbol de accesibilidad real.
8. **Motion:** si está instalada `review-animations`, una pasada sobre la tabla B (interfaz) y los revelados de contenido.
9. **Segunda mirada:** la hace alguien que no construyó la página, y la usa antes de leer las notas. En el hub `design-studio`, es el cierre de su `CLAUDE.md`.

## Entrega

- [ ] Build estático. `base` en `vite.config.ts` según dónde se publique (`"./"` para servirlo desde una carpeta cualquiera).
- [ ] Hosting estático (Vercel, Netlify, GitHub Pages, Cloudflare Pages) o el que ya use el proyecto. `file://` no sirve para módulos ES.
- [ ] Todo autoalojado (fuentes, modelos, pósters, decodificador de Draco, HDRI). Se prueba una vez con la red apagada si se va a mostrar en vivo.
- [ ] Meta, Open Graph, favicon y página 404 si el hosting lo necesita.
- [ ] Si se va a presentar en vivo: un ensayo en la máquina y la pantalla reales, la versión sin 3D como respaldo y un video del recorrido.
