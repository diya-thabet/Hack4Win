"use client";

import Link from "next/link";
import { Epicure } from "@/components/shared/Epicure";
import { useWords } from "@/i18n/client";

export default function NotFound() {
  const { t, to } = useWords();
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 p-6 text-center">
      <Epicure calm={false} className="w-32" />
      <h1 className="text-3xl font-bold">{t.common.notFound}</h1>
      <Link href={to("")} className="btn btn-main">
        {t.common.goHome}
      </Link>
    </main>
  );
}
