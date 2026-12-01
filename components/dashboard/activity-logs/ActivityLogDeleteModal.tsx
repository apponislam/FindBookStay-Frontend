"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Trash2, X } from "lucide-react";
import {
    TActivityLog,
    useDeleteActivityLogByIdMutation,
} from "@/redux/features/activityLog/activityLogApi";
import { useLocale } from "@/hooks/useLocale";
import { getActivityLogErrorMessage } from "./activityLogConfig";
import { ActivityLogModuleBadge, ActivityLogStatusBadge } from "./ActivityLogStatusBadge";

interface ActivityLogDeleteModalProps {
    log: TActivityLog | null;
    onClose: () => void;
    onDeleted?: (message: string) => void;
}

const DeleteInner = ({
    log,
    onClose,
    onDeleted,
}: {
    log: TActivityLog;
    onClose: () => void;
    onDeleted?: (message: string) => void;
}) => {
    const { isBn } = useLocale();
    const [deleteLog, { isLoading }] = useDeleteActivityLogByIdMutation();
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isLoading) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isLoading, onClose]);

    const handleDelete = async () => {
        setErrorMessage("");
        try {
            await deleteLog(log._id).unwrap();
            onDeleted?.(isBn ? "অ্যাক্টিভিটি লগ সফলভাবে মুছে ফেলা হয়েছে।" : "Activity log deleted successfully.");
            onClose();
        } catch (err) {
            setErrorMessage(
                getActivityLogErrorMessage(
                    err,
                    isBn ? "অ্যাক্টিভিটি লগ মুছে ফেলা যায়নি।" : "Failed to delete activity log."
                )
            );
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div
                className="absolute inset-0"
                onClick={() => {
                    if (!isLoading) onClose();
                }}
            />
            <div
                role="dialog"
                aria-modal="true"
                className="relative z-10 w-full max-w-md rounded-3xl bg-background border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            >
                <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-red-500/10">
                    <div className="flex items-center gap-2.5 text-red-600 dark:text-red-400">
                        <div className="size-9 rounded-xl bg-red-500/15 flex items-center justify-center">
                            <Trash2 className="size-4.5" />
                        </div>
                        <h3 className="text-base font-extrabold">
                            {isBn ? "লগ মুছে ফেলবেন?" : "Delete Activity Log?"}
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                        className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div className="p-3.5 rounded-2xl bg-surface border border-border space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-xs sm:text-sm text-foreground truncate">
                                {log.action}
                            </span>
                            <ActivityLogStatusBadge status={log.status} />
                        </div>
                        <div className="flex items-center gap-2">
                            <ActivityLogModuleBadge module={log.module} />
                            <span className="text-xs text-muted-foreground line-clamp-1">
                                {log.description}
                            </span>
                        </div>
                    </div>

                    {errorMessage && (
                        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold">
                            {errorMessage}
                        </div>
                    )}

                    <p className="text-xs text-muted-foreground leading-relaxed">
                        {isBn
                            ? "এই অডিট লগ রেকর্ডটি স্থায়ীভাবে মুছে যাবে। আপনি কি নিশ্চিত?"
                            : "This audit trail entry will be permanently removed from the database."}
                    </p>

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer"
                        >
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={isLoading}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                        >
                            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isBn ? "হ্যাঁ, মুছে ফেলুন" : "Delete Permanently"}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * Reusable single activity log deletion confirmation dialog (`DELETE /activity-logs/:id`).
 */
export const ActivityLogDeleteModal = ({
    log,
    onClose,
    onDeleted,
}: ActivityLogDeleteModalProps) => {
    if (!log) return null;
    return <DeleteInner key={log._id} log={log} onClose={onClose} onDeleted={onDeleted} />;
};

export default ActivityLogDeleteModal;

