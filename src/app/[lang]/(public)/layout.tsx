import { Header } from "@/components/public/Header";

export default function PublicLayout({ children }: LayoutProps<"/[lang]">) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}
