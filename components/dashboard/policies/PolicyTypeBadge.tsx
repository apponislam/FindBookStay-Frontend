"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { PolicyType } from "@/redux/features/policy/policyApi";
import { useLocale } from "@/hooks/useLocale";
import { getPolicyTypeMeta } from "./policyConfig";

/**
 * Reusable category/type badge for Policy documents.
 */
export const PolicyTypeBadge = ({ type, className = "" }: { type: PolicyType; className?: string }) => {
    const { isBn } = useLocale();
    const meta = getPolicyTypeMeta(type);

    return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold whitespace-nowrap select-none ${meta.badgeClass} ${className}`}>
            <ShieldCheck className="size-3 shrink-0" />
            <span>{isBn ? meta.labelBn : meta.labelEn}</span>
        </span>
    );
};

/**
 * Reusable status badge (`Published` vs `Inactive`).
 */
export const PolicyStatusBadge = ({ isActive, className = "" }: { isActive: boolean; className?: string }) => {
    const { isBn } = useLocale();

    return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold whitespace-nowrap select-none ${isActive ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30" : "bg-surface-secondary text-muted-foreground border-border"} ${className}`}>{isActive ? (isBn ? "সক্রিয়" : "Published") : isBn ? "নিষ্ক্রিয়" : "Inactive"}</span>;
};
