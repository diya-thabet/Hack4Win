"use client";

// Light by default (easier on a projector); the choice is remembered.
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.theme = dark ? "dark" : "light";
    } catch {
      // Private browsing: the choice just isn't remembered.
    }
  }

  return (
    <button onClick={toggle} aria-label="Changer entre clair et sombre" className="rounded-[10px] p-2.5 text-ink-soft hover:text-ink">
      <Moon className="size-5 dark:hidden" />
      <Sun className="hidden size-5 dark:block" />
    </button>
  );
}
