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
import { ArrowLeft, CalendarDays, Pencil, UserCheck, UserX } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";
import { useGetStaffById, useUpdateStaff } from "../hooks/staff-hook";
import { StaffRole } from "../types/staff-types";
import { EditStaff } from "./edit-staff";
import { StaffViewSkeleton } from "./staff-view-skeleton";

interface StaffViewProps {
    id: string;
}

const ROLE_STYLES: Record<StaffRole, string> = {
    Admin: "bg-[rgb(253,233,233)] hover:bg-[rgb(253,233,233)]/80 text-[rgb(163,32,32)]",
    Practitioner: "bg-[rgb(232,239,254)] hover:bg-[rgb(232,239,254)]/80 text-[rgb(29,63,174)]",
    Frontdesk: "bg-[rgb(227,244,234)] hover:bg-[rgb(227,244,234)]/80 text-[rgb(20,102,58)]",
};

const formatDate = (value: string | null | undefined) => {
    if (!value) return "—";
    const d = new Date(value.includes("T") ? value : `${value}T00:00:00`);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

const formatDateTime = (value: string | null | undefined) => {
    if (!value) return "Never";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "Never";
    return d.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
};

export function StaffView({ id }: StaffViewProps) {
    const [isEditing, setIsEditing] = useState(false);

    const { data: member, isLoading, isError, error } = useGetStaffById(id);
    const { mutate: updateStaff, isPending: isUpdatingStatus } = useUpdateStaff();

    if (isLoading) {
        return <StaffViewSkeleton />;
    }

    if (isError || !member) {
        return (
            <div className="flex flex-col items-center justify-center gap-4 rounded-xl border bg-white p-12 text-center shadow-xs">
                <p className="text-sm font-medium text-destructive">
                    {error?.response?.data?.error || error?.message || "Staff member not found."}
                </p>
                <Button
                    variant="outline"
                    render={<Link href="/staff" />}
                    className="gap-2 rounded-lg cursor-pointer"
                >
                    <ArrowLeft className="size-4" />
                    Back to Staff
                </Button>
            </div>
        );
    }

    const fullName = [member.first_name, member.middle_name, member.last_name]
        .filter(Boolean)
        .join(" ");
    const initials = `${member.first_name?.[0] ?? ""}${member.last_name?.[0] ?? ""}`.toUpperCase();
    const isPractitioner = member.roles?.includes("Practitioner") ?? false;

    const appointments = member.appointments ?? [];
    const totalVisits = appointments.length;
    const bookedVisits = appointments.filter((a) => a.status === "Booked").length;
    const completedVisits = appointments.filter((a) => a.status === "Completed").length;

    const handleToggleActive = () => {
        const nextActive = !member.is_active;
        updateStaff(
            { id: member.id, payload: { is_active: nextActive } },
            {
                onSuccess: () => {
                    toast.success(
                        nextActive ? "Staff member activated" : "Staff member deactivated"
                    );
                },
                onError: (err) => {
                    toast.error(
                        err.response?.data?.error || err.message || "Failed to update status"
                    );
                },
            }
        );
    };

    return (
        <>
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-auto">
                {/* Top Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/staff"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
                    >
                        <ArrowLeft className="size-4" />
                        Back to Staff
                    </Link>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isUpdatingStatus}
                            onClick={handleToggleActive}
                            className="gap-2 rounded-lg h-9 cursor-pointer"
                        >
                            {member.is_active ? (
                                <>
                                    <UserX className="size-3.5" />
                                    {isUpdatingStatus ? "Updating…" : "Deactivate"}
                                </>
                            ) : (
                                <>
                                    <UserCheck className="size-3.5" />
                                    {isUpdatingStatus ? "Updating…" : "Activate"}
                                </>
                            )}
                        </Button>
                        <Button
                            type="button"
                            onClick={() => setIsEditing(true)}
                            className="gap-2 rounded-lg bg-sky-700 px-4 text-white shadow-sm hover:bg-sky-800 h-9 cursor-pointer"
                        >
                            <Pencil className="size-3.5" />
                            Edit Staff
                        </Button>
                    </div>
                </div>

                {/* Summary Header Card */}
                <div className="rounded-xl border bg-white p-5 shadow-xs">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                            <Avatar className="size-14 shrink-0">
                                <AvatarImage src={`https://i.pravatar.cc/150?u=staff-${member.id}`} />
                                <AvatarFallback className="bg-sky-50 text-sky-700 text-lg font-semibold">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                        {fullName}
                                    </h1>
                                    {member.employee_id && (
                                        <Badge
                                            variant="secondary"
                                            className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700"
                                        >
                                            {member.employee_id}
                                        </Badge>
                                    )}
                                    {member.is_active ? (
                                        <Badge className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50">
                                            Active
                                        </Badge>
                                    ) : (
                                        <Badge className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-100">
                                            Inactive
                                        </Badge>
                                    )}
                                </div>

                                {(member.roles?.length ?? 0) > 0 && (
                                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                        {member.roles.map((role) => (
                                            <Badge
                                                key={role}
                                                className={cn(
                                                    "rounded-md px-2 py-0.5 text-xs font-medium h-auto",
                                                    ROLE_STYLES[role]
                                                )}
                                            >
                                                {role}
                                            </Badge>
                                        ))}
                                    </div>
                                )}

                                <p className="mt-1.5 text-sm text-slate-500">
                                    {member.email}
                                    {member.phone ? ` · ${member.phone}` : ""}
                                    {/* {` · Last login: ${formatDateTime(member.last_login_at)}`} */}
                                </p>
                            </div>
                        </div>

                        {/* Mini KPI Strip for Practitioners */}
                        {isPractitioner && (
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
                        )}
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
                                {isPractitioner && (
                                    <TabsTrigger
                                        value="appointments"
                                        className="px-3.5 text-sm cursor-pointer data-active:bg-white data-active:font-semibold data-active:text-slate-900"
                                    >
                                        Appointments ({totalVisits})
                                    </TabsTrigger>
                                )}
                            </TabsList>
                        </div>

                        {/* Overview Tab */}
                        <TabsContent value="overview" className="p-5">
                            <div className="grid gap-5 md:grid-cols-2">
                                <section className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-4 space-y-3">
                                    <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                                        Personal &amp; Account
                                    </h2>
                                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                                        <dt className="text-slate-500">Full Name</dt>
                                        <dd className="font-medium text-slate-900">{fullName}</dd>

                                        <dt className="text-slate-500">Employee ID</dt>
                                        <dd className="font-mono font-medium text-slate-900">
                                            {member.employee_id || "—"}
                                        </dd>

                                        <dt className="text-slate-500">Account Status</dt>
                                        <dd
                                            className={cn(
                                                "font-medium",
                                                member.is_active ? "text-emerald-600" : "text-slate-500"
                                            )}
                                        >
                                            {member.is_active ? "Active" : "Inactive"}
                                        </dd>

                                        <dt className="text-slate-500">Last Login</dt>
                                        <dd className="font-medium text-slate-900">
                                            {formatDateTime(member.last_login_at)}
                                        </dd>

                                        <dt className="text-slate-500">Joined On</dt>
                                        <dd className="font-medium text-slate-900">
                                            {formatDate(member.created_at)}
                                        </dd>

                                        <dt className="text-slate-500">Last Updated</dt>
                                        <dd className="font-medium text-slate-900">
                                            {formatDate(member.updated_at)}
                                        </dd>
                                    </dl>
                                </section>

                                <section className="rounded-lg border border-slate-200/80 bg-slate-50/50 p-4 space-y-3">
                                    <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                                        Contact &amp; Roles
                                    </h2>
                                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                                        <dt className="text-slate-500">Email</dt>
                                        <dd className="font-medium text-slate-900 break-all">
                                            {member.email || "—"}
                                        </dd>

                                        <dt className="text-slate-500">Phone</dt>
                                        <dd className="font-medium text-slate-900">
                                            {member.phone || "—"}
                                        </dd>

                                        <dt className="text-slate-500">Assigned Roles</dt>
                                        <dd className="flex flex-wrap gap-1.5">
                                            {(member.roles?.length ?? 0) > 0 ? (
                                                member.roles.map((role) => (
                                                    <Badge
                                                        key={role}
                                                        className={cn(
                                                            "rounded-md px-2 py-0.5 text-xs font-medium h-auto",
                                                            ROLE_STYLES[role]
                                                        )}
                                                    >
                                                        {role}
                                                    </Badge>
                                                ))
                                            ) : (
                                                <span className="text-slate-400">—</span>
                                            )}
                                        </dd>
                                    </dl>
                                </section>
                            </div>
                        </TabsContent>

                        {/* Appointments Tab (Practitioners only) */}
                        {isPractitioner && (
                            <TabsContent value="appointments" className="p-0">
                                {appointments.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center gap-2 py-14 text-center text-slate-500">
                                        <CalendarDays className="size-8 text-slate-300" />
                                        <p className="text-sm font-medium text-slate-700">No appointments yet</p>
                                        <p className="text-xs text-slate-400">
                                            Appointments assigned to this practitioner will appear here.
                                        </p>
                                    </div>
                                ) : (
                                    <Table className="w-full">
                                        <TableHeader className="bg-gray-100/80">
                                            <TableRow>
                                                <TableHead className="uppercase h-10">Date &amp; Time</TableHead>
                                                <TableHead className="uppercase h-10">Patient</TableHead>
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
                                                    <TableCell>
                                                        {appt.patient_id ? (
                                                            <Link
                                                                href={`/patient/${appt.patient_id}`}
                                                                className="font-medium text-sky-700 hover:underline"
                                                            >
                                                                {appt.patient_name || "—"}
                                                            </Link>
                                                        ) : (
                                                            <span>{appt.patient_name || "—"}</span>
                                                        )}
                                                    </TableCell>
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
                        )}
                    </Tabs>
                </div>
            </div>

            <EditStaff
                staff={isEditing ? member : null}
                onClose={() => setIsEditing(false)}
            />
        </>
    );
}
