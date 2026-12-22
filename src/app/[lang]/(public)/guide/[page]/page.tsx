import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuidePage } from "@/components/guide/GuidePage";
import { APP_NAME, isLang } from "@/i18n";
import { GUIDE } from "@/i18n/guide";
import { isPage, PAGES } from "@/lib/guide";

export const generateStaticParams = () => PAGES.map((page) => ({ page }));

// Every page is already built: nothing to show while waiting.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/guide/[page]">): Promise<Metadata> {
  const { lang, page } = await params;
  return isLang(lang) && isPage(page) ? { title: `${GUIDE[lang].pages[page].title}, ${APP_NAME}` } : {};
}

export default async function Page({ params }: PageProps<"/[lang]/guide/[page]">) {
  const { lang, page } = await params;
  if (!isLang(lang) || !isPage(page)) notFound();
  return <GuidePage page={page} lang={lang} />;
}
