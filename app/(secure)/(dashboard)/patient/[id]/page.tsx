import { PatientView } from "@/features/secure/patient/components/patient-view";

export default async function PatientDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    return <PatientView id={id} />;
}
