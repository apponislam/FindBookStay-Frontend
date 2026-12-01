import { FAQCategory, TFAQUserRef } from "@/redux/features/faq/faqApi";

export type FAQCategoryMeta = {
    category: FAQCategory;
    labelEn: string;
    labelBn: string;
    badgeClass: string;
};

export const FAQ_CATEGORY_CONFIG: Record<FAQCategory, FAQCategoryMeta> = {
    GENERAL: {
        category: "GENERAL",
        labelEn: "General",
        labelBn: "সাধারণ",
        badgeClass: "bg-surface-secondary text-foreground border-border",
    },
    HOME: {
        category: "HOME",
        labelEn: "Homes & Rent",
        labelBn: "বাসা ও ভাড়া",
        badgeClass: "bg-primary/15 text-primary border-primary/30",
    },
    STAY: {
        category: "STAY",
        labelEn: "Stays & Resorts",
        labelBn: "স্টে ও রিসোর্ট",
        badgeClass: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30",
    },
    TURF: {
        category: "TURF",
        labelEn: "Sports & Turf",
        labelBn: "স্পোর্টস ও টার্ফ",
        badgeClass: "bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-500/30",
    },
    PROPERTY: {
        category: "PROPERTY",
        labelEn: "Buy & Land",
        labelBn: "প্রপার্টি ও জমি",
        badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    },
    BOOKING: {
        category: "BOOKING",
        labelEn: "Bookings",
        labelBn: "বুকিং",
        badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
    },
    PAYMENT: {
        category: "PAYMENT",
        labelEn: "Payments",
        labelBn: "পেমেন্ট",
        badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    },
    ACCOUNT: {
        category: "ACCOUNT",
        labelEn: "Account & KYC",
        labelBn: "অ্যাকাউন্ট ও কেওয়াইসি",
        badgeClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
    },
    HOST: {
        category: "HOST",
        labelEn: "Host Guide",
        labelBn: "হোস্ট নির্দেশিকা",
        badgeClass: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
    },
};

/**
 * Extracts populated author display info when available.
 */
export function extractFAQAuthor(author?: string | TFAQUserRef): TFAQUserRef | null {
    if (!author || typeof author === "string") return null;
    return author;
}

/**
 * Formats ISO dates cleanly for FAQ records.
 */
export function formatFAQDate(isoDate?: string, isBn = false): string {
    if (!isoDate) return isBn ? "অজানা" : "N/A";
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return isoDate;
    return new Intl.DateTimeFormat(isBn ? "bn-BD" : "en-US", {
        year: "numeric",
        month: "short",
        day: "2-digit",
    }).format(d);
}

/**
 * Normalizes RTK Query / backend API error payload into readable user feedback.
 */
export function getFAQErrorMessage(err: unknown, fallback: string): string {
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
