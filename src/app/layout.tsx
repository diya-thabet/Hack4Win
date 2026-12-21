import type { Metadata } from "next";
import { Commissioner } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";

const commissioner = Commissioner({
  variable: "--font-commissioner",
  subsets: ["latin", "latin-ext", "greek"],
  axes: ["FLAR", "VOLM"],
});

export const metadata: Metadata = {
  title: "Laughing Epicurus",
  description: "Jumeau numérique de suivi et de prévention en santé",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${commissioner.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before the page is drawn, to avoid a flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html: 'try{if(localStorage.theme==="dark")document.documentElement.classList.add("dark")}catch(e){}',
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <Header />
        {children}
      </body>
    </html>
  );
}
