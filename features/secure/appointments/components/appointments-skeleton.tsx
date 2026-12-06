import { Skeleton } from "@/shared/components/ui/skeleton"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table"

const rows = Array.from({ length: 10 })

export function AppointmentsSkeleton() {
    return (
        <div className="h-full w-full">
            <Table containerClassName="h-full overflow-auto" className="w-full">
                <TableHeader className="sticky top-0 z-10 bg-white [&_th]:sticky [&_th]:top-0 [&_th]:bg-gray-100/95 [&_th]:backdrop-blur-xs">
                    <TableRow className="bg-gray-300/20 border-t">
                        <TableHead className="w-[30%] uppercase h-10">Patients</TableHead>
                        <TableHead className="w-[15%] uppercase h-10">Date &amp; time</TableHead>
                        <TableHead className="w-[15%] uppercase h-10">Doctor</TableHead>
                        <TableHead className="w-[15%] uppercase h-10">Contact</TableHead>
                        <TableHead className="w-[15%] uppercase h-10">Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map((_, index) => (
                        <TableRow key={index} className="h-16.25">
                            <TableCell className="w-[30%]">
                                <div className="flex items-center gap-2.5">
                                    <Skeleton className="size-9 shrink-0 rounded-full" />
                                    <div className="flex flex-col gap-1.5">
                                        <Skeleton className="h-4 w-32 rounded" />
                                        <Skeleton className="h-3 w-16 rounded" />
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell className="w-[15%]">
                                <div className="flex flex-col gap-1.5">
                                    <Skeleton className="h-4 w-28 rounded" />
                                    <Skeleton className="h-3 w-14 rounded" />
                                </div>
                            </TableCell>
                            <TableCell className="w-[15%]">
                                <div className="flex items-center gap-2.5">
                                    <Skeleton className="size-7 shrink-0 rounded-full" />
                                    <Skeleton className="h-4 w-24 rounded" />
                                </div>
                            </TableCell>
                            <TableCell className="w-[15%]">
                                <Skeleton className="h-4 w-24 rounded" />
                            </TableCell>
                            <TableCell className="w-[15%]">
                                <Skeleton className="h-8 w-24 rounded-md" />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
