import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
let lenis: Lenis | null = null;

// UN loop: gsap.ticker → lenis.raf; cada scroll de Lenis → ScrollTrigger.update.
// Lenis respeta prefers-reduced-motion por defecto (respectReducedMotion: true).
export function initSmoothScroll() {
  // En celular, la barra del navegador cambia el alto al aparecer y desaparecer.
  // Sin esto, cada cambio dispara un refresh y la cámara salta.
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Con teclado, un enlace interno llega de una: lo que se hace con una tecla no se anima. Va antes que el click de Lenis.
  addEventListener("click", onKeyboardLink);
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true }); // autoRaf false por defecto; touch nativo
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis?.raf(time * 1000); // ticker en segundos, Lenis en ms
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => { removeEventListener("click", onKeyboardLink); gsap.ticker.remove(tick); lenis?.destroy(); lenis = null; };
}

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.2 }); else el.scrollIntoView();
}

// Un click con Enter trae detail 0. El director largo resuelve los suyos antes de que lleguen acá.
function onKeyboardLink(e: MouseEvent) {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  const el = link && document.getElementById(decodeURIComponent(link.hash.slice(1)));
  if (!el || e.detail > 0 || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.stopImmediatePropagation(); // Lenis viajaría igual. El navegador sigue: cambia la dirección y mueve el foco
  jumpTo(el);
}

// El director anota acá qué hacer cuando la página salta: la cámara tampoco viaja.
export const scroll = { onJump: () => {} };

// Llega de una, sin viaje. Lenis tarda en enterarse de que la página cambió de largo: se le avisa antes.
export function jumpTo(to: number | HTMLElement) {
  const y = typeof to === "number" ? to : to.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(to).scrollMarginTop);
  if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); }
  else scrollTo({ top: y, behavior: "instant" });
  ScrollTrigger.update();
  scroll.onJump();
}

// Modales o menús a pantalla completa: frenar Lenis mientras están abiertos.
export const pauseScroll = () => lenis?.stop();
export const resumeScroll = () => lenis?.start();
