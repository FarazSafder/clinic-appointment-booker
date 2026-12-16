import { Suspense } from "react";
import { PatientView } from "@/features/secure/patient/components/patient-view";
import { PatientViewSkeleton } from "@/features/secure/patient/components/patient-view-skeleton";

async function PatientDetailContent({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    return <PatientView id={id} />;
}

export default function PatientDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    return (
        <Suspense fallback={<PatientViewSkeleton />}>
            <PatientDetailContent params={params} />
        </Suspense>
    );
}