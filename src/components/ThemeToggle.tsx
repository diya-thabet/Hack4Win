"use client";

// Light by default (easier on a projector); the choice is remembered.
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
    <button
      onClick={toggle}
      className="rounded-full border border-stone-300 px-4 py-2 hover:bg-stone-200 dark:border-white/15 dark:hover:bg-white/10"
    >
      <span className="dark:hidden">Mode sombre</span>
      <span className="hidden dark:inline">Mode clair</span>
    </button>
  );
}
