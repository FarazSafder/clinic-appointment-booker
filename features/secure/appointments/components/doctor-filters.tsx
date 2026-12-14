"use client"

import { Button } from "@/shared/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu"
import { useGetStaff } from "@/features/secure/staff/hooks/staff-hook"
import { ChevronDown, Stethoscope } from "lucide-react"

export function DoctorFilters({
    doctor,
    setDoctorAction,
}: {
    doctor: string
    setDoctorAction: (value: string) => void
}) {
    const { data: practitionersData, isLoading } = useGetStaff({
        page: 1,
        limit: 10,
        role: "Practitioner",
    })

    const practitioners = practitionersData?.data ?? []

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button variant="outline" size="sm" className="gap-1.5 cursor-pointer">
                        <Stethoscope className="size-4" />
                        <span className="max-w-36 truncate">
                            {doctor === "All" ? "All Doctors" : doctor}
                        </span>
                        <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
                    </Button>
                }
            />
            <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuGroup>
                    <DropdownMenuRadioGroup value={doctor} onValueChange={setDoctorAction}>
                        <DropdownMenuRadioItem value="All" className="cursor-pointer">
                            <span className="truncate">All Doctors</span>
                        </DropdownMenuRadioItem>
                        {isLoading ? (
                            <div className="px-2 py-2 text-xs text-slate-500">Loading doctors...</div>
                        ) : practitioners.length > 0 ? (
                            practitioners.map((doc) => {
                                const fullName = [doc.first_name, doc.middle_name, doc.last_name]
                                    .filter(Boolean)
                                    .join(" ")
                                return (
                                    <DropdownMenuRadioItem
                                        key={doc.id}
                                        value={fullName}
                                        className="cursor-pointer"
                                    >
                                        <span className="truncate">{fullName}</span>
                                    </DropdownMenuRadioItem>
                                )
                            })
                        ) : (
                            <div className="px-2 py-2 text-xs text-slate-500">No practitioners found</div>
                        )}
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
