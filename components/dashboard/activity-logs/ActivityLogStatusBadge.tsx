"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { ActivityLogModule, ActivityLogStatus } from "@/redux/features/activityLog/activityLogApi";
import { useLocale } from "@/hooks/useLocale";
import { ACTIVITY_MODULE_COLORS, ACTIVITY_STATUS_CONFIG } from "./activityLogConfig";

const STATUS_ICONS: Record<ActivityLogStatus, React.ComponentType<{ className?: string }>> = {
    SUCCESS: CheckCircle2,
    FAILED: XCircle,
    WARNING: AlertTriangle,
    INFO: Info,
};

/**
 * Reusable status badge for activity log entries (`SUCCESS`, `FAILED`, `WARNING`, `INFO`).
 */
export const ActivityLogStatusBadge = ({
    status,
    className = "",
}: {
    status: ActivityLogStatus;
    className?: string;
}) => {
    const { isBn } = useLocale();
    const meta = ACTIVITY_STATUS_CONFIG[status] || ACTIVITY_STATUS_CONFIG.INFO;
    const Icon = STATUS_ICONS[status] || Info;

    return (
        <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-bold whitespace-nowrap select-none ${meta.badgeClass} ${className}`}
        >
            <Icon className="size-3 shrink-0" />
            <span>{isBn ? meta.labelBn : meta.labelEn}</span>
        </span>
    );
};

/**
 * Reusable module tag pill (`AUTH`, `HOME`, `STAY`, `TURF`, `PROPERTY`, `USER`, `PAYMENT`, `SYSTEM`).
 */
export const ActivityLogModuleBadge = ({
    module,
    className = "",
}: {
    module: ActivityLogModule;
    className?: string;
}) => {
    const key = String(module || "SYSTEM").toUpperCase();
    const colorClass = ACTIVITY_MODULE_COLORS[key] || ACTIVITY_MODULE_COLORS.SYSTEM;

    return (
        <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-extrabold tracking-wide uppercase whitespace-nowrap select-none ${colorClass} ${className}`}
        >
            {key}
        </span>
    );
};

