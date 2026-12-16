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
import { MoreHorizontal, Pencil, RefreshCw, Trash2, UserCheck, UserX } from "lucide-react";
import Link from "next/link";
import { NewStaff } from "./new-staff";
import { EditStaff } from "./edit-staff";
import { StaffSkeleton } from "./staff-skeleton";
import { StaffStatusFilter } from "./staff-status-filter";
import { useDeleteStaff, useGetStaff, useUpdateStaff } from "../hooks/staff-hook";
import { StaffActiveStatus, StaffMember, StaffRole } from "../types/staff-types";
import { useCallback, useState } from "react";
import { SearchFilter } from "@/shared/components/custom/search-filter";
import { StatusFilter, StatusFilterOption } from "@/shared/components/custom/status-filter";
import { TableFooter } from "@/shared/components/custom/table-footer";
import { ConfirmDeleteDialog } from "@/shared/components/custom/confirm-delete-dialog";
import { toast } from "react-toastify";


const ROLE_FILTERS: StatusFilterOption<"All" | StaffRole>[] = [
    { label: "All", value: "All" },
    { label: "Admin", value: "Admin" },
    { label: "Practitioner", value: "Practitioner" },
    { label: "Frontdesk", value: "Frontdesk" },
];

const ROLE_STYLES: Record<StaffRole, string> = {
    Admin: "bg-[rgb(253,233,233)] hover:bg-[rgb(253,233,233)]/80 text-[rgb(163,32,32)]",
    Practitioner: "bg-[rgb(232,239,254)] hover:bg-[rgb(232,239,254)]/80 text-[rgb(29,63,174)]",
    Frontdesk: "bg-[rgb(227,244,234)] hover:bg-[rgb(227,244,234)]/80 text-[rgb(20,102,58)]",
};


const getFullName = (member: Pick<StaffMember, "first_name" | "middle_name" | "last_name">) =>
    [member.first_name, member.middle_name, member.last_name].filter(Boolean).join(" ");

const getInitials = (member: Pick<StaffMember, "first_name" | "last_name">) =>
    `${member.first_name?.[0] ?? ""}${member.last_name?.[0] ?? ""}`.toUpperCase();

