import { StaffView } from "@/features/secure/staff/components/staff-view";

export default async function StaffDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    return <StaffView id={id} />;
}
