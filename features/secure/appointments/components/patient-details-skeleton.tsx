import { Skeleton } from "@/shared/components/ui/skeleton";
import { DialogHeader, DialogFooter } from "@/shared/components/ui/dialog";

export function EditAppointmentSkeleton() {
    return (
        <div aria-busy="true" aria-label="Loading appointment details">
            {/* Header */}
            <DialogHeader className="px-6 pt-5">
                <div className="flex items-start gap-3">
                    <Skeleton className="size-11 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton className="h-5 w-40 rounded-md" />
                        <Skeleton className="h-4 w-64 rounded-md" />
                    </div>
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-6 w-16 rounded-md" />
                        <Skeleton className="h-6 w-12 rounded-full" />
                    </div>
                </div>
            </DialogHeader>

            {/* Body */}
            <div className="space-y-6 px-6 py-5">
                {/* Patient & Doctor Section */}
                <div>
                    <div className="mb-3 flex items-center gap-2">
                        <Skeleton className="size-4 rounded-full" />
                        <Skeleton className="h-3.5 w-32 rounded" />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2 sm:col-span-2">
                            <Skeleton className="h-4 w-16 rounded" />
                            <div className="flex h-10 w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3">
                                <div className="flex items-center gap-2.5">
                                    <Skeleton className="size-6 rounded-full" />
                                    <Skeleton className="h-4 w-32 rounded" />
                                    <Skeleton className="h-3 w-24 rounded" />
                                </div>
                                <Skeleton className="size-3.5 rounded" />
                            </div>
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                            <Skeleton className="h-4 w-16 rounded" />
                            <div className="flex h-10 w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3">
                                <div className="flex items-center gap-2.5">
                                    <Skeleton className="size-6 rounded-full" />
                                    <Skeleton className="h-4 w-36 rounded" />
                                </div>
                                <Skeleton className="size-4 rounded" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Appointment Schedule Section */}
                <div>
                    <div className="mb-3 flex items-center gap-2">
                        <Skeleton className="size-4 rounded-full" />
                        <Skeleton className="h-3.5 w-40 rounded" />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-12 rounded" />
                            <Skeleton className="h-10 w-full rounded-lg" />
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-20 rounded" />
                            <Skeleton className="h-10 w-full rounded-lg" />
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-16 rounded" />
                            <Skeleton className="h-10 w-full rounded-lg" />
                        </div>
                        <div className="space-y-2 sm:col-span-2">
                            <Skeleton className="h-4 w-28 rounded" />
                            <Skeleton className="h-10 w-full rounded-lg" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <DialogFooter className="mx-1 my-2 flex flex-col-reverse items-center gap-2 border-t border-slate-100 bg-slate-50/80 px-6 py-4 sm:flex-row sm:justify-between">
                <div className="flex w-full items-center gap-2 sm:w-auto">
                    <Skeleton className="h-9 w-28 rounded-lg" />
                    <Skeleton className="h-9 w-24 rounded-lg" />
                </div>
                <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                    <Skeleton className="h-9 w-20 rounded-lg" />
                    <Skeleton className="h-9 w-28 rounded-lg" />
                </div>
            </DialogFooter>
        </div>
    );
}