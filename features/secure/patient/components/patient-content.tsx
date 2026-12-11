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
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { NewPatient } from "./new-patient";

type Gender = "Male" | "Female" | "Other";

interface DemoPatient {
    id: number;
    first_name: string;
    middle_name?: string | null;
    last_name: string;
    email: string;
    gender: Gender;
    phone: string;
    city: string;
    dob: string;
    marital_status: string;
    deceased: boolean;
    deceasedDateTime: string | null;
}

const DEMO_PATIENTS: DemoPatient[] = [
    {
        id: 1,
        first_name: "Ayesha",
        middle_name: "Noor",
        last_name: "Khan",
        email: "ayesha.khan@example.com",
        gender: "Female",
        phone: "+923001234567",
        city: "Lahore",
        dob: "1996-05-14",
        marital_status: "Married",
        deceased: false,
        deceasedDateTime: null,
    },
    {
        id: 2,
        first_name: "Bilal",
        middle_name: null,
        last_name: "Ahmed",
        email: "bilal.ahmed@example.com",
        gender: "Male",
        phone: "+923217654321",
        city: "Karachi",
        dob: "1988-11-02",
        marital_status: "Married",
        deceased: false,
        deceasedDateTime: null,
    },
    {
        id: 3,
        first_name: "Fatima",
        middle_name: "Zahra",
        last_name: "Malik",
        email: "fatima.malik@example.com",
        gender: "Female",
        phone: "+923334567890",
        city: "Islamabad",
        dob: "2001-03-22",
        marital_status: "Single",
        deceased: false,
        deceasedDateTime: null,
    },
    {
        id: 4,
        first_name: "Usman",
        middle_name: null,
        last_name: "Tariq",
        email: "usman.tariq@example.com",
        gender: "Male",
        phone: "+923459876543",
        city: "Rawalpindi",
        dob: "1974-08-19",
        marital_status: "Married",
        deceased: false,
        deceasedDateTime: null,
    },
    {
        id: 5,
        first_name: "Hina",
        middle_name: null,
        last_name: "Siddiqui",
        email: "hina.siddiqui@example.com",
        gender: "Female",
        phone: "+923015556677",
        city: "Faisalabad",
        dob: "1992-01-30",
        marital_status: "Single",
        deceased: false,
        deceasedDateTime: null,
    },
    {
        id: 6,
        first_name: "Kamran",
        middle_name: "Ali",
        last_name: "Raza",
        email: "kamran.raza@example.com",
        gender: "Male",
        phone: "+923128889900",
        city: "Multan",
        dob: "1958-07-09",
        marital_status: "Widowed",
        deceased: true,
        deceasedDateTime: "2025-10-12",
    },
];

const GENDER_STYLES: Record<Gender, string> = {
    Male: "bg-[rgb(232,239,254)] hover:bg-[rgb(232,239,254)]/80 text-[rgb(29,63,174)]",
    Female: "bg-[rgb(253,233,242)] hover:bg-[rgb(253,233,242)]/80 text-[rgb(163,32,96)]",
    Other: "bg-gray-100 hover:bg-gray-100/80 text-gray-700",
};

const getFullName = (patient: Pick<DemoPatient, "first_name" | "middle_name" | "last_name">) =>
    [patient.first_name, patient.middle_name, patient.last_name].filter(Boolean).join(" ");

const getInitials = (patient: Pick<DemoPatient, "first_name" | "last_name">) =>
    `${patient.first_name?.[0] ?? ""}${patient.last_name?.[0] ?? ""}`.toUpperCase();

const getAge = (dob: string) => {
    const birth = new Date(`${dob}T00:00:00`);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age;
};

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
                            {DEMO_PATIENTS.map((patient) => {
                                const fullName = getFullName(patient);
                                const age = getAge(patient.dob);
                                const formattedDob = new Date(`${patient.dob}T00:00:00`).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                });

                                return (
                                    <TableRow key={patient.id}>
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-2.5 min-w-0">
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
                                            </div>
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
                                            <span>{formattedDob}</span>{" "}
                                            <span className="text-xs text-gray-400">({age}y)</span>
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
                                                    <DropdownMenuItem className="cursor-pointer">
                                                        <Eye className="h-4 w-4" />
                                                        View
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem className="cursor-pointer">
                                                        <Pencil className="h-4 w-4" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem variant="destructive" className="cursor-pointer">
                                                        <Trash2 className="h-4 w-4" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
                <div className="flex shrink-0 items-center justify-between border-t p-4">
                    <div className="text-[rgb(91,101,119)] text-[13px]">
                        Showing 1–{DEMO_PATIENTS.length} of {DEMO_PATIENTS.length} patients
                    </div>
                </div>
            </div>
        </>
    );
}
