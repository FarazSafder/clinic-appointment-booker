'use client'

import { SidebarTrigger } from "@/shared/components/ui/sidebar"
import { Bell, ChevronDown, CircleHelp, Search, User } from "lucide-react"
import { usePathname } from "next/navigation"

// const ROUTE_TITLES: Record<string, string> = {
//     "/appointments": "Appointments",
//     "/patient": "Patients",
//     "/staff": "Staff",
// }

export function Header() {
    // const pathname = usePathname()
    // const currentTitle =
    //     Object.entries(ROUTE_TITLES).find(
    //         ([route]) => pathname === route || pathname.startsWith(`${route}/`)
    //     )?.[1] ?? "Overview"

    return (
        <header className="flex h-16 w-full shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white px-6">
            <SidebarTrigger />
            {/* Breadcrumb */}
            {/* <div className="flex items-center gap-2 text-sm min-w-0 hidden!">
                <span className="text-slate-500 font-medium">Clinic</span>
                <span className="text-slate-300">/</span>
                <span className="truncate font-semibold text-slate-900">
                    {currentTitle}
                </span>
            </div> */}

            {/* Center Search */}
            <div className="sm:flex flex-1 justify-center max-w-md hidden!">
                <div className="relative flex w-full items-center">
                    <Search
                        className="pointer-events-none absolute left-3.5 size-4 text-slate-400"
                        aria-hidden="true"
                    />
                    <input
                        type="text"
                        placeholder="Search patients, doctors, records..."
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-14 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-colors focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
                    />
                    {/* <kbd className="pointer-events-none absolute right-2.5 inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-500">
                        ⌘K
                    </kbd> */}
                </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-1.5">
                {/* <button
                    type="button"
                    aria-label="Notifications"
                    className="relative flex size-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                >
                    <Bell className="size-4.5" />
                    <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-semibold leading-none text-white">
                        3
                    </span>
                </button> */}

                {/* <button
                    type="button"
                    aria-label="Help"
                    className="flex size-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                >
                    <CircleHelp className="size-4.5" />
                </button> */}

                <button
                    type="button"
                    aria-label="Account"
                    className="flex h-9 items-center gap-1 rounded-lg px-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer hidden!"
                >
                    <User className="size-4.5" />
                    <ChevronDown className="size-3.5 text-slate-400" />
                </button>
            </div>
        </header>
    )
}
