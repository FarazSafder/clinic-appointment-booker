'use client'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { DoctorFilters } from "./doctor-filters";
import { StatusFilter } from "./status-filter";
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
import TablePagination from "../../../../shared/components/custom/pagination";
import { format } from "date-fns";
import { DateFilter } from "./date-filter";
import { AppointmentsSkeleton } from "./appointments-skeleton";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import { SearchFilter } from "@/shared/components/custom/search-filter";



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

    const { data: newappointments, isLoading, error, isPlaceholderData } = useAppointments({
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
            <div className="flex justify-end mb-2.5 gap-2.5">
                <DateFilter date={date} setDateAction={(value) => { setDate(value); setPage(1); }} />
                <NewAppointment />
            </div>
            <div className="flex min-h-0 flex-1 flex-col rounded-xl border shadow">

                <div className="flex items-center gap-2.5 justify-between p-4">
                    <div className="flex gap-1.5">
                        <StatusFilter value={status} onChange={(value) => { setStatus(value); setPage(1); }} />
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
                                                <div className="flex gap-2.5 left-0">
                                                    <Avatar className={`size-9`}>
                                                        <AvatarImage src={`https://i.pravatar.cc/150?u=${app.id}`} />
                                                        <AvatarFallback></AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex flex-col gap-1.5 text-left">
                                                        {app.patient_name}
                                                        <span className="text-3 text-gray-500 text-left">{app.age} years</span>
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
                <div className="flex shrink-0 items-center justify-between border-t p-4">

                    <div className="text-[rgb(91,101,119)] text-[13px]">{newappointments?.pagination.totalrecords ? `Showing ${((newappointments.pagination.currentpage ?? 1) - 1) * newappointments.pagination.limit + 1}–${((newappointments.pagination.currentpage ?? 1) - 1) * newappointments.pagination.limit + (newappointments.data?.length ?? 0)} of ${newappointments.pagination.totalrecords} appointments` : "Showing 0 of 0 appointments"}</div>

                    <div className="flex items-center">
                        <div>
                            <Field orientation="horizontal" className="w-fit min-w-50">
                                <FieldLabel htmlFor="select-rows-per-page">Rows per page</FieldLabel>
                                <Select value={String(rowsperpage)}
                                    onValueChange={(value) => {
                                        setRowsperpage(Number(value));
                                        setPage(1);
                                    }}>
                                    <SelectTrigger className="w-20" id="select-rows-per-page">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent align="start">
                                        <SelectGroup>
                                            <SelectItem value="10">10</SelectItem>
                                            <SelectItem value="25">25</SelectItem>
                                            <SelectItem value="50">50</SelectItem>
                                            <SelectItem value="100">100</SelectItem>
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </Field>
                        </div>
                        <TablePagination totalPages={newappointments?.pagination.totalpages ?? 1} currentPage={page} onPageChange={setPage} />
                    </div>
                </div>
            </div>
            <PatientDetails
                id={selectedId}
                onClose={() => setSelectedId(null)}
            />
        </>
    )
}
