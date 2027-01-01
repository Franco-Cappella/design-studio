// Chunk 3D: se carga con lazy() (en Next/Astro, solo en el cliente).
// App no lo monta si tier === "static", no3d o todavía no se inicializó (initialized).
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { rig } from "../scroll/rig";
import { useUI } from "../state/store";
import { CameraRig } from "./CameraRig";
import { Lights } from "./Lights";
import { createMonitor, FLOOR } from "./monitor";
import { palette } from "./palette";

// Posprocesado en su propio chunk: solo en tier "high". En gama baja no se descarga ni se parsea.
const Effects = lazy(() => import("./Effects"));

// La capa DOM pide frames (reduced motion, "demand") sin importar R3F.
function FrameBridge() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    rig.requestFrame = () => invalidate();
    return () => { rig.requestFrame = () => {}; };
  }, [invalidate]);
  return null;
}

// Avisa una sola vez, cuando ya se dibujó el primer frame con las escenas cargadas.
function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    onReady();
  });
  return null;
}

function QualityMonitor({ onSlow }: { onSlow: () => void }) {
  const [isSlow] = useState(() => createMonitor(matchMedia("(pointer: coarse)").matches ? FLOOR.touch : FLOOR.desktop));
  useFrame((_, delta) => { if (isSlow(delta)) onSlow(); });
  return null;
}

export default function Experience() {
  const tier = useUI((s) => s.tier);
  const tierFixed = useUI((s) => s.tierFixed);
  const setTier = useUI((s) => s.setTier);
  const [ready, setReady] = useState(false);
  const [maxDpr, setMaxDpr] = useState(2);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; // módulo solo de cliente
  // Primero baja la densidad de píxeles, que se nota menos; después, el tier. No vuelve a subir: el cambio se nota más que la calidad.
  const lower = () => { if (Math.min(devicePixelRatio, maxDpr) > 1.25) setMaxDpr(1.25); else setTier("low"); };

  return (
    <div className="stage" data-ready={ready} aria-hidden="true">
      <Canvas
        dpr={tier === "high" ? [1, maxDpr] : 1}
        frameloop={reduce ? "demand" : "always"}
        camera={{ fov: 40, near: 0.1, far: 100 }}
        // `gl` se lee una sola vez, al crear el contexto: no depende del tier.
        // El antialias nativo cubre el tier bajo; en el alto, Effects usa multisampling solo con DPR 1.
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          // En celular el contexto WebGL se puede perder: se pasa a la versión estática.
          // Al sacar el lienzo («Ver sin 3D»), R3F también lo suelta: eso no es una falla, y tiene que poder volver.
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            if (!gl.domElement.isConnected) return;
            e.preventDefault(); setTier("static");
          });
        }}
      >
        <color attach="background" args={[palette.field]} />
        <Lights />
        {/* Con reduced motion no se mide: se dibuja a pedido, y los cuadros espaciados parecerían lentitud. */}
        {ready && tier === "high" && !tierFixed && !reduce && <QualityMonitor onSlow={lower} />}
        <Suspense fallback={null}>
          {/* escenas */}
          <FirstFrame onReady={() => setReady(true)} />
        </Suspense>
        <CameraRig />
        <FrameBridge />
        {tier === "high" && <Suspense fallback={null}><Effects /></Suspense>}
      </Canvas>
    </div>
  );
}
