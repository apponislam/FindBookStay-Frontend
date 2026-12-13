import React, { Suspense } from "react";
import type { Metadata } from "next";
import { ProfileWorkspace } from "@/components/profile/ProfileWorkspace";

export const metadata: Metadata = {
    title: "My Profile, Security & Active Devices | FindBookStay",
    description:
        "View your profile details, update personal & address info, change password, and monitor or revoke active device sessions.",
};

export default function ProfilePage() {
    return (
        <Suspense
            fallback={
                <div className="container mx-auto px-3 sm:px-4 py-6 space-y-5">
                    <div className="h-44 rounded-3xl bg-surface border border-border animate-pulse" />
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                        <div className="lg:col-span-7 h-72 rounded-3xl bg-surface border border-border animate-pulse" />
                        <div className="lg:col-span-5 h-72 rounded-3xl bg-surface border border-border animate-pulse" />
                    </div>
                </div>
            }
        >
            <ProfileWorkspace />
        </Suspense>
    );
}
