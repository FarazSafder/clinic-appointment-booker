import { StaffSkeleton } from "@/features/secure/staff/components/staff-skeleton";
import { StaffView } from "@/features/secure/staff/components/staff-view";
import { Suspense } from "react";

async function StaffDetailContent({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    return <StaffView id={id} />;
}

export default async function StaffDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {

    return <Suspense fallback={<StaffSkeleton />}>
        <StaffDetailContent params={params} />
    </Suspense>;
}
