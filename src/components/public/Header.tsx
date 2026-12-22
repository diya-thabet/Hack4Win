"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWords } from "@/i18n/client";
import { APP_NAME } from "@/i18n/langs";
import { Epicure } from "../shared/Epicure";
import { LanguagePicker } from "../shared/LanguagePicker";
import { ThemeToggle } from "../shared/ThemeToggle";

const LINKS = ["guide", "training", "evaluation", "login"] as const;

export function Header() {
  const { t, to } = useWords();
  const path = usePathname();
  const home = path === to("") || path === `${to("")}/`; // over the film: always the dark colours
  return (
    <header className={`site-header mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-x-8 gap-y-1 px-5 py-4 sm:px-8 ${home ? "film absolute inset-x-0 top-0 z-30 bg-transparent!" : ""}`}>
      <Link href={to("")} className="flex items-center gap-3">
        <Epicure className="size-11" />
        <span className="carved text-xl font-bold">{APP_NAME}</span>
      </Link>
      <nav className="flex flex-wrap items-center gap-1" aria-label={t.nav.menu}>
        {LINKS.map((name) => (
          <Link key={name} href={to(`/${name}`)} aria-current={path.startsWith(to(`/${name}`)) ? "page" : undefined} className="section-link">
            {t.nav[name]}
          </Link>
        ))}
        <LanguagePicker />
        <ThemeToggle />
      </nav>
    </header>
  );
}
