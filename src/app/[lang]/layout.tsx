import type { Metadata } from "next";
import { Commissioner, Readex_Pro } from "next/font/google";
import { notFound } from "next/navigation";
import { getDict, isLang, LANGS } from "@/i18n";
import { WordsProvider } from "@/i18n/client";
import { dirOf } from "@/i18n/langs";
import "../globals.css";

const commissioner = Commissioner({ variable: "--font-commissioner", subsets: ["latin", "latin-ext", "greek"], axes: ["FLAR", "VOLM"] });
const arabic = Readex_Pro({ variable: "--font-arabic", subsets: ["arabic", "latin"], preload: false });

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  return { title: "Laughing Epicurus", description: getDict((await params).lang).description };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} dir={dirOf(lang)} className={`${commissioner.variable} ${arabic.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before the page is drawn, to avoid a flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: 'try{if(localStorage.theme==="dark")document.documentElement.classList.add("dark")}catch(e){}',
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <WordsProvider lang={lang} t={getDict(lang)}>
          {children}
        </WordsProvider>
      </body>
    </html>
  );
}
