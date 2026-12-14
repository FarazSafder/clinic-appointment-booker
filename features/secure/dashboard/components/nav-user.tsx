"use client"

import { ChevronsUpDown, LogOut } from "lucide-react"

import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/shared/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu"
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/shared/components/ui/sidebar"
import { useDispatch } from "react-redux"
import { useRouter } from "next/navigation"
import { useLogout } from "../hooks/deshboard-hook"
import { removeCurrentUser } from "@/store/userSlice"
import { useQueryClient } from "@tanstack/react-query"

export function NavUser({
    user,
}: {
    user: {
        first_name: string
        middle_name: string | null
        last_name: string
        email: string
        role?: string
        avatar: string
    }
}) {

    const router = useRouter()
    const { isMobile } = useSidebar()
    const dispatch = useDispatch()
    // const currentuser = 

    const queryClient = useQueryClient()
    const { mutate: userlogout, isPending } = useLogout()

    const cleanClientState = () => {
        dispatch(removeCurrentUser())
        queryClient.clear()
        router.replace('/')
    }

    const logOut = () => {
        userlogout(undefined, {
            onSuccess: cleanClientState,
            onError: cleanClientState,
        })
    }

    const fullName = [user.first_name, user.middle_name, user.last_name].filter(Boolean).join(" ") || "User"
    const initial = (user.first_name?.[0] || user.email?.[0] || "U").toUpperCase()

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <SidebarMenuButton
                                size="lg"
                                className="h-auto rounded-xl px-2 py-2 hover:bg-slate-100/80 data-[state=open]:bg-slate-100 cursor-pointer"
                            >
                                <Avatar className="size-9 shrink-0 rounded-full">
                                    <AvatarFallback className="rounded-full bg-slate-200/80 text-sm font-semibold text-slate-700">
                                        {initial}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="grid flex-1 text-left leading-tight">
                                    <span className="truncate text-sm font-semibold text-slate-900">
                                        {fullName}
                                    </span>
                                    {user.role && (
                                        <span className="truncate text-xs text-slate-500">
                                            {user.role}
                                        </span>
                                    )}
                                    <span className="truncate text-xs text-slate-500">
                                        {user.email}
                                    </span>
                                </div>
                                <ChevronsUpDown className="ml-auto size-4 shrink-0 text-slate-400" />
                            </SidebarMenuButton>
                        }
                    />
                    <DropdownMenuContent
                        className="w-(--anchor-width) min-w-56 rounded-lg"
                        side={isMobile ? "bottom" : "right"}
                        align="end"
                        sideOffset={4}
                    >
                        <DropdownMenuGroup>
                            <DropdownMenuLabel className="p-0 font-normal">
                                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                    <Avatar className="h-8 w-8 rounded-lg">
                                        <AvatarImage src={user.avatar} alt={user.first_name} />
                                        <AvatarFallback className="rounded-lg">U</AvatarFallback>
                                    </Avatar>
                                    <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-medium">{user.first_name} {user.middle_name && `${user.middle_name} `}{user.last_name}</span>
                                        <span className="truncate text-xs">{user.email}</span>
                                    </div>
                                </div>
                            </DropdownMenuLabel>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => logOut()}>
                            <LogOut />
                            {isPending ? 'Logging out...' : 'Log out'}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    )
}
