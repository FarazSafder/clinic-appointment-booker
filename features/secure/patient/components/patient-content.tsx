'use client'
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { cn } from "cn";
import { Eye, MoreHorizontal, Pencil, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { NewPatient } from "./new-patient";
import { EditPatient } from "./edit-patient";
import { PatientSkeleton } from "./patient-skeleton";
import { useDeletePatient, useGetPatient } from "../hooks/patient-hooks";
import { Gender, Patient } from "../types/patient-types";
import { TableFooter } from "@/shared/components/custom/table-footer";
import { ConfirmDeleteDialog } from "@/shared/components/custom/confirm-delete-dialog";
import { useCallback, useState } from "react";
import { SearchFilter } from "@/shared/components/custom/search-filter";
import { StatusFilter, StatusFilterOption } from "@/shared/components/custom/status-filter";
import { toast } from "react-toastify";



const GENDER_FILTERS: StatusFilterOption<"All" | Gender>[] = [
    { label: "All", value: "All" },
    { label: "Male", value: "Male" },
    { label: "Female", value: "Female" },
    { label: "Other", value: "Other" },
];

const GENDER_STYLES: Record<Gender, string> = {
    Male: "bg-[rgb(232,239,254)] hover:bg-[rgb(232,239,254)]/80 text-[rgb(29,63,174)]",
    Female: "bg-[rgb(253,233,242)] hover:bg-[rgb(253,233,242)]/80 text-[rgb(163,32,96)]",
    Other: "bg-gray-100 hover:bg-gray-100/80 text-gray-700",
};

const getFullName = (patient: Pick<Patient, "first_name" | "middle_name" | "last_name">) =>
    [patient.first_name, patient.middle_name, patient.last_name].filter(Boolean).join(" ");

const getInitials = (patient: Pick<Patient, "first_name" | "last_name">) =>
    `${patient.first_name?.[0] ?? ""}${patient.last_name?.[0] ?? ""}`.toUpperCase();

const parseBirthDate = (dob: string | Date) => {
    if (dob instanceof Date) return dob;
    return new Date(dob.includes("T") ? dob : `${dob}T00:00:00`);
};

const getAge = (dob: string | Date) => {
    const birth = parseBirthDate(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
};

export default function PatientContent() {
    const router = useRouter();
    const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
    const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);
    const [page, setPage] = useState(1);
    const [gender, setGender] = useState<"All" | Gender>("All");
    const [search, setSearch] = useState("");
    const [rowsperpage, setRowsperpage] = useState(10)

    const { data: patients, isLoading, isError, isPlaceholderData, isFetching, refetch } = useGetPatient({
        page,
        gender: gender !== "All" ? gender : undefined,
        search: search.trim() || undefined,
        limit: rowsperpage
    })

    const hasActiveFilters = gender !== "All" || search.trim() !== "";

    const resetFilter = () => {
        setPage(1);
        setGender("All");
        setSearch("");
    };

    const handleSearchChange = useCallback((value: string) => {
        setSearch(value);
        setPage(1);
    }, []);

    const { mutate: deletePatient, isPending: isDeleting } = useDeletePatient();

    const handleDelete = (id: number) => {
        deletePatient({ id }, {
            onSuccess: () => {
                toast.success('Patient Deleted');
                setDeletingPatient(null);
            },
            onError: (error) => {
                const message =
                    error.response?.data?.error ||
                    error.message ||
                    "Failed to delete Patient";
                toast.error(message);
            },
        })
    }

    return (
        <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Patients &nbsp;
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
                    <p className="text-sm text-slate-500">Manage patient records, contact details, and history</p>
                </div>
                <div className="flex items-center gap-2.5">
                    <NewPatient />
                </div>
            </div>
            <div className="flex min-h-0 flex-1 flex-col rounded-xl border bg-white shadow">
                <div className="flex items-center gap-2.5 justify-between p-4">
                    <div className="flex gap-1.5">
                        <StatusFilter value={gender} options={GENDER_FILTERS} onChange={(value) => { setGender(value); setPage(1); }} />
                    </div>
                    <div className="flex items-center gap-2.5">
                        <div>
                            <SearchFilter value={search} onChange={handleSearchChange} />
                        </div>
                        <div>
                            <Button variant="ghost" disabled={!hasActiveFilters} onClick={resetFilter} className="text-sky-700! hover:bg-transparent cursor-pointer">
                                Reset
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="min-h-0 flex-1 overflow-hidden">
                    {isPlaceholderData || isLoading ? (
                        <PatientSkeleton />
                    ) : (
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
                                {isError && (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-48 text-center align-middle text-destructive">
                                            Failed to load patients.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {patients?.data.map((patient) => {
                                    const fullName = getFullName(patient);
                                    const birthDate = patient.birth_date ? parseBirthDate(patient.birth_date) : null;
                                    const age = patient.birth_date ? getAge(patient.birth_date) : null;
                                    const formattedDob = birthDate && !Number.isNaN(birthDate.getTime())
                                        ? birthDate.toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                            year: "numeric",
                                        })
                                        : "—";

                                    return (
                                        <TableRow key={patient.id}>
                                            <TableCell className="font-medium">
                                                <Link
                                                    href={`/patient/${patient.id}`}
                                                    className="flex items-center gap-2.5 min-w-0 hover:text-sky-700 transition-colors"
                                                >
                                                    <Avatar className="size-9 shrink-0">
                                                        <AvatarImage src={`https://i.pravatar.cc/150?u=patient-${patient.id}`} />
                                                        <AvatarFallback>{getInitials(patient)}</AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex flex-col gap-0.5 min-w-0">
                                                        <span className="truncate">{fullName}</span>
                                                        {patient.deceased && (
                                                            <span className="text-xs text-red-600">Deceased</span>
                                                        )}
                                                    </div>
                                                </Link>
                                            </TableCell>
                                            <TableCell className="text-gray-600 truncate" title={patient.email}>
                                                {patient.email}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    className={cn(
                                                        "rounded-md px-2 py-0.5 text-xs font-medium h-auto",
                                                        GENDER_STYLES[patient.gender]
                                                    )}
                                                >
                                                    {patient.gender}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{patient.phone}</TableCell>
                                            <TableCell className="text-gray-600">{patient.city}</TableCell>
                                            <TableCell className="text-gray-600">
                                                <span>{formattedDob}</span>
                                                {age !== null && !Number.isNaN(age) && (
                                                    <>{" "}<span className="text-xs text-gray-400">({age}y)</span></>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        render={
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                aria-label={`Actions for ${fullName}`}
                                                                className="h-8 w-8 text-gray-600 hover:text-gray-900 cursor-pointer"
                                                            />
                                                        }
                                                    >
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-40">
                                                        <DropdownMenuItem
                                                            className="cursor-pointer"
                                                            onClick={() => router.push(`/patient/${patient.id}`)}
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                            View
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="cursor-pointer"
                                                            onClick={() => setEditingPatient(patient)}
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            variant="destructive"
                                                            className="cursor-pointer"
                                                            onClick={() => setDeletingPatient(patient)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                                {!isError && patients?.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-48 text-center align-middle text-gray-500">
                                            No patients found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </div>
                <TableFooter
                    currentPage={page}
                    totalPages={patients?.pagination.totalpages}
                    totalRecords={patients?.pagination.totalrecords}
                    currentCount={patients?.data.length}
                    rowsPerPage={rowsperpage}
                    itemLabel="patients"
                    onPageChange={setPage}
                    onRowsPerPageChange={setRowsperpage}
                />
            </div>
            <EditPatient patient={editingPatient} onClose={() => setEditingPatient(null)} />
            <ConfirmDeleteDialog
                open={!!deletingPatient}
                title="Delete patient"
                description={`Are you sure you want to delete ${deletingPatient ? getFullName(deletingPatient) : "this patient"}? This action cannot be undone.`}
                confirmLabel="Delete patient"
                isPending={isDeleting}
                onClose={() => setDeletingPatient(null)}
                onConfirm={() => {
                    if (deletingPatient) {
                        handleDelete(deletingPatient.id);
                    }
                }}
            />
        </>
    );
}
