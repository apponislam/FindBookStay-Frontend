"use client";

import React from "react";
import { BadgeCheck, ShieldCheck, User } from "lucide-react";
import { UserRole } from "@/redux/features/auth/authSlice";
import { TAdminListedUser } from "@/redux/features/user/userApi";
import { useLocale } from "@/hooks/useLocale";

/**
 * Reusable role pill (`ADMIN` vs `USER`).
 */
export const UserRoleBadge = ({ role }: { role: UserRole }) => {
    const isAdmin = role === "ADMIN";
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-extrabold uppercase whitespace-nowrap select-none ${isAdmin ? "bg-primary/15 text-primary border-primary/30" : "bg-surface-secondary text-muted-foreground border-border"}`}>
            {isAdmin ? <ShieldCheck className="size-3" /> : <User className="size-3" />}
            <span>{role}</span>
        </span>
    );
};

/**
 * Reusable account lifecycle pill (`Active`, `Disabled`, `Deleted`).
 */
export const UserAccountStatusBadge = ({ isActive, isDeleted }: { isActive: boolean; isDeleted?: boolean }) => {
    const { isBn } = useLocale();

    if (isDeleted) {
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30 whitespace-nowrap select-none">{isBn ? "মুছে ফেলা" : "Deleted"}</span>;
    }

    return <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-bold whitespace-nowrap select-none ${isActive ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30" : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"}`}>{isActive ? (isBn ? "সক্রিয়" : "Active") : isBn ? "নিষ্ক্রিয়" : "Disabled"}</span>;
};

/**
 * Reusable email verification badge.
 */
export const UserEmailBadge = ({ verified }: { verified: boolean }) => {
    const { isBn } = useLocale();
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold whitespace-nowrap select-none ${verified ? "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30" : "bg-background text-muted-foreground border-border"}`}>
            <BadgeCheck className="size-3" />
            <span>{verified ? (isBn ? "ইমেইল ভেরিফায়েড" : "Email Verified") : isBn ? "ইমেইল অযাচাইকৃত" : "Email Unverified"}</span>
        </span>
    );
};

/**
 * Renders vertical publisher badges (`Home`, `Stay`, `Turf`, `Property`).
 */
export const UserPublisherChips = ({ user }: { user: Pick<TAdminListedUser, "hasHome" | "hasStay" | "hasTurf" | "hasProperty"> }) => {
    const flags = [
        { active: user.hasHome, label: "Home" },
        { active: user.hasStay, label: "Stay" },
        { active: user.hasTurf, label: "Turf" },
        { active: user.hasProperty, label: "Property" },
    ].filter((f) => f.active);

    if (flags.length === 0) {
        return <span className="text-[11px] text-muted-foreground italic">Standard User</span>;
    }

    return (
        <div className="flex flex-wrap gap-1">
            {flags.map((f) => (
                <span key={f.label} className="px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/25 text-[10px] font-bold">
                    {f.label}
                </span>
            ))}
        </div>
    );
};
