"use client";

import React from "react";
import { FAQCategory } from "@/redux/features/faq/faqApi";
import { useLocale } from "@/hooks/useLocale";
import { FAQ_CATEGORY_CONFIG } from "./faqConfig";

/**
 * Reusable category pill badge for FAQ items.
 */
export const FAQCategoryBadge = ({ category, className = "" }: { category: FAQCategory; className?: string }) => {
    const { isBn } = useLocale();
    const meta = FAQ_CATEGORY_CONFIG[category] || FAQ_CATEGORY_CONFIG.GENERAL;

    return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold whitespace-nowrap select-none ${meta.badgeClass} ${className}`}>{isBn ? meta.labelBn : meta.labelEn}</span>;
};

/**
 * Reusable visibility status badge (`Active` vs `Hidden`).
 */
export const FAQStatusBadge = ({ isActive, className = "" }: { isActive: boolean; className?: string }) => {
    const { isBn } = useLocale();

    return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold whitespace-nowrap select-none ${isActive ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30" : "bg-surface-secondary text-muted-foreground border-border"} ${className}`}>{isActive ? (isBn ? "সক্রিয়" : "Published") : isBn ? "লুকানো" : "Hidden"}</span>;
};
