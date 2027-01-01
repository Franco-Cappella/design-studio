#!/usr/bin/env python3
"""Revisa las notas: enlaces, notas sueltas y propiedades. No cambia nada.
Uso: python3 revisar.py [carpeta]   Sale con 1 si hay errores."""
import datetime, os, re, sys, unicodedata

RAIZ = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
EVIDENCIA = {"comprobado", "medido", "opinión", "inferido"}
ESTADOS = {
    "conclusion": {"hipótesis", "confirmada", "en duda", "reemplazada"},
    "decision": {"a elegir", "en curso", "aplicada", "descartada"},
    "pendiente": {"pendiente", "en curso", "en espera", "hecho"},
    "experimento": {"en curso", "terminado"},
    "herramienta": {"en el hub", "en espera", "afuera"},
    "referencia": {"guardada", "usada"},
    "repos": {"revisado", "a revisar"},
    "hallazgo": None,
    "proceso": None,
    "indice": None,
}
EXTRA = {
    "conclusion": ["evidencia", "fuente"], "decision": ["evidencia", "fuente"],
    "experimento": ["repo", "commit", "fuentes_leidas"], "pendiente": ["necesita", "pone_a_prueba"],
    "herramienta": ["origen"], "referencia": ["url"],
}
# Las notas de estos tipos tienen que estar enlazadas desde su lista.
LISTA = {"conclusion": "00 Inicio", "decision": "00 Inicio", "experimento": "00 Inicio",
         "herramienta": "00 Inicio", "repos": "00 Inicio", "proceso": "00 Inicio",
         "pendiente": "Pruebas que faltan"}

nfc = lambda s: unicodedata.normalize("NFC", s)


def propiedades(texto):
    m = re.match(r"---\n(.*?)\n---\n", texto, re.S)
    datos, clave = {}, None
    for linea in m[1].split("\n") if m else []:
        item = re.match(r"\s+- (.*)", linea)
        par = re.match(r"([^\s:][^:]*):\s*(.*)", linea)
        if item and clave:
            if not isinstance(datos[clave], list):
                datos[clave] = []
            datos[clave].append(item[1].strip().strip("\"'"))
        elif par:
            clave, datos[par[1]] = par[1], par[2].strip().strip("\"'")
    return datos


def hallazgo(ruta, texto):
    """Los hallazgos no van en ninguna lista: se revisa su formato."""
    if not re.fullmatch(r"Hallazgos/\d{4}-\d\d-\d\d .+\.md", ruta.replace(os.sep, "/")):
        yield "tiene que llamarse «Hallazgos/AAAA-MM-DD tema.md»"
    if len(texto.splitlines()) > 25:
        yield "pasa las 25 líneas"
    prueba = re.search(r"^- \*\*En prueba:\*\*(.*)", texto, re.M)
    if prueba and not re.fullmatch(r" \d+ (sí|no)( · \d+ (sí|no))*", prueba[1].rstrip()):
        yield "«En prueba» se escribe «1 sí · 3 no»"
    partes = re.split(r"^## ", texto, flags=re.M)[1:]
    if len(partes) > 3 or not (partes or prueba):
        yield f"tiene {len(partes)} hallazgos; van de uno a tres, o solo «En prueba»"
    for i, parte in enumerate(partes, 1):
        campos = dict(re.findall(r"^- \*\*(Regla|Prueba|Cambio):\*\*[ \t]*(\S.*)", parte, re.M))
        for k in ("Regla", "Prueba", "Cambio"):
            if k not in campos:
                yield f"hallazgo {i}: falta «{k}»"
        if "Prueba" in campos and re.match(r"\w*", campos["Prueba"].lstrip("`"))[0] not in EVIDENCIA:
            yield f"hallazgo {i}: «Prueba» empieza con una de las cuatro evidencias"


# Busca lo que parece privado. No reconoce nombres de clientes ni claves sin forma de clave.
PRIVADO = {
    "un mail": r"[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.(?!(?:png|jpe?g|webp|avif|svg|gif)\b)[A-Za-z]{2,}",
    "una clave": r"-----BEGIN [A-Z ]*PRIVATE KEY|://[^/\s:@]+:[^/\s@]+@"
                 r"|\b(?:sk|pk|rk)[-_][\w-]{12,}|\bgh[a-z]_\w{16,}|\bgithub_pat_\w+|\bglpat-[\w-]{12,}|\bxox[a-z]-[\w-]{8,}"
                 r"|\b(?:AKIA|ASIA)[A-Z0-9]{12,}|\bAIza[\w-]{20,}|\beyJ[\w-]{10,}\.[\w-]+"
                 r"|\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b"
                 r"|\b(?=[A-Za-z]*\d)(?=\d*[A-Za-z])[A-Za-z0-9]{24,}",
    "una clave con su nombre": r"(?i:clave|contraseña|password|passwd|secret|token|api[ _-]?key)[\"'`*]*\s*[:=]\s*[\"'`*]*"
                 r"(?!#|--|[a-z]+(?:-[a-z0-9]+)+\b)(?=[^\s\"'`]*\d)(?=[^\s\"'`]*[A-Za-z])[^\s\"'`]{8,}",
}


