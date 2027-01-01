---
tipo: proceso
resumen: "Cómo entra lo que enseña un trabajo o un experimento, y cómo pasa a ser regla del hub."
creado: 2026-12-30
revisado: 2027-01-01
tags:
  - proceso
---
# Cómo se alimenta el cerebro

## Al cerrar un trabajo
Cuándo: «Anotar al cerrar», en el `CLAUDE.md` del hub.
1. **Comprobar que el hub no lo resuelva ya**, en la skill o en las opciones de su script. Después, **buscar si ya pasó**, también en ramas sin juntar: `git fetch -q origin '+refs/heads/*:refs/remotes/origin/*'; git grep -i "<archivo o palabra>" $(git for-each-ref --format='%(refname)' refs/remotes/origin) -- cerebro/Hallazgos`. Si pasó, «Prueba» nombra esa nota, sin enlace.
2. **Escribir** `Hallazgos/AAAA-MM-DD tema.md` con la plantilla Hallazgo: un archivo por trabajo, hasta tres hallazgos y 25 líneas. Toda nota repasa las reglas en prueba que aplicaban: `- **En prueba:** 1 sí · 3 no`, con lo que se vio al cerrar. Esa línea no cuenta como hallazgo, no se explica y puede ir sola. Si Franco corrige después, se actualiza ese archivo.
3. **Sin claves, datos de clientes ni textos internos**, tampoco en el nombre del archivo, la rama o el commit. El proyecto se nombra por lo que es: «landing de un taller».
4. **Subir**, después de correr `python3 cerebro/revisar.py` sin errores, en un commit solo con ese archivo (`git commit -m "…" -- "<nota>"`), a la rama de la sesión o, desde main, a `hallazgos/<fecha-tema>`. Un trabajo nunca sube a main.

## De hallazgo a regla
- **Se propone** un cambio, en el mensaje final, si el hallazgo aparece en dos trabajos, está `medido` o es una corrección de Franco. Dice qué regla reemplaza y cómo se prueba.
- **Franco decide**, y se anota al final de «Cambio»: `aprobado` o `descartado`.
- **Aprobado**, entra al hub y a «En prueba», en [[Pruebas que faltan]].
- **Con cada tanda aprobada**, pasan a main todas las notas revisadas, también las descartadas. Recién ahí se puede borrar su rama.
- **En dos diseños donde aplicaba**, según sus líneas «En prueba»: si no mejoró, se propone sacarla; si mejoró, dejarla fija y borrar su línea.

## Al cerrar un experimento
1. **Nota del experimento**, con el commit y `fuentes_leidas`. Lo que no se leyó no entra como conclusión.
2. **Una nota por conclusión**, enlazada desde [[00 Inicio]]. Empieza en `hipótesis`; pasa a `confirmada` si otro experimento llega a lo mismo, a `en duda` si lo contradice y a `reemplazada` si otra la mejora.
3. **Cambios al hub**, juntos en una decisión como [[Cambios propuestos a Design Studio]]. Siguen el mismo camino.
4. **Revisar** con [[Revisión del cerebro]].

## Evidencia
`comprobado`: se verificó en los archivos. `medido`: lo midió una prueba. `opinión`: nota, juicio o corrección de Franco. `inferido`: lo dedujo Claude.
