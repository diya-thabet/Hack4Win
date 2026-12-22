import { notFound } from "next/navigation";
import { GuideFrame } from "@/components/guide/GuideFrame";
import { isLang } from "@/i18n";
import { GUIDE } from "@/i18n/guide";
import type { PageId } from "@/lib/guide";

export default async function GuideLayout({ children, params }: LayoutProps<"/[lang]/guide">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { ui, groups, pages } = GUIDE[lang];
  const titles = Object.fromEntries(Object.entries(pages).map(([id, { title }]) => [id, title])) as Record<PageId, string>;
  return (
    <GuideFrame title={ui.title} contents={ui.contents} groups={groups} titles={titles}>
      {children}
    </GuideFrame>
  );
}