def privado(ruta, texto):
    for i, linea in enumerate([ruta] + texto.splitlines()):
        for que, patron in PRIVADO.items():
            m = re.search(patron, linea)
            if m:
                yield f"{'nombre' if i == 0 else f'línea {i}'}: parece {que} («{m[0][:4]}…»)"
                break


notas, archivos, errores, avisos = {}, set(), [], []
for carpeta, subs, nombres in os.walk(RAIZ):
    subs[:] = [s for s in subs if not s.startswith(".")]
    for n in nombres:
        ruta = nfc(os.path.relpath(os.path.join(carpeta, n), RAIZ))
        archivos.add(nfc(n))
        if ruta.split(os.sep)[0] == "Hallazgos":
            with open(os.path.join(carpeta, n), encoding="utf-8", errors="replace") as f:
                errores += [f"{ruta}: {e}" for e in privado(ruta, f.read())]
        if n.endswith(".md") and not ruta.startswith("Plantillas"):
            base = nfc(n[:-3])
            if base in notas:
                errores.append(f"{ruta}: hay dos notas con el mismo nombre")
            with open(os.path.join(carpeta, n), encoding="utf-8") as f:
                notas[base] = (ruta, nfc(f.read()))

salen = {}
for base, (ruta, texto) in notas.items():
    # lo que está entre comillas de código es un ejemplo, no un enlace
    limpio = re.sub(r"```.*?```|`[^`\n]*`", "", texto, flags=re.S)
    destinos = {re.split(r"[|#\\]", d)[0].strip() for d in re.findall(r"\[\[(.*?)\]\]", limpio)}
    salen[base] = {os.path.basename(d).removesuffix(".md") for d in destinos if d}
    for d in sorted(salen[base]):
        if d not in notas and d not in archivos:
            errores.append(f"{ruta}: enlace roto a «{d}»")

for base, (ruta, texto) in notas.items():
    p = propiedades(texto)
    tipo = p.get("tipo")
    if tipo not in ESTADOS:
        errores.append(f"{ruta}: tipo «{tipo}» desconocido")
        continue
    for k in ["resumen", "creado", "revisado", "tags"] + EXTRA.get(tipo, []) + (["estado"] if ESTADOS[tipo] else []):
        if not p.get(k):
            errores.append(f"{ruta}: falta «{k}»")
    if ESTADOS[tipo] and p.get("estado") and p["estado"] not in ESTADOS[tipo]:
        errores.append(f"{ruta}: estado «{p['estado']}» no vale para {tipo}")
    ev = p.get("evidencia") or []
    for e in ev if isinstance(ev, list) else [ev]:
        if e not in EVIDENCIA:
            errores.append(f"{ruta}: evidencia «{e}» desconocida")
    fechas = {}
    for k in ("creado", "revisado"):
        try:
            fechas[k] = datetime.date.fromisoformat(p.get(k, ""))
        except (TypeError, ValueError):
            if p.get(k):
                errores.append(f"{ruta}: «{k}» tiene que ser AAAA-MM-DD")
    if len(fechas) == 2 and fechas["revisado"] < fechas["creado"]:
        errores.append(f"{ruta}: se revisó antes de crearse")
    if p.get("estado") in ("hipótesis", "en duda") and "revisado" in fechas:
        dias = (datetime.date.today() - fechas["revisado"]).days
        if dias > 90:
            avisos.append(f"{ruta}: {p['estado']} sin revisar hace {dias} días")
    if len(p.get("resumen") or "") > 200:
        avisos.append(f"{ruta}: el resumen pasa los 200 caracteres")
    if tipo == "hallazgo":
        errores += [f"{ruta}: {e}" for e in hallazgo(ruta, texto)]
    elif base != "00 Inicio" and not any(base in s for b, s in salen.items() if b != base):
        errores.append(f"{ruta}: nota suelta, nadie la enlaza")
    lista = LISTA.get(tipo)
    if lista and base not in salen.get(lista, set()):
        errores.append(f"{ruta}: falta en la lista de «{lista}»")

for titulo, filas in (("ERRORES", errores), ("AVISOS", avisos)):
    if filas:
        print(titulo, *sorted(filas), sep="\n- ")
print(f"{len(notas)} notas, {sum(map(len, salen.values()))} enlaces, {len(errores)} errores, {len(avisos)} avisos")
sys.exit(bool(errores))
