// Lo que promete la página mientras se baja: textos enteros y con tiempo para leerse, la barra siempre a mano,
// «Ver sin 3D» que va y vuelve, y (con el director largo) recargar en el mismo punto.
// node pruebas/pagina.cjs [url]
const { open, ready, finish } = require("./navegador.cjs");
const STEP = 100, ENOUGH = 400;

// Cada texto del recorrido: cuánto se ve (opacidad propia por la de sus padres) y si está entero en la ventana
const TEXTS = () => [...document.querySelectorAll("main :is(h1, h2, h3, p, li):not(.sr-only)")].map((el, i) => {
  let opacity = 1;
  for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); opacity *= s.visibility === "hidden" && e === el ? 0 : Number(s.opacity); }
  const r = el.getBoundingClientRect();
  return { i, name: `${el.closest("section")?.id ?? "?"}: «${el.textContent.slice(0, 32)}»`, opacity: Math.round(opacity * 100) / 100, on: r.bottom > 0 && r.top < innerHeight, whole: r.top >= 0 && r.bottom <= innerHeight + 1 };
});

(async () => {
  const problems = [];
  await Promise.all([[[1440, 900], false], [[390, 844], true]].map(async ([size, touch]) => {
    const where = size.join("×"), { browser, page, errors } = await open("tier=low", { size, hasTouch: touch, isMobile: touch });
    await ready(page);
    const to = (y) => page.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y);
    // Frena en `y` y espera a que termine el fundido: la opacidad de todos, quieta durante 100 ms
    const settled = (y) => page.evaluate(async ([y, source]) => {
      const read = new Function(`return (${source})`)(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
      scrollTo({ top: y, behavior: "instant" }); await wait(60);
      let a = read(), same = 0;
      for (let n = 0; n < 30 && same < 2; n++) { await wait(50); const b = read(); same = a.every((t, i) => t.opacity === b[i].opacity) ? same + 1 : 0; a = b; }
      return a;
    }, [y, TEXTS.toString()]);
    const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), seen = new Map();
    for (let y = 0; y <= end; y += STEP) {
      for (const t of await settled(y)) {
        if (!t.on) continue;
        if (t.opacity > 0.02 && t.opacity < 0.98) problems.push(`${where}: a medio borrar al frenar en ${y} px, ${t.name}`);
        if (t.opacity >= 0.98 && t.whole) { const s = seen.get(t.i) ?? { name: t.name, px: 0, edge: false }; s.px += STEP; s.edge ||= y < STEP || y > end - STEP; seen.set(t.i, s); }
      }
    }
    const all = await page.evaluate(TEXTS);
    for (const t of all) if (!seen.has(t.i)) problems.push(`${where}: nunca se ve entero, ${t.name}`);
    for (const s of seen.values()) if (!s.edge && s.px < ENOUGH) problems.push(`${where}: dura ${s.px} px, ${s.name}`);
    const inner = [...seen.values()].filter((s) => !s.edge).map((s) => s.px);
    console.log(`${where}: ${all.length} textos${inner.length ? `, el que menos dura, ${Math.min(...inner)} px` : ""}`);

    for (const k of [0, 0.3, 0.6, 1]) {
      await to(end * k); await page.waitForTimeout(300);
      const bar = await page.evaluate(() => [...document.querySelectorAll(".bar > *")].map((el) => {
        const r = el.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return { name: el.textContent, ok: r.height >= 44 && r.width >= 44 && r.left >= 0 && r.right <= innerWidth && el.contains(hit) };
      }));
      if (bar.length < 2) problems.push(`${where}: en la barra falta la acción o «Ver sin 3D»`);
      for (const b of bar) if (!b.ok) problems.push(`${where}: «${b.name}» no está a mano al ${k * 100} % del recorrido`);
    }

    await to(end * 0.5); await page.waitForTimeout(800);
    const section = () => page.evaluate(() => { const line = document.querySelector("main").dataset.no3d === "true" ? 0.3 : 0.5; let id = ""; for (const s of document.querySelectorAll("[data-section]")) if (s.getBoundingClientRect().top <= innerHeight * line) id = s.id; return id; });
    const canvases = () => page.locator("canvas").count(), toggle = () => page.locator(".bar button").click(), before = await section(), y0 = await page.evaluate(() => scrollY);
    for (let n = 1; n <= 3; n++) {
      await toggle(); await page.waitForTimeout(1500); // R3F suelta el contexto medio segundo después de sacar el lienzo
      if (await canvases()) problems.push(`${where}: «Ver sin 3D» no sacó el lienzo`);
      if (await section() !== before) problems.push(`${where}: al apagar el 3D pasó de ${before} a ${await section()}`);
      await toggle(); await ready(page).catch(() => {}); await page.waitForTimeout(300);
      if (await canvases() !== 1) problems.push(`${where}: el 3D no volvió (vuelta ${n})`);
      if (await section() !== before) problems.push(`${where}: al volver el 3D pasó de ${before} a ${await section()}`);
    }
    console.log(`${where}: tres idas y vueltas sin 3D, de ${y0} a ${await page.evaluate(() => scrollY)} px`);

    if (await page.evaluate(() => typeof history.state?.story === "number")) {
      const y = await page.evaluate(() => scrollY);
      await page.reload(); await ready(page); await page.waitForTimeout(300);
      const after = await page.evaluate(() => scrollY);
      if (Math.abs(after - y) > 20) problems.push(`${where}: recargar llevó de ${y} a ${after} px`); else console.log(`${where}: recargar queda en ${after} px`);
    }
    problems.push(...errors.map((e) => `${where}, consola: ${e}`));
    await browser.close();
  }));
  // Celular acostado: es donde primero deja de entrar el texto. El 3D no puede desaparecer por tamaño.
  const { browser, page } = await open("tier=low", { size: [844, 390], hasTouch: true, isMobile: true });
  await ready(page).catch(() => {}); await page.waitForTimeout(500);
  if (!(await page.locator("canvas").count())) problems.push("844×390: algún texto no entra y se pierde el 3D; acortarlo o partirlo en dos");
  await browser.close();
  finish(problems);
})().catch((e) => { console.error(e); process.exit(1); });
