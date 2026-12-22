"use client";

// 3D twin, loaded only in the browser; the flat drawing stays as a fallback.
import dynamic from "next/dynamic";
import type { Point } from "@/lib/twin";
import { Body } from "./Body";

const Body3D = dynamic(() => import("./Body3D"), { ssr: false });

export function TwinBody({ point }: { point: Point }) {
  return (
    <Body3D point={point} fallback={<Body point={point} />} />
  );
}
