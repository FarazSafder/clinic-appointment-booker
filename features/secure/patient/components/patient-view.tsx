'use client'

import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/shared/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { convertTo12Hour } from "@/features/secure/appointments/services/convert-time";
import { cn } from "cn";
import { ArrowLeft, CalendarDays, Pencil } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useGetPatientById } from "../hooks/patient-hooks";
import { EditPatient } from "./edit-patient";
import { PatientViewSkeleton } from "./patient-view-skeleton";

interface PatientViewProps {
    id: string;
}

const parseDate = (value: string | Date | null | undefined): Date | null => {
    if (!value) return null;
    const d = value instanceof Date ? value : new Date(value.includes("T") ? value : `${value}T00:00:00`);
    return Number.isNaN(d.getTime()) ? null : d;
};

const formatDate = (value: string | Date | null | undefined) => {
    const d = parseDate(value);
    if (!d) return "—";
    return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

const getAge = (value: string | Date | null | undefined) => {
    const birth = parseDate(value);
    if (!birth) return null;
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
};

export function PatientView({ id }: PatientViewProps) {
    const [isEditing, setIsEditing] = useState(false);

    const { data: patient, isLoading, isError, error } = useGetPatientById(id);

    if (isLoading) {
        return <PatientViewSkeleton />;
    }

    if (isError || !patient) {
        return (
            <div className="flex flex-col items-center justify-center gap-4 rounded-xl border bg-white p-12 text-center shadow-xs">
                <p className="text-sm font-medium text-destructive">
                    {error?.response?.data?.error || error?.message || "Patient not found."}
                </p>
                <Button
                    variant="outline"
                    render={<Link href="/patient" />}
                    className="gap-2 rounded-lg cursor-pointer"
                >
                    <ArrowLeft className="size-4" />
                    Back to Patients
                </Button>
            </div>
        );
    }

    const fullName = [patient.first_name, patient.middle_name, patient.last_name]
        .filter(Boolean)
        .join(" ");
    const initials = `${patient.first_name?.[0] ?? ""}${patient.last_name?.[0] ?? ""}`.toUpperCase();
    const age = getAge(patient.birth_date);

    const appointments = patient.appointments ?? [];
    const totalVisits = appointments.filter((a) => a.status !== 'Cancelled').length;
    const bookedVisits = appointments.filter((a) => a.status === "Booked").length;
    const completedVisits = appointments.filter((a) => a.status === "Completed").length;

    return (
        <>
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-auto">
                {/* Top Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/patient"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
                    >
                        <ArrowLeft className="size-4" />
                        Back to Patients
                    </Link>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            onClick={() => setIsEditing(true)}
                            className="gap-2 rounded-lg bg-sky-700 px-4 text-white shadow-sm hover:bg-sky-800 h-9 cursor-pointer"
                        >
                            <Pencil className="size-3.5" />
                            Edit Patient
                        </Button>
                    </div>
                </div>

                {/* Summary Header Card */}
                <div className="rounded-xl border bg-white p-5 shadow-xs">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                            <Avatar className="size-14 shrink-0">
                                <AvatarImage src={`https://i.pravatar.cc/150?u=patient-${patient.id}`} />
                                <AvatarFallback className="bg-sky-50 text-sky-700 text-lg font-semibold">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                        {fullName}
                                    </h1>
                                    <Badge
                                        variant="secondary"
                                        className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700"
                                    >
                                        {patient.mrn}
                                    </Badge>
                                    {patient.deceased ? (
                                        <Badge className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 hover:bg-rose-50">
                                            Deceased
                                        </Badge>
                                    ) : (
                                        <Badge className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50">
                                            Active
                                        </Badge>
                                    )}
                                </div>
                                <p className="mt-1 text-sm text-slate-500">
                                    {patient.gender}
                                    {age !== null ? ` · ${age} yrs (${formatDate(patient.birth_date)})` : ""}
                                    {patient.phone ? ` · ${patient.phone}` : ""}
                                    {patient.city ? ` · ${patient.city}` : ""}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <div className="min-w-20 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3.5 py-2 text-center">
                                <div className="text-lg font-bold text-slate-900">{totalVisits}</div>
                                <div className="text-xs text-slate-500">Total Visits</div>
                            </div>
                            <div className="min-w-20 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3.5 py-2 text-center">
                                <div className="text-lg font-bold text-sky-700">{bookedVisits}</div>
                                <div className="text-xs text-slate-500">Booked</div>
                            </div>
                            <div className="min-w-20 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3.5 py-2 text-center">
                                <div className="text-lg font-bold text-emerald-600">{completedVisits}</div>
                                <div className="text-xs text-slate-500">Completed</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs Card */}
                <div className="flex min-h-0 flex-1 flex-col rounded-xl border bg-white shadow-xs overflow-hidden">
                    <Tabs defaultValue="overview" className="flex flex-1 flex-col gap-0">
                        <div className="border-b px-5 py-3.5">
                            <TabsList className="group-data-horizontal/tabs:h-10 bg-slate-100/90 p-1">
                                <TabsTrigger
                                    value="overview"
                                    className="px-3.5 text-sm cursor-pointer data-active:bg-white data-active:font-semibold data-active:text-slate-900"
                                >
                                    Overview
                                </TabsTrigger>
                                <TabsTrigger
                                    value="appointments"
                                    className="px-3.5 text-sm cursor-pointer data-active:bg-white data-active:font-semibold data-active:text-slate-900"
                                >
                                    Appointments ({appointments.length})
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        {/* Overview Tab */}
                        <TabsContent value="overview" className="p-5">
                            <div className="grid gap-5 md:grid-cols-2">
                                <section className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-4 space-y-3">
                                    <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                                        Personal &amp; Status
                                    </h2>
                                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                                        <dt className="text-slate-500">Full Name</dt>
                                        <dd className="font-medium text-slate-900">{fullName}</dd>

                                        <dt className="text-slate-500">Date of Birth</dt>
                                        <dd className="font-medium text-slate-900">
                                            {formatDate(patient.birth_date)}
                                            {age !== null ? ` (${age}y)` : ""}
                                        </dd>

                                        <dt className="text-slate-500">Gender</dt>
                                        <dd className="font-medium text-slate-900">{patient.gender}</dd>

                                        <dt className="text-slate-500">Marital Status</dt>
                                        <dd className="font-medium text-slate-900">
                                            {patient.marital_status || "—"}
                                        </dd>

                                        <dt className="text-slate-500">Deceased</dt>
                                        <dd
                                            className={cn(
                                                "font-medium",
                                                patient.deceased ? "text-rose-600" : "text-emerald-600"
                                            )}
                                        >
                                            {patient.deceased
                                                ? `Yes (${formatDate(patient.deceased_datetime)})`
                                                : "No"}
                                        </dd>

                                        <dt className="text-slate-500">Registered On</dt>
                                        <dd className="font-medium text-slate-900">
                                            {formatDate(patient.created_at)}
                                        </dd>
                                    </dl>
                                </section>

                                <section className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-4 space-y-3">
                                    <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                                        Contact &amp; Address
                                    </h2>
                                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                                        <dt className="text-slate-500">Phone</dt>
                                        <dd className="font-medium text-slate-900"><a href={`tel:${patient.phone || "—"}`}>{patient.phone || "—"}</a></dd>

                                        <dt className="text-slate-500">Email</dt>
                                        <dd className="font-medium text-slate-900 break-all">
                                            <a href={`mailto:${patient.email || "—"}`}>{patient.email || "—"}</a>

                                        </dd>

                                        <dt className="text-slate-500">Address Line</dt>
                                        <dd className="font-medium text-slate-900">
                                            {patient.address_line || "—"}
                                        </dd>

                                        <dt className="text-slate-500">City</dt>
                                        <dd className="font-medium text-slate-900">{patient.city || "—"}</dd>

                                        <dt className="text-slate-500">State / Postal</dt>
                                        <dd className="font-medium text-slate-900">
                                            {[patient.state, patient.postal_code].filter(Boolean).join(" · ") || "—"}
                                        </dd>

                                        <dt className="text-slate-500">Country</dt>
                                        <dd className="font-medium text-slate-900">
                                            {patient.country || "—"}
                                        </dd>
                                    </dl>
                                </section>
                            </div>
                        </TabsContent>

                        {/* Appointments Tab */}
                        <TabsContent value="appointments" className="p-0">
                            {appointments.length === 0 ? (
                                <div className="flex flex-col items-center justify-center gap-2 py-14 text-center text-slate-500">
                                    <CalendarDays className="size-8 text-slate-300" />
                                    <p className="text-sm font-medium text-slate-700">No appointments yet</p>
                                    <p className="text-xs text-slate-400">
                                        Appointments scheduled for this patient will appear here.
                                    </p>
                                </div>
                            ) : (
                                <Table className="w-full">
                                    <TableHeader className="bg-gray-100/80">
                                        <TableRow>
                                            <TableHead className="uppercase h-10">Date &amp; Time</TableHead>
                                            <TableHead className="uppercase h-10">Doctor</TableHead>
                                            <TableHead className="uppercase h-10">Duration</TableHead>
                                            <TableHead className="uppercase h-10">Reason</TableHead>
                                            <TableHead className="uppercase h-10">Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {appointments.map((appt) => (
                                            <TableRow key={appt.id}>
                                                <TableCell className="font-medium">
                                                    {formatDate(appt.date)}
                                                    <span className="mx-1.5 text-slate-400">·</span>
                                                    {convertTo12Hour(appt.start_time)}
                                                </TableCell>
                                                <TableCell>{appt.doctor || "—"}</TableCell>
                                                <TableCell className="text-slate-600">
                                                    {appt.duration} mins
                                                </TableCell>
                                                <TableCell className="text-slate-600">
                                                    {appt.reason || "—"}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        className={cn(
                                                            "rounded-md px-2.5 py-1 text-xs font-medium h-auto inline-flex items-center gap-1.5",
                                                            appt.status === "Completed" &&
                                                            "bg-[rgb(227,244,234)] text-[rgb(20,102,58)]",
                                                            appt.status === "Cancelled" &&
                                                            "bg-[rgb(253,233,233)] text-[rgb(163,32,32)]",
                                                            appt.status === "Booked" &&
                                                            "bg-[rgb(232,239,254)] text-[rgb(29,63,174)]"
                                                        )}
                                                    >
                                                        <span
                                                            className={cn(
                                                                "size-1.5 rounded-full",
                                                                appt.status === "Completed" && "bg-[rgb(20,102,58)]",
                                                                appt.status === "Cancelled" && "bg-[rgb(163,32,32)]",
                                                                appt.status === "Booked" && "bg-[rgb(29,63,174)]"
                                                            )}
                                                        />
                                                        {appt.status}
                                                    </Badge>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            <EditPatient
                patient={isEditing ? patient : null}
                onClose={() => setIsEditing(false)}
            />
        </>
    );
}
