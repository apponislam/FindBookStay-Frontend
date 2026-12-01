"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export type CustomSelectOption = {
    value: string;
    label: string;
    badge?: string;
    description?: string;
};

interface CustomSelectProps {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    options: CustomSelectOption[];
    placeholder?: string;
    searchPlaceholder?: string;
    emptyText?: string;
    searchable?: boolean;
    compact?: boolean;
    disabled?: boolean;
    align?: "left" | "right";
    placement?: "bottom" | "top";
    className?: string;
    buttonClassName?: string;
    menuClassName?: string;
    ariaLabel?: string;
}

/**
 * Reusable accessible dark-theme-friendly custom dropdown replacing native `<select>`.
 */
export const CustomSelect = ({
    id,
    value,
    onChange,
    options,
    placeholder = "Select...",
    searchPlaceholder = "Search options...",
    emptyText = "No matching option",
    searchable = false,
    compact = false,
    disabled = false,
    align = "left",
    placement = "bottom",
    className,
    buttonClassName,
    menuClassName,
    ariaLabel,
}: CustomSelectProps) => {
    const [open, setOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedOption = useMemo(
        () => options.find((opt) => opt.value === value),
        [options, value]
    );

    const filteredOptions = useMemo(() => {
        if (!searchable || !searchQuery.trim()) return options;
        const q = searchQuery.trim().toLowerCase();
        return options.filter(
            (opt) =>
                opt.label.toLowerCase().includes(q) ||
                (opt.badge && opt.badge.toLowerCase().includes(q)) ||
                (opt.description && opt.description.toLowerCase().includes(q))
        );
    }, [options, searchable, searchQuery]);

    useEffect(() => {
        if (!open) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
                setSearchQuery("");
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setOpen(false);
                setSearchQuery("");
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open]);

    const handleToggle = () => {
        if (disabled) return;
        setOpen((prev) => {
            const next = !prev;
            if (!next) setSearchQuery("");
            return next;
        });
    };

    const handleSelect = (nextValue: string) => {
        onChange(nextValue);
        setOpen(false);
        setSearchQuery("");
    };

    return (
        <div ref={containerRef} className={cn("relative", className)}>
            <button
                id={id}
                type="button"
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={open}
                disabled={disabled}
                onClick={handleToggle}
                className={cn(
                    "w-full flex items-center justify-between gap-2 rounded-xl bg-input border border-border text-foreground font-bold transition-all cursor-pointer outline-none focus:border-primary disabled:opacity-50 disabled:cursor-not-allowed",
                    open && "border-primary ring-2 ring-primary/15",
                    compact ? "h-7 px-2.5 text-[11px] rounded-lg" : "h-10 px-3 text-xs",
                    buttonClassName
                )}
            >
                <span className="flex items-center gap-1.5 min-w-0 truncate">
                    {selectedOption?.badge && (
                        <span className="px-1.5 py-0.5 rounded bg-primary/15 text-primary text-[10px] font-extrabold shrink-0">
                            {selectedOption.badge}
                        </span>
                    )}
                    <span className={cn("truncate", !selectedOption && "text-muted-foreground font-medium")}>
                        {selectedOption ? selectedOption.label : placeholder}
                    </span>
                </span>
                <ChevronDown
                    className={cn(
                        "text-muted-foreground shrink-0 transition-transform duration-150",
                        compact ? "size-3" : "size-4",
                        open && "rotate-180 text-primary"
                    )}
                />
            </button>

            {open && (
                <div
                    role="listbox"
                    className={cn(
                        "absolute z-50 min-w-full w-max max-w-80 rounded-2xl bg-popover text-popover-foreground border border-border shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100",
                        align === "right" ? "right-0" : "left-0",
                        placement === "top" ? "bottom-full mb-1.5" : "top-full mt-1.5",
                        menuClassName
                    )}
                >
                    {searchable && (
                        <div className="p-2 border-b border-border bg-surface/70">
                            <div className="relative">
                                <Search className="size-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder={searchPlaceholder}
                                    autoFocus
                                    className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground"
                                />
                            </div>
                        </div>
                    )}

                    <div className="max-h-60 overflow-y-auto p-1.5 space-y-0.5 scrollbar-thin">
                        {filteredOptions.length === 0 ? (
                            <div className="px-3 py-4 text-center text-xs text-muted-foreground font-medium">
                                {emptyText}
                            </div>
                        ) : (
                            filteredOptions.map((opt) => {
                                const isSelected = opt.value === value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        role="option"
                                        aria-selected={isSelected}
                                        onClick={() => handleSelect(opt.value)}
                                        className={cn(
                                            "w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer",
                                            isSelected
                                                ? "bg-primary/15 text-primary font-bold"
                                                : "text-foreground hover:bg-surface-secondary font-medium"
                                        )}
                                    >
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-center gap-1.5">
                                                {opt.badge && (
                                                    <span className="px-1.5 py-0.5 rounded bg-surface-secondary border border-border text-[9px] font-extrabold uppercase shrink-0 text-muted-foreground">
                                                        {opt.badge}
                                                    </span>
                                                )}
                                                <span className="truncate">{opt.label}</span>
                                            </span>
                                            {opt.description && (
                                                <span className="block text-[10px] text-muted-foreground truncate mt-0.5">
                                                    {opt.description}
                                                </span>
                                            )}
                                        </span>
                                        {isSelected && <Check className="size-3.5 text-primary shrink-0" />}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomSelect;

