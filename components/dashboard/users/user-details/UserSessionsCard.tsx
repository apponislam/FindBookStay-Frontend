"use client";

import React, { useState } from "react";
import { AlertCircle, Laptop, Loader2, LogOut, RefreshCw } from "lucide-react";
import {
    useGetUserSessionsQuery,
    useTerminateAllUserSessionsMutation,
    useTerminateUserSessionMutation,
} from "@/redux/features/user/userApi";
import { useLocale } from "@/hooks/useLocale";
import { formatUserDate, getUserErrorMessage } from "../userConfig";

interface UserSessionsCardProps {
    userId: string;
    onSessionChanged?: (message: string) => void;
}

/**
 * Reusable active device session manager powered by `GET /users/:id/sessions`,
 * `DELETE /users/:id/sessions/:deviceId`, and `POST /users/:id/sessions/terminate-all`.
 */
export const UserSessionsCard = ({ userId, onSessionChanged }: UserSessionsCardProps) => {
    const { isBn } = useLocale();
    const {
        data: sessionsRes,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetUserSessionsQuery(userId);

    const [terminateOne] = useTerminateUserSessionMutation();
    const [terminateAll, { isLoading: isTerminatingAll }] =
        useTerminateAllUserSessionsMutation();
    const [busyDeviceId, setBusyDeviceId] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState("");

    const sessions = sessionsRes?.data ?? [];

    const handleRevokeOne = async (deviceId: string) => {
        setBusyDeviceId(deviceId);
        setErrorMsg("");
        try {
            const res = await terminateOne({ userId, deviceId }).unwrap();
            onSessionChanged?.(res.message || "Device session terminated.");
        } catch (err) {
            setErrorMsg(getUserErrorMessage(err, "Failed to terminate device session."));
        } finally {
            setBusyDeviceId(null);
        }
    };

    const handleRevokeAll = async () => {
        setErrorMsg("");
        try {
            const res = await terminateAll(userId).unwrap();
            onSessionChanged?.(res.message || "All device sessions terminated.");
        } catch (err) {
            setErrorMsg(getUserErrorMessage(err, "Failed to terminate all sessions."));
        }
    };

    return (
        <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border/70">
                <div className="flex items-center gap-2">
                    <div className="size-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                        <Laptop className="size-4.5" />
                    </div>
                    <div>
                        <h2 className="text-sm font-extrabold text-foreground">
                            {isBn ? "সক্রিয় ডিভাইস ও সেশন" : "Active Device Sessions"} ({sessions.length})
                        </h2>
                        <p className="text-[11px] text-muted-foreground">
                            {isBn
                                ? "লগইন থাকা ডিভাইসগুলো দেখুন অথবা সেশন বাতিল করুন"
                                : "Tracked devices with refresh token access"}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {sessions.length > 0 && (
                        <button
                            type="button"
                            disabled={isTerminatingAll}
                            onClick={handleRevokeAll}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/15 hover:bg-red-600 text-red-700 dark:text-red-300 hover:text-white border border-red-500/30 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                        >
                            {isTerminatingAll ? (
                                <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                                <LogOut className="size-3.5" />
                            )}
                            <span>{isBn ? "সব সেশন বন্ধ করুন" : "Terminate All"}</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => void refetch()}
                        disabled={isFetching}
                        className="size-8 rounded-xl border border-border bg-background hover:bg-surface-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        title="Refresh sessions"
                    >
                        <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
                    </button>
                </div>
            </div>

            {errorMsg && (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{errorMsg}</span>
                </div>
            )}

            {isLoading ? (
                <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                    <Loader2 className="size-4 animate-spin text-primary" />
                    <span>{isBn ? "সেশন লোড হচ্ছে..." : "Loading active sessions..."}</span>
                </div>
            ) : isError ? (
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-700 dark:text-red-300 font-semibold">
                    {getUserErrorMessage(error, "Could not retrieve user device sessions.")}
                </div>
            ) : sessions.length === 0 ? (
                <div className="p-6 rounded-2xl bg-background border border-border text-center text-xs text-muted-foreground">
                    {isBn
                        ? "বর্তমানে কোনো সক্রিয় ডিভাইস সেশন পাওয়া যায়নি।"
                        : "No active device sessions recorded for this account."}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {sessions.map((session) => (
                        <div
                            key={session.deviceId}
                            className="p-4 rounded-2xl bg-background border border-border flex items-start justify-between gap-3"
                        >
                            <div className="min-w-0 space-y-1 text-xs">
                                <div className="font-bold text-foreground break-all line-clamp-2">
                                    {session.userAgent || session.deviceId}
                                </div>
                                <div className="text-[11px] font-mono text-muted-foreground">
                                    Device: {session.deviceId}
                                </div>
                                <div className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-2 pt-0.5">
                                    {session.ipAddress && (
                                        <span className="font-mono text-foreground">
                                            IP: {session.ipAddress}
                                        </span>
                                    )}
                                    <span>•</span>
                                    <span>Used: {formatUserDate(session.lastUsedAt, isBn)}</span>
                                    {session.isTrusted && (
                                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                                            Trusted
                                        </span>
                                    )}
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={busyDeviceId === session.deviceId}
                                onClick={() => handleRevokeOne(session.deviceId)}
                                className="px-3 py-1.5 rounded-xl bg-red-500/15 hover:bg-red-600 text-red-700 dark:text-red-300 hover:text-white border border-red-500/30 text-xs font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                            >
                                {busyDeviceId === session.deviceId ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                ) : isBn ? (
                                    "বন্ধ করুন"
                                ) : (
                                    "Revoke"
                                )}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default UserSessionsCard;

