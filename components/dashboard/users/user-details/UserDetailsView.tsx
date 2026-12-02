"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    AlertCircle,
    ArrowLeft,
    Building2,
    Calendar,
    CheckCircle2,
    Edit3,
    Globe,
    KeyRound,
    Mail,
    MapPin,
    Phone,
    Power,
    RefreshCw,
    ShieldAlert,
    Trash2,
    User,
} from "lucide-react";
import { TAddress } from "@/redux/features/auth/authSlice";
import { useGetUserByIdQuery } from "@/redux/features/user/userApi";
import { useLocale } from "@/hooks/useLocale";
import { Skeleton } from "@/components/ui/skeleton";
import {
    extractAdminUserRef,
    formatUserDate,
    getUserErrorMessage,
    resolveUserAvatarUrl,
} from "../userConfig";
import {
    UserAccountStatusBadge,
    UserEmailBadge,
    UserPublisherChips,
    UserRoleBadge,
} from "../UserStatusBadge";
import { UserEditModal } from "../UserEditModal";
import { UserStatusModal } from "../UserStatusModal";
import { UserPasswordModal } from "../UserPasswordModal";
import { UserDeleteModal } from "../UserDeleteModal";
import { UserSessionsCard } from "./UserSessionsCard";

interface UserDetailsViewProps {
    userId: string;
}

function formatAddressBlock(addr?: TAddress): string | null {
    if (!addr) return null;
    const parts = [addr.street, addr.city, addr.state, addr.zipCode, addr.country].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : null;
}

/**
 * Full-page Admin User Profile, Controls, Addresses & Device Sessions view (`GET /users/:id`).
 */
