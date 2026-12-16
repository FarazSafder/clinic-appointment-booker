import { Skeleton } from "@/shared/components/ui/skeleton";

export function StaffViewSkeleton() {
    return (
        <div
            className="flex min-h-0 flex-1 flex-col gap-5 overflow-auto"
            aria-busy="true"
            aria-label="Loading staff details"
        >
            <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-28 rounded" />
                <div className="flex items-center gap-2">
                    <Skeleton className="h-9 w-24 rounded-lg" />
                    <Skeleton className="h-9 w-28 rounded-lg" />
                </div>
            </div>

            <div className="rounded-xl border bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Skeleton className="size-14 shrink-0 rounded-full" />
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <Skeleton className="h-5 w-44 rounded" />
                                <Skeleton className="h-5 w-20 rounded-md" />
                                <Skeleton className="h-5 w-16 rounded-md" />
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Skeleton className="h-5 w-20 rounded-md" />
                                <Skeleton className="h-5 w-16 rounded-md" />
                            </div>
                            <Skeleton className="h-4 w-72 rounded" />
                        </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <Skeleton className="h-14 w-20 rounded-lg" />
                        <Skeleton className="h-14 w-20 rounded-lg" />
                        <Skeleton className="h-14 w-20 rounded-lg" />
                    </div>
                </div>
            </div>

            <div className="rounded-xl border bg-white shadow-xs">
                <div className="border-b px-5 py-3.5">
                    <Skeleton className="h-9 w-56 rounded-lg" />
                </div>
                <div className="grid gap-5 p-5 sm:grid-cols-2">
                    <Skeleton className="h-48 w-full rounded-lg" />
                    <Skeleton className="h-48 w-full rounded-lg" />
                </div>
            </div>
        </div>
    );
}
