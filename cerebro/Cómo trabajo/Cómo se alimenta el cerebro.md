---
tipo: proceso
resumen: "Qué deja cada experimento, cómo se carga en las notas y cómo vuelve al hub."
creado: 2026-12-30
revisado: 2027-01-01
tags:
  - proceso
---
# Cómo se alimenta el cerebro

Cada experimento deja algo y cada cambio al hub se prueba en el siguiente.

1. **Experimento:** se corre en su repo y deja una matriz o comparación con "Cuánto confiar".
2. **Nota del experimento** en `Experimentos/`, con el commit que se leyó y qué quedó sin terminar.
3. **Una nota por conclusión** en `Conclusiones/`, enlazada al experimento y a las herramientas que toca.
4. **Cambios al hub:** se suman a [[Cambios propuestos a Design Studio]]. No se aplican de a uno: se juntan hasta cerrar el experimento.
5. **Aplicar:** un mensaje a Claude Code con [[Cómo le pido trabajo a Claude Code]], revisado antes de mandarlo.
6. **Probar:** el próximo experimento mide si el cambio mejoró algo. Lo que no se pudo probar va a [[Pruebas que faltan]].

**Dónde estamos (01/01/2027):** pasos 1 a 5 listos para el [[Experimento de landings completo]], ya cerrado. Los cambios están en main: ver [[Cambios propuestos a Design Studio]]. Sigue el 6: [[Repetir una inmersiva corta con la plantilla nueva]].

## Cómo se carga cada experimento nuevo
1. **Crear la nota** desde `Plantillas/`: Experimento, Conclusión, Decisión, Prueba pendiente, Herramienta o Referencia. En Obsidian, con «Insertar plantilla»; Claude Code copia el archivo y completa las propiedades.
2. **Completar `fuentes_leidas`** en el experimento, con el commit. Lo que no se leyó no entra como conclusión.
3. **Marcar la evidencia** de cada conclusión:
   - `comprobado`: se verificó en el código o en los archivos del repo.
   - `medido`: lo midió una prueba.
   - `opinión`: una nota o un juicio.
   - `inferido`: lo dedujo Claude y nadie lo probó.
4. **Poner el estado:** empieza en `hipótesis`. Pasa a `confirmada` cuando otra oleada u otro experimento llega a lo mismo, a `en duda` si lo contradice y a `reemplazada` si otra nota la mejora.
5. **Enlazarla** desde [[00 Inicio]]: Claude Code lee esas listas, no las vistas de Obsidian. Las vistas `Conclusiones` y `Pendientes` se llenan solas.
6. **Revisar** con [[Revisión del cerebro]] antes de dar el experimento por cerrado.
