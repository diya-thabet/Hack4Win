"use client";

import { useWords } from "@/i18n/client";
import { LANG_NAMES, LANGS } from "@/i18n/langs";

export function LanguagePicker() {
  const { lang, t } = useWords();

  function choose(next: string) {
    document.cookie = `lang=${next}; path=/; max-age=31536000; samesite=lax`;
    // A full load, so the direction of the whole page changes at once.
    window.location.assign(window.location.pathname.replace(/^\/\w+/, `/${next}`));
  }

  return (
    <select
      value={lang}
      onChange={(event) => choose(event.target.value)}
      aria-label={t.nav.language}
      className="rounded-[10px] bg-transparent px-2 py-2.5 font-medium text-ink-soft hover:text-ink [&>option]:bg-sheet [&>option]:text-ink"
    >
      {LANGS.map((code) => (
        <option key={code} value={code}>
          {LANG_NAMES[code]}
        </option>
      ))}
    </select>
  );
}
