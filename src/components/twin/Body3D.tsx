"use client";

// The 3D body driven by the data. Drag to turn it; the buttons move closer.
import { useEffect, useRef, useState } from "react";
import { useWords } from "@/i18n/client";
import type { Point } from "@/lib/twin";
import { buildModel, createRenderer, loadAnatomy, VIEWS, type Model, type View } from "./body3d-scene";

export default function Body3D({ point, fallback }: { point: Point; fallback: React.ReactNode }) {
  const { t } = useWords();
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(point);
  const turn = useRef(0);
  const [view, setView] = useState<View>("body");
  const shown = useRef<View>("body");
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    latest.current = point;
    shown.current = view;
  }, [point, view]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let stop = () => {};
    let gone = false;

    loadAnatomy().then(
      async (parts) => {
        if (gone) return;
        const renderer = createRenderer(element);
        if (!renderer) return setState("failed");
        const model: Model = buildModel(renderer, parts, element.clientWidth / element.clientHeight);
        const clean = () => {
          model.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
        // The graphics card gets ready in the background; the flat drawing waits with us.
        await renderer.compileAsync(model.scene, model.camera);
        if (gone) return clean();
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const start = performance.now();
        renderer.setAnimationLoop(() => {
          model.update(latest.current, still ? 0 : (performance.now() - start) / 1000, turn.current, shown.current);
          renderer.render(model.scene, model.camera);
        });
        const resize = new ResizeObserver(() => {
          if (!element.clientHeight) return;
          renderer.setSize(element.clientWidth, element.clientHeight);
          model.camera.aspect = element.clientWidth / element.clientHeight;
          model.camera.updateProjectionMatrix();
        });
        resize.observe(element);
        setState("ready");
        stop = () => {
          resize.disconnect();
          renderer.setAnimationLoop(null);
          clean();
        };
      },
      () => !gone && setState("failed"),
    );
    return () => {
      gone = true;
      stop();
    };
  }, []);

  if (state === "failed") return fallback;
  return (
    <div className="relative">
      {state === "loading" && <div className="absolute inset-x-0 top-0">{fallback}</div>}
      <div
        ref={host}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={(event) => {
          if (event.buttons) turn.current += event.movementX * 0.01;
        }}
        className={`h-[360px] w-full cursor-grab touch-pan-y mask-x-from-88% mask-b-from-85% transition-opacity duration-700 active:cursor-grabbing lg:h-[clamp(300px,calc(100vh-515px),600px)] ${state === "ready" ? "" : "opacity-0"}`}
        role="img"
        aria-label={t.twin.body}
      />
      <div className="relative z-10 flex justify-center gap-1">
        {VIEWS.map((name) => (
          <button key={name} onClick={() => setView(name)} aria-pressed={view === name} className="rounded-[10px] px-4 py-2 font-medium text-ink-soft hover:text-ink aria-pressed:bg-calm-soft aria-pressed:text-ink">
            {t.twin.views[name]}
          </button>
        ))}
      </div>
      <p className="mx-auto mt-1 max-w-[340px] text-center text-xs text-ink-soft">{t.twin.credit}</p>
    </div>
  );
}
