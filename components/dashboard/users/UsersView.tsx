"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, BadgeCheck, CheckCircle2, Download, Filter, Loader2, RefreshCw, Search, ShieldAlert, ShieldCheck, UserCheck, Users, UserX, X } from "lucide-react";
import { UserRole } from "@/redux/features/auth/authSlice";
import { currentToken, currentUser } from "@/redux/features/auth/authSlice";
import { buildUsersExportUrl, TAdminListedUser, useGetAllUsersQuery, useGetUserStatsQuery } from "@/redux/features/user/userApi";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";
import { useAppSelector } from "@/redux/hooks";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import { getUserErrorMessage } from "./userConfig";
import { UsersTable } from "./UsersTable";
import { UserEditModal } from "./UserEditModal";
import { UserStatusModal } from "./UserStatusModal";
import { UserPasswordModal } from "./UserPasswordModal";
import { UserDeleteModal } from "./UserDeleteModal";

type BoolFilter = "ALL" | "true" | "false";
type DeletedFilter = "false" | "true" | "all";

/**
 * Admin Dashboard All Users view wired directly to `/users/stats`,
 * `/users`, `/users/export`, session revocation, status, password reset, and edit endpoints.
 */
export const UsersView = () => {
    const { isBn } = useLocale();
    const user = useAppSelector(currentUser);
    const token = useAppSelector(currentToken);
    const isAdmin = user?.role === "ADMIN";

    // Filter & Pagination state -> passed directly to GET /users
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">("ALL");
    const [activeFilter, setActiveFilter] = useState<BoolFilter>("ALL");
    const [verifiedFilter, setVerifiedFilter] = useState<BoolFilter>("ALL");
    const [deletedFilter, setDeletedFilter] = useState<DeletedFilter>("false");

    const [hasHome, setHasHome] = useState(false);
    const [hasStay, setHasStay] = useState(false);
    const [hasTurf, setHasTurf] = useState(false);
    const [hasProperty, setHasProperty] = useState(false);

    const [sortBy, setSortBy] = useState<"createdAt" | "name" | "email" | "lastLogin">("createdAt");
    const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);

    // Modals & UI feedback
    const [editTarget, setEditTarget] = useState<TAdminListedUser | null>(null);
    const [statusTarget, setStatusTarget] = useState<TAdminListedUser | null>(null);
    const [passwordTarget, setPasswordTarget] = useState<TAdminListedUser | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TAdminListedUser | null>(null);
    const [isExporting, setIsExporting] = useState(false);
    const [toastMessage, setToastMessage] = useState("");
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm.trim());
            setPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const { data: statsRes, isLoading: isStatsLoading, refetch: refetchStats } = useGetUserStatsQuery(undefined, { skip: !isAdmin });

    const {
        data: usersRes,
        isLoading,
        isFetching,
        isError,
        error,
        refetch: refetchUsers,
    } = useGetAllUsersQuery(
        {
            page,
            limit,
            sortBy,
            sortOrder,
            isDeleted: deletedFilter,
            ...(debouncedSearch && { searchTerm: debouncedSearch }),
            ...(roleFilter !== "ALL" && { role: roleFilter }),
            ...(activeFilter !== "ALL" && { isActive: activeFilter === "true" }),
            ...(verifiedFilter !== "ALL" && { isEmailVerified: verifiedFilter === "true" }),
            ...(hasHome && { hasHome: true }),
            ...(hasStay && { hasStay: true }),
            ...(hasTurf && { hasTurf: true }),
            ...(hasProperty && { hasProperty: true }),
        },
        { skip: !isAdmin },
    );

    const stats = statsRes?.data;
    const users = usersRes?.data ?? [];
    const meta = usersRes?.meta;

    const roleOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "ALL", label: isBn ? "সব রোল" : "All Roles" },
            { value: "USER", label: isBn ? "ব্যবহারকারী (USER)" : "User (USER)" },
            { value: "ADMIN", label: isBn ? "অ্যাডমিন (ADMIN)" : "Admin (ADMIN)" },
        ],
        [isBn],
    );

    const statusOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "ALL", label: isBn ? "সব অ্যাকাউন্ট" : "All Statuses" },
            { value: "true", label: isBn ? "সক্রিয় (Active)" : "Active Only" },
            { value: "false", label: isBn ? "নিষ্ক্রিয় (Disabled)" : "Disabled Only" },
        ],
        [isBn],
    );

    const verifiedOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "ALL", label: isBn ? "সব ইমেইল অবস্থা" : "All Email Status" },
            { value: "true", label: isBn ? "ইমেইল ভেরিফায়েড" : "Email Verified" },
            { value: "false", label: isBn ? "ইমেইল অযাচাইকৃত" : "Email Unverified" },
        ],
        [isBn],
    );

    const deletedOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "false", label: isBn ? "সক্রিয় তালিকা" : "Active Records" },
            { value: "true", label: isBn ? "মুছে ফেলা" : "Deleted Only" },
            { value: "all", label: isBn ? "সব (ডিলিটেডসহ)" : "Include Deleted" },
        ],
        [isBn],
    );

    const sortOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "createdAt", label: isBn ? "যোগদান" : "Joined" },
            { value: "name", label: isBn ? "নাম" : "Name" },
            { value: "email", label: isBn ? "ইমেইল" : "Email" },
            { value: "lastLogin", label: isBn ? "শেষ লগইন" : "Last Login" },
        ],
        [isBn],
    );

    const activeFilterCount = [debouncedSearch, roleFilter !== "ALL" ? roleFilter : "", activeFilter !== "ALL" ? activeFilter : "", verifiedFilter !== "ALL" ? verifiedFilter : "", deletedFilter !== "false" ? deletedFilter : "", hasHome ? "1" : "", hasStay ? "1" : "", hasTurf ? "1" : "", hasProperty ? "1" : ""].filter(Boolean).length;

    const showToast = (msg: string) => {
        setActionError("");
        setToastMessage(msg);
        setTimeout(() => setToastMessage(""), 3500);
    };

    const handleResetFilters = () => {
        setSearchTerm("");
        setDebouncedSearch("");
        setRoleFilter("ALL");
        setActiveFilter("ALL");
        setVerifiedFilter("ALL");
        setDeletedFilter("false");
        setHasHome(false);
        setHasStay(false);
        setHasTurf(false);
        setHasProperty(false);
        setSortBy("createdAt");
        setSortOrder("desc");
        setPage(1);
    };

    const handleExportJson = async () => {
        setIsExporting(true);
        setActionError("");
        try {
            const url = buildUsersExportUrl({
                isDeleted: deletedFilter,
                ...(debouncedSearch && { searchTerm: debouncedSearch }),
                ...(roleFilter !== "ALL" && { role: roleFilter }),
                ...(activeFilter !== "ALL" && { isActive: activeFilter === "true" }),
                ...(verifiedFilter !== "ALL" && {
                    isEmailVerified: verifiedFilter === "true",
                }),
            });

            const res = await fetch(url, {
                method: "GET",
                credentials: "include",
                headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            });

            if (!res.ok) {
                throw new Error(`Export failed (${res.status})`);
            }

            const blob = await res.blob();
            const dlUrl = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = dlUrl;
            anchor.download = `users_export_${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            URL.revokeObjectURL(dlUrl);
            showToast(isBn ? "ইউজার ডেটা ডাউনলোড হয়েছে।" : "Users JSON exported successfully.");
        } catch (err) {
            setActionError(err instanceof Error ? err.message : "Failed to export users list.");
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="space-y-5">
            {/* Dark-Theme Friendly Header */}
            <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 text-xs font-bold">
                            <Users className="size-3.5" />
                            <span>{isBn ? "অ্যাকাউন্ট ও অ্যাক্সেস কন্ট্রোল" : "Accounts & Access Control"}</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">{isBn ? "সকল ব্যবহারকারী" : "All Users"}</h1>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{isBn ? "রোল পরিবর্তন, অ্যাকাউন্ট সক্রিয়/নিষ্ক্রিয়, ডিভাইস সেশন বাতিল এবং সম্পূর্ণ ইউজার তালিকা পরিচালনা করুন।" : "Manage all user accounts, role permissions, active device sessions, and JSON exports."}</p>
                    </div>

                    <button type="button" disabled={!isAdmin || isExporting} onClick={handleExportJson} className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs sm:text-sm font-extrabold shadow-sm transition-all cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed">
                        {isExporting ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                        <span>{isBn ? "JSON এক্সপোর্ট" : "Export JSON"}</span>
                    </button>
                </div>
            </div>

            {/* Real Backend User Stats (`GET /users/stats`) */}
            {isAdmin && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                    <button
                        type="button"
                        onClick={() => {
                            handleResetFilters();
                        }}
                        className="p-3.5 rounded-2xl bg-surface border border-border hover:border-primary/40 text-left transition-all cursor-pointer"
                    >
                        <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                            <span>{isBn ? "মোট ইউজার" : "Total Users"}</span>
                            <Users className="size-3.5 text-primary" />
                        </div>
                        <div className="text-xl font-extrabold text-foreground mt-1">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.totalUsers) : stats.totalUsers) : "—"}</div>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setActiveFilter(activeFilter === "true" ? "ALL" : "true");
                            setPage(1);
                        }}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${activeFilter === "true" ? "bg-emerald-500/15 border-emerald-500" : "bg-surface border-border hover:border-emerald-500/40"}`}
                    >
                        <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                            <span>{isBn ? "সক্রিয়" : "Active"}</span>
                            <UserCheck className="size-3.5 text-emerald-500" />
                        </div>
                        <div className="text-xl font-extrabold text-foreground mt-1">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.activeUsers) : stats.activeUsers) : "—"}</div>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setActiveFilter(activeFilter === "false" ? "ALL" : "false");
                            setPage(1);
                        }}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${activeFilter === "false" ? "bg-amber-500/15 border-amber-500" : "bg-surface border-border hover:border-amber-500/40"}`}
                    >
                        <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                            <span>{isBn ? "নিষ্ক্রিয়" : "Disabled"}</span>
                            <UserX className="size-3.5 text-amber-500" />
                        </div>
                        <div className="text-xl font-extrabold text-foreground mt-1">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.disabledUsers) : stats.disabledUsers) : "—"}</div>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setVerifiedFilter(verifiedFilter === "true" ? "ALL" : "true");
                            setPage(1);
                        }}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${verifiedFilter === "true" ? "bg-sky-500/15 border-sky-500" : "bg-surface border-border hover:border-sky-500/40"}`}
                    >
                        <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                            <span>{isBn ? "ইমেইল ভেরিফায়েড" : "Email Verified"}</span>
                            <BadgeCheck className="size-3.5 text-sky-500" />
                        </div>
                        <div className="text-xl font-extrabold text-foreground mt-1">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.verifiedUsers) : stats.verifiedUsers) : "—"}</div>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setRoleFilter(roleFilter === "ADMIN" ? "ALL" : "ADMIN");
                            setPage(1);
                        }}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${roleFilter === "ADMIN" ? "bg-primary/15 border-primary" : "bg-surface border-border hover:border-primary/40"}`}
                    >
                        <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                            <span>{isBn ? "অ্যাডমিন" : "Admins"}</span>
                            <ShieldCheck className="size-3.5 text-primary" />
                        </div>
                        <div className="text-xl font-extrabold text-foreground mt-1">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.adminCount) : stats.adminCount) : "—"}</div>
                    </button>

                    <div className="p-3.5 rounded-2xl bg-surface border border-border">
                        <div className="text-[11px] font-bold text-muted-foreground">{isBn ? "নতুন (৩০ দিন)" : "New (30d)"}</div>
                        <div className="text-xl font-extrabold text-foreground mt-1">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.newUsersLast30Days) : stats.newUsersLast30Days) : "—"}</div>
                    </div>
                </div>
            )}

            {/* Admin Auth Notice */}
            {!isAdmin && (
                <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-2.5">
                    <ShieldAlert className="size-4 shrink-0" />
                    <span>{isBn ? "ব্যবহারকারীর তালিকা দেখা এবং ম্যানেজ করার জন্য ADMIN অ্যাকাউন্ট লগইন থাকা প্রয়োজন।" : "Viewing and managing platform user accounts requires an active ADMIN session."}</span>
                </div>
            )}

            {/* Toast & Error */}
            {toastMessage && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{toastMessage}</span>
                </div>
            )}
            {actionError && (
                <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs sm:text-sm font-bold flex items-center justify-between gap-2">
                    <span>{actionError}</span>
                    <button type="button" onClick={() => setActionError("")} className="size-6 rounded-lg hover:bg-red-500/20 flex items-center justify-center cursor-pointer">
                        <X className="size-3.5" />
                    </button>
                </div>
            )}

            {/* Backend Filter Card with CustomSelect Dropdowns */}
            <div className="p-4 sm:p-5 rounded-3xl bg-surface border border-border space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/70">
                    <div className="flex items-center gap-2">
                        <Filter className="size-4 text-primary" />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-foreground">{isBn ? "সার্ভার ফিল্টার" : "Backend Filters"}</span>
                        {activeFilterCount > 0 && <span className="px-2 py-0.5 rounded-full bg-primary/15 text-primary text-[11px] font-bold">{activeFilterCount}</span>}
                    </div>

                    <div className="flex items-center gap-2">
                        {activeFilterCount > 0 && (
                            <button type="button" onClick={handleResetFilters} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-primary hover:bg-primary/10 transition-colors cursor-pointer">
                                <X className="size-3.5" />
                                <span>{isBn ? "সব মুছুন" : "Reset Filters"}</span>
                            </button>
                        )}
                        <button
                            type="button"
                            disabled={!isAdmin || isFetching}
                            onClick={() => {
                                void refetchUsers();
                                void refetchStats();
                            }}
                            className="h-8 px-3 rounded-xl border border-border bg-background hover:bg-surface-secondary inline-flex items-center gap-1.5 text-xs font-bold text-foreground transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
                            <span>{isBn ? "রিফ্রেশ" : "Refresh"}</span>
                        </button>
                    </div>
                </div>

                {/* Row 1: Search + Role + Status + Verification + Deleted */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <div className="lg:col-span-1 space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "সার্চ" : "Search"}</label>
                        <div className="relative">
                            <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={isBn ? "নাম, ইমেইল, ফোন..." : "Name, email, phone..."} className="w-full h-10 pl-9 pr-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground" />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "রোল" : "Role"}</label>
                        <CustomSelect
                            ariaLabel="Filter by role"
                            value={roleFilter}
                            onChange={(val) => {
                                setRoleFilter(val as UserRole | "ALL");
                                setPage(1);
                            }}
                            options={roleOptions}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "অ্যাকাউন্ট অবস্থা" : "Status"}</label>
                        <CustomSelect
                            ariaLabel="Filter by account status"
                            value={activeFilter}
                            onChange={(val) => {
                                setActiveFilter(val as BoolFilter);
                                setPage(1);
                            }}
                            options={statusOptions}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "ইমেইল ভেরিফিকেশন" : "Email Verification"}</label>
                        <CustomSelect
                            ariaLabel="Filter by email verification"
                            value={verifiedFilter}
                            onChange={(val) => {
                                setVerifiedFilter(val as BoolFilter);
                                setPage(1);
                            }}
                            options={verifiedOptions}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "ডিলিটেড রেকর্ড" : "Record State"}</label>
                        <CustomSelect
                            ariaLabel="Filter deleted users"
                            value={deletedFilter}
                            onChange={(val) => {
                                setDeletedFilter(val as DeletedFilter);
                                setPage(1);
                            }}
                            options={deletedOptions}
                            align="right"
                        />
                    </div>
                </div>

                {/* Row 2: Publisher Flag Chips + Sort Controls */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-border/70">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold text-muted-foreground mr-1">{isBn ? "পাবলিশার ধরন:" : "Publishers:"}</span>
                        {[
                            { label: "Home Owners", state: hasHome, toggle: () => setHasHome((v) => !v) },
                            { label: "Stay Hosts", state: hasStay, toggle: () => setHasStay((v) => !v) },
                            { label: "Turf Managers", state: hasTurf, toggle: () => setHasTurf((v) => !v) },
                            { label: "Property Dealers", state: hasProperty, toggle: () => setHasProperty((v) => !v) },
                        ].map((chip) => (
                            <button
                                key={chip.label}
                                type="button"
                                onClick={() => {
                                    chip.toggle();
                                    setPage(1);
                                }}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${chip.state ? "bg-primary text-primary-foreground border-primary shadow-2xs" : "bg-background border-border text-muted-foreground hover:text-foreground hover:bg-surface-secondary"}`}
                            >
                                {chip.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-muted-foreground">{isBn ? "সর্টিং:" : "Sort:"}</span>
                        <CustomSelect
                            ariaLabel="Sort users by"
                            value={sortBy}
                            onChange={(val) => {
                                setSortBy(val as "createdAt" | "name" | "email" | "lastLogin");
                                setPage(1);
                            }}
                            options={sortOptions}
                            className="w-32"
                            buttonClassName="h-9"
                            align="right"
                        />
                        <button
                            type="button"
                            onClick={() => {
                                setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
                                setPage(1);
                            }}
                            className="h-9 px-2.5 rounded-xl border border-border bg-background hover:bg-surface-secondary inline-flex items-center gap-1 text-xs font-bold text-foreground transition-colors cursor-pointer"
                        >
                            <ArrowUpDown className="size-3.5 text-primary" />
                            <span>{sortOrder === "desc" ? "DESC" : "ASC"}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Directory Table */}
            <UsersTable
                users={users}
                meta={meta}
                limit={limit}
                isLoading={isAdmin && (isLoading || isFetching)}
                isError={isAdmin && isError}
                errorMessage={getUserErrorMessage(error, isBn ? "সার্ভার থেকে ইউজার তালিকা আনা যায়নি।" : "Could not load users from backend.")}
                onRetry={() => void refetchUsers()}
                onPageChange={(nextPage) => setPage(Math.max(1, nextPage))}
                onLimitChange={(nextLimit) => {
                    setLimit(nextLimit);
                    setPage(1);
                }}
                onEdit={setEditTarget}
                onToggleStatus={setStatusTarget}
                onResetPassword={setPasswordTarget}
                onDelete={setDeleteTarget}
            />

            {/* Edit Modal */}
            <UserEditModal user={editTarget} onClose={() => setEditTarget(null)} onSuccess={showToast} />

            {/* Status Enable / Disable Modal */}
            <UserStatusModal user={statusTarget} onClose={() => setStatusTarget(null)} onSuccess={showToast} />

            {/* Admin Password Reset Modal */}
            <UserPasswordModal user={passwordTarget} onClose={() => setPasswordTarget(null)} onSuccess={showToast} />

            {/* Delete Modal */}
            <UserDeleteModal user={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={showToast} />
        </div>
    );
};

export default UsersView;
