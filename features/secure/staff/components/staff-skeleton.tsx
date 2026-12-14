import { Skeleton } from "@/shared/components/ui/skeleton";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";

const rows = Array.from({ length: 10 });

export function StaffSkeleton() {
    return (
        <div className="h-full w-full">
            <Table containerClassName="h-full overflow-auto" className="w-full">
                <TableHeader className="sticky top-0 z-10 bg-white [&_th]:sticky [&_th]:top-0 [&_th]:bg-gray-100/95 [&_th]:backdrop-blur-xs">
                    <TableRow className="bg-gray-300/20 border-t">
                        <TableHead className="w-[22%] uppercase h-10">Full Name</TableHead>
                        <TableHead className="w-[20%] uppercase h-10">Email</TableHead>
                        <TableHead className="w-[20%] uppercase h-10">Roles</TableHead>
                        <TableHead className="w-[15%] uppercase h-10">Phone</TableHead>
                        <TableHead className="w-[13%] uppercase h-10">Created At</TableHead>
                        <TableHead className="w-[10%] uppercase h-10 text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map((_, index) => (
                        <TableRow key={index} className="h-16.25">
                            <TableCell className="w-[22%]">
                                <div className="flex items-center gap-2.5">
                                    <Skeleton className="size-9 shrink-0 rounded-full" />
                                    <Skeleton className="h-4 w-32 rounded" />
                                </div>
                            </TableCell>
                            <TableCell className="w-[20%]">
                                <Skeleton className="h-4 w-40 rounded" />
                            </TableCell>
                            <TableCell className="w-[20%]">
                                <div className="flex items-center gap-1.5">
                                    <Skeleton className="h-6 w-16 rounded-md" />
                                    <Skeleton className="h-6 w-20 rounded-md" />
                                </div>
                            </TableCell>
                            <TableCell className="w-[15%]">
                                <Skeleton className="h-4 w-28 rounded" />
                            </TableCell>
                            <TableCell className="w-[13%]">
                                <Skeleton className="h-4 w-24 rounded" />
                            </TableCell>
                            <TableCell className="w-[10%] text-right">
                                <div className="flex justify-end">
                                    <Skeleton className="size-8 rounded-md" />
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
