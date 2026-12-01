import { POLICY_TYPES, PolicyType, TPolicyUserRef } from "@/redux/features/policy/policyApi";

export type PolicyTypeMeta = {
    type: string;
    labelEn: string;
    labelBn: string;
    defaultTitleEn: string;
    defaultSlug: string;
    badgeClass: string;
};

export const POLICY_TYPE_CONFIG: Record<string, PolicyTypeMeta> = {
    TERMS_AND_CONDITIONS: {
        type: "TERMS_AND_CONDITIONS",
        labelEn: "Terms & Conditions",
        labelBn: "শর্তাবলী",
        defaultTitleEn: "Terms & Conditions",
        defaultSlug: "terms-and-conditions",
        badgeClass: "bg-primary/15 text-primary border-primary/30",
    },
    PRIVACY_POLICY: {
        type: "PRIVACY_POLICY",
        labelEn: "Privacy Policy",
        labelBn: "গোপনীয়তা নীতি",
        defaultTitleEn: "Privacy Policy",
        defaultSlug: "privacy-policy",
        badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    },
    ABOUT_US: {
        type: "ABOUT_US",
        labelEn: "About Us",
        labelBn: "আমাদের সম্পর্কে",
        defaultTitleEn: "About FindBookStay",
        defaultSlug: "about-us",
        badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
    },
    REFUND_POLICY: {
        type: "REFUND_POLICY",
        labelEn: "Refund Policy",
        labelBn: "রিফান্ড নীতি",
        defaultTitleEn: "Refund Policy",
        defaultSlug: "refund-policy",
        badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    },
    CANCELLATION_POLICY: {
        type: "CANCELLATION_POLICY",
        labelEn: "Cancellation Policy",
        labelBn: "বাতিলকরণ নীতি",
        defaultTitleEn: "Cancellation Policy",
        defaultSlug: "cancellation-policy",
        badgeClass: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
    },
    COMMUNITY_GUIDELINES: {
        type: "COMMUNITY_GUIDELINES",
        labelEn: "Community Guidelines",
        labelBn: "কমিউনিটি নির্দেশিকা",
        defaultTitleEn: "Community Guidelines",
        defaultSlug: "community-guidelines",
        badgeClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
    },
};

export function getPolicyTypeMeta(type: PolicyType): PolicyTypeMeta {
    const key = String(type || "").toUpperCase();
    if (POLICY_TYPE_CONFIG[key]) return POLICY_TYPE_CONFIG[key];
    const readable = key
        .split("_")
        .filter(Boolean)
        .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
        .join(" ");
    return {
        type: key,
        labelEn: readable || key,
        labelBn: readable || key,
        defaultTitleEn: readable || key,
        defaultSlug: key.toLowerCase().replace(/_/g, "-"),
        badgeClass: "bg-surface-secondary text-foreground border-border",
    };
}

export function isPresetPolicyType(type: string): boolean {
    return (POLICY_TYPES as readonly string[]).includes(type.toUpperCase());
}

/**
 * Extracts normalized populated editor/author details when available.
 */
export function extractPolicyEditor(user?: string | TPolicyUserRef | null): TPolicyUserRef | null {
    if (!user || typeof user === "string") return null;
    return user;
}

/**
 * Formats ISO policy effective/updated date for tables and detail views.
 */
export function formatPolicyDate(isoDate?: string, isBn = false): string {
    if (!isoDate) return isBn ? "নির্ধারিত নয়" : "Not specified";
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return isoDate;
    return new Intl.DateTimeFormat(isBn ? "bn-BD" : "en-US", {
        year: "numeric",
        month: "short",
        day: "2-digit",
    }).format(d);
}

/**
 * Converts ISO timestamp to `YYYY-MM-DD` for `<input type="date" />`.
 */
export function toDateInputValue(isoDate?: string): string {
    if (!isoDate) return "";
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return "";
    return d.toISOString().slice(0, 10);
}

/**
 * Normalizes RTK Query / backend error payload into user-friendly message.
 */
export function getPolicyErrorMessage(err: unknown, fallback: string): string {
    const apiErr = err as {
        data?: { message?: string; errorSources?: { path?: string; message?: string }[] };
        error?: string;
    };
    const firstSource = apiErr?.data?.errorSources?.[0];
    if (firstSource?.message) {
        return firstSource.path ? `${firstSource.path}: ${firstSource.message}` : firstSource.message;
    }
    return apiErr?.data?.message || apiErr?.error || fallback;
}
