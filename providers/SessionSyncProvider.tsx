"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import { getOrCreateDeviceId, getStoredDeviceId } from "@/lib/device";
import { emitSessionTerminated, SessionToastVariant, subscribeGlobalToast, subscribeSessionRevoked } from "@/lib/sessionEvents";
import { connectAuthSocket, disconnectAuthSocket, SessionRevokedPayload } from "@/lib/socket";
import { baseApi } from "@/redux/api/baseApi";
import { currentDeviceId, currentToken, currentUser, logOut } from "@/redux/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";

interface ToastItem {
    id: number;
    message: string;
    variant: SessionToastVariant;
}

/**
 * Global auth synchronization provider:
 * - Maintains persistent `fbs_device_id`
 * - Connects authenticated Socket.IO client & listens for `session_revoked`
 * - Displays global session toast notifications & redirects to sign-in on forced revocation
 */
export const SessionSyncProvider: React.FC = () => {
    const router = useRouter();
    const pathname = usePathname() || "";
    const { locale } = useLocale();
    const dispatch = useAppDispatch();

    const user = useAppSelector(currentUser);
    const token = useAppSelector(currentToken);
    const reduxDeviceId = useAppSelector(currentDeviceId);

    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const timerMapRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

    const pushToast = useCallback((message: string, variant: SessionToastVariant = "info") => {
        const id = Date.now() + Math.floor(Math.random() * 1000);
        setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);

        const timer = setTimeout(() => {
            setToasts((prev) => prev.filter((item) => item.id !== id));
            timerMapRef.current.delete(id);
        }, 6000);
        timerMapRef.current.set(id, timer);
    }, []);

    const dismissToast = (id: number) => {
        const timer = timerMapRef.current.get(id);
        if (timer) {
            clearTimeout(timer);
            timerMapRef.current.delete(id);
        }
        setToasts((prev) => prev.filter((item) => item.id !== id));
    };

    // Ensure browser deviceId exists on mount
    useEffect(() => {
        getOrCreateDeviceId();
    }, []);

    // Clean up pending toast timers on unmount
    useEffect(() => {
        const timers = timerMapRef.current;
        return () => {
            timers.forEach((timer) => clearTimeout(timer));
            timers.clear();
        };
    }, []);

    // Subscribe to global session revocation & toast events
    useEffect(() => {
        const unsubRevoked = subscribeSessionRevoked((notice) => {
            pushToast(notice.message, notice.variant || "warning");
            if (notice.redirectToLogin && !pathname.includes("/auth/login")) {
                router.replace(`/${locale}/auth/login`);
            }
        });

        const unsubToast = subscribeGlobalToast((notice) => {
            pushToast(notice.message, notice.variant);
        });

        return () => {
            unsubRevoked();
            unsubToast();
        };
    }, [locale, pathname, pushToast, router]);

    // Connect authenticated Socket.IO and listen for real-time `session_revoked`
    useEffect(() => {
        if (!token || !user?._id) {
            disconnectAuthSocket();
            return;
        }

        const socket = connectAuthSocket(token);

        const handleSessionRevoked = (payload: SessionRevokedPayload) => {
            const activeDeviceId = getStoredDeviceId() || reduxDeviceId;
            const sameUser = !payload.userId || payload.userId === user._id;
            const matchesDevice = Boolean(payload.allDevices === true || (payload.deviceId && activeDeviceId && payload.deviceId === activeDeviceId));

            if (!sameUser || !matchesDevice) {
                return;
            }

            disconnectAuthSocket();
            dispatch(logOut());
            dispatch(baseApi.util.resetApiState());
            emitSessionTerminated({
                message: payload.message || "Your session was signed out or expired. Please sign in again.",
                reason: payload.reason,
                redirectToLogin: true,
                variant: "warning",
            });
        };

        socket.on("session_revoked", handleSessionRevoked);

        return () => {
            socket.off("session_revoked", handleSessionRevoked);
        };
    }, [dispatch, reduxDeviceId, token, user?._id]);

    if (toasts.length === 0) return null;

    return (
        <div aria-live="polite" className="fixed top-4 right-4 z-9999 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none">
            {toasts.map((toast) => {
                const isWarningOrError = toast.variant === "warning" || toast.variant === "error";
                const isSuccess = toast.variant === "success";

                return (
                    <div
                        key={toast.id}
                        role="status"
                        className={`pointer-events-auto flex items-start gap-2.5 p-3.5 rounded-2xl border shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200 ${
                            isWarningOrError
                                ? "bg-amber-50 border-amber-300 text-amber-950 dark:bg-slate-900 dark:border-amber-500/40 dark:text-amber-200"
                                : isSuccess
                                  ? "bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-slate-900 dark:border-emerald-500/40 dark:text-emerald-200"
                                  : "bg-white border-border text-slate-900 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100"
                        }`}
                    >
                        {isWarningOrError ? <AlertTriangle className="size-4 text-amber-500 shrink-0 mt-0.5" /> : isSuccess ? <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" /> : <Info className="size-4 text-primary shrink-0 mt-0.5" />}
                        <p className="text-xs font-bold leading-relaxed flex-1">{toast.message}</p>
                        <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss notification" className="size-5 rounded-md hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center shrink-0 cursor-pointer">
                            <X className="size-3.5" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
};

export default SessionSyncProvider;
