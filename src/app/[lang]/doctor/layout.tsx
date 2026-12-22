import { SpaceLayout } from "@/components/app/SpaceLayout";

// The page waits for the login check: nothing is shown before it.
export const instant = false;

export default async function DoctorLayout({ children, params }: LayoutProps<"/[lang]/doctor">) {
  return (
    <SpaceLayout role="doctor" lang={(await params).lang}>
      {children}
    </SpaceLayout>
  );
}
