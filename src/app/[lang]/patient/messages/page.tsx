import { PatientMessages, WithMyFile } from "@/components/app/PatientSections";

export default function Page() {
  return (
    <WithMyFile>
      <PatientMessages />
    </WithMyFile>
  );
}
