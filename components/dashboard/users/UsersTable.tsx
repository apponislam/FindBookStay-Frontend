"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, ChevronLeft, ChevronRight, Edit3, Eye, KeyRound, Power, RefreshCw, Trash2, Users } from "lucide-react";
import { TAdminListedUser, TUserMeta } from "@/redux/features/user/userApi";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomSelect } from "@/components/ui/custom-select";
import { formatUserDate, resolveUserAvatarUrl } from "./userConfig";
import { UserAccountStatusBadge, UserEmailBadge, UserPublisherChips, UserRoleBadge } from "./UserStatusBadge";

interface UsersTableProps {
    users: TAdminListedUser[];
    meta?: TUserMeta;
    limit: number;
    isLoading?: boolean;
    isError?: boolean;
    errorMessage?: string;
    onRetry?: () => void;
    onPageChange: (nextPage: number) => void;
    onLimitChange: (nextLimit: number) => void;
    onEdit: (user: TAdminListedUser) => void;
    onToggleStatus: (user: TAdminListedUser) => void;
    onResetPassword: (user: TAdminListedUser) => void;
    onDelete: (user: TAdminListedUser) => void;
}

/**
 * Reusable server-paginated Admin Users directory table (`GET /users`).
 */
export const UsersTable = ({ users, meta, limit, isLoading = false, isError = false, errorMessage, onRetry, onPageChange, onLimitChange, onEdit, onToggleStatus, onResetPassword, onDelete }: UsersTableProps) => {
    const { isBn } = useLocale();

    if (isLoading) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-2xl" />
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="rounded-3xl bg-surface border border-red-500/30 p-8 text-center space-y-3">
                <div className="size-11 rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
                    <AlertCircle className="size-5" />
                </div>
                <p className="text-xs sm:text-sm font-bold text-red-700 dark:text-red-300">{errorMessage || (isBn ? "ব্যবহারকারীর তালিকা লোড করা যায়নি।" : "Failed to load users.")}</p>
                {onRetry && (
                    <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-secondary hover:bg-border text-xs font-bold text-foreground transition-colors cursor-pointer">
                        <RefreshCw className="size-3.5" />
                        <span>{isBn ? "আবার চেষ্টা করুন" : "Retry"}</span>
                    </button>
                )}
            </div>
        );
    }

    if (users.length === 0) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-10 text-center space-y-2">
                <div className="size-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
                    <Users className="size-6" />
                </div>
                <h3 className="text-sm font-extrabold text-foreground">{isBn ? "কোনো ব্যবহারকারী পাওয়া যায়নি" : "No Users Found"}</h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">{isBn ? "আপনার বর্তমান সার্চ বা ফিল্টারের সাথে কোনো অ্যাকাউন্ট মেলেনি।" : "No user accounts match your current search or filters."}</p>
            </div>
        );
    }

    const currentPage = meta?.page ?? 1;
    const totalPages = Math.max(1, meta?.totalPages ?? 1);
    const totalRecords = meta?.total ?? users.length;

    return (
        <div className="rounded-3xl bg-surface border border-border shadow-xs">
            {/* Table Meta Strip */}
            <div className="px-4 sm:px-5 py-3 border-b border-border bg-surface-secondary/50 rounded-t-3xl flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                    <Users className="size-3.5 text-primary" />
                    <span>{isBn ? "সকল ব্যবহারকারী" : "All Users"}</span>
                </span>

                <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-muted-foreground">{isBn ? "প্রতি পেজ:" : "Rows:"}</span>
                    <CustomSelect
                        ariaLabel="Rows per page"
                        compact
                        align="right"
                        value={String(limit)}
                        onChange={(val) => onLimitChange(Number(val) || 10)}
                        options={[10, 20, 50, 100].map((size) => ({
                            value: String(size),
                            label: String(size),
                        }))}
                        className="w-16"
                    />
                    <span className="px-2.5 py-0.5 rounded-full bg-background border border-border text-[11px] font-bold text-foreground">{isBn ? `মোট ${toBengaliDigits(totalRecords)} জন` : `${totalRecords} total`}</span>
                </div>
            </div>

            {/* Table Body */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border bg-surface-secondary/35 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                            <th className="py-3.5 px-4 sm:px-5">{isBn ? "নাম ও যোগাযোগ" : "User & Contact"}</th>
                            <th className="py-3.5 px-4">{isBn ? "রোল ও স্ট্যাটাস" : "Role & Status"}</th>
                            <th className="py-3.5 px-4 hidden md:table-cell">{isBn ? "পাবলিশার" : "Publishers"}</th>
                            <th className="py-3.5 px-4 hidden lg:table-cell">{isBn ? "সর্বশেষ লগইন" : "Last Login"}</th>
                            <th className="py-3.5 px-4 sm:px-5 text-right">{isBn ? "অ্যাকশন" : "Actions"}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-xs sm:text-sm">
                        {users.map((u) => {
                            const avatarUrl = resolveUserAvatarUrl(u.profileImage);
                            const initials = (u.name || "U").trim().charAt(0).toUpperCase();
                            const detailsHref = `/dashboard/users/${encodeURIComponent(u._id)}`;

                            return (
                                <tr key={u._id} className="hover:bg-surface-secondary/60 transition-colors">
                                    {/* Avatar + Name + Email */}
                                    <td className="py-3.5 px-4 sm:px-5">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <Link href={detailsHref} className="relative size-10 rounded-full bg-primary/15 text-primary border border-primary/25 font-extrabold text-sm flex items-center justify-center overflow-hidden shrink-0">
                                                {avatarUrl ? <Image src={avatarUrl} alt={u.name} fill unoptimized className="object-cover" /> : <span>{initials}</span>}
                                            </Link>

                                            <div className="min-w-0 max-w-56">
                                                <Link href={detailsHref} className="font-bold text-foreground hover:text-primary transition-colors truncate block max-w-full">
                                                    {u.name}
                                                </Link>
                                                <div className="text-xs text-muted-foreground truncate">{u.email}</div>
                                                {u.phone && <div className="text-[11px] text-muted-foreground truncate">{u.phone}</div>}
                                            </div>
                                        </div>
                                    </td>

                                    {/* Role & Status */}
                                    <td className="py-3.5 px-4">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <UserRoleBadge role={u.role} />
                                            <UserAccountStatusBadge isActive={u.isActive} isDeleted={u.isDeleted} />
                                            <UserEmailBadge verified={u.isEmailVerified} />
                                        </div>
                                    </td>

                                    {/* Publisher Flags */}
                                    <td className="py-3.5 px-4 hidden md:table-cell">
                                        <UserPublisherChips user={u} />
                                    </td>

                                    {/* Last Login */}
                                    <td className="py-3.5 px-4 hidden lg:table-cell text-xs">
                                        <div className="font-semibold text-foreground">{formatUserDate(u.lastLogin, isBn)}</div>
                                        {u.referralCode && <div className="text-[11px] font-mono text-muted-foreground mt-0.5">Ref: {u.referralCode}</div>}
                                    </td>

                                    {/* Row Actions */}
                                    <td className="py-3.5 px-4 sm:px-5">
                                        <div className="flex items-center justify-end gap-1">
                                            <Link href={detailsHref} className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-background flex items-center justify-center text-muted-foreground hover:text-primary transition-colors" title={isBn ? "বিস্তারিত দেখুন" : "View Details"}>
                                                <Eye className="size-3.5" />
                                            </Link>

                                            <button type="button" onClick={() => onEdit(u)} className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-background flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer" title={isBn ? "সম্পাদনা" : "Edit User"}>
                                                <Edit3 className="size-3.5" />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => onToggleStatus(u)}
                                                className={`size-8 rounded-xl border border-transparent flex items-center justify-center transition-colors cursor-pointer ${
                                                    u.isActive ? "text-muted-foreground hover:text-amber-600 dark:hover:text-amber-400 hover:border-amber-500/30 hover:bg-amber-500/15" : "text-emerald-600 dark:text-emerald-400 hover:border-emerald-500/30 hover:bg-emerald-500/15"
                                                }`}
                                                title={u.isActive ? "Disable Account" : "Enable Account"}
                                            >
                                                <Power className="size-3.5" />
                                            </button>

                                            <button type="button" onClick={() => onResetPassword(u)} className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-background flex items-center justify-center text-muted-foreground hover:text-primary transition-colors cursor-pointer" title={isBn ? "পাসওয়ার্ড পরিবর্তন" : "Reset Password"}>
                                                <KeyRound className="size-3.5" />
                                            </button>

                                            <button type="button" onClick={() => onDelete(u)} className="size-8 rounded-xl border border-transparent hover:border-red-500/30 hover:bg-red-500/15 flex items-center justify-center text-muted-foreground hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer" title={isBn ? "মুছে ফেলুন" : "Delete User"}>
                                                <Trash2 className="size-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-4 sm:px-5 py-3 border-t border-border bg-surface-secondary/40 rounded-b-3xl flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">{isBn ? `পৃষ্ঠা ${toBengaliDigits(currentPage)} / ${toBengaliDigits(totalPages)}` : `Page ${currentPage} of ${totalPages}`}</span>

                <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => onPageChange(currentPage - 1)} disabled={!meta?.hasPrev && currentPage <= 1} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-surface-secondary text-xs font-bold text-foreground transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                        <ChevronLeft className="size-3.5" />
                        <span>{isBn ? "পূর্ববর্তী" : "Prev"}</span>
                    </button>
                    <button type="button" onClick={() => onPageChange(currentPage + 1)} disabled={!meta?.hasNext} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-surface-secondary text-xs font-bold text-foreground transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                        <span>{isBn ? "পরবর্তী" : "Next"}</span>
                        <ChevronRight className="size-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UsersTable;
