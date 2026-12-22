import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang } from "@/i18n";
import { GUIDE } from "@/i18n/guide";
import { GROUPS, type GroupId } from "@/lib/guide";

export default async function Guide({ params }: PageProps<"/[lang]/guide">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { ui, groups, pages } = GUIDE[lang];
  return (
    <>
      <h1 className="page-title">{ui.title}</h1>
      <p className="mt-2 max-w-[60ch] text-xl text-ink-soft">{ui.intro}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href={`/${lang}/guide/start`} className="btn btn-main">{pages.start.title}</Link>
        <Link href={`/${lang}`} className="btn btn-quiet">{ui.try}</Link>
        <Link href={`/${lang}/glossary`} className="btn btn-quiet">{ui.allWords}</Link>
      </div>
      {(Object.keys(GROUPS) as GroupId[]).map((group) => (
        <section key={group} className="mt-12">
          <h2 className="text-2xl font-bold">{groups[group]}</h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {GROUPS[group].map((page) => (
              <li key={page}>
                <Link href={`/${lang}/guide/${page}`} className="grid gap-x-10 gap-y-1 px-3 py-4 hover:bg-sheet md:grid-cols-[16rem_1fr]">
                  <span className="text-lg font-semibold">{pages[page].title}</span>
                  <span>
                    {pages[page].lead}
                    <span className="mt-1 block text-ink-soft">{Object.values(pages[page].sections).map(({ title }) => title.replace(/[.]$/, "")).join(lang === "ar" ? "، " : ", ")}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
