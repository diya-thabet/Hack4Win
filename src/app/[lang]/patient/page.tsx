import { PatientToday, WithMyFile } from "@/components/app/PatientSections";

export default function Page() {
  return (
    <WithMyFile>
      <PatientToday />
    </WithMyFile>
  );
}
