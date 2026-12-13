"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
    Activity,
    ArrowUpDown,
    CheckCircle2,
    Flame,
    RefreshCw,
    Search,
    ShieldAlert,
    X,
} from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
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
        <div className="space-y-3">
            <DashboardPageHeader
                icon={<Activity className="size-4" />}
                title={isBn ? "সিস্টেম অ্যাক্টিভিটি লগ" : "Platform Activity Logs"}
                subtitle={
                    isBn
                        ? "অ্যাকাউন্ট লগইন, লিস্টিং এবং সিস্টেম অডিট ইভেন্ট পর্যবেক্ষণ করুন।"
                        : "Audit user authentication, listing events & system actions."
                }
                action={
                    <button
                        type="button"
                        onClick={() => setPurgeModalOpen(true)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-600 text-red-700 dark:text-red-300 hover:text-white border border-red-500/30 text-xs font-extrabold transition-all cursor-pointer shrink-0"
                    >
                        <Flame className="size-3.5" />
                        <span>{isBn ? "পুরোনো লগ মুছুন" : "Purge Logs"}</span>
                    </button>
                }
            />

            {/* Admin Auth Notice */}
            {!isAdmin && (
                <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-2">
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
                <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-150">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{toastMessage}</span>
                </div>
            )}

            {/* Compact Filter Toolbar */}
            <div className="p-3 rounded-2xl bg-surface border border-border space-y-2.5">
                {/* Row 1: Search + Action + Module + From Date + To Date + Refresh */}
                <div className="flex flex-col xl:flex-row xl:items-center gap-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 flex-1">
                        <div className="relative">
                            <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder={isBn ? "খুঁজুন (বিবরণ / IP)..." : "Search action, IP, desc..."}
                                className="w-full h-9 pl-9 pr-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground"
                            />
                        </div>

                        <input
                            type="text"
                            value={actionTerm}
                            onChange={(e) => setActionTerm(e.target.value)}
                            placeholder="Action (e.g. AUTH_LOGIN)"
                            className="w-full h-9 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground"
                        />

                        <CustomSelect
                            ariaLabel="Filter by module"
                            value={String(selectedModule)}
                            onChange={(val) => {
                                setSelectedModule(val as ActivityLogModule | "ALL");
                                setPage(1);
                            }}
                            options={moduleOptions}
                            buttonClassName="h-9 px-3 text-xs"
                        />

                        <input
                            type="date"
                            aria-label="From Date"
                            value={startDate}
                            onChange={(e) => {
                                setStartDate(e.target.value);
                                setPage(1);
                            }}
                            className="w-full h-9 px-2.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-semibold text-foreground"
                        />

                        <input
                            type="date"
                            aria-label="To Date"
                            value={endDate}
                            onChange={(e) => {
                                setEndDate(e.target.value);
                                setPage(1);
                            }}
                            className="w-full h-9 px-2.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-semibold text-foreground"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => void refetch()}
                        disabled={isFetching}
                        className="size-9 rounded-xl border border-border bg-background hover:bg-surface-secondary inline-flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-50 shrink-0 self-end xl:self-auto"
                        title={isBn ? "রিফ্রেশ" : "Refresh"}
                    >
                        <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
                    </button>
                </div>

                {/* Row 2: Status Pills + Sort + Inline Reset */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-border/60">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedStatus("ALL");
                                setPage(1);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                                selectedStatus === "ALL"
                                    ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                                    : "bg-background border-border text-muted-foreground hover:text-foreground hover:bg-surface-secondary"
                            }`}
                        >
                            {isBn ? "সব স্ট্যাটাস" : "All"}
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
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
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

                    <div className="flex flex-wrap items-center gap-1.5">
                        {activeFilterCount > 0 && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                            >
                                <X className="size-3" />
                                <span>{isBn ? "সব মুছুন" : `Reset (${activeFilterCount})`}</span>
                            </button>
                        )}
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
