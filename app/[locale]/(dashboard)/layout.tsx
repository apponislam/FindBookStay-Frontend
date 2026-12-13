import React from "react";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { Separator } from "@/components/ui/separator";
import { ModeToggle } from "@/components/mode-toggle";
import { AdminDashboardGuard } from "@/components/dashboard/AdminDashboardGuard";
import { DashboardBreadcrumb } from "@/components/dashboard/DashboardBreadcrumb";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <AdminDashboardGuard>
            <SidebarProvider defaultOpen={true}>
                <AppSidebar />
                <SidebarInset className="bg-background min-h-screen flex-1 flex flex-col min-w-0">
                    {/* Compact Top Navigation Bar */}
                    <header className="flex h-13 shrink-0 items-center justify-between gap-2 border-b border-border px-3 sm:px-4 transition-[width,height] ease-linear bg-surface/60 backdrop-blur-xs">
                        <div className="flex items-center gap-2 min-w-0">
                            <SidebarTrigger className="-ml-1 text-muted-foreground hover:text-foreground" />
                            <Separator orientation="vertical" className="mr-1.5 h-4" />
                            <DashboardBreadcrumb />
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            <ModeToggle />
                        </div>
                    </header>

                    {/* Dashboard Page Content */}
                    <div className="flex-1 p-3 sm:p-4 space-y-3">{children}</div>
                </SidebarInset>
            </SidebarProvider>
        </AdminDashboardGuard>
    );
}
