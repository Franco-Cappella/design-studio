// ¿El equipo no da abasto? Recibe lo que tardó cada cuadro, en segundos, y contesta true cuando conviene bajar un escalón.
// Solo cuenta lo lento. PerformanceMonitor de drei, con `flipflops`, cuenta también las mediciones buenas
// y a los 11 segundos baja a un equipo que anda a 60. Se comprueba con pruebas/monitor.ts.
const BATCH = 30;      // cuadros por tanda
const STALL = 0.4;     // un cuadro así, suelto, es una pestaña que vuelve; cuatro seguidos, un equipo que no puede
const REST = 1.2;      // después de bajar se recompila: ese tirón no cuenta

/** Por debajo de cuántos cuadros por segundo un equipo es lento. Un teléfono en bajo consumo dibuja a 30 y no es lento. */
export const FLOOR = { touch: 28, desktop: 38 };

export function createMonitor(floor: number) {
  let sum = 0, frames = 0, slowBatches = 0, stalls = 0, rest = 0;
  return (delta: number): boolean => {
    if (rest > 0) { rest -= delta; return false; }
    if (delta > STALL) {
      if (++stalls < 4) return false;
    } else {
      stalls = 0; sum += delta;
      if (++frames < BATCH) return false;
      slowBatches = sum / frames > 1 / floor ? slowBatches + 1 : 0; // una tanda buena borra la cuenta
      sum = frames = 0;
      if (slowBatches < 2) return false;
    }
    sum = frames = slowBatches = stalls = 0; rest = REST;
    return true;
  };
}
