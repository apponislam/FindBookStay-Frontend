"use client";

import React from "react";
import { AlertCircle, Edit3, Eye, EyeOff, FileText, RefreshCw, Trash2 } from "lucide-react";
import { TPolicy } from "@/redux/features/policy/policyApi";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { extractPolicyEditor, formatPolicyDate } from "./policyConfig";
import { PolicyStatusBadge, PolicyTypeBadge } from "./PolicyTypeBadge";

interface PoliciesListCardProps {
    policies: TPolicy[];
    isAdmin: boolean;
    busyId: string | null;
    isLoading?: boolean;
    isError?: boolean;
    errorMessage?: string;
    onRetry?: () => void;
    onPreview: (policy: TPolicy) => void;
    onToggleActive: (policy: TPolicy) => void;
    onEdit: (policy: TPolicy) => void;
    onDelete: (policy: TPolicy) => void;
}

/**
 * Reusable Policies directory table with inline preview, status toggle, edit, and delete controls.
 */
export const PoliciesListCard = ({ policies, isAdmin, busyId, isLoading = false, isError = false, errorMessage, onRetry, onPreview, onToggleActive, onEdit, onDelete }: PoliciesListCardProps) => {
    const { isBn } = useLocale();

    if (isLoading) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-2xl" />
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
                <p className="text-xs sm:text-sm font-bold text-red-700 dark:text-red-300">{errorMessage || (isBn ? "পলিসি লোড করা যায়নি।" : "Failed to load policies from backend.")}</p>
                {onRetry && (
                    <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-secondary hover:bg-border text-xs font-bold text-foreground transition-colors cursor-pointer">
                        <RefreshCw className="size-3.5" />
                        <span>{isBn ? "আবার চেষ্টা করুন" : "Retry"}</span>
                    </button>
                )}
            </div>
        );
    }

    if (policies.length === 0) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-10 text-center space-y-2">
                <div className="size-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
                    <FileText className="size-6" />
                </div>
                <h3 className="text-sm font-extrabold text-foreground">{isBn ? "কোনো পলিসি ডকুমেন্ট পাওয়া যায়নি" : "No Policy Documents Found"}</h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">{isBn ? "প্রাইভেসি পলিসি, শর্তাবলী বা রিফান্ড নীতি তৈরি করতে 'নতুন পলিসি যোগ করুন' বাটনে ক্লিক করুন।" : "Create Privacy Policy, Terms & Conditions, or Refund Policy documents to get started."}</p>
            </div>
        );
    }

    return (
        <div className="rounded-3xl bg-surface border border-border overflow-hidden shadow-xs">
            <div className="px-4 sm:px-5 py-3 border-b border-border bg-surface-secondary/50 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                    <FileText className="size-3.5 text-primary" />
                    <span>{isBn ? "পলিসি ডকুমেন্টসমূহ" : "Policy Documents"}</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-background border border-border text-[11px] font-bold text-foreground">{isBn ? `${toBengaliDigits(policies.length)}টি` : `${policies.length} docs`}</span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border bg-surface-secondary/35 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                            <th className="py-3.5 px-4 sm:px-5">{isBn ? "শিরোনাম ও স্লাগ" : "Title & Slug"}</th>
                            <th className="py-3.5 px-4">{isBn ? "ধরন ও স্ট্যাটাস" : "Type & Status"}</th>
                            <th className="py-3.5 px-4 hidden md:table-cell">{isBn ? "ভার্সন ও কার্যকর তারিখ" : "Version & Effective"}</th>
                            <th className="py-3.5 px-4 hidden lg:table-cell">{isBn ? "সর্বশেষ আপডেট" : "Last Updated By"}</th>
                            <th className="py-3.5 px-4 sm:px-5 text-right">{isBn ? "অ্যাকশন" : "Actions"}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-xs sm:text-sm">
                        {policies.map((policy) => {
                            const editor = extractPolicyEditor(policy.lastUpdatedBy);
                            const isRowBusy = busyId === policy._id;

                            return (
                                <tr key={policy._id} className="hover:bg-surface-secondary/60 transition-colors">
                                    <td className="py-3.5 px-4 sm:px-5 max-w-xs">
                                        <button type="button" onClick={() => onPreview(policy)} className="font-bold text-foreground hover:text-primary transition-colors text-left cursor-pointer block truncate max-w-full">
                                            {policy.title}
                                        </button>
                                        <div className="text-[11px] font-mono text-muted-foreground truncate mt-0.5">/{policy.slug || policy.type.toLowerCase().replace(/_/g, "-")}</div>
                                    </td>

                                    <td className="py-3.5 px-4">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <PolicyTypeBadge type={policy.type} />
                                            <PolicyStatusBadge isActive={policy.isActive} />
                                        </div>
                                    </td>

                                    <td className="py-3.5 px-4 hidden md:table-cell text-xs">
                                        <div className="font-bold text-foreground">v{policy.version || "1.0"}</div>
                                        <div className="text-[11px] text-muted-foreground mt-0.5">{formatPolicyDate(policy.effectiveDate, isBn)}</div>
                                    </td>

                                    <td className="py-3.5 px-4 hidden lg:table-cell text-xs">
                                        <div className="font-semibold text-foreground">{editor ? editor.name : "Admin"}</div>
                                        <div className="text-[11px] text-muted-foreground mt-0.5">{formatPolicyDate(policy.updatedAt, isBn)}</div>
                                    </td>

                                    <td className="py-3.5 px-4 sm:px-5">
                                        <div className="flex items-center justify-end gap-1">
                                            <button type="button" onClick={() => onPreview(policy)} className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-background flex items-center justify-center text-muted-foreground hover:text-primary transition-colors cursor-pointer" title={isBn ? "পড়ুন / প্রিভিউ" : "Preview Document"}>
                                                <Eye className="size-3.5" />
                                            </button>

                                            {isAdmin && (
                                                <>
                                                    <button
                                                        type="button"
                                                        disabled={isRowBusy}
                                                        onClick={() => onToggleActive(policy)}
                                                        className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-background flex items-center justify-center text-muted-foreground hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
                                                        title={policy.isActive ? "Mark Inactive" : "Publish Policy"}
                                                    >
                                                        {policy.isActive ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                                                    </button>

                                                    <button type="button" disabled={isRowBusy} onClick={() => onEdit(policy)} className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-background flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer" title={isBn ? "সম্পাদনা" : "Edit"}>
                                                        <Edit3 className="size-3.5" />
                                                    </button>

                                                    <button type="button" disabled={isRowBusy} onClick={() => onDelete(policy)} className="size-8 rounded-xl border border-transparent hover:border-red-500/30 hover:bg-red-500/15 flex items-center justify-center text-muted-foreground hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer" title={isBn ? "মুছে ফেলুন" : "Delete"}>
                                                        <Trash2 className="size-3.5" />
                                                    </button>
                                                </>
                                            )}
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

export default PoliciesListCard;
