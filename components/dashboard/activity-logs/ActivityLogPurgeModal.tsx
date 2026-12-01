"use client";

import React, { useEffect, useState } from "react";
import { Flame, Loader2, X } from "lucide-react";
import { usePurgeOldActivityLogsMutation } from "@/redux/features/activityLog/activityLogApi";
import { useLocale } from "@/hooks/useLocale";
import { getActivityLogErrorMessage } from "./activityLogConfig";

interface ActivityLogPurgeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onPurged?: (message: string) => void;
}

const RETENTION_PRESETS = [30, 60, 90, 180] as const;

const PurgeInner = ({
    onClose,
    onPurged,
}: {
    onClose: () => void;
    onPurged?: (message: string) => void;
}) => {
    const { isBn } = useLocale();
    const [purgeOldLogs, { isLoading }] = usePurgeOldActivityLogsMutation();
    const [days, setDays] = useState<number>(90);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isLoading) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isLoading, onClose]);

    const handlePurge = async (e: React.FormEvent) => {
        e.preventDefault();
        const validDays = Math.max(1, Number(days) || 90);
        setErrorMessage("");
        try {
            const res = await purgeOldLogs({ days: validDays }).unwrap();
            const count = res?.data?.deletedCount ?? 0;
            onPurged?.(
                isBn
                    ? `${res?.data?.days ?? validDays} দিনের পুরোনো ${count}টি লগ পরিষ্কার করা হয়েছে।`
                    : `Purged ${count} log(s) older than ${res?.data?.days ?? validDays} days.`
            );
            onClose();
        } catch (err) {
            setErrorMessage(
                getActivityLogErrorMessage(
                    err,
                    isBn ? "পুরোনো লগ পরিষ্কার করা যায়নি।" : "Failed to purge old activity logs."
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
                            <Flame className="size-4.5" />
                        </div>
                        <h3 className="text-base font-extrabold">
                            {isBn ? "পুরোনো লগ পরিষ্কার করুন" : "Purge Old Activity Logs"}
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

                <form onSubmit={handlePurge} className="p-6 space-y-4">
                    {errorMessage && (
                        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold">
                            {errorMessage}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                            {isBn ? "কত দিনের আগের লগ মুছবেন?" : "Delete Logs Older Than (Days)"}
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {RETENTION_PRESETS.map((preset) => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setDays(preset)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                        days === preset
                                            ? "bg-primary text-primary-foreground border-primary"
                                            : "bg-surface border-border text-foreground hover:bg-surface-secondary"
                                    }`}
                                >
                                    {isBn ? `${preset} দিন` : `${preset} days`}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label
                            htmlFor="purge-days-input"
                            className="text-xs font-bold text-muted-foreground block"
                        >
                            {isBn ? "অথবা নিজস্ব দিন লিখুন (সর্বনিম্ন ১)" : "Or custom retention days (min 1)"}
                        </label>
                        <input
                            id="purge-days-input"
                            type="number"
                            min={1}
                            max={3650}
                            value={days}
                            onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
                            className="w-full h-10 px-3.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-sm font-bold text-foreground"
                        />
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed">
                        {isBn
                            ? `${days} দিনের চেয়ে পুরোনো সব অ্যাক্টিভিটি লগ ডেটাবেস থেকে স্থায়ীভাবে মুছে ফেলা হবে।`
                            : `All activity log records older than ${days} day(s) will be permanently deleted via DELETE /activity-logs/purge.`}
                    </p>

                    <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer"
                        >
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                        >
                            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isBn ? "এখনই পরিষ্কার করুন" : "Purge Logs"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/**
 * Reusable bulk cleanup modal for `DELETE /activity-logs/purge`.
 */
export const ActivityLogPurgeModal = ({
    isOpen,
    onClose,
    onPurged,
}: ActivityLogPurgeModalProps) => {
    if (!isOpen) return null;
    return <PurgeInner onClose={onClose} onPurged={onPurged} />;
};

export default ActivityLogPurgeModal;

