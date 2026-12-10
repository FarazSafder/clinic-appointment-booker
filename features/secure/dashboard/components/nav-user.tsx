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

    return (
        <SidebarMenu className="mb-2">
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <SidebarMenuButton
                                size="lg"
                                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                            >
                                <Avatar className="h-8 w-8 rounded-lg">
                                    <AvatarImage src={user.avatar} alt={user.first_name} />
                                    <AvatarFallback className="rounded-lg">U</AvatarFallback>
                                </Avatar>
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-medium">{user.first_name}</span>
                                    <span className="truncate text-xs">{user.email}</span>
                                </div>
                                <ChevronsUpDown className="ml-auto size-4" />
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
