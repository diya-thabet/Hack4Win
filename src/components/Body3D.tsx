"use client";

// The 3D body driven by the data: the heart beats at the patient's pulse,
// the lungs move at their breathing rate, parts turn red when unusual.
import { useEffect, useRef, useState } from "react";
import type { Point } from "@/lib/twin";
import { buildModel, createRenderer, type Model } from "./body3d-scene";

export default function Body3D({ point, fallback }: { point: Point; fallback: React.ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(point);
  const turn = useRef(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    latest.current = point;
  }, [point]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const renderer = createRenderer(element);
    if (!renderer) {
      setFailed(true);
      return;
    }
    const model: Model = buildModel(element.clientWidth / element.clientHeight);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    renderer.setAnimationLoop(() => {
      model.update(latest.current, still ? 0 : (performance.now() - start) / 1000, turn.current);
      renderer.render(model.scene, model.camera);
    });
    const resize = new ResizeObserver(() => {
      renderer.setSize(element.clientWidth, element.clientHeight);
      model.camera.aspect = element.clientWidth / element.clientHeight;
      model.camera.updateProjectionMatrix();
    });
    resize.observe(element);
    return () => {
      resize.disconnect();
      renderer.setAnimationLoop(null);
      model.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (failed) return fallback;
  return (
    <div
      ref={host}
      onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
      onPointerMove={(event) => {
        if (event.buttons) turn.current += event.movementX * 0.01;
      }}
      className="h-[360px] w-full cursor-grab touch-pan-y mask-b-from-80% active:cursor-grabbing lg:h-[clamp(300px,calc(100vh-460px),600px)]"
      role="img"
      aria-label="Jumeau du patient en radiographie : le cœur et les poumons bougent au rythme mesuré"
    />
  );
}
