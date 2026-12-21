"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Epicure } from "./Epicure";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  ["/medecin", "Médecin"],
  ["/patient", "Patient"],
  ["/formation", "Formation"],
];

export function Header() {
  const path = usePathname();
  return (
    <header className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-4 sm:px-8">
      <Link href="/" className="flex items-center gap-3">
        <Epicure className="size-11" />
        <span className="carved text-xl font-bold">Laughing Epicurus</span>
      </Link>
      <nav className="flex items-center gap-1" aria-label="Espaces">
        {LINKS.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            aria-current={path === href ? "page" : undefined}
            className="rounded-[10px] px-3 py-2 font-medium text-ink-soft transition-colors hover:text-ink aria-[current=page]:bg-calm-soft aria-[current=page]:text-ink"
          >
            {label}
          </Link>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  );
}
