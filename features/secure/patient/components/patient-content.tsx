import { Button } from "@/shared/components/ui/button";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { NewPatient } from "./new-patient";

export default function PatientContent() {
    return (
        <>
            <div className="flex justify-end mb-2.5 gap-2.5">
                <NewPatient />
            </div>
            <div className="flex min-h-0 flex-1 flex-col rounded-xl border shadow">
                <div className="flex items-center gap-2.5 justify-between p-4">
                    <div className="flex gap-1.5">
                    </div>
                    <div className="flex items-center gap-2.5">
                        <div>
                            {/* <SearchFilter value={search} onChange={handleSearchChange} /> */}
                        </div>
                        <div>
                            <Button variant="ghost" className="text-sky-700! hover:bg-transparent cursor-pointer">
                                Reset
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="min-h-0 flex-1 overflow-hidden">
                    <Table containerClassName="h-full overflow-auto" className="w-full table-fixed min-w-[900px]">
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
                            {/* your rows */}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </>
    )
}
