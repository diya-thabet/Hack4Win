import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  ["/medecin", "Médecin"],
  ["/patient", "Patient"],
  ["/formation", "Formation"],
];

export function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 dark:border-white/10 px-6 py-3">
      <Link href="/" className="flex items-center gap-3">
        <Image src="/logo.svg" alt="Logo : Épicure qui rit" width={48} height={48} priority />
        <span className="text-xl font-bold text-stone-900 dark:text-amber-50">Laughing Epicurus</span>
      </Link>
      <nav className="flex flex-wrap gap-2 text-sm">
        {LINKS.map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="rounded-full border border-stone-300 px-4 py-2 transition hover:bg-stone-200 dark:border-white/15 dark:hover:bg-white/10"
          >
            {label}
          </Link>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  );
}
