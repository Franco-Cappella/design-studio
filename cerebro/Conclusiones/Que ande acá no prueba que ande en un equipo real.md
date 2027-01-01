---
tipo: conclusion
resumen: "El 3D por software esconde errores: cuentas inválidas, calidad que baja sola y animaciones que dependen de la velocidad."
estado: hipótesis
evidencia:
  - comprobado
  - medido
fuente:
  - "[[Experimento de landings completo]]"
herramientas:
  - "[[web-inmersiva]]"
creado: 2027-01-01
revisado: 2027-01-01
tags:
  - conclusion
  - 3d
  - limites
---
# Que ande acá no prueba que ande en un equipo real

Las inmersivas se hicieron en una máquina sin placa de video. El dibujo por software perdona errores que una placa no perdona, y los esconde.

- **Cuentas inválidas en los shaders, en las tres.** `pow()` con base negativa no está definido en GLSL. Con una placa estricta imitada, Punta Ausente quedaba con la pantalla negra.
- **La calidad bajaba sola en equipos sanos.** Es un error de la plantilla de [[web-inmersiva]]. Lo comprobé aparte: con las cuentas de la librería y un reloj simulado, un equipo a 60 cuadros por segundo cae a calidad baja a los 11 segundos y queda ahí.
- **Una animación que dependía de la velocidad del equipo.** En Doblez, la cámara tardaba 11,6 s en vez de 0,9 a 60 cuadros por segundo. A 8, como en esa máquina, casi no se notaba.

## Regla
- Ninguna base de `pow()` puede dar negativa, y ningún `smoothstep` lleva los bordes al revés.
- Lo que se mueve se prueba con un reloj simulado a 12, 30, 60 y 144 cuadros por segundo.
- El número de cuadros por segundo de la nube no se informa. Sí valen triángulos, llamadas de dibujo, texturas y peso.
- Nada se da por fluido hasta verlo en un celular y una computadora de verdad: ver [[Pruebas que faltan]].
