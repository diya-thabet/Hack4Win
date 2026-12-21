"use client";

import { Epicure } from "@/components/shared/Epicure";
import { useWords } from "@/i18n/client";

export default function ErrorScreen({ reset }: { reset: () => void }) {
  const { t } = useWords();
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 p-6 text-center">
      <Epicure calm={false} className="w-32" />
      <h1 className="text-3xl font-bold">{t.common.crash}</h1>
      <button onClick={reset} className="btn btn-main">
        {t.common.retry}
      </button>
    </main>
  );
}