export const UserDetailsView = ({ userId }: UserDetailsViewProps) => {
    const router = useRouter();
    const { isBn } = useLocale();

    const [editOpen, setEditOpen] = useState(false);
    const [statusOpen, setStatusOpen] = useState(false);
    const [passwordOpen, setPasswordOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

    const {
        data: userRes,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetUserByIdQuery(userId);

    const profile = userRes?.data;

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(""), 3500);
    };

    if (isLoading) {
        return (
            <div className="space-y-5">
                <Skeleton className="h-28 w-full rounded-3xl" />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    <Skeleton className="h-64 rounded-3xl lg:col-span-2" />
                    <Skeleton className="h-64 rounded-3xl" />
                </div>
                <Skeleton className="h-48 w-full rounded-3xl" />
            </div>
        );
    }

    if (isError || !profile) {
        return (
            <div className="rounded-3xl bg-surface border border-red-500/30 p-10 text-center space-y-4">
                <div className="size-12 rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
                    <AlertCircle className="size-6" />
                </div>
                <div className="space-y-1">
                    <h2 className="text-base font-extrabold text-foreground">
                        {isBn ? "ইউজারের তথ্য পাওয়া যায়নি" : "User Account Not Found"}
                    </h2>
                    <p className="text-xs text-red-700 dark:text-red-300 font-semibold">
                        {getUserErrorMessage(
                            error,
                            isBn
                                ? "ব্যবহারকারীর প্রোফাইল লোড করা যায়নি।"
                                : "Could not load user details from backend."
                        )}
                    </p>
                </div>
                <div className="flex items-center justify-center gap-3">
                    <Link
                        href="/dashboard/users"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-background hover:bg-surface-secondary text-xs font-bold text-foreground transition-colors"
                    >
                        <ArrowLeft className="size-3.5" />
                        <span>{isBn ? "সব ইউজার" : "Back to Users"}</span>
                    </Link>
                    <button
                        type="button"
                        onClick={() => void refetch()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
                    >
                        <RefreshCw className="size-3.5" />
                        <span>{isBn ? "আবার চেষ্টা করুন" : "Retry"}</span>
                    </button>
                </div>
            </div>
        );
    }

    const avatarUrl = resolveUserAvatarUrl(profile.profileImage);
    const initials = (profile.name || "U").trim().charAt(0).toUpperCase();
    const disabledByRef = extractAdminUserRef(profile.disabledBy);
    const referredByRef = extractAdminUserRef(profile.referredBy);
    const presentAddressText = formatAddressBlock(profile.presentAddress);
    const permanentAddressText = formatAddressBlock(profile.permanentAddress);

    return (
        <div className="space-y-5">
            {/* Header & Admin Controls Card */}
            <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border shadow-xs space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-4 min-w-0">
                        <div className="relative size-16 sm:size-20 rounded-3xl bg-primary/15 text-primary border border-primary/25 font-black text-2xl flex items-center justify-center overflow-hidden shrink-0">
                            {avatarUrl ? (
                                <Image
                                    src={avatarUrl}
                                    alt={profile.name}
                                    fill
                                    unoptimized
                                    className="object-cover"
                                />
                            ) : (
                                <span>{initials}</span>
                            )}
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <Link
                                    href="/dashboard/users"
                                    className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
                                >
                                    <ArrowLeft className="size-3.5" />
                                    <span>{isBn ? "সকল ইউজার" : "All Users"}</span>
                                </Link>
                                <span className="text-muted-foreground">/</span>
                                <UserRoleBadge role={profile.role} />
                                <UserAccountStatusBadge
                                    isActive={profile.isActive}
                                    isDeleted={profile.isDeleted}
                                />
                                <UserEmailBadge verified={profile.isEmailVerified} />
                            </div>

                            <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight truncate">
                                {profile.name}
                            </h1>

                            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                <span className="inline-flex items-center gap-1">
                                    <Mail className="size-3.5 text-primary" />
                                    {profile.email}
                                </span>
                                {profile.phone && (
                                    <span className="inline-flex items-center gap-1">
                                        <Phone className="size-3.5 text-primary" />
                                        {profile.phone}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Direct Admin Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => setEditOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold transition-colors cursor-pointer"
                        >
                            <Edit3 className="size-3.5" />
                            <span>{isBn ? "সম্পাদনা" : "Edit User"}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setStatusOpen(true)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                                profile.isActive
                                    ? "bg-amber-500/15 hover:bg-amber-600 text-amber-700 dark:text-amber-300 hover:text-white border-amber-500/30"
                                    : "bg-emerald-500/15 hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-white border-emerald-500/30"
                            }`}
                        >
                            <Power className="size-3.5" />
                            <span>{profile.isActive ? "Disable" : "Enable"}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setPasswordOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-background hover:bg-surface-secondary text-xs font-bold text-foreground transition-colors cursor-pointer"
                        >
                            <KeyRound className="size-3.5 text-primary" />
                            <span>{isBn ? "পাসওয়ার্ড" : "Password"}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setDeleteOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-600 text-red-700 dark:text-red-300 hover:text-white border border-red-500/30 text-xs font-bold transition-colors cursor-pointer"
                        >
                            <Trash2 className="size-3.5" />
                            <span>{isBn ? "মুছুন" : "Delete"}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => void refetch()}
                            disabled={isFetching}
                            className="size-9 rounded-xl border border-border bg-background hover:bg-surface-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                            title="Refresh"
                        >
                            <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Toast & Suspension Alert */}
            {toastMessage && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{toastMessage}</span>
                </div>
            )}

            {profile.disabledReason && !profile.isActive && (
                <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2.5">
                    <ShieldAlert className="size-4 shrink-0 mt-0.5" />
                    <div>
                        <div className="font-extrabold">Account Disabled Reason:</div>
                        <p className="mt-0.5 font-medium">{profile.disabledReason}</p>
                        {disabledByRef && (
                            <div className="text-[11px] opacity-80 mt-1">
                                Action by {disabledByRef.name} ({disabledByRef.email}) on{" "}
                                {formatUserDate(profile.disabledAt, isBn)}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Main Info Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Account Metadata */}
                <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border space-y-4 lg:col-span-2 shadow-xs">
                    <div className="flex items-center gap-2 pb-2 border-b border-border/70">
                        <User className="size-4 text-primary" />
                        <h2 className="text-sm font-extrabold text-foreground">
                            {isBn ? "অ্যাকাউন্ট প্রোফাইল ও ঠিকানা" : "Profile Details & Addresses"}
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="p-3.5 rounded-2xl bg-background border border-border space-y-2">
                            <div className="flex justify-between gap-2">
                                <span className="text-muted-foreground font-semibold">User ID:</span>
                                <span className="font-mono font-bold text-foreground truncate">
                                    {profile._id}
                                </span>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="text-muted-foreground font-semibold inline-flex items-center gap-1">
                                    <Globe className="size-3" /> Language:
                                </span>
                                <span className="font-bold text-foreground uppercase">
                                    {profile.language || "en"}
                                </span>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="text-muted-foreground font-semibold">
                                    Referral Code:
                                </span>
                                <span className="font-mono font-extrabold text-primary">
                                    {profile.referralCode || "—"}
                                </span>
                            </div>
                            {referredByRef && (
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground font-semibold">
                                        Referred By:
                                    </span>
                                    <span className="font-bold text-foreground">
                                        {referredByRef.name} ({referredByRef.referralCode})
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="p-3.5 rounded-2xl bg-background border border-border space-y-2">
                            <div className="flex justify-between gap-2">
                                <span className="text-muted-foreground font-semibold inline-flex items-center gap-1">
                                    <Calendar className="size-3" /> Joined:
                                </span>
                                <span className="font-bold text-foreground">
                                    {formatUserDate(profile.createdAt, isBn)}
                                </span>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="text-muted-foreground font-semibold">
                                    Last Login:
                                </span>
                                <span className="font-bold text-foreground">
                                    {formatUserDate(profile.lastLogin, isBn)}
                                </span>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="text-muted-foreground font-semibold">
                                    Last Login IP:
                                </span>
                                <span className="font-mono font-bold text-foreground">
                                    {profile.lastLoginIp || "—"}
                                </span>
                            </div>
                            <div className="flex justify-between gap-2">
                                <span className="text-muted-foreground font-semibold">Updated:</span>
                                <span className="font-bold text-foreground">
                                    {formatUserDate(profile.updatedAt, isBn)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Addresses */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div className="p-3.5 rounded-2xl bg-background border border-border space-y-1">
                            <div className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
                                <MapPin className="size-3 text-primary" /> Present Address
                            </div>
                            <div className="text-xs font-semibold text-foreground">
                                {presentAddressText || (isBn ? "দেওয়া হয়নি" : "Not provided")}
                            </div>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-background border border-border space-y-1">
                            <div className="text-[11px] font-bold text-muted-foreground flex items-center gap-1">
                                <MapPin className="size-3 text-primary" /> Permanent Address
                            </div>
                            <div className="text-xs font-semibold text-foreground">
                                {permanentAddressText || (isBn ? "দেওয়া হয়নি" : "Not provided")}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Listings & Vertical Activity */}
                <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border space-y-4 shadow-xs">
                    <div className="flex items-center gap-2 pb-2 border-b border-border/70">
                        <Building2 className="size-4 text-primary" />
                        <h2 className="text-sm font-extrabold text-foreground">
                            {isBn ? "প্ল্যাটফর্ম লিস্টিং" : "Listings & Host Activity"}
                        </h2>
                    </div>

                    <div className="p-4 rounded-2xl bg-background border border-border text-center">
                        <div className="text-3xl font-black text-primary">
                            {profile.listingsCount ?? 0}
                        </div>
                        <div className="text-xs font-bold text-muted-foreground mt-0.5">
                            {isBn ? "মোট সক্রিয় লিস্টিং" : "Total Active Listings Across Verticals"}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                            {isBn ? "পাবলিশার স্ট্যাটাস" : "Publisher Verticals"}
                        </div>
                        <UserPublisherChips user={profile} />
                    </div>
                </div>
            </div>

            {/* Active Device Sessions Section */}
            <UserSessionsCard userId={profile._id} onSessionChanged={showToast} />

            {/* Action Modals */}
            <UserEditModal
                user={editOpen ? profile : null}
                onClose={() => setEditOpen(false)}
                onSuccess={showToast}
            />
            <UserStatusModal
                user={statusOpen ? profile : null}
                onClose={() => setStatusOpen(false)}
                onSuccess={showToast}
            />
            <UserPasswordModal
                user={passwordOpen ? profile : null}
                onClose={() => setPasswordOpen(false)}
                onSuccess={showToast}
            />
            <UserDeleteModal
                user={deleteOpen ? profile : null}
                onClose={() => setDeleteOpen(false)}
                onDeleted={() => {
                    router.push("/dashboard/users");
                }}
            />
        </div>
    );
};

export default UserDetailsView;

