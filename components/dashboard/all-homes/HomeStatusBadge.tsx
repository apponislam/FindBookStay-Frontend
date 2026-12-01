"use client";

import React from "react";
import { AvailabilityStatus, HomeSubCategory, ListingStatus } from "@/redux/features/home/homeApi";
import { useLocale } from "@/hooks/useLocale";
import { AVAILABILITY_STATUS_CONFIG, LISTING_STATUS_CONFIG, SUB_CATEGORY_LABELS } from "./homeConfig";

/**
 * Reusable moderation status pill (`ACTIVE`, `PENDING_APPROVAL`, `DRAFT`, `REJECTED`, `INACTIVE`).
 */
export const HomeListingStatusBadge = ({ status, className = "" }: { status: ListingStatus; className?: string }) => {
    const { isBn } = useLocale();
    const cfg = LISTING_STATUS_CONFIG[status] || LISTING_STATUS_CONFIG.DRAFT;

    return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold whitespace-nowrap select-none ${cfg.badgeClass} ${className}`}>{isBn ? cfg.labelBn : cfg.labelEn}</span>;
};

/**
 * Reusable occupancy availability badge (`AVAILABLE`, `BOOKED`, `RENTED`).
 */
export const HomeAvailabilityBadge = ({ status, className = "" }: { status: AvailabilityStatus; className?: string }) => {
    const { isBn } = useLocale();
    const cfg = AVAILABILITY_STATUS_CONFIG[status] || AVAILABILITY_STATUS_CONFIG.AVAILABLE;

    return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold whitespace-nowrap select-none ${cfg.badgeClass} ${className}`}>{isBn ? cfg.labelBn : cfg.labelEn}</span>;
};

/**
 * Reusable rental category chip (`FAMILY_FLAT`, `BACHELOR_SEAT`, etc.).
 */
export const HomeSubCategoryBadge = ({ subCategory, className = "" }: { subCategory: HomeSubCategory; className?: string }) => {
    const { isBn } = useLocale();
    const label = SUB_CATEGORY_LABELS[subCategory];

    return <span className={`inline-flex items-center px-2 py-0.5 rounded-md bg-surface-secondary border border-border text-[10px] font-extrabold text-foreground whitespace-nowrap select-none ${className}`}>{label ? (isBn ? label.bn : label.en) : subCategory}</span>;
};
