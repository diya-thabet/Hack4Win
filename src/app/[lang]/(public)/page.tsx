// Home: a short film, the idea in one slider, then what to do.
import Link from "next/link";
import { Film } from "@/components/public/Film";
import { SamePulse } from "@/components/public/SamePulse";
import { getDict } from "@/i18n";
import { startDemo } from "@/server/auth-actions";

const CHOICE = "block h-full w-full px-7 py-7 text-start transition-colors hover:bg-calm-soft focus-visible:bg-calm-soft";

function Words({ title, text }: { title: string; text: string }) {
  return (
    <>
      <span className="carved block text-2xl font-bold">{title}</span>
      <span className="mt-1 block text-ink-soft">{text}</span>
    </>
  );
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  const { home } = getDict(lang);
  const { film } = getDict(lang);
  return (
    <main className="flex flex-1 flex-col">
      <Film>
        <form action={startDemo}>
          <input type="hidden" name="lang" value={lang} />
          <button className="btn btn-main">{film.open}</button>
        </form>
      </Film>
      <div id="idea" className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-between gap-14 px-5 pt-16 pb-6 sm:px-8 lg:pt-24">
      <SamePulse />
      <div>
        <div className="film grid divide-line overflow-hidden rounded-[20px] max-md:divide-y md:grid-cols-3 md:divide-x rtl:md:divide-x-reverse">
          <form action={startDemo}>
            <input type="hidden" name="lang" value={lang} />
            <button className={CHOICE}>
              <Words title={home.demo} text={home.demoText} />
            </button>
          </form>
          <Link href={`/${lang}/signup`} className={CHOICE}>
            <Words title={home.create} text={home.createText} />
          </Link>
          <Link href={`/${lang}/training`} className={CHOICE}>
            <Words title={home.train} text={home.trainText} />
          </Link>
        </div>
        <p className="mt-5 text-sm text-ink-soft">{home.disclaimer}</p>
      </div>
      </div>
    </main>
  );
}
