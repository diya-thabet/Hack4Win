"use client";

export default function ErrorScreen({ reset }: { reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">Un problème est survenu</h1>
      <button onClick={reset} className="rounded-full bg-orange-700 px-6 py-3 font-semibold text-white">
        Réessayer
      </button>
    </main>
  );
}
