"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
    Activity,
    ArrowUpDown,
    CheckCircle2,
    Filter,
    Flame,
    RefreshCw,
    Search,
    ShieldAlert,
    X,
} from "lucide-react";
import {
    ACTIVITY_LOG_MODULES,
    ACTIVITY_LOG_STATUSES,
    ActivityLogModule,
    ActivityLogStatus,
    TActivityLog,
    useGetAllActivityLogsQuery,
} from "@/redux/features/activityLog/activityLogApi";
import { useLocale } from "@/hooks/useLocale";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import { ACTIVITY_STATUS_CONFIG, getActivityLogErrorMessage } from "./activityLogConfig";
import { ActivityLogsTable } from "./ActivityLogsTable";
import { ActivityLogDetailModal } from "./ActivityLogDetailModal";
import { ActivityLogDeleteModal } from "./ActivityLogDeleteModal";
import { ActivityLogPurgeModal } from "./ActivityLogPurgeModal";

/**
 * Admin Dashboard Activity Logs view wired directly to `GET /activity-logs`,
 * `GET /activity-logs/:id`, `DELETE /activity-logs/:id`, and `DELETE /activity-logs/purge`.
 */
export const ActivityLogsView = () => {
    const { isBn } = useLocale();
    const user = useAppSelector(currentUser);
    const isAdmin = user?.role === "ADMIN";

    // Filter & Pagination state -> passed straight to backend API
    const [searchTerm, setSearchTerm] = useState("");
    const [actionTerm, setActionTerm] = useState("");
    const [debouncedFilters, setDebouncedFilters] = useState({
        search: "",
        action: "",
    });
    const [selectedStatus, setSelectedStatus] = useState<ActivityLogStatus | "ALL">("ALL");
    const [selectedModule, setSelectedModule] = useState<ActivityLogModule | "ALL">("ALL");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [sortBy, setSortBy] = useState<"createdAt" | "action" | "module" | "status">("createdAt");
    const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);

    // Modals & notifications
    const [inspectLog, setInspectLog] = useState<TActivityLog | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TActivityLog | null>(null);
    const [purgeModalOpen, setPurgeModalOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedFilters({
                search: searchTerm.trim(),
                action: actionTerm.trim(),
            });
            setPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm, actionTerm]);

    const {
        data: logsRes,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetAllActivityLogsQuery({
        page,
        limit,
        sortBy,
        sortOrder,
        ...(debouncedFilters.search && { search: debouncedFilters.search }),
        ...(debouncedFilters.action && { action: debouncedFilters.action }),
        ...(selectedStatus !== "ALL" && { status: selectedStatus }),
        ...(selectedModule !== "ALL" && { module: selectedModule }),
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
    });

    const logs = logsRes?.data ?? [];
    const meta = logsRes?.meta;

    const moduleOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "ALL", label: isBn ? "সব মডিউল" : "All Modules" },
            ...ACTIVITY_LOG_MODULES.map((mod) => ({ value: mod, label: mod })),
        ],
        [isBn]
    );

    const sortOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "createdAt", label: isBn ? "সময়" : "Date" },
            { value: "action", label: isBn ? "অ্যাকশন" : "Action" },
            { value: "module", label: isBn ? "মডিউল" : "Module" },
            { value: "status", label: isBn ? "স্ট্যাটাস" : "Status" },
        ],
        [isBn]
    );

    const activeFilterCount = [
        debouncedFilters.search,
        debouncedFilters.action,
        selectedStatus !== "ALL" ? selectedStatus : "",
        selectedModule !== "ALL" ? selectedModule : "",
        startDate,
        endDate,
    ].filter(Boolean).length;

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(""), 3500);
    };

    const handleResetFilters = () => {
        setSearchTerm("");
        setActionTerm("");
        setDebouncedFilters({ search: "", action: "" });
        setSelectedStatus("ALL");
        setSelectedModule("ALL");
        setStartDate("");
        setEndDate("");
        setSortBy("createdAt");
        setSortOrder("desc");
        setPage(1);
    };

    return (
        <div className="space-y-5">
            {/* Dark-Theme Friendly Header */}
            <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 text-xs font-bold">
                            <Activity className="size-3.5" />
                            <span>{isBn ? "সিকিউরিটি ও অডিট ট্রেইল" : "Security & Audit Trail"}</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                            {isBn ? "সিস্টেম অ্যাক্টিভিটি লগ" : "Platform Activity Logs"}
                        </h1>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                            {isBn
                                ? "ব্যবহারকারী, অ্যাডমিন এবং সিস্টেম ইভেন্টগুলো রিয়েল-টাইম সার্ভার ফিল্টার ও ডেটাবেস প্যাগিনেশনের মাধ্যমে পর্যবেক্ষণ করুন।"
                                : "Monitor user authentication, listing actions, and system events with live backend filtering and audit inspection."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setPurgeModalOpen(true)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-red-500/15 hover:bg-red-600 text-red-700 dark:text-red-300 hover:text-white border border-red-500/30 text-xs sm:text-sm font-extrabold transition-all cursor-pointer shrink-0"
                    >
                        <Flame className="size-4" />
                        <span>{isBn ? "পুরোনো লগ পরিষ্কার" : "Purge Old Logs"}</span>
                    </button>
                </div>
            </div>

            {/* Admin Auth Notice */}
            {!isAdmin && (
                <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-2.5">
                    <ShieldAlert className="size-4 shrink-0" />
                    <span>
                        {isBn
                            ? "অ্যাক্টিভিটি লগ দেখা এবং ম্যানেজ করার জন্য ADMIN অ্যাকাউন্ট লগইন থাকা প্রয়োজন।"
                            : "Viewing and managing system activity logs requires an active ADMIN session."}
                    </span>
                </div>
            )}

            {/* Toast Notification */}
            {toastMessage && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2 animate-in fade-in duration-150">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{toastMessage}</span>
                </div>
            )}

            {/* Backend Filter & Controls Card */}
            <div className="p-4 sm:p-5 rounded-3xl bg-surface border border-border space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/70">
                    <div className="flex items-center gap-2">
                        <Filter className="size-4 text-primary" />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                            {isBn ? "সার্ভার ফিল্টার" : "Backend Filters"}
                        </span>
                        {activeFilterCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-primary/15 text-primary text-[11px] font-bold">
                                {activeFilterCount}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {activeFilterCount > 0 && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                            >
                                <X className="size-3.5" />
                                <span>{isBn ? "সব মুছুন" : "Reset Filters"}</span>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => void refetch()}
                            disabled={isFetching}
                            className="h-8 px-3 rounded-xl border border-border bg-background hover:bg-surface-secondary inline-flex items-center gap-1.5 text-xs font-bold text-foreground transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
                            <span>{isBn ? "রিফ্রেশ" : "Refresh"}</span>
                        </button>
                    </div>
                </div>

                {/* Primary Filter Inputs Row (3 balanced columns) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Search */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">
                            {isBn ? "সার্চ (বিবরণ / IP)" : "Search (Action / Desc / IP)"}
                        </label>
                        <div className="relative">
                            <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder={isBn ? "খুঁজুন..." : "e.g. login, 127.0.0.1..."}
                                className="w-full h-10 pl-9 pr-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground"
                            />
                        </div>
                    </div>

                    {/* Specific Action Filter */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">
                            {isBn ? "অ্যাকশন নাম" : "Action"}
                        </label>
                        <input
                            type="text"
                            value={actionTerm}
                            onChange={(e) => setActionTerm(e.target.value)}
                            placeholder="e.g. AUTH_LOGIN, CREATE_HOME"
                            className="w-full h-10 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground"
                        />
                    </div>

                    {/* Custom Module Dropdown */}
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">
                            {isBn ? "মডিউল" : "Module"}
                        </label>
                        <CustomSelect
                            ariaLabel="Filter by module"
                            value={String(selectedModule)}
                            onChange={(val) => {
                                setSelectedModule(val as ActivityLogModule | "ALL");
                                setPage(1);
                            }}
                            options={moduleOptions}
                        />
                    </div>
                </div>

                {/* Date Range, Custom Sort & Status Pills Row */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pt-1">
                    {/* Status Pills */}
                    <div className="space-y-1.5">
                        <span className="text-[11px] font-bold text-muted-foreground block">
                            {isBn ? "স্ট্যাটাস" : "Status"}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedStatus("ALL");
                                    setPage(1);
                                }}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                    selectedStatus === "ALL"
                                        ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                                        : "bg-background border-border text-muted-foreground hover:text-foreground hover:bg-surface-secondary"
                                }`}
                            >
                                {isBn ? "সব" : "All"}
                            </button>

                            {ACTIVITY_LOG_STATUSES.map((st) => {
                                const cfg = ACTIVITY_STATUS_CONFIG[st];
                                const active = selectedStatus === st;
                                return (
                                    <button
                                        key={st}
                                        type="button"
                                        onClick={() => {
                                            setSelectedStatus(active ? "ALL" : st);
                                            setPage(1);
                                        }}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                            active
                                                ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                                                : "bg-background border-border text-muted-foreground hover:text-foreground hover:bg-surface-secondary"
                                        }`}
                                    >
                                        {isBn ? cfg.labelBn : cfg.labelEn}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Date Range & Custom Sort */}
                    <div className="flex flex-wrap items-end gap-2">
                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-muted-foreground block">
                                {isBn ? "শুরুর তারিখ" : "From Date"}
                            </label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => {
                                    setStartDate(e.target.value);
                                    setPage(1);
                                }}
                                className="h-9 px-2.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-semibold text-foreground"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-muted-foreground block">
                                {isBn ? "শেষ তারিখ" : "To Date"}
                            </label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => {
                                    setEndDate(e.target.value);
                                    setPage(1);
                                }}
                                className="h-9 px-2.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-semibold text-foreground"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-muted-foreground block">
                                {isBn ? "সর্টিং" : "Sort"}
                            </label>
                            <div className="flex items-center gap-1.5">
                                <CustomSelect
                                    ariaLabel="Sort field"
                                    value={sortBy}
                                    onChange={(val) => {
                                        setSortBy(
                                            val as "createdAt" | "action" | "module" | "status"
                                        );
                                        setPage(1);
                                    }}
                                    options={sortOptions}
                                    className="w-28"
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
                </div>
            </div>

            {/* Server-Paginated Audit Table */}
            <ActivityLogsTable
                logs={logs}
                meta={meta}
                limit={limit}
                isLoading={isLoading || isFetching}
                isError={isError}
                errorMessage={getActivityLogErrorMessage(
                    error,
                    isBn
                        ? "অ্যাক্টিভিটি লগ লোড করা যায়নি।"
                        : "Could not load activity logs from backend."
                )}
                onRetry={() => void refetch()}
                onPageChange={(nextPage) => setPage(Math.max(1, nextPage))}
                onLimitChange={(nextLimit) => {
                    setLimit(nextLimit);
                    setPage(1);
                }}
                onInspect={setInspectLog}
                onDelete={setDeleteTarget}
            />

            {/* Inspect Detail Modal (`GET /activity-logs/:id`) */}
            <ActivityLogDetailModal
                logId={inspectLog?._id || null}
                initialLog={inspectLog}
                onClose={() => setInspectLog(null)}
                onRequestDelete={(log) => {
                    setInspectLog(null);
                    setDeleteTarget(log);
                }}
            />

            {/* Single Log Delete Modal (`DELETE /activity-logs/:id`) */}
            <ActivityLogDeleteModal
                log={deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onDeleted={showToast}
            />

            {/* Bulk Purge Modal (`DELETE /activity-logs/purge`) */}
            <ActivityLogPurgeModal
                isOpen={purgeModalOpen}
                onClose={() => setPurgeModalOpen(false)}
                onPurged={showToast}
            />
        </div>
    );
};

export default ActivityLogsView;
