"use client";

import { Epicure } from "@/components/Epicure";

export default function ErrorScreen({ reset }: { reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 p-6 text-center">
      <Epicure calm={false} className="w-32" />
      <h1 className="text-3xl font-bold">L&apos;écran n&apos;a pas pu s&apos;afficher</h1>
      <button onClick={reset} className="btn btn-main">
        Réessayer
      </button>
    </main>
  );
}
