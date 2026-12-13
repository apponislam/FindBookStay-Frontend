"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, BadgeCheck, CheckCircle2, Download, RefreshCw, Search, ShieldAlert, ShieldCheck, UserCheck, Users, UserX, X } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { currentUser, UserRole } from "@/redux/features/auth/authSlice";
import {
    TAdminListedUser,
    useGetAllUsersQuery,
    useGetUserStatsQuery,
} from "@/redux/features/user/userApi";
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
import { UserExportModal } from "./UserExportModal";

type BoolFilter = "ALL" | "true" | "false";
type DeletedFilter = "false" | "true" | "all";

/**
 * Admin Dashboard All Users view wired directly to `/users/stats`,
 * `/users`, `/users/export`, session revocation, status, password reset, and edit endpoints.
 */
export const UsersView = () => {
    const { isBn } = useLocale();
    const user = useAppSelector(currentUser);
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
    const [exportOpen, setExportOpen] = useState(false);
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

    return (
        <div className="space-y-3">
            <DashboardPageHeader
                icon={<Users className="size-4" />}
                title={isBn ? "সকল ব্যবহারকারী" : "All Users"}
                subtitle={
                    isBn
                        ? "রোল, সক্রিয়তা, ডিভাইস সেশন ও এক্সপোর্ট পরিচালনা করুন।"
                        : "Manage accounts, roles, active sessions & data exports."
                }
                action={
                    <button
                        type="button"
                        disabled={!isAdmin}
                        onClick={() => setExportOpen(true)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-extrabold shadow-xs transition-all cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Download className="size-3.5" />
                        <span>{isBn ? "এক্সপোর্ট" : "Export"}</span>
                    </button>
                }
            />

            {/* Compact Backend User Stats (`GET /users/stats`) */}
            {isAdmin && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    <button
                        type="button"
                        onClick={() => handleResetFilters()}
                        className="px-3 py-2 rounded-xl bg-surface border border-border hover:border-primary/40 text-left transition-all cursor-pointer"
                    >
                        <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                            <span>{isBn ? "মোট ইউজার" : "Total"}</span>
                            <Users className="size-3.5 text-primary" />
                        </div>
                        <div className="text-lg font-extrabold text-foreground leading-tight mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.totalUsers) : stats.totalUsers) : "—"}</div>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setActiveFilter(activeFilter === "true" ? "ALL" : "true");
                            setPage(1);
                        }}
                        className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${activeFilter === "true" ? "bg-emerald-500/15 border-emerald-500" : "bg-surface border-border hover:border-emerald-500/40"}`}
                    >
                        <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                            <span>{isBn ? "সক্রিয়" : "Active"}</span>
                            <UserCheck className="size-3.5 text-emerald-500" />
                        </div>
                        <div className="text-lg font-extrabold text-foreground leading-tight mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.activeUsers) : stats.activeUsers) : "—"}</div>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setActiveFilter(activeFilter === "false" ? "ALL" : "false");
                            setPage(1);
                        }}
                        className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${activeFilter === "false" ? "bg-amber-500/15 border-amber-500" : "bg-surface border-border hover:border-amber-500/40"}`}
                    >
                        <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                            <span>{isBn ? "নিষ্ক্রিয়" : "Disabled"}</span>
                            <UserX className="size-3.5 text-amber-500" />
                        </div>
                        <div className="text-lg font-extrabold text-foreground leading-tight mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.disabledUsers) : stats.disabledUsers) : "—"}</div>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setVerifiedFilter(verifiedFilter === "true" ? "ALL" : "true");
                            setPage(1);
                        }}
                        className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${verifiedFilter === "true" ? "bg-sky-500/15 border-sky-500" : "bg-surface border-border hover:border-sky-500/40"}`}
                    >
                        <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                            <span>{isBn ? "ভেরিফায়েড" : "Verified"}</span>
                            <BadgeCheck className="size-3.5 text-sky-500" />
                        </div>
                        <div className="text-lg font-extrabold text-foreground leading-tight mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.verifiedUsers) : stats.verifiedUsers) : "—"}</div>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setRoleFilter(roleFilter === "ADMIN" ? "ALL" : "ADMIN");
                            setPage(1);
                        }}
                        className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${roleFilter === "ADMIN" ? "bg-primary/15 border-primary" : "bg-surface border-border hover:border-primary/40"}`}
                    >
                        <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                            <span>{isBn ? "অ্যাডমিন" : "Admins"}</span>
                            <ShieldCheck className="size-3.5 text-primary" />
                        </div>
                        <div className="text-lg font-extrabold text-foreground leading-tight mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.adminCount) : stats.adminCount) : "—"}</div>
                    </button>

                    <div className="px-3 py-2 rounded-xl bg-surface border border-border">
                        <div className="text-[11px] font-bold text-muted-foreground">{isBn ? "নতুন (৩০ দিন)" : "New (30d)"}</div>
                        <div className="text-lg font-extrabold text-foreground leading-tight mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.newUsersLast30Days) : stats.newUsersLast30Days) : "—"}</div>
                    </div>
                </div>
            )}

            {/* Admin Auth Notice */}
            {!isAdmin && (
                <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-2">
                    <ShieldAlert className="size-4 shrink-0" />
                    <span>{isBn ? "ব্যবহারকারীর তালিকা দেখা এবং ম্যানেজ করার জন্য ADMIN অ্যাকাউন্ট লগইন থাকা প্রয়োজন।" : "Viewing and managing platform user accounts requires an active ADMIN session."}</span>
                </div>
            )}

            {/* Toast & Error */}
            {toastMessage && (
                <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{toastMessage}</span>
                </div>
            )}
            {actionError && (
                <div className="px-3.5 py-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-bold flex items-center justify-between gap-2">
                    <span>{actionError}</span>
                    <button type="button" onClick={() => setActionError("")} className="size-6 rounded-lg hover:bg-red-500/20 flex items-center justify-center cursor-pointer">
                        <X className="size-3.5" />
                    </button>
                </div>
            )}

            {/* Compact Filter Toolbar */}
            <div className="p-3 rounded-2xl bg-surface border border-border space-y-2.5">
                {/* Row 1: Search + Role + Status + Email Verification + Record State + Refresh */}
                <div className="flex flex-col xl:flex-row xl:items-center gap-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 flex-1">
                        <div className="relative">
                            <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={isBn ? "নাম, ইমেইল, ফোন..." : "Search name, email, phone..."} className="w-full h-9 pl-9 pr-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground" />
                        </div>

                        <CustomSelect
                            ariaLabel="Filter by role"
                            value={roleFilter}
                            onChange={(val) => {
                                setRoleFilter(val as UserRole | "ALL");
                                setPage(1);
                            }}
                            options={roleOptions}
                            buttonClassName="h-9 px-3 text-xs"
                        />

                        <CustomSelect
                            ariaLabel="Filter by account status"
                            value={activeFilter}
                            onChange={(val) => {
                                setActiveFilter(val as BoolFilter);
                                setPage(1);
                            }}
                            options={statusOptions}
                            buttonClassName="h-9 px-3 text-xs"
                        />

                        <CustomSelect
                            ariaLabel="Filter by email verification"
                            value={verifiedFilter}
                            onChange={(val) => {
                                setVerifiedFilter(val as BoolFilter);
                                setPage(1);
                            }}
                            options={verifiedOptions}
                            buttonClassName="h-9 px-3 text-xs"
                        />

                        <CustomSelect
                            ariaLabel="Filter deleted users"
                            value={deletedFilter}
                            onChange={(val) => {
                                setDeletedFilter(val as DeletedFilter);
                                setPage(1);
                            }}
                            options={deletedOptions}
                            align="right"
                            buttonClassName="h-9 px-3 text-xs"
                        />
                    </div>

                    <button
                        type="button"
                        disabled={!isAdmin || isFetching}
                        onClick={() => {
                            void refetchUsers();
                            void refetchStats();
                        }}
                        className="size-9 rounded-xl border border-border bg-background hover:bg-surface-secondary inline-flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-50 shrink-0 self-end xl:self-auto"
                        title={isBn ? "রিফ্রেশ" : "Refresh"}
                    >
                        <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
                    </button>
                </div>

                {/* Row 2: Publisher Flag Chips + Sort Controls + Reset */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 pt-2 border-t border-border/60">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold text-muted-foreground mr-0.5">{isBn ? "পাবলিশার:" : "Publishers:"}</span>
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
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${chip.state ? "bg-primary text-primary-foreground border-primary shadow-2xs" : "bg-background border-border text-muted-foreground hover:text-foreground hover:bg-surface-secondary"}`}
                            >
                                {chip.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        {activeFilterCount > 0 && (
                            <button type="button" onClick={handleResetFilters} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold text-primary hover:bg-primary/10 transition-colors cursor-pointer">
                                <X className="size-3" />
                                <span>{isBn ? "সব মুছুন" : `Reset (${activeFilterCount})`}</span>
                            </button>
                        )}
                        <CustomSelect
                            ariaLabel="Sort users by"
                            value={sortBy}
                            onChange={(val) => {
                                setSortBy(val as "createdAt" | "name" | "email" | "lastLogin");
                                setPage(1);
                            }}
                            options={sortOptions}
                            className="w-28"
                            buttonClassName="h-8 px-2.5 text-[11px]"
                            align="right"
                        />
                        <button
                            type="button"
                            onClick={() => {
                                setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
                                setPage(1);
                            }}
                            className="h-8 px-2 rounded-lg border border-border bg-background hover:bg-surface-secondary inline-flex items-center gap-1 text-[11px] font-bold text-foreground transition-colors cursor-pointer"
                        >
                            <ArrowUpDown className="size-3 text-primary" />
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

            {/* Streaming Export Modal (`CSV / JSON / NDJSON`) */}
            <UserExportModal
                isOpen={exportOpen}
                initialFilters={{
                    searchTerm: debouncedSearch,
                    role: roleFilter,
                    active: activeFilter,
                    verified: verifiedFilter,
                    deleted: deletedFilter,
                }}
                onClose={() => setExportOpen(false)}
                onSuccess={showToast}
            />
        </div>
    );
};

export default UsersView;
