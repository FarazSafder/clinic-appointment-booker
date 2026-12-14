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

export function PatientSkeleton() {
    return (
        <div className="h-full w-full">
            <Table containerClassName="h-full overflow-auto" className="w-full table-fixed min-w-225">
                <TableHeader className="sticky top-0 z-10 bg-white [&_th]:sticky [&_th]:top-0 [&_th]:bg-gray-100/95 [&_th]:backdrop-blur-xs">
                    <TableRow className="bg-gray-300/20 border-t">
                        <TableHead className="w-[24%] uppercase h-10">Full Name</TableHead>
                        <TableHead className="w-[18%] uppercase h-10">Email</TableHead>
                        <TableHead className="w-[9%] uppercase h-10">Gender</TableHead>
                        <TableHead className="w-[14%] uppercase h-10">Phone</TableHead>
                        <TableHead className="w-[13%] uppercase h-10">City</TableHead>
                        <TableHead className="w-[14%] uppercase h-10">DOB (Age)</TableHead>
                        <TableHead className="w-[8%] uppercase h-10 text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map((_, index) => (
                        <TableRow key={index} className="h-16.25">
                            <TableCell className="w-[24%]">
                                <div className="flex items-center gap-2.5">
                                    <Skeleton className="size-9 shrink-0 rounded-full" />
                                    <Skeleton className="h-4 w-32 rounded" />
                                </div>
                            </TableCell>
                            <TableCell className="w-[18%]">
                                <Skeleton className="h-4 w-36 rounded" />
                            </TableCell>
                            <TableCell className="w-[9%]">
                                <Skeleton className="h-6 w-14 rounded-md" />
                            </TableCell>
                            <TableCell className="w-[14%]">
                                <Skeleton className="h-4 w-28 rounded" />
                            </TableCell>
                            <TableCell className="w-[13%]">
                                <Skeleton className="h-4 w-20 rounded" />
                            </TableCell>
                            <TableCell className="w-[14%]">
                                <Skeleton className="h-4 w-28 rounded" />
                            </TableCell>
                            <TableCell className="w-[8%] text-right">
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
