// Lo que comparten las pruebas de navegador. Van contra `npm run preview`; la dirección se puede pasar como primer argumento.
const { chromium } = require("playwright");
const url = (extra = "") => { const u = new URL(process.argv[2] ?? "http://localhost:4173/"); for (const [k, v] of new URLSearchParams(extra)) u.searchParams.set(k, v); return u.href; };
const KNOWN = /THREE\.Clock|GL Driver Message/; // avisos que no son de la página

async function open(extra, { size = [480, 320], init = [], ...context } = {}) {
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const page = await (await browser.newContext({ viewport: { width: size[0], height: size[1] }, ...context })).newPage();
  const errors = [];
  page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !KNOWN.test(m.text())) errors.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => errors.push(e.message));
  for (const script of init) await page.addInitScript(script);
  await page.goto(url(extra));
  return { browser, page, errors };
}
const ready = (page) => page.waitForSelector('.stage[data-ready="true"]', { state: "attached", timeout: 90000 });

/** Corre `fn(a, b)` en la página con los píxeles de dos capturas (la segunda es opcional). Así no hace falta ninguna librería de imágenes. */
const pixels = (page, fn, ...shots) => page.evaluate(async ([source, images]) => {
  const data = await Promise.all(images.map(async (b64) => {
    const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
    const c = new OffscreenCanvas(img.width, img.height).getContext("2d"); c.drawImage(img, 0, 0);
    return c.getImageData(0, 0, img.width, img.height).data;
  }));
  return new Function(`return (${source})`)()(...data);
}, [fn.toString(), shots.map((s) => s.toString("base64"))]);

/** Cierra con el resumen y el código de salida. */
function finish(problems) {
  const all = [...new Set(problems)];
  console.log(all.length ? all.map((p) => `MAL  ${p}`).join("\n") : "bien");
  process.exit(all.length ? 1 : 0);
}
module.exports = { open, ready, pixels, finish };
