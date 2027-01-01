import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type RefObject } from "react";
import { site } from "../content/site";
import { isFlat, useUI } from "../state/store";
import { rig } from "./rig";
import { jumpTo, scroll, scrollToSection } from "./smoothScroll";
import { starts, storyAt, texts, TOTAL } from "./story";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// El director de un relato largo: el ÚNICO que escribe rig y el único que pone o saca textos.
// Convierte el scroll en un punto del relato y le pregunta a storyAt() qué se ve ahí.
const FAR = 2;    // pantallas: más lejos que esto no se viaja, se corta
const LINE = 0.4; // sin 3D, a qué altura de la ventana se está leyendo

// El punto se guarda en la entrada del historial, no en píxeles: sirve aunque cambie la ventana o la versión,
// y entrar de nuevo por la dirección empieza por el principio.
const savedPoint = () => { const p = (history.state as { story?: unknown } | null)?.story; return typeof p === "number" ? p : null; };
const hashPoint = () => { const i = site.sections.findIndex((s) => `#${s.id}` === location.hash); return i < 0 ? null : starts[i]; };

/** Pares [píxel, punto] que crecen juntos. Después del último, una pantalla es una pantalla. */
type Anchors = [y: number, point: number][];
function convert(anchors: Anchors, value: number, from: 0 | 1) {
  const to = from ? 0 : 1, end = anchors[anchors.length - 1];
  if (value >= end[from]) return end[to] + (value - end[from]) * (from ? innerHeight : 1 / innerHeight);
  let i = 1;
  while (value > anchors[i][from]) i++;
  const a = anchors[i - 1], b = anchors[i];
  return a[to] + (Math.max(0, value - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
}

export function useStoryTimeline(scope: RefObject<HTMLElement | null>) {
  const flat = useUI(isFlat);
  const was = useRef(flat);
  const point = useRef<number | null>(null); // dónde está la persona; sobrevive al cambio de versión

  useGSAP(() => {
    const main = scope.current;
    if (!main) return;
    const sections = gsap.utils.toArray<HTMLElement>("[data-section]", main);
    const els = gsap.utils.toArray<HTMLElement>("[data-text]", main); // mismo orden que `texts`
    ScrollTrigger.clearScrollMemory("manual"); // el navegador recuerda píxeles; de volver al lugar se ocupa la página

    const mm = gsap.matchMedia();
    mm.add({
      motion: "(prefers-reduced-motion: no-preference)",
      reduce: "(prefers-reduced-motion: reduce)",
      portrait: "(orientation: portrait)",
    }, (ctx) => {
      const { reduce, portrait } = ctx.conditions as Record<string, boolean>;
      let anchors: Anchors = [], width = 0, height = 0, previous = NaN;
      rig.snap = reduce;
      scroll.onJump = () => { rig.cuts++; rig.requestFrame(); };

      const topOf = (el: HTMLElement) => el.getBoundingClientRect().top + scrollY;
      // Que aparezca o se esconda la barra del navegador del celular no cuenta como otro tamaño (igual que ignoreMobileResize).
      const resized = () => innerWidth !== width || Math.abs(innerHeight - height) > (ScrollTrigger.isTouch === 1 ? height * 0.25 : 0);
      const measure = () => {
        width = innerWidth; height = innerHeight;
        const line = flat ? innerHeight * LINE : 0, end = sections[sections.length - 1];
        const all: Anchors = flat ? els.map((el, i) => [topOf(el) - line, texts[i].from]) : sections.map((el, i) => [topOf(el), starts[i]]);
        anchors = [[0, 0]];
        for (const a of [...all, [topOf(end) + end.offsetHeight - line, TOTAL] as Anchors[number]]) {
          const last = anchors[anchors.length - 1];
          if (a[0] > last[0] && a[1] > last[1]) anchors.push(a);
        }
      };
      const show = (i: number) => els.forEach((el, k) => el.toggleAttribute("data-on", k === i));

      const apply = () => {
        const p = (point.current = convert(anchors, scrollY, 0));
        const now = storyAt(p, { portrait, still: reduce });
        const cut = !(Math.abs(p - previous) <= FAR);
        previous = p;
        if (useUI.getState().section !== now.section) useUI.getState().setSection(now.section);
        if (flat) return;
        show(now.text);
        Object.assign(rig.cam, now.cam); Object.assign(rig.light, now.light); Object.assign(rig.fx, now.fx);
        if (cut) rig.cuts++;
        rig.requestFrame();
      };

      const go = (p: number) => { const y = Math.round(convert(anchors, p, 1)); if (Math.abs(y - scrollY) > 2) jumpTo(y); };
      /** La página cambió de alto: se mide de nuevo y se vuelve al mismo punto. */
      const settle = () => {
        const { tight } = useUI.getState(), p = point.current;
        if (tight && width && resized()) { useUI.setState({ tight: false }); return; } // otra ventana: capaz que ahora entra
        measure();
        if (!flat && els.some((el) => el.scrollHeight > el.clientHeight + 1)) { useUI.setState({ tight: true }); return; }
        if (p !== null) go(p);
        apply();
        if (p !== null) point.current = p; // sin el redondeo a píxeles: si no, cada cambio lo corre un poco
      };

      const save = () => { if (point.current !== null) history.replaceState({ ...history.state, story: point.current }, ""); };
      const back = () => { const p = savedPoint() ?? hashPoint(); if (p !== null) go(p); };

      // Un enlace a una sección: cerca, viaja; lejos o con teclado (detail 0), corta. Pasar veinte pantallas de 3D en un segundo marea.
      const onClick = (e: MouseEvent) => {
        const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
        const i = site.sections.findIndex((s) => `#${s.id}` === link?.hash);
        if (i < 0 || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault(); e.stopPropagation(); // Lenis escucha en window y viajaría igual
        save(); // «atrás» vuelve al punto de salida
        history.pushState(null, "", `#${site.sections[i].id}`);
        if (flat) jumpTo(sections[i]);
        else if (reduce || e.detail === 0 || Math.abs(starts[i] - (point.current ?? 0)) > FAR) go(starts[i]);
        else scrollToSection(site.sections[i].id);
        sections[i].querySelector<HTMLElement>("h1, h2")?.focus({ preventScroll: true });
      };
      // Con Tab se llega a algo de un texto que no está a la vista: la página va hasta ahí.
      const onFocus = (e: FocusEvent) => {
        const el = e.target as HTMLElement, i = els.findIndex((t) => t.contains(el));
        if (!flat && i >= 0 && el.matches("a, button, input, select, textarea") && !els[i].hasAttribute("data-on")) go(texts[i].from);
      };

      point.current ??= savedPoint() ?? hashPoint();
      // Al pasar a leer de corrido, a la vista queda el texto que se estaba leyendo, no lo que le sigue.
      if (flat && !was.current) point.current = Math.max(0, ...texts.map((t) => t.from).filter((from) => from <= (point.current ?? 0)));
      was.current = flat;
      document.documentElement.toggleAttribute("data-placing", true); // sin fundidos mientras se ubica
      const refreshing = () => (ScrollTrigger as unknown as { isRefreshing: boolean }).isRefreshing; // al medir, lleva la página a 0 un instante
      const st = ScrollTrigger.create({ start: 0, end: "max", onRefresh: settle, onUpdate: () => { if (!refreshing() && !resized()) apply(); } });
      settle();
      const unplace = setTimeout(() => document.documentElement.removeAttribute("data-placing"), 50);

      document.addEventListener("click", onClick);
      main.addEventListener("focusin", onFocus);
      ScrollTrigger.addEventListener("scrollEnd", save);
      addEventListener("pagehide", save); addEventListener("popstate", back);
      return () => {
        clearTimeout(unplace);
        document.removeEventListener("click", onClick);
        main.removeEventListener("focusin", onFocus);
        ScrollTrigger.removeEventListener("scrollEnd", save);
        removeEventListener("pagehide", save); removeEventListener("popstate", back);
        st.kill();
      };
    });
    let alive = true;
    document.fonts.ready.then(() => { if (alive) ScrollTrigger.refresh(); }); // con la letra definitiva cambian los altos
    return () => { alive = false; };
  }, { scope, dependencies: [flat], revertOnUpdate: true });
}
