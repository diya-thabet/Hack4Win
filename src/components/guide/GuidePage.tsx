// One page of the manual: each section says what, shows it, then lists the steps.
import Link from "next/link";
import { getDict, type Lang } from "@/i18n";
import { fill } from "@/i18n/format";
import { GUIDE } from "@/i18n/guide";
import { PAGES, WORDS, type PageId, type Section } from "@/lib/guide";
import { Term } from "../shared/Term";
import { Shot } from "./Shot";

function Table({ head, rows }: NonNullable<Section["table"]>) {
  return (
    <div className="mt-5 overflow-x-auto rounded-[14px] bg-sheet p-2 sm:p-4">
      <table className="w-full text-start">
        <thead>
          <tr className="text-ink-soft">
            {head.map((name) => <th key={name} scope="col" className="p-3 text-start font-medium">{name}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, ...rest]) => (
            <tr key={first} className="border-t border-line align-top">
              <th scope="row" className="p-3 text-start font-semibold">{first}</th>
              {rest.map((cell, i) => <td key={i} className="p-3">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function GuidePage({ page, lang }: { page: PageId; lang: Lang }) {
  const { ui, pages } = GUIDE[lang];
  const { common, glossary } = getDict(lang);
  const { title, lead, sections } = pages[page];
  const at = PAGES.indexOf(page);
  const around = [{ to: PAGES[at - 1], label: ui.previous }, { to: PAGES[at + 1], label: ui.next }];
  return (
    <article>
      <h1 className="page-title">{title}</h1>
      <p className="mt-2 max-w-[60ch] text-xl text-ink-soft">{lead}</p>
      {WORDS[page].length > 0 && (
        <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
          <span className="font-semibold">{ui.words}</span>
          {WORDS[page].map((word) => <Term key={word} id={word}>{glossary.terms[word].term}</Term>)}
        </p>
      )}
      {Object.entries(sections).map(([id, { title, text = [], marks, steps, table, note }]) => (
        <section key={id} id={id} className="mt-12 scroll-mt-4">
          <h2 className="text-3xl font-bold">{title}</h2>
          <div className="mt-3 max-w-[70ch] space-y-3 text-lg leading-relaxed">{text.map((line) => <p key={line}>{line}</p>)}</div>
          <Shot id={`${page}/${id}`} lang={lang} alt={fill(ui.picture, { title })} marks={marks} words={{ enlarge: ui.enlarge, close: common.close }} />
          {steps && (
            <ol className="mt-4 max-w-[70ch] space-y-3">
              {steps.map((step, i) => (
                <li key={step} className="flex gap-3 text-lg leading-relaxed">
                  <span className="shot-number">{i + 1}</span> <span>{step}</span>
                </li>
              ))}
            </ol>
          )}
          {table && <Table {...table} />}
          {note && <p className="mt-5 max-w-[70ch] rounded-[14px] bg-calm-soft px-5 py-4 text-lg">{note}</p>}
        </section>
      ))}
      <nav aria-label={ui.contents} className="mt-16 flex flex-wrap justify-between gap-4 border-t border-line pt-6">
        {around.map(({ to, label }) => to ? (
          <Link key={label} href={`/${lang}/guide/${to}`} className="btn btn-quiet">
            <span className="block text-sm font-normal text-ink-soft">{label}</span>
            {pages[to].title}
          </Link>
        ) : <span key={label} />)}
      </nav>
    </article>
  );
}
