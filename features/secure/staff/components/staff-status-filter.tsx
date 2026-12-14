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
import { ChevronDown, UserCheck, Users, UserX } from "lucide-react"
import { StaffActiveStatus } from "../types/staff-types"

const STATUS_OPTIONS: { value: StaffActiveStatus; label: string }[] = [
    { value: "active", label: "Active Staff" },
    { value: "inactive", label: "Inactive Staff" },
]

export function StaffStatusFilter({
    status,
    setStatusAction,
}: {
    status: StaffActiveStatus
    setStatusAction: (value: StaffActiveStatus) => void
}) {
    const currentLabel =
        STATUS_OPTIONS.find((opt) => opt.value === status)?.label ?? "Active Staff"

    const StatusIcon =
        status === "inactive" ? UserX : status === "all" ? Users : UserCheck

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button variant="outline" size="sm" className="gap-1.5 cursor-pointer">
                        <StatusIcon className="size-4" />
                        <span className="max-w-36 truncate">{currentLabel}</span>
                        <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
                    </Button>
                }
            />
            <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuGroup>
                    <DropdownMenuRadioGroup
                        value={status}
                        onValueChange={(value) => setStatusAction(value as StaffActiveStatus)}
                    >
                        {STATUS_OPTIONS.map((option) => (
                            <DropdownMenuRadioItem
                                key={option.value}
                                value={option.value}
                                className="cursor-pointer"
                            >
                                <span className="truncate">{option.label}</span>
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
