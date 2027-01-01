// Contenido y guion de un relato largo (más de 8 secciones). Reemplaza a content/site.ts.
// Todo se mide en pantallas de scroll, desde el principio de cada sección.
export type Vec3 = [number, number, number];
export type Shot = { position: Vec3; target: Vec3 };
export type SceneFx = { reveal: number; explode: number; highlight: number }; // claves propias de cada sitio, 0..1
export type Light = { key: number; fill: number; warm: number }; // principal y relleno, en intensidad; warm, 0..1
export type Ease = "inOut" | "out" | "linear";

// Un texto está entero entre `from` y `to`, o no está. Dura 0,6 pantallas o más (unos 400 px). Uno por vez.
export type Text = {
  from: number; to: number;
  title?: string; body?: string[];
  still?: number; // qué momento de la escena se muestra con reduced motion (por defecto, la mitad del texto)
};

// Un cambio de la escena entre dos puntos; fuera de ahí, todo se queda quieto. Dos cambios de lo mismo no se pisan.
// La cámara siempre va de a dos: la horizontal y la vertical.
export type Move = { from: number; to: number; ease?: Ease; light?: Partial<Light>; fx?: Partial<SceneFx> }
  & ({ camera: Shot; cameraPortrait: Shot } | { camera?: undefined; cameraPortrait?: undefined });

export type Section = {
  id: string;
  weight: number;                          // cuántas pantallas dura
  texts: [Text & { title: string }, ...Text[]]; // el primero entra en 0: ahí caen los enlaces a la sección
  moves: Move[];
  figure: { poster: string; alt: string }; // respaldo sin 3D + descripción accesible
};

export const site: {
  title: string;
  cta: { label: string; href: string };
  opening: { camera: Shot; cameraPortrait: Shot; light: Light; fx: SceneFx }; // cómo arranca la escena
  sections: Section[];
} = {
  title: "TODO(contenido)",
  cta: { label: "TODO(contenido)", href: "#accion" }, // la misma etiqueta en la barra, en el hero y al final
  opening: {
    camera: { position: [0, 1, 8], target: [0, 0, 0] },
    cameraPortrait: { position: [0, 1.6, 11], target: [0, 0.6, 0] },
    light: { key: 1.6, fill: 1.2, warm: 0 },
    fx: { reveal: 0, explode: 0, highlight: 0 },
  },
  sections: [
    {
      id: "gancho",
      weight: 1.4,
      texts: [{ from: 0, to: 0.9, title: "TODO(contenido)", body: ["TODO(contenido)"] }],
      moves: [
        // el viaje termina donde entra el texto que sigue
        { from: 0.7, to: 1.4, camera: { position: [4, 2, 5], target: [0, 0, 0] }, cameraPortrait: { position: [5, 3, 8], target: [0, 0.8, 0] } },
      ],
      figure: { poster: "/posters/gancho.webp", alt: "TODO(contenido)" },
    },
    {
      id: "accion",
      weight: 1.8,
      texts: [
        { from: 0, to: 0.8, title: "TODO(contenido)", body: ["TODO(contenido)"] },
        { from: 0.9, to: 1.8, body: ["TODO(contenido)"] },
      ],
      moves: [{ from: 0.2, to: 1, fx: { reveal: 1 }, light: { key: 0.9, warm: 1 } }],
      figure: { poster: "/posters/accion.webp", alt: "TODO(contenido)" },
    },
  ],
};
