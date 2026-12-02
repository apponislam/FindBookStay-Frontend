import React from "react";
import { UserDetailsView } from "@/components/dashboard/users/user-details/UserDetailsView";

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function DashboardUserDetailsPage({ params }: PageProps) {
    const { id } = await params;
    return <UserDetailsView userId={decodeURIComponent(id)} />;
}

