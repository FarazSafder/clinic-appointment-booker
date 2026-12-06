"use client"

import { Button } from "@/shared/components/ui/button"
import { ButtonGroup } from "@/shared/components/ui/button-group"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@/shared/components/ui/dropdown-menu"


import { ChevronDown, ListFilter, Stethoscope } from "lucide-react"
import { doctors } from "../constants/appointment-constant"

export function DoctorFilters({ doctor, setDoctorAction }: { doctor: string, setDoctorAction: (value: string) => void }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button variant="outline" size="sm" className="gap-1.5">
                        <Stethoscope className="size-4" />
                        Doctors
                        <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
                    </Button>
                }
            />
            <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuGroup>
                    {/* <DropdownMenuLabel>Doctors</DropdownMenuLabel> */}
                    <DropdownMenuSeparator />
                    <DropdownMenuRadioGroup value={doctor} onValueChange={setDoctorAction}>
                        {doctors.map((doc) => (
                            <DropdownMenuRadioItem key={doc.value} value={doc.label}>
                                <span className="truncate">{doc.label}</span>
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>

    )
}
