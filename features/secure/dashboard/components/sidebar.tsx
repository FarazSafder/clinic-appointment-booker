'use client'
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
    SidebarTrigger,
    useSidebar,
} from "@/shared/components/ui/sidebar"
import { Calendar } from "lucide-react"
import Image from "next/image"
import { useState } from "react";
import { NavUser } from "./nav-user";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

const data = {
    user: {
        name: "User",
        email: "m@example.com",
        avatar: "https://i.pravatar.cc/150?u=100",
    },
}
export function AppSidebar() {
    const { state, isMobile, setOpenMobile } = useSidebar();
    const isCollapsed = state === 'collapsed' && !isMobile;

    const user = useSelector((state: RootState) => state.user);

    const navUser = { ...user, avatar: `https://i.pravatar.cc/150?u=${user.id}` }

    return (
        <Sidebar className="border-none m-2.5 max-h-svh h-screen bg-[#f8fafb]">
            <SidebarHeader>
                <div
                    className={`flex h-9 items-center ${isCollapsed ? 'justify-center' : 'justify-between px-1'
                        }`}
                >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                        <Image src={`/logo.png`} width={150} height={100} alt="logo" />
                    </div>
                    {/* {!isCollapsed && !isMobile && <SidebarTrigger />} */}
                </div>
            </SidebarHeader>
            <SidebarContent className="mt-4">
                <SidebarGroup>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    render={<a href="#" />}
                                    isActive
                                >
                                    <Calendar
                                        className={`h-4.25 w-4.25 shrink-0 'text-slate-900' `}
                                    />
                                    <span className="truncate">Appointments</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarSeparator className="mx-0 my-1" />
            <SidebarFooter>
                <NavUser user={navUser} />
            </SidebarFooter>
        </Sidebar >
    )
}