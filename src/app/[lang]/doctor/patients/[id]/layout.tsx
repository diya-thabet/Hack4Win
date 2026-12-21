import { FileFrame } from "@/components/app/FileFrame";

// Which patient is only known once the login is checked.
export const instant = false;

export default async function FileLayout({ children, params }: LayoutProps<"/[lang]/doctor/patients/[id]">) {
  return <FileFrame id={(await params).id}>{children}</FileFrame>;
}
