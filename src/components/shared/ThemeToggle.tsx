"use client";

// Light by default (easier on a projector); the choice is remembered.
import { Moon, Sun } from "lucide-react";
import { useWords } from "@/i18n/client";

export function ThemeToggle() {
  const { t } = useWords();

  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.theme = dark ? "dark" : "light";
    } catch {
      // Private browsing: the choice just isn't remembered.
    }
  }

  return (
    <button onClick={toggle} aria-label={t.nav.theme} className="rounded-[10px] p-2.5 text-ink-soft hover:text-ink">
      <Moon className="size-5 dark:hidden" />
      <Sun className="hidden size-5 dark:block" />
    </button>
  );
}
