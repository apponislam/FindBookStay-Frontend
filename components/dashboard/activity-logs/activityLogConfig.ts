import { TActivityLog, TActivityLogUserRef, ActivityLogStatus } from "@/redux/features/activityLog/activityLogApi";

export type ActivityStatusMeta = {
    status: ActivityLogStatus;
    labelEn: string;
    labelBn: string;
    badgeClass: string;
};

export const ACTIVITY_STATUS_CONFIG: Record<ActivityLogStatus, ActivityStatusMeta> = {
    SUCCESS: {
        status: "SUCCESS",
        labelEn: "Success",
        labelBn: "সফল",
        badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    },
    FAILED: {
        status: "FAILED",
        labelEn: "Failed",
        labelBn: "ব্যর্থ",
        badgeClass: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
    },
    WARNING: {
        status: "WARNING",
        labelEn: "Warning",
        labelBn: "সতর্কতা",
        badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    },
    INFO: {
        status: "INFO",
        labelEn: "Info",
        labelBn: "তথ্য",
        badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
    },
};

export const ACTIVITY_MODULE_COLORS: Record<string, string> = {
    AUTH: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
    HOME: "bg-primary/15 text-primary border-primary/30",
    STAY: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
    TURF: "bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-500/30",
    PROPERTY: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    USER: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
    PAYMENT: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    SYSTEM: "bg-surface-secondary text-muted-foreground border-border",
};

/**
 * Extracts normalized actor metadata when `log.user` is populated vs raw ObjectId string.
 */
export function extractActivityUser(user?: TActivityLog["user"]): TActivityLogUserRef | null {
    if (!user || typeof user === "string") return null;
    return user;
}

/**
 * Formats ISO timestamps cleanly for audit tables and detail drawers.
 */
export function formatActivityTimestamp(isoDate?: string, isBn = false): string {
    if (!isoDate) return isBn ? "অজানা" : "N/A";
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return isoDate;

    return new Intl.DateTimeFormat(isBn ? "bn-BD" : "en-US", {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    }).format(date);
}

/**
 * Normalizes RTK Query / backend API error payload into readable user feedback.
 */
export function getActivityLogErrorMessage(err: unknown, fallback: string): string {
    const apiErr = err as {
        status?: number;
        data?: { message?: string; errorSources?: { path?: string; message?: string }[] };
        error?: string;
    };
    const firstSource = apiErr?.data?.errorSources?.[0];
    if (firstSource?.message) {
        return firstSource.path ? `${firstSource.path}: ${firstSource.message}` : firstSource.message;
    }
    return apiErr?.data?.message || apiErr?.error || fallback;
}

