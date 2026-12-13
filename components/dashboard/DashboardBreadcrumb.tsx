"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/hooks/useLocale";

const SEGMENT_LABELS: Record<string, { en: string; bn: string }> = {
    dashboard: { en: "Dashboard", bn: "ড্যাশবোর্ড" },
    "all-homes": { en: "All Homes", bn: "সকল বাসা" },
    users: { en: "All Users", bn: "সকল ব্যবহারকারী" },
    "address-book": { en: "Address Book", bn: "অ্যাড্রেস বুক" },
    "activity-logs": { en: "Activity Logs", bn: "অ্যাক্টিভিটি লগ" },
    faqs: { en: "FAQs", bn: "প্রশ্নোত্তর" },
    policies: { en: "Policies", bn: "নীতিমালা" },
    analytics: { en: "Analytics", bn: "অ্যানালিটিক্স" },
    rentals: { en: "Rentals", bn: "ভাড়া" },
    stays: { en: "Stays & Resorts", bn: "রিসোর্ট ও হোটেল" },
    sports: { en: "Sports & Turfs", bn: "স্পোর্টস ও টার্ফ" },
    properties: { en: "Properties", bn: "প্রপার্টি" },
    bookings: { en: "Reservations", bn: "বুকিং" },
    finance: { en: "Finance", bn: "অর্থনীতি" },
    reviews: { en: "Reviews", bn: "রিভিউ" },
    settings: { en: "Settings", bn: "সেটিংস" },
    admins: { en: "Roles & Permissions", bn: "রোল ও অনুমতি" },
};

export const DashboardBreadcrumb: React.FC = () => {
    const pathname = usePathname() || "";
    const { locale, isBn } = useLocale();

    // Strip optional locale prefix ("/en" or "/bn")
    const segments = pathname
        .split("/")
        .filter(Boolean)
        .filter((seg, idx) => !(idx === 0 && (seg === "en" || seg === "bn")));

    const section = segments[1];
    const detailSegment = segments[2];
    const sectionMeta = section ? SEGMENT_LABELS[section] : undefined;
    const sectionLabel = sectionMeta
        ? isBn
            ? sectionMeta.bn
            : sectionMeta.en
        : section || (isBn ? "ওভারভিউ" : "Overview");

    return (
        <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-muted-foreground min-w-0"
        >
            <Link
                href={`/${locale}/dashboard`}
                className="hover:text-foreground transition-colors font-semibold shrink-0"
            >
                {isBn ? "ড্যাশবোর্ড" : "Dashboard"}
            </Link>
            <span className="opacity-40">/</span>
            {section ? (
                detailSegment ? (
                    <>
                        <Link
                            href={`/${locale}/dashboard/${section}`}
                            className="hover:text-foreground transition-colors font-semibold truncate"
                        >
                            {sectionLabel}
                        </Link>
                        <span className="opacity-40">/</span>
                        <span className="text-foreground font-bold truncate">
                            {isBn ? "বিস্তারিত" : "Details"}
                        </span>
                    </>
                ) : (
                    <span className="text-foreground font-bold truncate">
                        {sectionLabel}
                    </span>
                )
            ) : (
                <span className="text-foreground font-bold truncate">
                    {isBn ? "ওভারভিউ" : "Overview"}
                </span>
            )}
        </nav>
    );
};

export default DashboardBreadcrumb;
