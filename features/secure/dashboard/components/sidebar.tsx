'use client'

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/shared/components/ui/sidebar"
import { cn } from "cn"
import {
    Calendar,
    UserCog,
    Users,
    type LucideIcon,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSelector } from "react-redux"
import { RootState } from "@/store/store"
import { NavUser } from "./nav-user"

interface NavItem {
    label: string
    href: string
    icon: LucideIcon
    badge?: string | number
}

interface NavSection {
    label: string
    items: NavItem[]
}

const NAV_SECTIONS: NavSection[] = [
    {
        label: "Overview",
        items: [
            { label: "Appointments", href: "/appointments", icon: Calendar },
        ],
    },
    {
        label: "Patient Care",
        items: [
            { label: "Patients", href: "/patient", icon: Users },
            { label: "Staff", href: "/staff", icon: UserCog },
        ],
    },
]

export function AppSidebar() {
    const pathname = usePathname()
    const { state, isMobile } = useSidebar()
    const isCollapsed = state === "collapsed" && !isMobile

    const isRouteActive = (href: string) =>
        pathname === href || pathname.startsWith(`${href}/`)

    const user = useSelector((state: RootState) => state.user)
    const navUser = { ...user, avatar: `https://i.pravatar.cc/150?u=${user.id}` }

    return (
        <Sidebar className="border-r border-slate-200/80 bg-white **:data-[sidebar=sidebar]:bg-white">
            <SidebarHeader className="h-16 justify-center border-b border-slate-200/80 px-4 py-0">
                <div
                    className={cn(
                        "flex h-9 items-center",
                        isCollapsed ? "justify-center" : "justify-between"
                    )}
                >
                    <Link href="/appointments" className="flex items-center gap-2.5 overflow-hidden">
                        <Image src="/logo.png" width={145} height={40} alt="logo" className="object-contain" />
                    </Link>
                </div>
            </SidebarHeader>

            <SidebarContent className="px-3 py-4 gap-5">
                {NAV_SECTIONS.map((section) => (
                    <SidebarGroup key={section.label} className="p-0">
                        <SidebarGroupLabel className="mb-1.5 h-auto px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                            {section.label}
                        </SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu className="gap-1">
                                {section.items.map((item) => {
                                    const Icon = item.icon
                                    const active = isRouteActive(item.href)
                                    return (
                                        <SidebarMenuItem key={item.href}>
                                            <SidebarMenuButton
                                                render={<Link href={item.href} />}
                                                isActive={active}
                                                className={cn(
                                                    "h-10 rounded-xl px-3 text-[14px] font-medium transition-colors",
                                                    active
                                                        ? "bg-[#2563eb]! text-white! hover:bg-[#1d4ed8]! shadow-xs"
                                                        : "text-slate-700 hover:bg-slate-100/80 hover:text-slate-900"
                                                )}
                                            >
                                                <Icon
                                                    className={cn(
                                                        "size-4.5 shrink-0",
                                                        active ? "text-white" : "text-slate-500"
                                                    )}
                                                />
                                                <span className="truncate">{item.label}</span>
                                                {item.badge !== undefined && (
                                                    <span
                                                        className={cn(
                                                            "ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none",
                                                            active
                                                                ? "bg-white/90 text-[#2563eb]"
                                                                : "bg-slate-100 text-slate-600"
                                                        )}
                                                    >
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    )
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-200/80 p-3">
                <NavUser user={navUser} />
            </SidebarFooter>
        </Sidebar>
    )
}
