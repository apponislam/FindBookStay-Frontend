"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Edit3, KeyRound, Laptop, LayoutGrid, Lock } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import { useGetMeQuery, useGetMySessionsQuery } from "@/redux/features/auth/authApi";
import {
    currentToken,
    currentUser,
    setRedirectPath,
    updateUserState,
} from "@/redux/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { ProfileDetailsBento } from "./ProfileDetailsBento";
import { ProfileHeroBanner } from "./ProfileHeroBanner";
import { ProfileSecurityCard } from "./ProfileSecurityCard";
import { ProfileSessionsCard } from "./ProfileSessionsCard";

type ProfileTab = "overview" | "edit" | "security" | "devices";

function normalizeTab(value: string | null): ProfileTab {
    if (value === "edit" || value === "security" || value === "devices") {
        return value;
    }
    return "overview";
}

export const ProfileWorkspace: React.FC = () => {
    const { locale, isBn } = useLocale();
    const searchParams = useSearchParams();
    const dispatch = useAppDispatch();

    const user = useAppSelector(currentUser);
    const token = useAppSelector(currentToken);

    const urlTab = normalizeTab(searchParams.get("tab"));
    const [manualTab, setManualTab] = useState<{
        sourceUrlTab: ProfileTab;
        tab: ProfileTab;
    } | null>(null);
    const [isEditingInline, setIsEditingInline] = useState(false);

    const activeTab =
        manualTab && manualTab.sourceUrlTab === urlTab ? manualTab.tab : urlTab;

    const selectTab = (next: ProfileTab) => {
        setManualTab({ sourceUrlTab: urlTab, tab: next });
        setIsEditingInline(next === "edit");
    };

    const { data: meData } = useGetMeQuery(undefined, { skip: !token });
    const { data: sessionsRes } = useGetMySessionsQuery(undefined, {
        skip: !token,
    });

    useEffect(() => {
        if (meData?.data) {
            dispatch(updateUserState(meData.data));
        }
    }, [meData, dispatch]);

    const profileUser = meData?.data ?? user;
    const sessionsCount = sessionsRes?.data?.length ?? 0;

    if (!token || !profileUser) {
        return (
            <div className="container mx-auto px-4 py-12 max-w-lg">
                <div className="p-6 sm:p-8 rounded-3xl bg-surface border border-border text-center space-y-4 shadow-xs">
                    <div className="mx-auto size-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center">
                        <Lock className="size-7" />
                    </div>
                    <h1 className="text-xl font-extrabold text-foreground">
                        {isBn ? "আপনার প্রোফাইল" : "Your FindBookStay Profile"}
                    </h1>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {isBn
                            ? "ব্যক্তিগত তথ্য, পাসওয়ার্ড পরিবর্তন ও সক্রিয় ডিভাইস দেখতে অনুগ্রহ করে সাইন ইন করুন।"
                            : "Sign in to view your account details, update profile & addresses, change password, and manage active devices."}
                    </p>
                    <Link
                        href={`/${locale}/auth/login?redirect=${encodeURIComponent(
                            `/${locale}/profile`
                        )}`}
                        onClick={() => dispatch(setRedirectPath(`/${locale}/profile`))}
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-bold transition-colors"
                    >
                        {isBn ? "সাইন ইন করুন" : "Sign In"}
                    </Link>
                </div>
            </div>
        );
    }

    const tabs: {
        id: ProfileTab;
        label: string;
        icon: React.ComponentType<{ className?: string }>;
        badge?: number;
    }[] = [
        {
            id: "overview",
            label: isBn ? "সব তথ্য (Bento)" : "Overview",
            icon: LayoutGrid,
        },
        {
            id: "edit",
            label: isBn ? "প্রোফাইল এডিট" : "Edit Profile",
            icon: Edit3,
        },
        {
            id: "security",
            label: isBn ? "পাসওয়ার্ড ও নিরাপত্তা" : "Security",
            icon: KeyRound,
        },
        {
            id: "devices",
            label: isBn ? "সক্রিয় ডিভাইস" : "Active Devices",
            icon: Laptop,
            badge: sessionsCount,
        },
    ];

    return (
        <main className="flex-1 w-full bg-background py-5 sm:py-6">
            <div className="container mx-auto px-3 sm:px-4 space-y-5">
                {/* 1. Architectural Identity Hero & Readiness Score */}
                <ProfileHeroBanner
                    user={profileUser}
                    sessionsCount={sessionsCount}
                    onEditClick={() => selectTab("edit")}
                />

                {/* 2. Sleek Segmented View Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-surface border border-border shadow-2xs">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => selectTab(tab.id)}
                                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                        isActive
                                            ? "bg-primary text-white shadow-xs"
                                            : "text-muted-foreground hover:text-foreground hover:bg-surface-secondary"
                                    }`}
                                >
                                    <Icon className="size-3.5" />
                                    <span>{tab.label}</span>
                                    {typeof tab.badge === "number" && (
                                        <span
                                            className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold leading-none ${
                                                isActive
                                                    ? "bg-white/20 text-white"
                                                    : "bg-surface-secondary text-foreground"
                                            }`}
                                        >
                                            {tab.badge}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* 3. Asymmetrical Bento Workspace */}
                {activeTab === "overview" && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <div className="lg:col-span-7">
                            <ProfileDetailsBento
                                key={`${profileUser._id}-${profileUser.updatedAt}-overview`}
                                user={profileUser}
                                isEditing={isEditingInline}
                                onEditingChange={setIsEditingInline}
                            />
                        </div>

                        <div className="lg:col-span-5">
                            <ProfileSecurityCard currentEmail={profileUser.email} />
                        </div>

                        <div className="lg:col-span-12">
                            <ProfileSessionsCard />
                        </div>
                    </div>
                )}

                {activeTab === "edit" && (
                    <ProfileDetailsBento
                        key={`${profileUser._id}-${profileUser.updatedAt}-edit`}
                        user={profileUser}
                        isEditing={true}
                        onEditingChange={(next) => {
                            setIsEditingInline(next);
                            if (!next) selectTab("overview");
                        }}
                    />
                )}

                {activeTab === "security" && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                        <div className="lg:col-span-5">
                            <ProfileSecurityCard currentEmail={profileUser.email} />
                        </div>
                        <div className="lg:col-span-7">
                            <ProfileSessionsCard />
                        </div>
                    </div>
                )}

                {activeTab === "devices" && <ProfileSessionsCard />}
            </div>
        </main>
    );
};

export default ProfileWorkspace;
