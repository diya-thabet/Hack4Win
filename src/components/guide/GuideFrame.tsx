"use client";

// The list of pages, always in sight on a computer, folded on a phone.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWords } from "@/i18n/client";
import { GROUPS, type GroupId, type PageId } from "@/lib/guide";

type Props = { title: string; contents: string; groups: Record<GroupId, string>; titles: Record<PageId, string>; children: React.ReactNode };

export function GuideFrame({ title, contents, groups, titles, children }: Props) {
  const { t, to } = useWords();
  const here = usePathname();
  const list = (
    <div className="space-y-5">
      <Link href={to("/guide")} aria-current={here === to("/guide") ? "page" : undefined} className="section-link block">{title}</Link>
      {(Object.keys(GROUPS) as GroupId[]).map((group) => (
        <div key={group}>
          <p className="px-[0.85rem] font-bold">{groups[group]}</p>
          <ul className="mt-1">
            {GROUPS[group].map((page) => (
              <li key={page}>
                <Link href={to(`/guide/${page}`)} aria-current={here === to(`/guide/${page}`) ? "page" : undefined} className="section-link block py-1.5!">
                  {titles[page]}
                </Link>
              </li>
            ))}
            {group === "help" && (
              <li>
                <Link href={to("/glossary")} className="section-link block py-1.5!">{t.glossary.title}</Link>
              </li>
            )}
          </ul>
        </div>
      ))}
    </div>
  );
  return (
    <div className="mx-auto grid w-full max-w-[1400px] flex-1 items-start gap-x-12 px-5 pt-2 pb-16 sm:px-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <nav aria-label={contents} className="print:hidden">
        {/* The key closes the list once a page has been chosen. */}
        <details key={here} className="mb-6 rounded-[14px] bg-sheet p-4 lg:hidden">
          <summary className="font-semibold">{contents}</summary>
          <div className="mt-4">{list}</div>
        </details>
        <div className="sticky top-4 hidden max-h-[calc(100dvh-2rem)] overflow-y-auto pb-4 lg:block">{list}</div>
      </nav>
      <main className="min-w-0">{children}</main>
    </div>
  );
}
