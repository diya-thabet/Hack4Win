"use client";

// A simple 3D body driven by the data: the heart beats at the patient's pulse,
// the lungs move at their breathing rate, parts turn amber when unusual.
import { useEffect, useRef, useState } from "react";
import type { Point } from "@/lib/twin";
import { buildModel, createRenderer, type Model } from "./body3d-scene";

export default function Body3D({ point, fallback }: { point: Point; fallback: React.ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(point);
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
      model.update(latest.current, still ? 0 : (performance.now() - start) / 1000);
      renderer.render(model.scene, model.camera);
    });
    return () => {
      renderer.setAnimationLoop(null);
      model.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (failed) return fallback;
  return (
    <figure>
      <div ref={host} className="mx-auto h-96 w-full" role="img" aria-label="Jumeau numérique du patient en 3D" />
      <figcaption className="text-center text-xs text-stone-500">Cœur et poumons au rythme mesuré</figcaption>
    </figure>
  );
}
