"use client"

import { useEffect, useState } from "react"
import { Check, ChevronsUpDown, Search, Stethoscope, X } from "lucide-react"
import { cn } from "cn"

import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar"
import { Button } from "@/shared/components/ui/button"
import { Input } from "@/shared/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover"
import { useGetStaff } from "@/features/secure/staff/hooks/staff-hook"

const formatName = (doc: { first_name: string; middle_name?: string | null; last_name: string }) =>
    [doc.first_name, doc.middle_name, doc.last_name].filter(Boolean).join(" ")

const getInitials = (doc: { first_name: string; last_name: string }) =>
    `${doc.first_name?.[0] ?? ""}${doc.last_name?.[0] ?? ""}`.toUpperCase() || "DR"

export function DoctorFilters({
    doctor,
    setDoctorAction,
}: {
    doctor: string
    setDoctorAction: (value: string) => void
}) {
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState("")
    const [debouncedSearch, setDebouncedSearch] = useState("")

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search.trim()), 250)
        return () => clearTimeout(timer)
    }, [search])

    const { data: practitionersData, isFetching } = useGetStaff({
        page: 1,
        limit: 10,
        role: "Practitioner",
        search: debouncedSearch || undefined,
    })

    const practitioners = practitionersData?.data ?? []

    const handleSelect = (value: string) => {
        setDoctorAction(value)
        setOpen(false)
        setSearch("")
        setDebouncedSearch("")
    }

    return (
        <Popover
            open={open}
            onOpenChange={(nextOpen) => {
                setOpen(nextOpen)
                if (!nextOpen) {
                    setSearch("")
                    setDebouncedSearch("")
                }
            }}
        >
            <PopoverTrigger
                render={
                    <Button variant="outline" size="sm" className="gap-1.5 cursor-pointer">
                        <Stethoscope className="size-4" />
                        <span className="max-w-36 truncate">
                            {doctor === "All" ? "All Doctors" : doctor}
                        </span>
                        {doctor !== "All" && (
                            <span
                                role="button"
                                tabIndex={0}
                                aria-label="Clear doctor filter"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    handleSelect("All")
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        handleSelect("All")
                                    }
                                }}
                                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                            >
                                <X className="size-3" />
                            </span>
                        )}
                        <ChevronsUpDown className="h-3.5 w-3.5 text-gray-500" />
                    </Button>
                }
            />
            <PopoverContent align="end" className="w-72 p-2 gap-2">
                <div className="relative flex items-center">
                    <Search className="pointer-events-none absolute left-2.5 size-4 text-slate-400" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search doctor by name or email..."
                        className="h-9 pl-8 text-sm border-slate-200"
                        autoFocus
                    />
                </div>
                <div className="max-h-56 overflow-y-auto flex flex-col gap-0.5">
                    {!debouncedSearch && (
                        <button
                            type="button"
                            onClick={() => handleSelect("All")}
                            className={cn(
                                "flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors cursor-pointer",
                                doctor === "All"
                                    ? "bg-sky-50 font-medium text-sky-900"
                                    : "text-slate-700 hover:bg-slate-100/80"
                            )}
                        >
                            <span>All Doctors</span>
                            {doctor === "All" && <Check className="size-4 shrink-0 text-sky-700" />}
                        </button>
                    )}

                    {isFetching ? (
                        <p className="py-4 text-center text-xs text-slate-500">
                            Searching practitioners...
                        </p>
                    ) : practitioners.length > 0 ? (
                        practitioners.map((doc) => {
                            const fullName = formatName(doc)
                            const isSelected = doctor === fullName
                            return (
                                <button
                                    key={doc.id}
                                    type="button"
                                    onClick={() => handleSelect(fullName)}
                                    className={cn(
                                        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors cursor-pointer",
                                        isSelected ? "bg-sky-50 text-sky-900" : "hover:bg-slate-100/80"
                                    )}
                                >
                                    <Avatar className="size-7 shrink-0">
                                        <AvatarFallback className="text-xs bg-slate-100 text-slate-700">
                                            {getInitials(doc)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex flex-1 flex-col min-w-0">
                                        <span className="text-sm font-medium truncate">
                                            {fullName}
                                        </span>
                                        <span className="text-xs text-slate-500 truncate">
                                            {doc.email}
                                        </span>
                                    </div>
                                    {isSelected && <Check className="size-4 shrink-0 text-sky-700" />}
                                </button>
                            )
                        })
                    ) : (
                        <p className="py-4 text-center text-xs text-slate-500">
                            No practitioners found.
                        </p>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}
