import { AvailabilityStatus, ElectricityType, GasType, HomeSubCategory, ListingStatus, ParkingType, TargetTenant, THome, THomeUserRef } from "@/redux/features/home/homeApi";

export const HOME_SUB_CATEGORIES: readonly HomeSubCategory[] = ["FAMILY_FLAT", "BACHELOR_SEAT", "SINGLE_ROOM", "SUBLET", "STUDIO_APARTMENT", "HOSTEL"] as const;

export const HOME_TARGET_TENANTS: readonly TargetTenant[] = ["FAMILY", "BACHELOR_MALE", "BACHELOR_FEMALE", "STUDENT", "JOB_HOLDER", "ANY"] as const;

export const HOME_LISTING_STATUSES: readonly ListingStatus[] = ["PENDING_APPROVAL", "ACTIVE", "DRAFT", "REJECTED", "INACTIVE"] as const;

export const HOME_AVAILABILITY_STATUSES: readonly AvailabilityStatus[] = ["AVAILABLE", "BOOKED", "RENTED"] as const;

export const LISTING_STATUS_CONFIG: Record<ListingStatus, { labelEn: string; labelBn: string; badgeClass: string }> = {
    ACTIVE: {
        labelEn: "Active",
        labelBn: "সক্রিয়",
        badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
    },
    PENDING_APPROVAL: {
        labelEn: "Pending Review",
        labelBn: "অনুমোদনের অপেক্ষায়",
        badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    },
    DRAFT: {
        labelEn: "Draft",
        labelBn: "খসড়া",
        badgeClass: "bg-surface-secondary text-muted-foreground border-border",
    },
    REJECTED: {
        labelEn: "Rejected",
        labelBn: "প্রত্যাখ্যাত",
        badgeClass: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
    },
    INACTIVE: {
        labelEn: "Inactive",
        labelBn: "নিষ্ক্রিয়",
        badgeClass: "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/30",
    },
};

export const AVAILABILITY_STATUS_CONFIG: Record<AvailabilityStatus, { labelEn: string; labelBn: string; badgeClass: string }> = {
    AVAILABLE: {
        labelEn: "Available",
        labelBn: "খালি আছে",
        badgeClass: "bg-primary/15 text-primary border-primary/30",
    },
    BOOKED: {
        labelEn: "Booked",
        labelBn: "বুকড",
        badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
    },
    RENTED: {
        labelEn: "Rented",
        labelBn: "ভাড়া হয়ে গেছে",
        badgeClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
    },
};

export const SUB_CATEGORY_LABELS: Record<HomeSubCategory, { en: string; bn: string }> = {
    FAMILY_FLAT: { en: "Family Flat", bn: "ফ্যামিলি ফ্ল্যাট" },
    BACHELOR_SEAT: { en: "Bachelor Seat", bn: "ব্যাচেলর সিট" },
    SINGLE_ROOM: { en: "Single Room", bn: "সিঙ্গেল রুম" },
    SUBLET: { en: "Sublet", bn: "সাবলেট" },
    STUDIO_APARTMENT: { en: "Studio Apartment", bn: "স্টুডিও অ্যাপার্টমেন্ট" },
    HOSTEL: { en: "Hostel", bn: "হোস্টেল" },
};

export const TARGET_TENANT_LABELS: Record<TargetTenant, { en: string; bn: string }> = {
    FAMILY: { en: "Family", bn: "পরিবার" },
    BACHELOR_MALE: { en: "Bachelor (Male)", bn: "ব্যাচেলর (পুরুষ)" },
    BACHELOR_FEMALE: { en: "Bachelor (Female)", bn: "ব্যাচেলর (মহিলা)" },
    STUDENT: { en: "Student", bn: "শিক্ষার্থী" },
    JOB_HOLDER: { en: "Job Holder", bn: "চাকরিজীবী" },
    ANY: { en: "Anyone", bn: "সবার জন্য" },
};

export const GAS_TYPE_LABELS: Record<GasType, string> = {
    LINE_GAS: "Pipeline Gas",
    CYLINDER: "Cylinder Gas",
    NONE: "No Gas",
};

export const ELECTRICITY_TYPE_LABELS: Record<ElectricityType, string> = {
    PREPAID: "Prepaid Meter",
    POSTPAID: "Postpaid Meter",
    INCLUDED: "Included in Rent",
};

export const PARKING_TYPE_LABELS: Record<ParkingType, string> = {
    NONE: "No Parking",
    BIKE: "Bike Parking",
    CAR: "Car Parking",
    BOTH: "Car & Bike Parking",
};

/**
 * Resolves uploaded image URLs from relative paths (`/uploads/...`) or full external URLs.
 */
export function resolveHomeMediaUrl(src?: string | null): string | null {
    if (!src || !src.trim()) return null;
    if (/^https?:\/\//i.test(src) || src.startsWith("data:")) return src;
    const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5075").replace(/\/+$/, "");
    const cleanPath = src.startsWith("/") ? src : `/${src}`;
    return `${base}${cleanPath}`;
}

/**
 * Extracts all unique resolved image URLs with `featuredImage` prioritized first.
 */
export function collectHomeImages(home: Pick<THome, "featuredImage" | "images">): string[] {
    const raw = [home.featuredImage, ...(home.images || [])].filter(Boolean) as string[];
    const unique = Array.from(new Set(raw));
    return unique.map((url) => resolveHomeMediaUrl(url)).filter((url): url is string => Boolean(url));
}

/**
 * Extracts normalized populated user info when available.
 */
export function extractHomeUser(user?: string | THomeUserRef | null): THomeUserRef | null {
    if (!user || typeof user === "string") return null;
    return user;
}

/**
 * Formats BDT currency amounts consistently.
 */
export function formatHomePrice(amount?: number | null): string {
    if (amount === undefined || amount === null || Number.isNaN(amount)) return "—";
    return `৳${new Intl.NumberFormat("en-US").format(amount)}`;
}

/**
 * Formats ISO dates cleanly for tables and detail specs.
 */
export function formatHomeDate(isoDate?: string, isBn = false): string {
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
 * Normalizes RTK Query / backend API error payload into user-readable text.
 */
export function getHomeErrorMessage(err: unknown, fallback: string): string {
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
