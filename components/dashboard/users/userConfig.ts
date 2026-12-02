import { TAdminUserRef } from "@/redux/features/user/userApi";

/**
 * Resolves profile image URL against backend origin when stored as relative upload path.
 */
export function resolveUserAvatarUrl(src?: string | null): string | null {
    if (!src || !src.trim()) return null;
    if (/^https?:\/\//i.test(src) || src.startsWith("data:")) return src;
    const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5075").replace(/\/+$/, "");
    const cleanPath = src.startsWith("/") ? src : `/${src}`;
    return `${base}${cleanPath}`;
}

/**
 * Extracts normalized populated user reference when backend populated an ObjectId.
 */
export function extractAdminUserRef(ref?: string | TAdminUserRef | null): TAdminUserRef | null {
    if (!ref || typeof ref === "string") return null;
    return ref;
}

/**
 * Formats ISO dates consistently across Users tables and session modals.
 */
export function formatUserDate(isoDate?: string | null, isBn = false): string {
    if (!isoDate) return isBn ? "কখনও না" : "Never";
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return isoDate;
    return new Intl.DateTimeFormat(isBn ? "bn-BD" : "en-US", {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
    }).format(d);
}

/**
 * Normalizes RTK Query / backend validation errors into clear user text.
 */
export function getUserErrorMessage(err: unknown, fallback: string): string {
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
