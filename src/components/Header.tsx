import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 dark:border-white/10 px-6 py-3">
      <Link href="/" className="flex items-center gap-3">
        <Image src="/logo.svg" alt="Logo : Épicure qui rit" width={48} height={48} priority />
        <span className="text-xl font-bold text-stone-900 dark:text-amber-50">Laughing Epicurus</span>
      </Link>
      <nav className="flex gap-2 text-sm">
        <Link href="/" className="rounded-full border border-stone-300 dark:border-white/15 px-4 py-2 hover:bg-stone-200 dark:hover:bg-white/10">
          Suivi du patient
        </Link>
        <Link href="/formation" className="rounded-full border border-stone-300 dark:border-white/15 px-4 py-2 hover:bg-stone-200 dark:hover:bg-white/10">
          Mode formation
        </Link>
        <ThemeToggle />
      </nav>
    </header>
  );
}
