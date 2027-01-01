import type { CSSProperties } from "react";
import type { Section as SectionData } from "../content/site";
import { isFlat, useUI } from "../state/store";
import "../styles/story.css";

// Los textos de una sección comparten lugar y se turnan. Quién está lo decide el director (data-on); el fundido es de story.css.
export function Section({ s, i }: { s: SectionData; i: number }) {
  const flat = useUI(isFlat);
  return (
    <section id={s.id} data-section={i} className="section"
      style={{ "--weight": s.weight } as CSSProperties} aria-labelledby={`${s.id}-title`}>
      {s.texts.map((t, k) => {
        const Heading = k > 0 ? "h3" : i === 0 ? "h1" : "h2"; // el hero lleva el único h1 de la página
        return (
          // El hero sale puesto desde el primer render: no espera al director
          <div key={k} className="text" data-text data-on={i === 0 && k === 0 ? "" : undefined}>
            <article className="panel">
              {t.title && <Heading id={k === 0 ? `${s.id}-title` : undefined} tabIndex={k === 0 ? -1 : undefined}>{t.title}</Heading>}
              {t.body?.map((p, n) => <p key={n}>{p}</p>)}
            </article>
          </div>
        );
      })}
      {flat ? (
        <figure>
          <img src={s.figure.poster} alt={s.figure.alt} width={1600} height={900} loading="lazy" />
        </figure>
      ) : <p className="sr-only">{s.figure.alt}</p>}
    </section>
  );
}
