"use client";

import React, { useEffect } from "react";
import {
    Activity,
    AlertCircle,
    Clock,
    Globe,
    Laptop,
    Loader2,
    Trash2,
    User,
    X,
} from "lucide-react";
import {
    TActivityLog,
    useGetActivityLogByIdQuery,
} from "@/redux/features/activityLog/activityLogApi";
import { useLocale } from "@/hooks/useLocale";
import {
    extractActivityUser,
    formatActivityTimestamp,
    getActivityLogErrorMessage,
} from "./activityLogConfig";
import { ActivityLogModuleBadge, ActivityLogStatusBadge } from "./ActivityLogStatusBadge";

interface ActivityLogDetailModalProps {
    logId: string | null;
    initialLog?: TActivityLog | null;
    onClose: () => void;
    onRequestDelete: (log: TActivityLog) => void;
}

const DetailInner = ({
    logId,
    initialLog,
    onClose,
    onRequestDelete,
}: {
    logId: string;
    initialLog?: TActivityLog | null;
    onClose: () => void;
    onRequestDelete: (log: TActivityLog) => void;
}) => {
    const { isBn } = useLocale();
    const { data, isLoading, isError, error } = useGetActivityLogByIdQuery(logId);
    const log = data?.data || initialLog;

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    const actor = extractActivityUser(log?.user);
    const hasMetadata = Boolean(log?.metadata && Object.keys(log.metadata).length > 0);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="absolute inset-0" onClick={onClose} />
            <div
                role="dialog"
                aria-modal="true"
                className="relative z-10 w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl bg-background border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            >
                {/* Modal Header */}
                <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-3 bg-surface shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="size-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                            <Activity className="size-4.5" />
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-base font-extrabold text-foreground truncate">
                                {log?.action || (isBn ? "অ্যাক্টিভিটি লগ বিবরণ" : "Activity Log Details")}
                            </h2>
                            <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                                <Clock className="size-3" />
                                <span>{formatActivityTimestamp(log?.createdAt, isBn)}</span>
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-secondary transition-colors cursor-pointer"
                        aria-label="Close modal"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="p-6 space-y-5 overflow-y-auto scrollbar-thin">
                    {isLoading && !log ? (
                        <div className="py-12 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                            <Loader2 className="size-4 animate-spin text-primary" />
                            <span>{isBn ? "লগ লোড হচ্ছে..." : "Loading log entry..."}</span>
                        </div>
                    ) : isError && !log ? (
                        <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center gap-2">
                            <AlertCircle className="size-4 shrink-0" />
                            <span>
                                {getActivityLogErrorMessage(
                                    error,
                                    isBn ? "লগের বিস্তারিত আনা যায়নি।" : "Failed to fetch activity log details."
                                )}
                            </span>
                        </div>
                    ) : (
                        log && (
                            <>
                                {/* Status + Module + Description */}
                                <div className="p-4 rounded-2xl bg-surface border border-border space-y-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <ActivityLogStatusBadge status={log.status} />
                                        <ActivityLogModuleBadge module={log.module} />
                                        {log.role && (
                                            <span className="px-2 py-0.5 rounded-md bg-surface-secondary border border-border text-[10px] font-bold text-foreground">
                                                {log.role}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm font-medium text-foreground leading-relaxed">
                                        {log.description}
                                    </p>
                                </div>

                                {/* Actor + Telemetry Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="p-4 rounded-2xl bg-surface border border-border space-y-2">
                                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                            <User className="size-3.5 text-primary" />
                                            <span>{isBn ? "ব্যবহারকারী" : "Actor"}</span>
                                        </div>
                                        {actor ? (
                                            <div className="space-y-0.5">
                                                <div className="text-sm font-bold text-foreground">
                                                    {actor.name}
                                                </div>
                                                {actor.email && (
                                                    <div className="text-xs text-muted-foreground break-all">
                                                        {actor.email}
                                                    </div>
                                                )}
                                                <div className="text-[11px] font-semibold text-primary">
                                                    {actor.role || log.role || "USER"}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-xs text-muted-foreground">
                                                {typeof log.user === "string"
                                                    ? `User ID: ${log.user}`
                                                    : isBn
                                                      ? "সিস্টেম বা অতিথি"
                                                      : "System / Unauthenticated"}
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-4 rounded-2xl bg-surface border border-border space-y-2">
                                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                            <Globe className="size-3.5 text-primary" />
                                            <span>{isBn ? "ডিভাইস ও নেটওয়ার্ক" : "Telemetry"}</span>
                                        </div>
                                        <div className="space-y-1 text-xs">
                                            <div className="flex justify-between gap-2">
                                                <span className="text-muted-foreground">IP:</span>
                                                <span className="font-semibold text-foreground">
                                                    {log.ipAddress || "—"}
                                                </span>
                                            </div>
                                            <div className="flex justify-between gap-2">
                                                <span className="text-muted-foreground">Device:</span>
                                                <span className="font-semibold text-foreground inline-flex items-center gap-1">
                                                    <Laptop className="size-3 text-muted-foreground" />
                                                    {log.device || "—"}
                                                </span>
                                            </div>
                                            <div className="flex justify-between gap-2">
                                                <span className="text-muted-foreground">Browser / OS:</span>
                                                <span className="font-semibold text-foreground">
                                                    {[log.browser, log.os].filter(Boolean).join(" • ") || "—"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Raw User-Agent */}
                                {log.userAgent && (
                                    <div className="p-3.5 rounded-2xl bg-surface border border-border space-y-1">
                                        <div className="text-[10px] font-extrabold uppercase tracking-wider text-muted-foreground">
                                            User Agent
                                        </div>
                                        <p className="text-xs text-foreground break-all font-mono">
                                            {log.userAgent}
                                        </p>
                                    </div>
                                )}

                                {/* Metadata Payload */}
                                {hasMetadata && (
                                    <div className="p-4 rounded-2xl bg-surface border border-border space-y-2">
                                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "অতিরিক্ত মেটাডাটা" : "Event Metadata"}
                                        </div>
                                        <pre className="p-3 rounded-xl bg-background border border-border text-xs text-foreground overflow-x-auto max-h-56 scrollbar-thin">
                                            {JSON.stringify(log.metadata, null, 2)}
                                        </pre>
                                    </div>
                                )}
                            </>
                        )
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-3.5 border-t border-border bg-surface flex items-center justify-between gap-2 shrink-0">
                    {log ? (
                        <button
                            type="button"
                            onClick={() => onRequestDelete(log)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-600 text-red-700 dark:text-red-300 hover:text-white border border-red-500/30 text-xs font-bold transition-colors cursor-pointer"
                        >
                            <Trash2 className="size-3.5" />
                            <span>{isBn ? "লগ মুছুন" : "Delete Log"}</span>
                        </button>
                    ) : (
                        <span />
                    )}

                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl border border-border bg-background hover:bg-surface-secondary text-xs font-bold text-foreground transition-colors cursor-pointer"
                    >
                        {isBn ? "বন্ধ করুন" : "Close"}
                    </button>
                </div>
            </div>
        </div>
    );
};

/**
 * Reusable modal displaying full audit metadata & actor details fetched via `GET /activity-logs/:id`.
 */
export const ActivityLogDetailModal = ({
    logId,
    initialLog,
    onClose,
    onRequestDelete,
}: ActivityLogDetailModalProps) => {
    if (!logId) return null;
    return (
        <DetailInner
            key={logId}
            logId={logId}
            initialLog={initialLog}
            onClose={onClose}
            onRequestDelete={onRequestDelete}
        />
    );
};

export default ActivityLogDetailModal;

