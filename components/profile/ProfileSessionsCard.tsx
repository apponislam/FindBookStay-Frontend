"use client";

import React, { useState } from "react";
import {
    AlertCircle,
    CheckCircle2,
    Laptop,
    Loader2,
    LogOut,
    RefreshCw,
    ShieldCheck,
    Smartphone,
} from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import { getStoredDeviceId } from "@/lib/device";
import { emitGlobalToast, emitSessionTerminated } from "@/lib/sessionEvents";
import { disconnectAuthSocket } from "@/lib/socket";
import { baseApi } from "@/redux/api/baseApi";
import {
    TUserSession,
    useGetMySessionsQuery,
    useTerminateAllMySessionsMutation,
    useTerminateMySessionMutation,
} from "@/redux/features/auth/authApi";
import { logOut } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";

function parseDeviceSummary(userAgent: string): { label: string; isMobile: boolean } {
    const ua = userAgent || "";
    const isMobile = /mobile|android|iphone|ipad|ipod/i.test(ua);

    let os = "Unknown OS";
    if (/windows nt/i.test(ua)) os = "Windows";
    else if (/mac os x|macintosh/i.test(ua)) os = "macOS";
    else if (/android/i.test(ua)) os = "Android";
    else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
    else if (/linux/i.test(ua)) os = "Linux";

    let browser = "Browser";
    if (/edg\//i.test(ua)) browser = "Edge";
    else if (/opr\//i.test(ua) || /opera/i.test(ua)) browser = "Opera";
    else if (/chrome\//i.test(ua) && !/edg\//i.test(ua)) browser = "Chrome";
    else if (/firefox\//i.test(ua)) browser = "Firefox";
    else if (/safari\//i.test(ua) && !/chrome\//i.test(ua)) browser = "Safari";

    return { label: `${browser} on ${os}`, isMobile };
}

function formatSessionTimestamp(isoDate: string): string {
    if (!isoDate) return "—";
    try {
        return new Date(isoDate).toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
        });
    } catch {
        return isoDate;
    }
}

export const ProfileSessionsCard: React.FC = () => {
    const { isBn } = useLocale();
    const dispatch = useAppDispatch();

    const {
        data: sessionsRes,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetMySessionsQuery();

    const [terminateSession] = useTerminateMySessionMutation();
    const [terminateAllSessions, { isLoading: isTerminatingAll }] =
        useTerminateAllMySessionsMutation();

    const [busyDeviceId, setBusyDeviceId] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState("");

    const sessions = sessionsRes?.data ?? [];
    const localDeviceId = getStoredDeviceId();

    const performLocalLogout = (message: string) => {
        disconnectAuthSocket();
        dispatch(logOut());
        dispatch(baseApi.util.resetApiState());
        emitSessionTerminated({
            message,
            reason: "SELF_SESSION_TERMINATED",
            redirectToLogin: true,
            variant: "info",
        });
    };

    const handleRevokeOne = async (session: TUserSession) => {
        setBusyDeviceId(session.deviceId);
        setErrorMsg("");

        const isSelf =
            session.isCurrentDevice ||
            Boolean(localDeviceId && session.deviceId === localDeviceId);

        try {
            const res = await terminateSession(session.deviceId).unwrap();
            if (isSelf) {
                performLocalLogout(
                    isBn
                        ? "এই ডিভাইস থেকে সাইন আউট করা হয়েছে।"
                        : "This device session was signed out. Please sign in again."
                );
                return;
            }
            emitGlobalToast(
                res.message ||
                    (isBn ? "ডিভাইস সেশন বাতিল করা হয়েছে।" : "Device session signed out."),
                "success"
            );
        } catch (err: unknown) {
            const apiErr = err as { data?: { message?: string }; error?: string };
            setErrorMsg(
                apiErr?.data?.message ||
                    apiErr?.error ||
                    (isBn ? "সেশন বাতিল করা যায়নি।" : "Could not terminate device session.")
            );
        } finally {
            setBusyDeviceId(null);
        }
    };

    const handleRevokeAll = async () => {
        setErrorMsg("");
        try {
            await terminateAllSessions().unwrap();
            performLocalLogout(
                isBn
                    ? "সব ডিভাইস থেকে সফলভাবে সাইন আউট করা হয়েছে।"
                    : "All active sessions have been signed out. Please sign in again."
            );
        } catch (err: unknown) {
            const apiErr = err as { data?: { message?: string }; error?: string };
            setErrorMsg(
                apiErr?.data?.message ||
                    apiErr?.error ||
                    (isBn ? "সব সেশন বন্ধ করা যায়নি।" : "Could not terminate all sessions.")
            );
        }
    };

    const apiErrorText = (() => {
        if (!error) return "";
        const apiErr = error as { data?: { message?: string } };
        return (
            apiErr?.data?.message ||
            (isBn ? "ডিভাইস তালিকা লোড করা যায়নি।" : "Failed to load active sessions.")
        );
    })();

    // Show "This Device" first
    const orderedSessions = [...sessions].sort((a, b) => {
        const aCurrent =
            a.isCurrentDevice || Boolean(localDeviceId && a.deviceId === localDeviceId);
        const bCurrent =
            b.isCurrentDevice || Boolean(localDeviceId && b.deviceId === localDeviceId);
        if (aCurrent && !bCurrent) return -1;
        if (!aCurrent && bCurrent) return 1;
        return new Date(b.lastUsedAt).getTime() - new Date(a.lastUsedAt).getTime();
    });

    return (
        <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border shadow-xs space-y-4">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-border/70">
                <div className="flex items-center gap-2.5">
                    <div className="size-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
                        <Laptop className="size-4.5" />
                    </div>
                    <div>
                        <h2 className="text-sm sm:text-base font-extrabold text-foreground">
                            {isBn
                                ? `সক্রিয় ডিভাইস ও সেশন (${sessions.length})`
                                : `Active Devices & Sessions (${sessions.length})`}
                        </h2>
                        <p className="text-[11px] sm:text-xs text-muted-foreground">
                            {isBn
                                ? "প্রতিটি ব্রাউজার ও ডিভাইস থেকে রিয়েল-টাইমে সেশন বাতিল করা যায়।"
                                : "Real-time session tracking with instant Socket.IO remote sign-out."}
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
                            <span>{isBn ? "সব ডিভাইস লগআউট" : "Sign out all devices"}</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => void refetch()}
                        disabled={isFetching}
                        aria-label="Refresh sessions"
                        className="size-8 rounded-xl border border-border bg-background hover:bg-surface-secondary inline-flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-50"
                    >
                        <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
                    </button>
                </div>
            </div>

            {errorMsg && (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="size-4 shrink-0" />
                    <span>{errorMsg}</span>
                </div>
            )}

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[1, 2].map((i) => (
                        <div
                            key={i}
                            className="h-24 rounded-2xl border border-border bg-surface-secondary/40 animate-pulse"
                        />
                    ))}
                </div>
            ) : isError ? (
                <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/25 text-xs font-semibold text-red-700 dark:text-red-300 flex items-center justify-between gap-3">
                    <span>{apiErrorText}</span>
                    <button
                        type="button"
                        onClick={() => void refetch()}
                        className="px-3 py-1 rounded-lg bg-red-500/20 font-bold cursor-pointer"
                    >
                        {isBn ? "পুনরায় চেষ্টা" : "Retry"}
                    </button>
                </div>
            ) : orderedSessions.length === 0 ? (
                <div className="p-6 text-center rounded-2xl border border-dashed border-border text-xs text-muted-foreground">
                    {isBn ? "কোনো সক্রিয় ডিভাইস পাওয়া যায়নি।" : "No active device sessions recorded."}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {orderedSessions.map((session) => {
                        const { label, isMobile } = parseDeviceSummary(session.userAgent);
                        const isThisDevice =
                            session.isCurrentDevice ||
                            Boolean(localDeviceId && session.deviceId === localDeviceId);
                        const isBusy = busyDeviceId === session.deviceId;

                        return (
                            <div
                                key={session.deviceId}
                                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                                    isThisDevice
                                        ? "border-emerald-500/50 bg-emerald-500/[0.06] ring-1 ring-emerald-500/15"
                                        : "border-border bg-surface-secondary/30 hover:border-border/80"
                                }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3 min-w-0">
                                        <div
                                            className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${
                                                isThisDevice
                                                    ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                                                    : "bg-surface text-muted-foreground border border-border"
                                            }`}
                                        >
                                            {isMobile ? (
                                                <Smartphone className="size-5" />
                                            ) : (
                                                <Laptop className="size-5" />
                                            )}
                                        </div>

                                        <div className="min-w-0 space-y-1">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="text-xs sm:text-sm font-extrabold text-foreground truncate">
                                                    {label}
                                                </span>
                                                {isThisDevice && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 text-[10px] font-extrabold">
                                                        <CheckCircle2 className="size-3" />
                                                        <span>
                                                            {isBn ? "এই ডিভাইস" : "This Device"}
                                                        </span>
                                                    </span>
                                                )}
                                                {session.isTrusted && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] font-bold">
                                                        <ShieldCheck className="size-3" />
                                                        <span>{isBn ? "বিশ্বস্ত" : "Trusted"}</span>
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
                                                <span>IP: {session.ipAddress || "Unknown"}</span>
                                                <span>
                                                    {isBn ? "সক্রিয়:" : "Active:"}{" "}
                                                    {formatSessionTimestamp(session.lastUsedAt)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/50">
                                    <span className="text-[10px] font-mono text-muted-foreground truncate">
                                        {session.deviceId}
                                    </span>

                                    <button
                                        type="button"
                                        disabled={isBusy || isTerminatingAll}
                                        onClick={() => handleRevokeOne(session)}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-surface hover:bg-red-500/10 hover:text-red-600 hover:border-red-500/30 dark:hover:text-red-400 text-[11px] font-bold text-foreground transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                                    >
                                        {isBusy ? (
                                            <Loader2 className="size-3 animate-spin" />
                                        ) : (
                                            <LogOut className="size-3" />
                                        )}
                                        <span>
                                            {isThisDevice
                                                ? isBn
                                                    ? "সাইন আউট"
                                                    : "Sign Out"
                                                : isBn
                                                  ? "সরান"
                                                  : "Revoke"}
                                        </span>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ProfileSessionsCard;
