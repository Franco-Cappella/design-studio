import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type RefObject } from "react";
import { site } from "../content/site";
import { isFlat, useUI } from "../state/store";
import { camOf, fxOf, rig } from "./rig";
import { jumpTo, scroll } from "./smoothScroll";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// La sección se guarda en la entrada del historial, no en píxeles: sirve aunque cambie la ventana,
// y entrar de nuevo por la dirección empieza por el principio.
const saved = () => { const s = (history.state as { section?: unknown } | null)?.section; return typeof s === "number" ? s : null; };
const fromHash = () => site.sections.findIndex((s) => `#${s.id}` === location.hash);

// El director para relatos de hasta 8 secciones (más largos: templates/largo). Es el ÚNICO que escribe rig.
// Sección i>0 — ENTRADA ("top bottom"→"top top"): la cámara viaja de i-1 a i.
//               ESTADÍA ("top top"→"bottom bottom"): se animan los fx que cambian en i.
// fromTo con valores explícitos + immediateRender:false → reversible y sin depender del orden.
export function useStoryTimeline(scope: RefObject<HTMLElement | null>) {
  const setSection = useUI((s) => s.setSection);
  const flat = useUI(isFlat);
  const was = useRef<boolean | null>(null); // null: primera vez

  useGSAP(() => {
    const els = gsap.utils.toArray<HTMLElement>("[data-section]");
    const at = useUI.getState().section; // antes de que el cambio de alto la corra
    const line = flat ? "30%" : "center"; // sin 3D las secciones son bajas: a media ventana ya se lee la que sigue
    els.forEach((el, i) => ScrollTrigger.create({
      trigger: el, start: `top ${line}`, end: `bottom ${line}`,
      onToggle: (self) => { if (self.isActive) setSection(i); },
    }));

    const mm = gsap.matchMedia();
    mm.add({
      motion: "(prefers-reduced-motion: no-preference)",
      reduce: "(prefers-reduced-motion: reduce)",
      portrait: "(orientation: portrait)",
    }, (ctx) => {
      const { reduce, portrait } = ctx.conditions as Record<string, boolean>;
      const cam = (i: number) => camOf(i, portrait);
      rig.snap = reduce;
      Object.assign(rig.cam, cam(0));
      Object.assign(rig.fx, fxOf(0));

      if (reduce) {
        els.forEach((el, i) => ScrollTrigger.create({
          trigger: el, start: "top center", end: "bottom center",
          onToggle: (self) => {
            if (!self.isActive) return;
            Object.assign(rig.cam, cam(i)); Object.assign(rig.fx, fxOf(i)); rig.requestFrame();
          },
        }));
        return;
      }

      els.forEach((el, i) => {
        if (i === 0) return;
        gsap.fromTo(rig.cam, cam(i - 1), {
          ...cam(i), ease: "power2.inOut", immediateRender: false,
          scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: true },
        });
        const before = fxOf(i - 1), after = fxOf(i);
        const keys = (Object.keys(site.sections[i].fx) as (keyof typeof after)[]).filter((k) => before[k] !== after[k]);
        if (!keys.length) return;
        gsap.fromTo(rig.fx,
          Object.fromEntries(keys.map((k) => [k, before[k]])),
          {
            ...Object.fromEntries(keys.map((k) => [k, after[k]])), ease: "none", immediateRender: false,
            scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true },
          });
      });
    });

    scroll.onJump = () => { rig.cuts++; rig.requestFrame(); };
    const go = (i: number) => { if (els[i]) jumpTo(i === 0 ? 0 : els[i]); };
    // Al recargar vuelve a la sección guardada; al apagar o prender el 3D sigue en la que estaba.
    const target = was.current === null ? saved() ?? fromHash() : was.current !== flat ? at : 0;
    was.current = flat;
    ScrollTrigger.clearScrollMemory("manual"); // el navegador recuerda píxeles; de volver al lugar se ocupa la página
    if (target > 0) { ScrollTrigger.refresh(); go(target); }

    const save = () => history.replaceState({ ...history.state, section: useUI.getState().section }, "");
    save(); // así, una entrada sin sección guardada es siempre un enlace recién tocado
    const back = () => { const i = saved(); if (i !== null) go(i); }; // popstate también avisa de esos enlaces: ahí viaja Lenis
    ScrollTrigger.addEventListener("scrollEnd", save);
    addEventListener("pagehide", save); addEventListener("popstate", back);
    return () => {
      ScrollTrigger.removeEventListener("scrollEnd", save);
      removeEventListener("pagehide", save); removeEventListener("popstate", back);
    };
  }, { scope, dependencies: [flat], revertOnUpdate: true }); // la versión sin 3D cambia el layout
}
