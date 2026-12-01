"use client";

import React from "react";
import { Building2, Compass, Globe, Layers, MapPin } from "lucide-react";
import { TAdminAddressType } from "@/redux/features/address/addressApi";
import { useLocale } from "@/hooks/useLocale";
import { ADDRESS_LEVEL_CONFIG } from "./addressConfig";

interface AddressTypeBadgeProps {
    type: TAdminAddressType;
    compact?: boolean;
    className?: string;
}

const LEVEL_ICONS: Record<TAdminAddressType, React.ComponentType<{ className?: string }>> = {
    COUNTRY: Globe,
    STATE: Compass,
    CITY: Building2,
    AREA: MapPin,
    ZONE: Layers,
};

/**
 * Reusable administrative level badge for COUNTRY, STATE, CITY, AREA, and ZONE.
 */
export const AddressTypeBadge = ({ type, compact = false, className = "" }: AddressTypeBadgeProps) => {
    const { isBn } = useLocale();
    const meta = ADDRESS_LEVEL_CONFIG[type] || ADDRESS_LEVEL_CONFIG.AREA;
    const Icon = LEVEL_ICONS[type] || MapPin;

    return (
        <span className={`inline-flex items-center gap-1 rounded-full border font-bold whitespace-nowrap select-none ${compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-0.5 text-[11px]"} ${meta.badgeClass} ${className}`}>
            <Icon className={compact ? "size-2.5 shrink-0" : "size-3 shrink-0"} />
            <span>{isBn ? meta.labelBn : meta.labelEn}</span>
        </span>
    );
};

export default AddressTypeBadge;
