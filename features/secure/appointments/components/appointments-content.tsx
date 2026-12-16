'use client'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { DoctorFilters } from "./doctor-filters";
import { StatusFilter } from "@/shared/components/custom/status-filter";
import { statusFilters } from "../constants/appointment-constant";
import { Badge } from "@/shared/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { NewAppointment } from "./new-appointment";
import { useCallback, useState } from "react";
import { Status } from "../types/appointments-types";
import { useAppointments } from "../hooks/use-appointments";
import { convertTo12Hour } from "../services/convert-time";
import { Button } from "@/shared/components/ui/button";
import PatientDetails from "./patient-details";
import { cn } from "cn";
import { format } from "date-fns";
import { DateFilter } from "./date-filter";
import { AppointmentsSkeleton } from "./appointments-skeleton";
import { SearchFilter } from "@/shared/components/custom/search-filter";
import { TableFooter } from "@/shared/components/custom/table-footer";
import { RefreshCw } from "lucide-react";



export default function AppointmemntsTable() {
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState<Status>("All");
    const [search, setSearch] = useState("");
    const [doctor, setDoctor] = useState("All");
    const [date, setDate] = useState<Date | undefined>(undefined);
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const [rowsperpage, setRowsperpage] = useState(10)

    const handleSearchChange = useCallback((value: string) => {
        setSearch(value);
        setPage(1);
    }, []);

    const formattedDate = date ? format(date, "yyyy-MM-dd") : undefined;

    const { data: newappointments, isLoading, error, isPlaceholderData, isFetching, refetch } = useAppointments({
        page,
        limit: rowsperpage,
        status: status !== "All" ? status : undefined,
        doctor: doctor !== "All" ? doctor : undefined,
        date: formattedDate,
        search: search.trim() || undefined,
    })

    const resetFilter = () => {
        setPage(1);
        setStatus("All");
        setSearch("");
        setDoctor("All");
        setDate(undefined);
    };

    const hasActiveFilters =
        status !== "All" ||
        search.trim() !== "" ||
        doctor !== "All" ||
        date !== undefined;

    return (
        <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Appointments &nbsp;
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            disabled={isFetching}
                            onClick={() => refetch()}
                            aria-label="Refresh appointments"
                            className="cursor-pointer"
                        >
                            <RefreshCw className={cn("size-4", isFetching && "animate-spin")} />
                        </Button>
                    </h1>
                    <p className="text-sm text-slate-500">Manage clinic visits, scheduling, and status</p>
                </div>
                <div className="flex items-center gap-2.5">
                    <DateFilter date={date} setDateAction={(value) => { setDate(value); setPage(1); }} />
                    <NewAppointment />
                </div>
            </div>
            <div className="flex min-h-0 flex-1 flex-col rounded-xl border bg-white shadow">

                <div className="flex items-center gap-2.5 justify-between p-4">
                    <div className="flex gap-1.5">
                        <StatusFilter value={status} options={statusFilters} onChange={(value) => { setStatus(value); setPage(1); }} />
                    </div>
                    <div className="flex items-center gap-2.5">
                        <SearchFilter value={search} onChange={handleSearchChange} />
                        <DoctorFilters doctor={doctor} setDoctorAction={(value) => { setDoctor(value); setPage(1); }} />
                        <div>
                            <Button variant="ghost" disabled={!hasActiveFilters} onClick={() => resetFilter()} className="text-sky-700! hover:bg-transparent cursor-pointer">
                                Reset
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="min-h-0 flex-1 overflow-hidden">
                    {isPlaceholderData || isLoading ? (
                        <AppointmentsSkeleton />
                    ) : (
                        <Table containerClassName="h-full overflow-auto" className="w-full">
                            {/* <TableCaption>A list of your recent invoices.</TableCaption> */}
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

                                {error && (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-48 text-center align-middle text-destructive">
                                            <p>
                                                {(error.response?.data as { error?: string; message?: string })?.error
                                                    || error.message
                                                    || "Failed to load appointments."}
                                            </p>
                                        </TableCell>
                                    </TableRow>
                                )}
                                {newappointments?.data.map((app) => (
                                    <TableRow key={app.id}>
                                        <TableCell className="font-medium">
                                            <Button variant="ghost" className="h-auto p-0 font-normal bg-transparent hover:bg-transparent hover:text-current focus-visible:ring-0 focus-visible:ring-offset-0 cursor-pointer"
                                                onClick={() => setSelectedId(app.id)}
                                            >
                                                <div className="flex gap-2.5 left-0 justify-center">
                                                    <Avatar className={`size-9`}>
                                                        <AvatarImage src={`https://i.pravatar.cc/150?u=${app.id}`} />
                                                        <AvatarFallback></AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex flex-col gap-1.5 text-left justify-center">
                                                        {app.patient_name}
                                                        {/* <span className="text-3 text-gray-500 text-left">{app.age} years</span> */}
                                                    </div>
                                                </div>
                                            </Button>
                                        </TableCell>
                                        <TableCell>
                                            {app.date ? new Date(app.date).toLocaleString("en-US", {
                                                month: "short",
                                                day: "numeric",
                                            }) : "—"}<span className="mx-0.5">·</span>
                                            {convertTo12Hour(app.start_time)}
                                            <br />
                                            <span className="text-gray-500">{app.duration} mins</span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex gap-2.5 items-center">
                                                <Avatar className="size-7 ring-0 after:border-none">
                                                    <AvatarFallback className={`border-none ring-0 after:border-nones`}> {app.doctor.replace(/^dr\.?\s+/i, "").trim().split(/\s+/).slice(0, 1).map((word) => word[0]).join("").toUpperCase() || "DR"}</AvatarFallback>
                                                </Avatar>
                                                {app.doctor}
                                            </div>
                                        </TableCell>
                                        <TableCell>{app.patient_phone}</TableCell>
                                        <TableCell><Badge className={cn(
                                            "rounded-md px-3 py-2 h-auto flex gap-1.75",
                                            app.status === "Completed" && "bg-[rgb(227,244,234)] hover:bg-[rgb(227,244,234)]/80 text-[rgb(20,102,58)]",
                                            app.status === "Cancelled" && "bg-[rgb(253,233,233)] hover:bg-[rgb(253,233,233)]/80 text-[rgb(163,32,32)]",
                                            app.status === "Booked" && "bg-[rgb(232,239,254)] hover:bg-[rgb(232,239,254)]/80 text-[rgb(29,63,174)]"
                                        )}><span className={cn("w-1.75 h-1.75 rounded-[50%]", app.status === "Cancelled" && "bg-[rgb(163,32,32)]", app.status === "Booked" && "bg-[rgb(29,63,174)]", app.status === "Completed" && "bg-[rgb(20,102,58)]")}></span> {app.status}</Badge></TableCell>
                                    </TableRow>
                                ))}
                                {newappointments?.data.length === 0 && (
                                    <TableRow><TableCell colSpan={5} className="h-48 text-center align-middle">No Appointments</TableCell></TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </div>
                <TableFooter
                    currentPage={page}
                    totalPages={newappointments?.pagination.totalpages}
                    totalRecords={newappointments?.pagination.totalrecords}
                    currentCount={newappointments?.data.length}
                    rowsPerPage={rowsperpage}
                    itemLabel="appointments"
                    onPageChange={setPage}
                    onRowsPerPageChange={setRowsperpage}
                />
            </div>
            <PatientDetails
                id={selectedId}
                onClose={() => setSelectedId(null)}
            />
        </>
    )
}
