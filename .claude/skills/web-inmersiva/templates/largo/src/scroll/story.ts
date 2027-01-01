// El relato como función pura: entra un punto (en pantallas) y salen cámara, luz, efectos y texto.
// Por eso bajar, volver, saltar o recargar dan siempre el mismo cuadro.
import { site, type Ease, type Light, type Move, type SceneFx, type Shot } from "../content/site";

/** En qué punto empieza cada sección, y dónde termina el relato. */
export const starts: number[] = [];
export const TOTAL = site.sections.reduce((at, s) => { starts.push(at); return at + s.weight; }, 0);

/** Todos los textos, en orden y con puntos del relato. Cada uno se va, como muy tarde, cuando entra el que sigue. */
export const texts = site.sections.flatMap((s, section) => s.texts.map((t) => ({
  section, from: starts[section] + t.from, to: starts[section] + t.to,
  still: starts[section] + (t.still ?? (t.from + t.to) / 2),
})));

const moves = site.sections.flatMap((s, i) => s.moves.map((m) => ({ ...m, from: starts[i] + m.from, to: starts[i] + m.to })));
const flat = ({ position: p, target: t }: Shot) => ({ px: p[0], py: p[1], pz: p[2], tx: t[0], ty: t[1], tz: t[2] });
export type Cam = ReturnType<typeof flat>;

const EASE: Record<Ease, (x: number) => number> = {
  linear: (x) => x,
  out: (x) => 1 - (1 - x) ** 3,
  inOut: (x) => (x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2),
};
const EPS = 0.004; // el scroll va en píxeles enteros: un enlace puede caer un pelo antes del punto

/** Una pista por valor: arranca en `start` y cambia solo adentro de los movimientos que lo nombran. */
function tracks<T extends Record<string, number>>(start: T, pick: (m: Move) => Partial<T> | undefined) {
  const list = (Object.keys(start) as (keyof T)[]).map((key) => {
    const spans = moves.flatMap((m) => {
      const value = pick(m)?.[key];
      return value === undefined ? [] : [{ from: m.from, to: m.to, value, ease: EASE[m.ease ?? "inOut"] }];
    }).sort((a, b) => a.from - b.from);
    spans.forEach((s, i) => {
      if (i && s.from < spans[i - 1].to - 1e-6) throw new Error(`Guion: dos movimientos de "${String(key)}" se pisan en la pantalla ${s.from.toFixed(2)}`);
    });
    return { key, spans };
  });
  return (point: number) => {
    const out = { ...start };
    for (const { key, spans } of list) {
      let v: number = start[key];
      for (const s of spans) {
        if (point <= s.from) break;
        v += (s.value - v) * (point >= s.to ? 1 : s.ease((point - s.from) / (s.to - s.from)));
      }
      out[key] = v as T[keyof T];
    }
    return out;
  };
}

const o = site.opening;
const wide = tracks<Cam>(flat(o.camera), (m) => m.camera && flat(m.camera));
const tall = tracks<Cam>(flat(o.cameraPortrait), (m) => m.cameraPortrait && flat(m.cameraPortrait));
const lightAt = tracks<Light>(o.light, (m) => m.light);
const fxAt = tracks<SceneFx>(o.fx, (m) => m.fx);

/** `still`: reduced motion. La escena muestra el mejor momento de cada texto, y el texto queda hasta que entra el que sigue. */
export function storyAt(point: number, { portrait = false, still = false } = {}) {
  let last = 0;
  while (last < texts.length - 1 && texts[last + 1].from <= point + EPS) last++;
  let section = 0;
  while (section < starts.length - 1 && starts[section + 1] <= point + EPS) section++;
  const at = still ? texts[last].still : point;
  return {
    section,
    text: still || point < texts[last].to ? last : -1, // -1: ninguno
    cam: (portrait ? tall : wide)(at), light: lightAt(at), fx: fxAt(at),
  };
}
