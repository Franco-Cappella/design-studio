// Las luces leen rig.light: con el director corto quedan fijas; con el largo, cambian con el relato.
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, type DirectionalLight, type HemisphereLight } from "three";
import { rig } from "../scroll/rig";
import { palette } from "./palette";

export function Lights() {
  const fill = useRef<HemisphereLight>(null);
  const key = useRef<DirectionalLight>(null);
  const [cold, warm] = useMemo(() => [new Color("#ffffff"), new Color(palette.warm)], []);
  useFrame(() => {
    if (!fill.current || !key.current) return;
    fill.current.intensity = rig.light.fill;
    key.current.intensity = rig.light.key;
    key.current.color.lerpColors(cold, warm, rig.light.warm);
  });
  return (
    <>
      <hemisphereLight ref={fill} args={["#ffffff", palette.shade]} />
      <directionalLight ref={key} position={[5, 10, 4]} />
    </>
  );
}
