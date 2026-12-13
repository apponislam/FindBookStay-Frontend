import React from "react";

interface DashboardPageHeaderProps {
    icon: React.ReactNode;
    title: string;
    subtitle: string;
    action?: React.ReactNode;
}

/**
 * Shared compact page header for admin dashboard sections, keeping metrics and tables high above the fold.
 */
export const DashboardPageHeader: React.FC<DashboardPageHeaderProps> = ({
    icon,
    title,
    subtitle,
    action,
}) => {
    return (
        <div className="px-4 py-3 rounded-2xl bg-surface border border-border shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
                <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
                    {icon}
                </div>
                <div className="min-w-0">
                    <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-foreground truncate">
                        {title}
                    </h1>
                    <p className="text-[11px] sm:text-xs text-muted-foreground truncate">
                        {subtitle}
                    </p>
                </div>
            </div>

            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
};

export default DashboardPageHeader;
