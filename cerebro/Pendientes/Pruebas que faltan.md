---
tipo: indice
resumen: "Las reglas del hub que están en prueba y la lista de pruebas que faltan, con una nota cada una."
creado: 2026-12-30
revisado: 2027-01-01
tags:
  - pendiente
  - indice
---
# Pruebas que faltan

## En prueba
Reglas ya escritas en el hub, y qué mirar en cada diseño para saber si mejoraron. Su número no cambia ni se reusa. Cómo entran y salen: [[Cómo se alimenta el cerebro]].

**Landing e inmersiva**
1. Cierre con impeccable por un agente que no hizo la página · Mejoró si arregla un P0, P1 o P2 que la revisión propia no vio.

**Solo inmersiva** (`web-inmersiva`, con sus `templates/pruebas/`)
2. Medidor de calidad propio y «Ver sin 3D» con vuelta · Mejoró si `monitor.ts` pasa y el botón vuelve a la misma sección.
3. Un texto está o no está · Mejoró si `pagina.cjs` da 0 textos a medio borrar o de menos de 400 px.
4. Celular completo · Mejoró si en vertical la acción principal y «Ver sin 3D» están siempre a mano y la pieza contesta siempre.
5. Errores de 3D que la nube esconde · Mejoró si `glsl.cjs` y `movimiento.cjs` pasan y no aparece otro de ese tipo.
6. `templates/largo/`, con más de 8 secciones · Mejoró si no hubo que reescribirla y recargar vuelve al mismo lugar.

**Si el pedido fija un estilo**
7. El estilo es una restricción · Mejoró si el resultado se reconoce como ese estilo. Si después Franco pide volver a él, pasa a «no».

**Con `taste-engine` conectado**
8. Buscar referencias antes de fijar la dirección · Mejoró si una decisión concreta salió de una de ellas.
9. Mirar la captura antes de elegir · Mejoró si verla cambió o descartó alguna elección.
10. Tomar paleta, tipografía y tono, nunca nombre, copy ni layout · Mejoró si al lado de la referencia no parece una copia.

## Pendientes
Cada prueba tiene su nota. Al terminar una, se cambia su `estado` a `hecho` y se mueve a «Hechas».

![[Pendientes.base]]

- [[Repetir una inmersiva corta con la plantilla nueva]]
- [[Ver las tres inmersivas en equipos reales]]
- [[Probar design-director e impeccable con tope de tiempo]]
- [[Repetir celdas para medir la variación]]
- [[Puntuar a ciegas]]
- [[Probar en Safari, Firefox y lector de pantalla]]
- [[Correr impeccable con subagentes]]

## En espera
- [[Probar gsap-skills cuando un proyecto lo pida]]

## Hechas
- [[Terminar la tercera oleada]]
