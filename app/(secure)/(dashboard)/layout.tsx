'use client'
import { Header } from "@/features/secure/dashboard/components/header"
import { AppSidebar } from "@/features/secure/dashboard/components/sidebar"
import { SidebarProvider, SidebarTrigger } from "@/shared/components/ui/sidebar"
import { Spinner } from "@/shared/components/ui/spinner"
import { RootState } from "@/store/store";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSelector } from "react-redux";



export default function Layout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const token = useSelector((state: RootState) => state.user.access_token);
    const rehydrated = useSelector((state: RootState) => state.user._persist?.rehydrated);

    useEffect(() => {
        if (rehydrated && !token) {
            router.replace("/");
        }
    }, [rehydrated, token, router]);

    if (!rehydrated || !token) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-[#f8fafb]">
                <Spinner className="size-8 text-sky-700" />
            </div>
        );
    }

    return (
        <SidebarProvider>
            <AppSidebar />
            <main className="flex h-screen min-h-0 w-full flex-1 flex-col p-4 bg-[#f8fafb]">
                <div className="flex min-h-0 flex-1 flex-col rounded-xl bg-white p-4 shadow">
                    <Header />
                    {children}
                </div>
            </main>
        </SidebarProvider>
    )
}