import { PatientMeasures, WithMyFile } from "@/components/app/PatientSections";

export default function Page() {
  return (
    <WithMyFile>
      <PatientMeasures />
    </WithMyFile>
  );
}
