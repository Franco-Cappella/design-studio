// El movimiento no puede depender de los cuadros por segundo. Con un reloj simulado, hace el mismo viaje a 12, 30, 60 y 144
// y compara la escena a los 2 segundos: si no coinciden, algo se mueve "por cuadro" y no por tiempo.
// node pruebas/movimiento.cjs [url] [segundos]      No mide fluidez: eso se ve en un equipo real.
const { open, ready, pixels, finish } = require("./navegador.cjs");
const RATES = [60, 12, 30, 144], SECONDS = Number(process.argv[3] ?? 2), STOPS = [0, 0.35, 0.7];

// El reloj está quieto hasta que se pide avanzar: cada cuadro suma lo que corresponde a esa tasa, tarde lo que tarde en dibujarse.
const CLOCK = () => {
  const raf = requestAnimationFrame.bind(window), queue = new Map();
  let now = 0, id = 0, asked = false, left = 0, step = 0, done = null, seed = 7;
  performance.now = () => now;
  Date.now = () => 1.8e12 + now;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ask = () => { if (!asked) { asked = true; raf(run); } };
  const run = () => {
    asked = false;
    if (left > 0) { left--; now += step; }
    const calls = [...queue.values()]; queue.clear();
    for (const f of calls) f(now);
    if (!left && done) { done(); done = null; }
    if (left || queue.size) ask();
  };
  window.requestAnimationFrame = (f) => { queue.set(++id, f); ask(); return id; };
  window.cancelAnimationFrame = (i) => queue.delete(i);
  window.__advance = (seconds, fps) => new Promise((ok) => { left = Math.round(seconds * fps); step = 1000 / fps; done = ok; ask(); });
};

(async () => {
  const problems = [];
  const shoot = async (fps) => {
    const { browser, page, errors } = await open("tier=low", { init: [CLOCK] }); // tier fijo: a 12 y a 30, el medidor bajaría la calidad
    await ready(page);
    await page.addStyleTag({ content: "main, header { visibility: hidden !important } .stage { transition: none !important }" });
    const scroll = async (y) => { await page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y); await page.waitForTimeout(150); };
    const shots = [];
    for (const at of STOPS) {
      const y = await page.evaluate((k) => Math.round((document.documentElement.scrollHeight - innerHeight) * k), at);
      await scroll(y); await page.evaluate(() => __advance(3, 60));
      await scroll(y + 290); await page.evaluate(([s, f]) => __advance(s, f), [SECONDS, fps]); // casi una pantalla: lejos, el director corta
      shots.push(await page.screenshot());
    }
    problems.push(...errors);
    return { fps, shots, page, close: () => browser.close() };
  };
  const [base, ...others] = await Promise.all(RATES.map(shoot));
  for (const { fps, shots, page } of others) {
    for (let i = 0; i < STOPS.length; i++) {
      const diff = await pixels(page, (a, b) => {
        let n = 0;
        for (let k = 0; k < a.length; k += 4) if (Math.max(Math.abs(a[k] - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(a[k + 2] - b[k + 2])) > 24) n++;
        return (400 * n) / a.length;
      }, shots[i], base.shots[i]);
      console.log(`${String(fps).padStart(3)} contra 60, parada ${i + 1}: ${diff.toFixed(2)} % de píxeles distintos`);
      if (diff > 1) problems.push(`a ${fps} por segundo la escena no es la misma que a 60 (parada ${i + 1}, ${diff.toFixed(1)} %)`);
    }
  }
  await Promise.all([base, ...others].map((r) => r.close()));
  finish(problems);
})().catch((e) => { console.error(e); process.exit(1); });
