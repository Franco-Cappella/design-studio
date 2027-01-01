// El 3D por software perdona cuentas que GLSL no define: pow() con base negativa y smoothstep() con los bordes al revés.
// Acá los shaders se reescriben al vuelo: donde una de esas cuentas aparece, el píxel sale magenta.
// node pruebas/glsl.cjs [url] [paradas]      Si encuentra algo, deja la captura al lado de este archivo.
const fs = require("fs"), path = require("path");
const { open, ready, pixels, finish } = require("./navegador.cjs");
const STOPS = Number(process.argv[3] ?? 24);

const STRICT = () => {
  const types = ["float", "vec2", "vec3", "vec4"], parts = { float: [""], vec2: [".x", ".y"], vec3: [".x", ".y", ".z"], vec4: [".x", ".y", ".z", ".w"] };
  const any = (t, test) => parts[t].map(test).join(" || ");
  const checks = types.map((t) => `
${t} gxPow(${t} x, ${t} y) { if (${any(t, (p) => `x${p} < 0.0 || (x${p} == 0.0 && y${p} <= 0.0)`)}) gxBad = 1.0; return pow(x, y); }
${t} gxStep(${t} a, ${t} b, ${t} x) { if (${any(t, (p) => `a${p} > b${p}`)}) gxBad = 1.0; return smoothstep(a, b, x); }
${t === "float" ? "" : `${t} gxStep(float a, float b, ${t} x) { if (a > b) gxBad = 1.0; return smoothstep(a, b, x); }`}`).join("");
  const original = WebGL2RenderingContext.prototype.shaderSource, kind = WebGL2RenderingContext.prototype.getShaderParameter;
  WebGL2RenderingContext.prototype.shaderSource = function (shader, source) {
    const fragment = kind.call(this, shader, this.SHADER_TYPE) === this.FRAGMENT_SHADER;
    if (/^\s*#version 300 es/.test(source) && /void\s+main\s*\(/.test(source)) {
      const head = `\nprecision highp float;\nflat ${fragment ? "in" : "out"} highp float gxVertex;\nhighp float gxBad = 0.0;${checks}\n#define pow gxPow\n#define smoothstep gxStep\n`;
      // Vignette de postprocessing trae los bordes al revés y no se puede tocar desde la página: se escribe derecho para que no tape lo propio
      source = source.replace(/smoothstep\(\s*0\.8,\s*(\w+)\s*\*\s*0\.799,/, "1.0 - smoothstep($1 * 0.799, 0.8,");
      const color = source.match(/\bout\s+(?:(?:highp|mediump|lowp)\s+)?vec4\s+(\w+)/)?.[1];
      // las #extension van antes que cualquier declaración
      const at = Math.max(source.indexOf("\n"), ...[...source.matchAll(/^\s*#extension.*$/gm)].map((m) => m.index + m[0].length));
      source = source.slice(0, at) + head + source.slice(at).replace(/void\s+main\s*\(/, "void gxMain(")
        + (fragment ? `\nvoid main() { gxMain(); ${color ? `if (gxBad + gxVertex > 0.0) ${color} = vec4(1.0, 0.0, 1.0, 1.0);` : ""} }` : "\nvoid main() { gxMain(); gxVertex = gxBad; }");
      window.__patched = (window.__patched ?? 0) + 1;
    }
    return original.call(this, shader, source);
  };
};
const magenta = (a) => { let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.min(a[k], a[k + 2]) - a[k + 1] > 50 && Math.abs(a[k] - a[k + 2]) < 50) n++; return n; }; // el tone mapping lo lava a lila

(async () => {
  const problems = [];
  await Promise.all(["low", "high"].flatMap((tier) => [[480, 300], [300, 520]].map(async (size) => {
    const run = async (init, stops) => {
      const { browser, page, errors } = await open(`tier=${tier}`, { size, init });
      await ready(page);
      await page.addStyleTag({ content: "main, header { visibility: hidden !important } .stage { transition: none !important }" });
      const found = [];
      for (const i of stops) {
        await page.evaluate((k) => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * k, behavior: "instant" }), i / (STOPS - 1));
        await page.waitForTimeout(700);
        const shot = await page.screenshot();
        found.push({ i, shot, n: await pixels(page, magenta, shot) });
      }
      if (init.length && !(await page.evaluate(() => window.__patched))) problems.push("no se reescribió ningún shader: la prueba no probó nada");
      problems.push(...errors);
      await browser.close();
      return found;
    };
    const suspects = (await run([STRICT], [...Array(STOPS).keys()])).filter((s) => s.n > 0);
    const normal = suspects.length ? await run([], suspects.map((s) => s.i)) : []; // por si la escena ya tenía magenta
    const real = suspects.filter((s, k) => s.n > normal[k].n * 1.5 + 2);
    console.log(`${tier}, ${size.join("×")}: ${STOPS} paradas, ${real.length} con cuentas indefinidas`);
    if (!real.length) return;
    const worst = real.reduce((a, b) => (b.n > a.n ? b : a)), file = path.join(__dirname, `glsl-${tier}-${size[0]}.png`);
    fs.writeFileSync(file, worst.shot);
    problems.push(`${tier}, ${size.join("×")}: cuentas indefinidas en las paradas ${real.map((s) => s.i + 1).join(", ")}; la peor, ${worst.n} píxeles (${file})`);
  })));
  finish(problems);
})().catch((e) => { console.error(e); process.exit(1); });
