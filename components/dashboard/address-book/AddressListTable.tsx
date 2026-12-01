"use client";

import React from "react";
import { AlertCircle, Edit3, MapPin, Plus, RefreshCw, Trash2 } from "lucide-react";
import { TAdminAddress } from "@/redux/features/address/addressApi";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ADDRESS_LEVEL_CONFIG, formatParentChain } from "./addressConfig";
import { AddressTypeBadge } from "./AddressTypeBadge";

interface AddressListTableProps {
    addresses: TAdminAddress[];
    isLoading?: boolean;
    isError?: boolean;
    errorMessage?: string;
    onRetry?: () => void;
    onAddChild: (parent: TAdminAddress) => void;
    onEdit: (address: TAdminAddress) => void;
    onDelete: (address: TAdminAddress) => void;
}

/**
 * Reusable flat directory table for filtered administrative addresses (`GET /addresses`).
 */
export const AddressListTable = ({
    addresses,
    isLoading = false,
    isError = false,
    errorMessage,
    onRetry,
    onAddChild,
    onEdit,
    onDelete,
}: AddressListTableProps) => {
    const { isBn } = useLocale();

    if (isLoading) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-12 w-full rounded-2xl" />
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="rounded-3xl bg-surface border border-red-500/30 p-8 text-center space-y-3">
                <div className="size-11 rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
                    <AlertCircle className="size-5" />
                </div>
                <p className="text-xs sm:text-sm font-bold text-red-700 dark:text-red-300">
                    {errorMessage || (isBn ? "অ্যাড্রেস তালিকা লোড করা যায়নি।" : "Failed to load addresses from backend.")}
                </p>
                {onRetry && (
                    <button
                        type="button"
                        onClick={onRetry}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-secondary hover:bg-border text-xs font-bold text-foreground transition-colors cursor-pointer"
                    >
                        <RefreshCw className="size-3.5" />
                        <span>{isBn ? "আবার চেষ্টা করুন" : "Retry"}</span>
                    </button>
                )}
            </div>
        );
    }

    if (addresses.length === 0) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-10 text-center space-y-2">
                <div className="size-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
                    <MapPin className="size-6" />
                </div>
                <h3 className="text-sm font-extrabold text-foreground">{isBn ? "কোনো লোকেশন পাওয়া যায়নি" : "No Locations Match Filter"}</h3>
                <p className="text-xs text-muted-foreground">{isBn ? "ফিল্টার পরিবর্তন করুন অথবা নতুন একটি ঠিকানা যুক্ত করুন।" : "Try clearing filters or add a new administrative location."}</p>
            </div>
        );
    }

    return (
        <div className="rounded-3xl bg-surface border border-border overflow-hidden shadow-xs">
            <div className="px-4 sm:px-5 py-3 border-b border-border bg-surface-secondary/50 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-primary" />
                    <span>{isBn ? "ফিল্টারকৃত ফলাফল" : "Directory Results"}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-background border border-border text-[11px] font-bold text-foreground">
                    {isBn ? `${toBengaliDigits(addresses.length)}টি` : `${addresses.length} items`}
                </span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border bg-surface-secondary/35 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                            <th className="py-3.5 px-4 sm:px-5">{isBn ? "লোকেশনের নাম" : "Location Name"}</th>
                            <th className="py-3.5 px-4">{isBn ? "স্তর / ধরন" : "Level"}</th>
                            <th className="py-3.5 px-4 hidden md:table-cell">{isBn ? "ঊর্ধ্বতন ক্রম" : "Parent Hierarchy"}</th>
                            <th className="py-3.5 px-4 sm:px-5 text-right">{isBn ? "অ্যাকশন" : "Actions"}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-xs sm:text-sm">
                        {addresses.map((item) => {
                            const parentLineage = formatParentChain(item.upperLevelAddress);
                            const childLevel = ADDRESS_LEVEL_CONFIG[item.addressType]?.defaultChild;

                            return (
                                <tr key={item._id} className="hover:bg-surface-secondary/60 transition-colors">
                                    <td className="py-3.5 px-4 sm:px-5">
                                        <div className="font-bold text-foreground">{item.address}</div>
                                        {parentLineage && <div className="text-[11px] text-muted-foreground md:hidden mt-0.5">{parentLineage}</div>}
                                    </td>
                                    <td className="py-3.5 px-4">
                                        <AddressTypeBadge type={item.addressType} compact />
                                    </td>
                                    <td className="py-3.5 px-4 hidden md:table-cell text-xs text-muted-foreground font-medium">{parentLineage || <span className="italic opacity-70">{isBn ? "শীর্ষ স্তর (Root)" : "Top-level root"}</span>}</td>
                                    <td className="py-3.5 px-4 sm:px-5">
                                        <div className="flex items-center justify-end gap-1">
                                            {childLevel && (
                                                <button type="button" onClick={() => onAddChild(item)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-primary/15 hover:bg-primary text-primary hover:text-primary-foreground text-[11px] font-bold transition-colors cursor-pointer" title={isBn ? "সাব-লোকেশন যুক্ত করুন" : "Add Child Location"}>
                                                    <Plus className="size-3" />
                                                    <span className="hidden lg:inline">{isBn ? ADDRESS_LEVEL_CONFIG[childLevel].labelBn : ADDRESS_LEVEL_CONFIG[childLevel].labelEn}</span>
                                                </button>
                                            )}
                                            <button type="button" onClick={() => onEdit(item)} className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-background flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer" title={isBn ? "সম্পাদনা" : "Edit"}>
                                                <Edit3 className="size-3.5" />
                                            </button>
                                            <button type="button" onClick={() => onDelete(item)} className="size-8 rounded-xl border border-transparent hover:border-red-500/30 hover:bg-red-500/15 flex items-center justify-center text-muted-foreground hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer" title={isBn ? "মুছে ফেলুন" : "Delete"}>
                                                <Trash2 className="size-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AddressListTable;
