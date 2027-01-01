import { useFrame } from "@react-three/fiber";
import { easing } from "maath";
import { useMemo, useRef } from "react";
import { Vector3 } from "three";
import { rig } from "../scroll/rig";

// maath guarda la velocidad adentro del vector: al saltar hay que borrarla, o la cámara sigue de largo.
const stop = (v: Vector3) => { (v as { __damp?: object }).__damp = undefined; };

export function CameraRig() {
  const cuts = useRef(-1); // el primer cuadro siempre es un salto: la cámara aparece ya en su lugar
  const goal = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(), []);
  const look = useMemo(() => new Vector3(), []);
  useFrame((state, delta) => {
    const c = rig.cam;
    goal.set(c.px, c.py, c.pz); target.set(c.tx, c.ty, c.tz);
    if (rig.snap || cuts.current !== rig.cuts) {
      cuts.current = rig.cuts;
      state.camera.position.copy(goal); look.copy(target);
      stop(state.camera.position); stop(look);
    } else {
      goal.x += state.pointer.x * 0.3; goal.y += state.pointer.y * 0.2; // parallax sutil
      easing.damp3(state.camera.position, goal, 0.35, delta);
      easing.damp3(look, target, 0.35, delta);
    }
    state.camera.lookAt(look);
  });
  return null;
}
