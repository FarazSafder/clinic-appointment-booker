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
import { MoreHorizontal, Pencil, Trash2, UserCheck, UserX } from "lucide-react";
import { NewStaff } from "./new-staff";
import { EditStaff } from "./edit-staff";
import { StaffSkeleton } from "./staff-skeleton";
import { useDeleteStaff, useGetStaff } from "../hooks/staff-hook";
import { StaffMember, StaffRole } from "../types/staff-types";
import { useCallback, useState } from "react";
import { SearchFilter } from "@/shared/components/custom/search-filter";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/shared/components/ui/select";
import TablePagination from "@/shared/components/custom/pagination";
import { toast } from "react-toastify";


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

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [rowsperpage, setRowsperpage] = useState(10)

    const { data: staff, isLoading, isError } = useGetStaff({
        page,
        search: search.trim() || undefined,
        limit: rowsperpage
    })


    const handleSearchChange = useCallback((value: string) => {
        setSearch(value);
        setPage(1);
    }, []);


    const { mutate: deleteStaff, isPending: isDeleting } = useDeleteStaff();

    const handleDelete = (id: number) => {
        deleteStaff({ id }, {
            onSuccess: () => {
                toast.success('Staff Deleted')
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
            <div className="flex justify-end mb-2.5 gap-2.5">
                <NewStaff />
            </div>
            <div className="flex min-h-0 flex-1 flex-col rounded-xl border shadow">
                <div className="flex items-center gap-2.5 justify-between p-4">
                    <div className="flex gap-1.5">
                    </div>
                    <div className="flex items-center gap-2.5">
                        <div>
                            <SearchFilter value={search} onChange={handleSearchChange} />
                        </div>
                        <div>
                            <Button variant="ghost" className="text-sky-700! hover:bg-transparent cursor-pointer">
                                Reset
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="min-h-0 flex-1 overflow-hidden">
                    {isLoading ? (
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
                                                <div className="flex items-center gap-2.5">
                                                    <Avatar className="size-9">
                                                        <AvatarImage src={`https://i.pravatar.cc/150?u=staff-${member.id}`} />
                                                        <AvatarFallback>{getInitials(member)}</AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex flex-col gap-0.5">
                                                        <span>{fullName}</span>
                                                        {/* <span className={cn("text-xs", member.is_active ? "text-emerald-600" : "text-gray-400")}>
                                                        {member.is_active ? "Active" : "Inactive"}
                                                    </span> */}
                                                    </div>
                                                </div>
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
                                                        <DropdownMenuItem className="cursor-pointer">
                                                            {member.is_active ? (
                                                                <>
                                                                    <UserX className="h-4 w-4" />
                                                                    Deactivate
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <UserCheck className="h-4 w-4" />
                                                                    Activate
                                                                </>
                                                            )}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem variant="destructive" className="cursor-pointer" onClick={() => handleDelete(member.id)}>
                                                            <Trash2 className="h-4 w-4" />
                                                            Delete
                                                        </DropdownMenuItem>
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
                <div className="flex shrink-0 items-center justify-between border-t p-4">
                    <div className="text-[rgb(91,101,119)] text-[13px]">
                        {staff?.pagination.totalrecords
                            ? `Showing ${(staff.pagination.currentpage - 1) * staff.pagination.limit + 1}–${(staff.pagination.currentpage - 1) * staff.pagination.limit + staff.data.length} of ${staff.pagination.totalrecords} staff members`
                            : "Showing 0 of 0 staff members"}
                    </div>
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
                        <TablePagination totalPages={staff?.pagination.totalpages ?? 1} currentPage={page} onPageChange={setPage} />
                    </div>
                </div>
            </div>
            <EditStaff staff={editingStaff} onClose={() => setEditingStaff(null)} />
        </>
    );
}