export default function StaffContent() {

    const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
    const [deletingStaff, setDeletingStaff] = useState<StaffMember | null>(null);

    const [page, setPage] = useState(1);
    const [role, setRole] = useState<"All" | StaffRole>("All");
    const [activeStatus, setActiveStatus] = useState<StaffActiveStatus>("active");
    const [search, setSearch] = useState("");
    const [rowsperpage, setRowsperpage] = useState(10)

    const { data: staff, isLoading, isError, isFetching, refetch, isPlaceholderData } = useGetStaff({
        page,
        role: role !== "All" ? role : undefined,
        is_active: activeStatus === "active" ? "true" : activeStatus === "inactive" ? "false" : "all",
        search: search.trim() || undefined,
        limit: rowsperpage
    })

    const hasActiveFilters = role !== "All" || search.trim() !== "" || activeStatus !== "active";

    const resetFilter = () => {
        setPage(1);
        setRole("All");
        setActiveStatus("active");
        setSearch("");
    };


    const handleSearchChange = useCallback((value: string) => {
        setSearch(value);
        setPage(1);
    }, []);


    const { mutate: deleteStaff, isPending: isDeleting } = useDeleteStaff();
    const { mutate: updateStaff, isPending: isUpdating } = useUpdateStaff();

    const handleToggleActive = (member: StaffMember) => {
        const nextActive = !member.is_active;
        updateStaff(
            { id: member.id, payload: { is_active: nextActive } },
            {
                onSuccess: () => {
                    toast.success(nextActive ? "Staff member activated" : "Staff member deactivated");
                },
                onError: (error) => {
                    const message =
                        error.response?.data?.error ||
                        error.message ||
                        `Failed to ${nextActive ? "activate" : "deactivate"} staff member`;
                    toast.error(message);
                },
            }
        );
    };

    const handleDelete = (id: number) => {
        deleteStaff({ id }, {
            onSuccess: () => {
                toast.success('Staff Deleted');
                setDeletingStaff(null);
            },
            onError: (error) => {
                const message =
                    error.response?.data?.error ||
                    error.message ||
                    "Failed to delete staff member";
                toast.error(message);
            },
        })
    }

    return (
        <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Staff
                        &nbsp;
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            disabled={isFetching}
                            onClick={() => refetch()}
                            aria-label="Refresh Staff"
                            className="cursor-pointer"
                        >
                            <RefreshCw className={cn("size-4", isFetching && "animate-spin")} />
                        </Button>
                    </h1>
                    <p className="text-sm text-slate-500">Manage clinic staff members, roles, and access</p>
                </div>
                <div className="flex items-center gap-2.5">
                    <NewStaff />
                </div>
            </div>
            <div className="flex min-h-0 flex-1 flex-col rounded-xl border bg-white shadow">
                <div className="flex items-center gap-2.5 justify-between p-4">
                    <div className="flex gap-1.5">
                        <StatusFilter value={role} options={ROLE_FILTERS} onChange={(value) => { setRole(value); setPage(1); }} />
                    </div>
                    <div className="flex items-center gap-2.5">
                        <div>
                            <SearchFilter value={search} onChange={handleSearchChange} />
                        </div>
                        <StaffStatusFilter
                            status={activeStatus}
                            setStatusAction={(value) => {
                                setActiveStatus(value);
                                setPage(1);
                            }}
                        />
                        <div>
                            <Button variant="ghost" disabled={!hasActiveFilters} onClick={resetFilter} className="text-sky-700! hover:bg-transparent cursor-pointer">
                                Reset
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="min-h-0 flex-1 overflow-hidden">
                    {isLoading || isPlaceholderData ? (
                        <StaffSkeleton />
                    ) : (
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
                                {isError && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-48 text-center align-middle text-destructive">
                                            Failed to load staff members.
                                        </TableCell>
                                    </TableRow>
                                )}
                                {staff?.data.map((member) => {
                                    const fullName = getFullName(member);
                                    return (
                                        <TableRow key={member.id}>
                                            <TableCell className="font-medium">
                                                <Link
                                                    href={`/staff/${member.id}`}
                                                    className="flex items-center gap-2.5 hover:text-sky-700 transition-colors"
                                                >
                                                    <Avatar className="size-9">
                                                        <AvatarImage src={`https://i.pravatar.cc/150?u=staff-${member.id}`} />
                                                        <AvatarFallback>{getInitials(member)}</AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex flex-col gap-0.5">
                                                        <span>{fullName}</span>
                                                    </div>
                                                </Link>
                                            </TableCell>
                                            <TableCell className="text-gray-600">{member.email}</TableCell>
                                            <TableCell>
                                                <div className="flex flex-wrap items-center gap-1.5">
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
                                                        <span className="text-gray-400">—</span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>{member.phone}</TableCell>
                                            <TableCell className="text-gray-600">
                                                {new Date(member.created_at).toLocaleDateString("en-US", {
                                                    month: "short",
                                                    day: "numeric",
                                                    year: "numeric",
                                                })}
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
                                                            onClick={() => setEditingStaff(member)}
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="cursor-pointer"
                                                            disabled={isUpdating}
                                                            onClick={() => handleToggleActive(member)}
                                                        >
                                                            {member.is_active ? (
                                                                <>
                                                                    <UserX className="h-4 w-4 text-destructive" />
                                                                    Deactivate
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <UserCheck className="h-4 w-4" />
                                                                    Activate
                                                                </>
                                                            )}
                                                        </DropdownMenuItem>
                                                        {/* <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            variant="destructive"
                                                            className="cursor-pointer"
                                                            disabled={isDeleting}
                                                            onClick={() => setDeletingStaff(member)}
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem> */}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                                {!isError && staff?.data.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-48 text-center align-middle text-gray-500">
                                            {search.trim() ? "No staff members match your search." : "No staff members found."}
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </div>
                <TableFooter
                    currentPage={page}
                    totalPages={staff?.pagination.totalpages}
                    totalRecords={staff?.pagination.totalrecords}
                    currentCount={staff?.data.length}
                    rowsPerPage={rowsperpage}
                    itemLabel="staff members"
                    onPageChange={setPage}
                    onRowsPerPageChange={setRowsperpage}
                />
            </div>
            <EditStaff staff={editingStaff} onClose={() => setEditingStaff(null)} />
            <ConfirmDeleteDialog
                open={!!deletingStaff}
                title="Delete staff member"
                description={`Are you sure you want to delete ${deletingStaff ? getFullName(deletingStaff) : "this staff member"}? Their active sessions will be revoked.`}
                confirmLabel="Delete staff"
                isPending={isDeleting}
                onClose={() => setDeletingStaff(null)}
                onConfirm={() => {
                    if (deletingStaff) {
                        handleDelete(deletingStaff.id);
                    }
                }}
            />
        </>
    );
}