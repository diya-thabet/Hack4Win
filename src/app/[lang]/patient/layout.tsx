import { SpaceLayout } from "@/components/app/SpaceLayout";

// The page waits for the login check: nothing is shown before it.
export const instant = false;

export default async function PatientLayout({ children, params }: LayoutProps<"/[lang]/patient">) {
  return (
    <SpaceLayout role="patient" lang={(await params).lang}>
      {children}
    </SpaceLayout>
  );
}
