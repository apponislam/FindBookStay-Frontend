"use client";

import React from "react";
import {
    Activity,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Eye,
    RefreshCw,
    Trash2,
} from "lucide-react";
import {
    TActivityLog,
    TActivityLogMeta,
} from "@/redux/features/activityLog/activityLogApi";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomSelect } from "@/components/ui/custom-select";
import {
    extractActivityUser,
    formatActivityTimestamp,
} from "./activityLogConfig";
import { ActivityLogModuleBadge, ActivityLogStatusBadge } from "./ActivityLogStatusBadge";

interface ActivityLogsTableProps {
    logs: TActivityLog[];
    meta?: TActivityLogMeta;
    limit: number;
    isLoading?: boolean;
    isError?: boolean;
    errorMessage?: string;
    onRetry?: () => void;
    onPageChange: (nextPage: number) => void;
    onLimitChange: (nextLimit: number) => void;
    onInspect: (log: TActivityLog) => void;
    onDelete: (log: TActivityLog) => void;
}

/**
 * Reusable server-paginated audit logs directory table (`GET /activity-logs`).
 */
export const ActivityLogsTable = ({
    logs,
    meta,
    limit,
    isLoading = false,
    isError = false,
    errorMessage,
    onRetry,
    onPageChange,
    onLimitChange,
    onInspect,
    onDelete,
}: ActivityLogsTableProps) => {
    const { isBn } = useLocale();

    if (isLoading) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <Skeleton key={i} className="h-14 w-full rounded-2xl" />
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
                <p className="text-xs sm:text-sm font-bold text-red-700 dark:text-red-300">
                    {errorMessage ||
                        (isBn
                            ? "অ্যাক্টিভিটি লগ লোড করা যায়নি।"
                            : "Failed to load activity logs from backend.")}
                </p>
                {onRetry && (
                    <button
                        type="button"
                        onClick={onRetry}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-secondary hover:bg-border text-xs font-bold text-foreground transition-colors cursor-pointer"
                    >
                        <RefreshCw className="size-3.5" />
                        <span>{isBn ? "আবার চেষ্টা করুন" : "Retry"}</span>
                    </button>
                )}
            </div>
        );
    }

    if (logs.length === 0) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-10 text-center space-y-2">
                <div className="size-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
                    <Activity className="size-6" />
                </div>
                <h3 className="text-sm font-extrabold text-foreground">
                    {isBn ? "কোনো অ্যাক্টিভিটি লগ পাওয়া যায়নি" : "No Activity Logs Found"}
                </h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    {isBn
                        ? "আপনার বর্তমান সার্চ বা ফিল্টারের সাথে কোনো অডিট রেকর্ড মেলেনি।"
                        : "No audit records match your active search or filter criteria."}
                </p>
            </div>
        );
    }

    const totalRecords = meta?.total ?? logs.length;
    const currentPage = meta?.page ?? 1;
    const totalPages = meta?.totalPages ?? 1;

    return (
        <div className="rounded-3xl bg-surface border border-border shadow-xs">
            {/* Table Header Meta Strip */}
            <div className="px-4 sm:px-5 py-3 border-b border-border bg-surface-secondary/50 rounded-t-3xl flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                    <Activity className="size-3.5 text-primary" />
                    <span>{isBn ? "সিস্টেম অডিট ট্রেইল" : "System Audit Trail"}</span>
                </span>

                <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-muted-foreground">
                        {isBn ? "প্রতি পেজ:" : "Rows:"}
                    </span>
                    <CustomSelect
                        id="activity-limit-select"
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
                    <span className="px-2.5 py-0.5 rounded-full bg-background border border-border text-[11px] font-bold text-foreground">
                        {isBn
                            ? `মোট ${toBengaliDigits(totalRecords)}টি`
                            : `${totalRecords} total`}
                    </span>
                </div>
            </div>

            {/* Table Body */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border bg-surface-secondary/35 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                            <th className="py-3.5 px-4 sm:px-5">{isBn ? "অ্যাকশন ও বিবরণ" : "Action & Event"}</th>
                            <th className="py-3.5 px-4">{isBn ? "মডিউল / স্ট্যাটাস" : "Module & Status"}</th>
                            <th className="py-3.5 px-4 hidden md:table-cell">{isBn ? "ব্যবহারকারী" : "Actor"}</th>
                            <th className="py-3.5 px-4 hidden lg:table-cell">{isBn ? "ডিভাইস ও সময়" : "Client & Time"}</th>
                            <th className="py-3.5 px-4 sm:px-5 text-right">{isBn ? "অ্যাকশন" : "Actions"}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-xs sm:text-sm">
                        {logs.map((log) => {
                            const actor = extractActivityUser(log.user);
                            return (
                                <tr
                                    key={log._id}
                                    className="hover:bg-surface-secondary/60 transition-colors"
                                >
                                    <td className="py-3.5 px-4 sm:px-5 max-w-xs">
                                        <button
                                            type="button"
                                            onClick={() => onInspect(log)}
                                            className="font-bold text-foreground hover:text-primary transition-colors text-left cursor-pointer block truncate max-w-full"
                                        >
                                            {log.action}
                                        </button>
                                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                                            {log.description}
                                        </p>
                                        <div className="text-[10px] text-muted-foreground lg:hidden mt-1">
                                            {formatActivityTimestamp(log.createdAt, isBn)}
                                        </div>
                                    </td>

                                    <td className="py-3.5 px-4">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <ActivityLogModuleBadge module={log.module} />
                                            <ActivityLogStatusBadge status={log.status} />
                                        </div>
                                    </td>

                                    <td className="py-3.5 px-4 hidden md:table-cell">
                                        {actor ? (
                                            <div className="min-w-0">
                                                <div className="font-bold text-xs text-foreground truncate">
                                                    {actor.name}
                                                </div>
                                                <div className="text-[11px] text-muted-foreground truncate">
                                                    {actor.email || actor.role || log.role}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-muted-foreground italic">
                                                {log.role || (isBn ? "সিস্টেম" : "System")}
                                            </span>
                                        )}
                                    </td>

                                    <td className="py-3.5 px-4 hidden lg:table-cell text-xs">
                                        <div className="font-semibold text-foreground">
                                            {formatActivityTimestamp(log.createdAt, isBn)}
                                        </div>
                                        <div className="text-[11px] text-muted-foreground mt-0.5">
                                            {[log.ipAddress, log.browser, log.os].filter(Boolean).join(" • ") || "—"}
                                        </div>
                                    </td>

                                    <td className="py-3.5 px-4 sm:px-5">
                                        <div className="flex items-center justify-end gap-1">
                                            <button
                                                type="button"
                                                onClick={() => onInspect(log)}
                                                className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-background flex items-center justify-center text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                                                title={isBn ? "বিস্তারিত দেখুন" : "View Details"}
                                            >
                                                <Eye className="size-3.5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDelete(log)}
                                                className="size-8 rounded-xl border border-transparent hover:border-red-500/30 hover:bg-red-500/15 flex items-center justify-center text-muted-foreground hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                                                title={isBn ? "মুছে ফেলুন" : "Delete Log"}
                                            >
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

            {/* Pagination Footer (Backend meta) */}
            <div className="px-4 sm:px-5 py-3 border-t border-border bg-surface-secondary/40 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">
                    {isBn
                        ? `পৃষ্ঠা ${toBengaliDigits(currentPage)} / ${toBengaliDigits(totalPages)}`
                        : `Page ${currentPage} of ${totalPages}`}
                </span>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => onPageChange(currentPage - 1)}
                        disabled={!meta?.hasPrev && currentPage <= 1}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-surface-secondary text-xs font-bold text-foreground transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <ChevronLeft className="size-3.5" />
                        <span>{isBn ? "পূর্ববর্তী" : "Prev"}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => onPageChange(currentPage + 1)}
                        disabled={!meta?.hasNext}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-surface-secondary text-xs font-bold text-foreground transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <span>{isBn ? "পরবর্তী" : "Next"}</span>
                        <ChevronRight className="size-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ActivityLogsTable;

