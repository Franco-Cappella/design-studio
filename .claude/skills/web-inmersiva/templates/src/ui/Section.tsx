import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useRef, type CSSProperties } from "react";
import type { Section as SectionData } from "../content/site";
import { isFlat, useUI } from "../state/store";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// El scroll decide si el texto está; el tiempo, cómo entra. Sale en la mitad de lo que tarda en entrar.
const appear = (trigger: Element): ScrollTrigger.Vars => ({
  trigger, start: "top 60%",
  onEnter: (self) => self.animation?.timeScale(1).play(),
  onLeaveBack: (self) => self.animation?.timeScale(2).reverse(),
});

export function Section({ s, i }: { s: SectionData; i: number }) {
  const ref = useRef<HTMLElement>(null);
  const flat = useUI(isFlat);
  const Heading = i === 0 ? "h1" : "h2"; // el hero lleva el único h1 de la página

  useGSAP(() => {
    const root = ref.current;
    if (!root || i === 0) return; // la portada se ve desde el primer render: no espera ninguna animación
    const title = root.querySelector("h1, h2");
    const reveals = root.querySelectorAll("[data-reveal]");

    const mm = gsap.matchMedia();
    mm.add({
      motion: "(prefers-reduced-motion: no-preference)",
      reduce: "(prefers-reduced-motion: reduce)",
    }, (ctx) => {
      const { reduce } = ctx.conditions as Record<string, boolean>;

      // Reduced motion = menos y más suave, no cero: un fundido corto, sin desplazamiento y sin partir el texto.
      if (reduce) {
        gsap.from([title, ...reveals], {
          autoAlpha: 0, duration: 0.3, ease: "none",
          scrollTrigger: appear(root),
        });
        return;
      }

      if (title) SplitText.create(title, {
        type: "lines", mask: "lines", autoSplit: true,          // aria: "auto" por defecto
        onSplit: (self) => gsap.from(self.lines, {               // devolver el tween → se resincroniza al re-partir
          yPercent: 110, duration: 0.5, ease: "power4.out", stagger: 0.06,
          scrollTrigger: appear(root),
        }),
      });
      gsap.from(reveals, {
        autoAlpha: 0, y: 24, duration: 0.4, ease: "power3.out", stagger: 0.06, delay: 0.1,
        scrollTrigger: appear(root),
      });
    });
  }, { scope: ref, dependencies: [flat], revertOnUpdate: true });

  return (
    <section ref={ref} id={s.id} data-section={i} className="section"
      style={{ "--weight": s.weight } as CSSProperties} aria-labelledby={`${s.id}-title`}>
      <div className="section__sticky">
        <article className="panel">
          <Heading id={`${s.id}-title`}>{s.title}</Heading>
          {s.body.map((p, k) => <p key={k} data-reveal>{p}</p>)}
        </article>
        {flat ? (
          <figure>
            <img src={s.figure.poster} alt={s.figure.alt} width={1600} height={900} loading="lazy" />
          </figure>
        ) : <p className="sr-only">{s.figure.alt}</p>}
      </div>
    </section>
  );
}
