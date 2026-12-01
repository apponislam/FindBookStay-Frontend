"use client";

import React, { useState } from "react";
import { AlertCircle, ArrowDown, ArrowUp, ChevronDown, ChevronUp, Edit3, Eye, EyeOff, HelpCircle, RefreshCw, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import { TFAQ } from "@/redux/features/faq/faqApi";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { extractFAQAuthor, formatFAQDate } from "./faqConfig";
import { FAQCategoryBadge, FAQStatusBadge } from "./FAQCategoryBadge";

interface FAQListCardProps {
    faqs: TFAQ[];
    isAdmin: boolean;
    busyId: string | null;
    isReordering?: boolean;
    canReorder?: boolean;
    isLoading?: boolean;
    isError?: boolean;
    errorMessage?: string;
    onRetry?: () => void;
    onMoveOrder: (index: number, direction: "up" | "down") => void;
    onToggleActive: (faq: TFAQ) => void;
    onEdit: (faq: TFAQ) => void;
    onDelete: (faq: TFAQ) => void;
}

/**
 * Reusable expandable FAQ list card supporting ordering, visibility toggles, metrics, and actions.
 */
export const FAQListCard = ({ faqs, isAdmin, busyId, isReordering = false, canReorder = false, isLoading = false, isError = false, errorMessage, onRetry, onMoveOrder, onToggleActive, onEdit, onDelete }: FAQListCardProps) => {
    const { isBn } = useLocale();
    const [expandedId, setExpandedId] = useState<string | null>(null);

    if (isLoading) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-20 w-full rounded-2xl" />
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
                <p className="text-xs sm:text-sm font-bold text-red-700 dark:text-red-300">{errorMessage || (isBn ? "FAQ লোড করা যায়নি।" : "Failed to load FAQs from backend.")}</p>
                {onRetry && (
                    <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-secondary hover:bg-border text-xs font-bold text-foreground transition-colors cursor-pointer">
                        <RefreshCw className="size-3.5" />
                        <span>{isBn ? "আবার চেষ্টা করুন" : "Retry"}</span>
                    </button>
                )}
            </div>
        );
    }

    if (faqs.length === 0) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-10 text-center space-y-2">
                <div className="size-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
                    <HelpCircle className="size-6" />
                </div>
                <h3 className="text-sm font-extrabold text-foreground">{isBn ? "কোনো FAQ পাওয়া যায়নি" : "No FAQs Found"}</h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">{isBn ? "প্রশ্ন ও উত্তর যুক্ত করতে 'নতুন FAQ যোগ করুন' বাটনে ক্লিক করুন।" : "Try clearing filters or click Add FAQ to publish your first question."}</p>
            </div>
        );
    }

    return (
        <div className="rounded-3xl bg-surface border border-border overflow-hidden shadow-xs">
            <div className="px-4 sm:px-5 py-3 border-b border-border bg-surface-secondary/50 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                    <HelpCircle className="size-3.5 text-primary" />
                    <span>{isBn ? "প্রশ্নোত্তর তালিকা" : "FAQ Entries"}</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-background border border-border text-[11px] font-bold text-foreground">{isBn ? `${toBengaliDigits(faqs.length)}টি` : `${faqs.length} items`}</span>
            </div>

            <div className="p-3 sm:p-4 space-y-2.5">
                {faqs.map((faq, idx) => {
                    const isExpanded = expandedId === faq._id;
                    const author = extractFAQAuthor(faq.updatedBy) || extractFAQAuthor(faq.createdBy);
                    const isRowBusy = busyId === faq._id;

                    return (
                        <div key={faq._id} className="rounded-2xl bg-background border border-border hover:border-primary/40 transition-all overflow-hidden">
                            {/* Top Bar */}
                            <div className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <button type="button" onClick={() => setExpandedId(isExpanded ? null : faq._id)} className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer group">
                                    <span className="size-7 rounded-lg bg-surface-secondary border border-border text-[11px] font-extrabold text-muted-foreground flex items-center justify-center shrink-0 mt-0.5">#{faq.order}</span>

                                    <div className="min-w-0 flex-1 space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <FAQCategoryBadge category={faq.category} />
                                            <FAQStatusBadge isActive={faq.isActive} />
                                            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground font-semibold ml-1">
                                                <Eye className="size-3" /> {faq.viewsCount}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                                                <ThumbsUp className="size-3" /> {faq.helpfulCount}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-[11px] text-red-600 dark:text-red-400 font-semibold">
                                                <ThumbsDown className="size-3" /> {faq.notHelpfulCount}
                                            </span>
                                        </div>

                                        <div className="font-bold text-sm text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                                            <span className="flex-1">{faq.question}</span>
                                            {isExpanded ? <ChevronUp className="size-4 text-muted-foreground shrink-0" /> : <ChevronDown className="size-4 text-muted-foreground shrink-0" />}
                                        </div>
                                    </div>
                                </button>

                                {/* Inline Row Controls */}
                                {isAdmin && (
                                    <div className="flex items-center justify-end gap-1 shrink-0">
                                        {canReorder && (
                                            <>
                                                <button
                                                    type="button"
                                                    disabled={isReordering || idx === 0}
                                                    onClick={() => onMoveOrder(idx, "up")}
                                                    className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-surface-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                                                    title={isBn ? "উপরে নিন" : "Move up"}
                                                >
                                                    <ArrowUp className="size-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={isReordering || idx === faqs.length - 1}
                                                    onClick={() => onMoveOrder(idx, "down")}
                                                    className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-surface-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                                                    title={isBn ? "নিচে নিন" : "Move down"}
                                                >
                                                    <ArrowDown className="size-3.5" />
                                                </button>
                                            </>
                                        )}

                                        <button type="button" disabled={isRowBusy} onClick={() => onToggleActive(faq)} className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-surface-secondary flex items-center justify-center text-muted-foreground hover:text-primary transition-colors cursor-pointer disabled:opacity-50" title={faq.isActive ? "Hide FAQ" : "Publish FAQ"}>
                                            {faq.isActive ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                                        </button>

                                        <button type="button" disabled={isRowBusy} onClick={() => onEdit(faq)} className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-surface-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer" title={isBn ? "সম্পাদনা" : "Edit"}>
                                            <Edit3 className="size-3.5" />
                                        </button>

                                        <button type="button" disabled={isRowBusy} onClick={() => onDelete(faq)} className="size-8 rounded-xl border border-transparent hover:border-red-500/30 hover:bg-red-500/15 flex items-center justify-center text-muted-foreground hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer" title={isBn ? "মুছে ফেলুন" : "Delete"}>
                                            <Trash2 className="size-3.5" />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Expanded Answer & Meta */}
                            {isExpanded && (
                                <div className="px-4 pb-4 pt-2 border-t border-border/70 bg-surface/60 space-y-3">
                                    <p className="text-xs sm:text-sm text-foreground leading-relaxed whitespace-pre-line">{faq.answer}</p>

                                    {faq.tags && faq.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5">
                                            {faq.tags.map((tag) => (
                                                <span key={tag} className="px-2 py-0.5 rounded-md bg-surface-secondary border border-border text-[10px] font-bold text-muted-foreground">
                                                    #{tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground pt-1">
                                        <span>{author ? `Updated by ${author.name}` : "Admin authored"}</span>
                                        <span>{formatFAQDate(faq.updatedAt || faq.createdAt, isBn)}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default FAQListCard;
