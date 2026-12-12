"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Loader2, LogIn, ShieldAlert } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import { useGetMeQuery } from "@/redux/features/auth/authApi";
import {
    currentToken,
    currentUser,
    setRedirectPath,
    updateUserState,
} from "@/redux/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";

interface AdminDashboardGuardProps {
    children: React.ReactNode;
}

/**
 * Protects all routes inside `(dashboard)` so only active `ADMIN` accounts can view them.
 * - Unauthenticated visitors are redirected to sign in (`/${locale}/auth/login?redirect=...`).
 * - Logged-in non-admin users (`role !== "ADMIN"`) or disabled accounts are redirected to Home (`/${locale}`).
 * Never mounts dashboard children or fires dashboard page queries until admin role is verified.
 */
export const AdminDashboardGuard: React.FC<AdminDashboardGuardProps> = ({
    children,
}) => {
    const router = useRouter();
    const pathname = usePathname();
    const dispatch = useAppDispatch();
    const { locale, isBn } = useLocale();

    const user = useAppSelector(currentUser);
    const token = useAppSelector(currentToken);

    // Re-verify current user & role against the backend when a token is present
    const { data: meData, isLoading: isCheckingMe } = useGetMeQuery(undefined, {
        skip: !token,
        refetchOnMountOrArgChange: true,
    });

    useEffect(() => {
        if (meData?.data) {
            dispatch(updateUserState(meData.data));
        }
    }, [meData, dispatch]);

    const effectiveUser = meData?.data ?? user;

    const authStatus = useMemo<
        "verifying" | "authorized" | "unauthenticated" | "forbidden"
    >(() => {
        if (!token || !effectiveUser) {
            return "unauthenticated";
        }
        if (isCheckingMe && !meData) {
            return "verifying";
        }
        const isActiveAdmin =
            effectiveUser.role === "ADMIN" &&
            effectiveUser.isActive !== false &&
            !effectiveUser.isDeleted;

        return isActiveAdmin ? "authorized" : "forbidden";
    }, [token, effectiveUser, isCheckingMe, meData]);

    const homePath = `/${locale}`;
    const loginPath = `/${locale}/auth/login?redirect=${encodeURIComponent(
        pathname || `/${locale}/dashboard`
    )}`;

    useEffect(() => {
        if (authStatus === "unauthenticated") {
            if (pathname) {
                dispatch(setRedirectPath(pathname));
            }
            router.replace(loginPath);
            return;
        }

        if (authStatus === "forbidden") {
            router.replace(homePath);
        }
    }, [authStatus, dispatch, homePath, loginPath, pathname, router]);

    if (authStatus === "authorized") {
        return <>{children}</>;
    }

    const isForbidden = authStatus === "forbidden";
    const isUnauthenticated = authStatus === "unauthenticated";

    return (
        <div className="min-h-screen w-full bg-background text-foreground flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm text-center space-y-4">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    {authStatus === "verifying" ? (
                        <Loader2 className="size-7 animate-spin" />
                    ) : (
                        <ShieldAlert className="size-7 text-destructive" />
                    )}
                </div>

                <div className="space-y-1.5">
                    <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-foreground">
                        {authStatus === "verifying"
                            ? isBn
                                ? "অ্যাডমিন অনুমতি যাচাই করা হচ্ছে..."
                                : "Verifying admin access..."
                            : isForbidden
                              ? isBn
                                  ? "শুধুমাত্র অ্যাডমিনদের জন্য সংরক্ষিত"
                                  : "Admin Access Only"
                              : isBn
                                ? "অ্যাকাউন্টে সাইন ইন করুন"
                                : "Sign In Required"}
                    </h1>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {authStatus === "verifying"
                            ? isBn
                                ? "আপনার ড্যাশবোর্ড সেশন নিশ্চিত করা হচ্ছে। অনুগ্রহ করে অপেক্ষা করুন।"
                                : "Confirming your administrator permissions. Please wait a moment."
                            : isForbidden
                              ? isBn
                                  ? "এই ড্যাশবোর্ড শুধুমাত্র অ্যাডমিনদের জন্য। আপনাকে হোম পেজে নিয়ে যাওয়া হচ্ছে..."
                                  : "You do not have administrator permissions to view the dashboard. Redirecting you to Home..."
                              : isBn
                                ? "ড্যাশবোর্ডে প্রবেশ করতে অ্যাডমিন অ্যাকাউন্ট দিয়ে সাইন ইন করুন।"
                                : "Please sign in with an administrator account to access the dashboard."}
                    </p>
                </div>

                {(isForbidden || isUnauthenticated) && (
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                        <Link
                            href={homePath}
                            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-secondary px-4 py-2 text-xs font-bold text-foreground hover:border-accent/50 transition-colors"
                        >
                            <Home className="size-3.5" />
                            <span>{isBn ? "হোম পেজে যান" : "Go to Home"}</span>
                        </Link>
                        {isUnauthenticated && (
                            <Link
                                href={loginPath}
                                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-hover transition-colors"
                            >
                                <LogIn className="size-3.5" />
                                <span>{isBn ? "সাইন ইন" : "Sign In"}</span>
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboardGuard;

