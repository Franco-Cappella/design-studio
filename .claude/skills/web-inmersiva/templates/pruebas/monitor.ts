// El medidor de three/monitor.ts con tiempos simulados: un equipo sano no baja nunca; uno lento, enseguida.
// node --experimental-strip-types pruebas/monitor.ts
import { createMonitor, FLOOR } from "../src/three/monitor.ts";

let bad = 0, seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/** `frame(i)` es lo que tarda el cuadro i, en segundos. */
function check(name: string, expected: "nunca" | "baja", seconds: number, frame: (i: number) => number, device: keyof typeof FLOOR = "desktop") {
  const isSlow = createMonitor(FLOOR[device]);
  let t = 0, first = 0;
  for (let i = 0; t < seconds; i++) { const d = frame(i); t += d; if (isSlow(d) && !first) first = t; }
  const ok = expected === "nunca" ? !first : first > 0 && first < 6;
  if (!ok) bad++;
  console.log(`${ok ? "bien" : "MAL "} ${device === "touch" ? "táctil     " : "computadora"} ${name.padEnd(54)} ${first ? `baja a los ${first.toFixed(1)} s` : `no baja en ${seconds} s`}`);
}
const F = 1 / 60;
check("60 por segundo", "nunca", 600, () => F);
check("120 por segundo", "nunca", 600, () => F / 2);
check("60, con temblor de ±6 ms", "nunca", 600, () => F + (random() - 0.5) * 0.012);
check("60, con un tirón de 250 ms cada 3 s", "nunca", 600, (i) => (i % 180 === 179 ? 0.25 : F));
check("60, y se pierde uno de cada cuatro (48 de promedio)", "nunca", 600, (i) => (i % 4 === 3 ? 2 * F : F));
check("60, con medio segundo malo cada 10", "nunca", 600, (i) => (i % 600 < 15 ? 0.05 : F));
check("60, y la pestaña se va 3 s cada 5", "nunca", 600, (i) => (i % 300 === 299 ? 3 : F));
check("60, con tres cuadros de 0,6 s seguidos (compila)", "nunca", 600, (i) => (i % 600 < 3 ? 0.6 : F));
check("30 por segundo", "baja", 60, () => 2 * F);
check("entre 20 y 35 por segundo", "baja", 60, () => 1 / (20 + 15 * random()));
check("12 por segundo", "baja", 60, () => 1 / 12);
check("menos de 2 por segundo (sin placa de video)", "baja", 60, () => 0.6);
check("entre 1 y 4 por segundo", "baja", 60, () => 0.25 + 0.75 * random());
check("60 por segundo", "nunca", 600, () => F, "touch");
check("30 por segundo (bajo consumo)", "nunca", 600, () => 2 * F, "touch");
check("30, con temblor de ±6 ms", "nunca", 600, () => 2 * F + (random() - 0.5) * 0.012, "touch");
check("30, con un tirón de 250 ms cada 3 s", "nunca", 600, (i) => (i % 90 === 89 ? 0.25 : 2 * F), "touch");
check("24 por segundo", "baja", 60, () => 1 / 24, "touch");
check("12 por segundo", "baja", 60, () => 1 / 12, "touch");
process.exit(bad ? 1 : 0);
