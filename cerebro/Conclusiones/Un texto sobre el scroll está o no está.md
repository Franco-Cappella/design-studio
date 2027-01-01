---
tipo: conclusion
resumen: "El scroll decide cuándo aparece un texto, nunca cuánto se ve. Cada frase dura 400 px de scroll o más."
estado: hipótesis
evidencia:
  - medido
fuente:
  - "[[Experimento de landings completo]]"
herramientas:
  - "[[web-inmersiva]]"
creado: 2027-01-01
revisado: 2027-01-01
tags:
  - conclusion
  - regla
  - inmersiva
---
# Un texto sobre el scroll está o no está

El scroll decide **cuándo** aparece un texto, nunca **cuánto** se ve. Si la opacidad va atada al scroll, quien frena ahí se queda con letra ilegible.

## Lo medido
| | Antes | Después |
|---|---|---|
| Hervor: paradas con un texto a medio borrar | 16 % | 0 |
| Punta Ausente: recorrido con contraste insuficiente (computadora · celular) | 13 % · 11 % | 0 · 0 |
| Punta Ausente: recorrido sin ningún texto | 34 % | 24 % |
| Doblez: recorrido sin ningún texto | 31 % | 23 % |

En Punta Ausente, las nueve frases que sostienen la idea duraban entre 175 y 275 px de scroll: dos golpes de rueda. Ahora duran entre 400 y 525.

## Regla
- El texto entra y sale entero, con un fundido corto por tiempo (unos 300 ms al entrar, 150 al salir).
- Cada frase dura 400 px de scroll o más. La que más texto tiene, dura más.
- El texto siguiente entra cuando la cámara llega, no una pantalla después.
- Antes de cerrar, frenar cada 50 u 80 px y contar textos a medias y tramos sin texto.

El detector automático de [[impeccable]] no vio nada de esto en ninguna de las tres: se encuentra usando la página. Cambio que sale de acá: el 3 de [[Cambios propuestos a Design Studio]].
