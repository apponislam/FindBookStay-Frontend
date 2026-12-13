"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Eye, HelpCircle, Plus, RefreshCw, Search, ShieldAlert, ThumbsUp, X } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
import { FAQ_CATEGORIES, FAQCategory, TFAQ, useGetAllFAQsQuery, useGetFAQStatsQuery, useReorderFAQsMutation, useUpdateFAQMutation } from "@/redux/features/faq/faqApi";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import { FAQ_CATEGORY_CONFIG, getFAQErrorMessage } from "./faqConfig";
import { FAQListCard } from "./FAQListCard";
import { FAQFormModal, FAQFormMode } from "./FAQFormModal";
import { FAQDeleteModal } from "./FAQDeleteModal";

type VisibilityFilter = "ALL" | "ACTIVE" | "HIDDEN";

/**
 * Admin Dashboard FAQ Management view backed directly by `/faqs`, `/faqs/stats`,
 * `/faqs/reorder`, and FAQ CRUD mutations.
 */
export const FAQsView = () => {
    const { isBn } = useLocale();
    const user = useAppSelector(currentUser);
    const isAdmin = user?.role === "ADMIN";

    // Filter state -> sent straight to GET /faqs
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<FAQCategory | "ALL">("ALL");
    const [visibilityFilter, setVisibilityFilter] = useState<VisibilityFilter>("ALL");

    // Modals & action feedback
    const [formOpen, setFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<FAQFormMode | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TFAQ | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [toastMessage, setToastMessage] = useState("");
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm.trim());
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const { data: statsRes, isLoading: isStatsLoading, refetch: refetchStats } = useGetFAQStatsQuery(undefined, { skip: !isAdmin });

    const {
        data: faqsRes,
        isLoading,
        isFetching,
        isError,
        error,
        refetch: refetchFAQs,
    } = useGetAllFAQsQuery({
        ...(debouncedSearch && { searchTerm: debouncedSearch }),
        ...(selectedCategory !== "ALL" && { category: selectedCategory }),
        ...(visibilityFilter === "ACTIVE" && { isActive: true }),
        ...(visibilityFilter === "HIDDEN" && { isActive: false }),
    });

    const [updateFAQ] = useUpdateFAQMutation();
    const [reorderFAQs, { isLoading: isReordering }] = useReorderFAQsMutation();

    const stats = statsRes?.data;
    const faqs = faqsRes?.data ?? [];

    const categoryOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "ALL", label: isBn ? "সব ক্যাটাগরি" : "All Categories" },
            ...FAQ_CATEGORIES.map((cat) => ({
                value: cat,
                label: isBn ? FAQ_CATEGORY_CONFIG[cat].labelBn : FAQ_CATEGORY_CONFIG[cat].labelEn,
            })),
        ],
        [isBn],
    );

    const visibilityOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "ALL", label: isBn ? "সব অবস্থা" : "All Visibility" },
            { value: "ACTIVE", label: isBn ? "প্রকাশিত (Published)" : "Published Only" },
            { value: "HIDDEN", label: isBn ? "লুকানো (Hidden)" : "Hidden Only" },
        ],
        [isBn],
    );

    const activeFilterCount = [debouncedSearch, selectedCategory !== "ALL" ? selectedCategory : "", visibilityFilter !== "ALL" ? visibilityFilter : ""].filter(Boolean).length;

    const canReorder = activeFilterCount === 0 && faqs.length > 1;

    const showToast = (msg: string) => {
        setActionError("");
        setToastMessage(msg);
        setTimeout(() => setToastMessage(""), 3500);
    };

    const handleResetFilters = () => {
        setSearchTerm("");
        setDebouncedSearch("");
        setSelectedCategory("ALL");
        setVisibilityFilter("ALL");
    };

    const handleToggleActive = async (faq: TFAQ) => {
        setBusyId(faq._id);
        setActionError("");
        try {
            await updateFAQ({
                id: faq._id,
                body: { isActive: !faq.isActive },
            }).unwrap();
            showToast(!faq.isActive ? (isBn ? "FAQ প্রকাশ করা হয়েছে।" : "FAQ published.") : isBn ? "FAQ লুকানো হয়েছে।" : "FAQ hidden.");
        } catch (err) {
            setActionError(getFAQErrorMessage(err, "Failed to update FAQ visibility."));
        } finally {
            setBusyId(null);
        }
    };

    const handleMoveOrder = async (index: number, direction: "up" | "down") => {
        const swapIdx = direction === "up" ? index - 1 : index + 1;
        if (swapIdx < 0 || swapIdx >= faqs.length) return;

        const nextList = [...faqs];
        const [moved] = nextList.splice(index, 1);
        nextList.splice(swapIdx, 0, moved);

        setActionError("");
        try {
            await reorderFAQs({
                items: nextList.map((item, idx) => ({ id: item._id, order: idx })),
            }).unwrap();
            showToast(isBn ? "ক্রম আপডেট হয়েছে।" : "FAQ display order updated.");
        } catch (err) {
            setActionError(getFAQErrorMessage(err, "Failed to reorder FAQs."));
        }
    };

    return (
        <div className="space-y-3">
            <DashboardPageHeader
                icon={<HelpCircle className="size-4" />}
                title={isBn ? "সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQs)" : "FAQs & Knowledge Base"}
                subtitle={
                    isBn
                        ? "ক্যাটাগরি অনুযায়ী প্রশ্নোত্তর তৈরি, সাজানো এবং প্রকাশনা নিয়ন্ত্রণ করুন।"
                        : "Create, organize, reorder & monitor helpfulness for platform FAQs."
                }
                action={
                    <button
                        type="button"
                        onClick={() => {
                            setFormMode({
                                kind: "create",
                                defaultCategory: selectedCategory !== "ALL" ? selectedCategory : "GENERAL",
                            });
                            setFormOpen(true);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-extrabold shadow-xs transition-all cursor-pointer shrink-0"
                    >
                        <Plus className="size-3.5" />
                        <span>{isBn ? "নতুন FAQ" : "Add FAQ"}</span>
                    </button>
                }
            />

            {/* Compact Admin Stats Strip (`GET /faqs/stats`) */}
            {isAdmin && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <div className="px-3.5 py-2.5 rounded-xl bg-surface border border-border flex items-center justify-between gap-2">
                        <div>
                            <div className="text-[11px] font-bold text-muted-foreground">{isBn ? "মোট FAQ" : "Total FAQs"}</div>
                            <div className="text-lg font-extrabold text-foreground leading-tight mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.totalFAQs) : stats.totalFAQs) : "—"}</div>
                        </div>
                        <div className="size-8 rounded-lg bg-primary/15 text-primary flex items-center justify-center shrink-0">
                            <HelpCircle className="size-4" />
                        </div>
                    </div>

                    <div className="px-3.5 py-2.5 rounded-xl bg-surface border border-border flex items-center justify-between gap-2">
                        <div>
                            <div className="text-[11px] font-bold text-muted-foreground">{isBn ? "প্রকাশিত" : "Published"}</div>
                            <div className="text-lg font-extrabold text-foreground leading-tight mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.activeFAQs) : stats.activeFAQs) : "—"}</div>
                        </div>
                        <div className="size-8 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                            <CheckCircle2 className="size-4" />
                        </div>
                    </div>

                    <div className="px-3.5 py-2.5 rounded-xl bg-surface border border-border flex items-center justify-between gap-2">
                        <div>
                            <div className="text-[11px] font-bold text-muted-foreground">{isBn ? "মোট ভিউ" : "Total Views"}</div>
                            <div className="text-lg font-extrabold text-foreground leading-tight mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.totalViews) : stats.totalViews) : "—"}</div>
                        </div>
                        <div className="size-8 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                            <Eye className="size-4" />
                        </div>
                    </div>

                    <div className="px-3.5 py-2.5 rounded-xl bg-surface border border-border flex items-center justify-between gap-2">
                        <div>
                            <div className="text-[11px] font-bold text-muted-foreground">{isBn ? "সহায়ক ভোট" : "Helpful Votes"}</div>
                            <div className="text-lg font-extrabold text-foreground leading-tight mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.totalHelpfulVotes) : stats.totalHelpfulVotes) : "—"}</div>
                        </div>
                        <div className="size-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                            <ThumbsUp className="size-4" />
                        </div>
                    </div>
                </div>
            )}

            {/* Admin Note */}
            {!isAdmin && (
                <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-2">
                    <ShieldAlert className="size-4 shrink-0" />
                    <span>{isBn ? "নতুন FAQ তৈরি, সম্পাদনা বা ক্রম পরিবর্তন করার জন্য ADMIN সেশন প্রয়োজন।" : "Creating, editing, reordering, or deleting FAQs requires an active ADMIN session."}</span>
                </div>
            )}

            {/* Alerts */}
            {toastMessage && (
                <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{toastMessage}</span>
                </div>
            )}
            {actionError && (
                <div className="px-3.5 py-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-bold flex items-center justify-between gap-2">
                    <span>{actionError}</span>
                    <button type="button" onClick={() => setActionError("")} className="size-6 rounded-lg hover:bg-red-500/20 flex items-center justify-center cursor-pointer">
                        <X className="size-3.5" />
                    </button>
                </div>
            )}

            {/* Compact Single-Row Filter Toolbar */}
            <div className="p-3 rounded-2xl bg-surface border border-border">
                <div className="flex flex-col lg:flex-row lg:items-center gap-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                        <div className="relative">
                            <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={isBn ? "প্রশ্ন / উত্তর খুঁজুন..." : "Search question, answer or tags..."} className="w-full h-9 pl-9 pr-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground" />
                        </div>

                        <CustomSelect ariaLabel="Filter by FAQ category" value={selectedCategory} onChange={(val) => setSelectedCategory(val as FAQCategory | "ALL")} options={categoryOptions} buttonClassName="h-9 px-3 text-xs" />

                        <CustomSelect ariaLabel="Filter by FAQ visibility" disabled={!isAdmin} value={visibilityFilter} onChange={(val) => setVisibilityFilter(val as VisibilityFilter)} options={visibilityOptions} align="right" buttonClassName="h-9 px-3 text-xs" />
                    </div>

                    <div className="flex items-center justify-end gap-1.5 shrink-0">
                        {activeFilterCount > 0 && (
                            <button type="button" onClick={handleResetFilters} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-primary hover:bg-primary/10 transition-colors cursor-pointer">
                                <X className="size-3" />
                                <span>{isBn ? "মুছুন" : `Reset (${activeFilterCount})`}</span>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => {
                                void refetchFAQs();
                                if (isAdmin) void refetchStats();
                            }}
                            disabled={isFetching}
                            className="size-9 rounded-xl border border-border bg-background hover:bg-surface-secondary inline-flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-50"
                            title={isBn ? "রিফ্রেশ" : "Refresh"}
                        >
                            <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
                        </button>
                    </div>
                </div>
            </div>

            {/* FAQ List */}
            <FAQListCard
                faqs={faqs}
                isAdmin={isAdmin}
                busyId={busyId}
                isReordering={isReordering}
                canReorder={canReorder}
                isLoading={isLoading || isFetching}
                isError={isError}
                errorMessage={getFAQErrorMessage(error, isBn ? "সার্ভার থেকে FAQ আনা যায়নি।" : "Could not load FAQs from backend.")}
                onRetry={() => void refetchFAQs()}
                onMoveOrder={handleMoveOrder}
                onToggleActive={handleToggleActive}
                onEdit={(faq) => {
                    setFormMode({ kind: "edit", faq });
                    setFormOpen(true);
                }}
                onDelete={setDeleteTarget}
            />

            {/* Create / Edit Modal */}
            <FAQFormModal isOpen={formOpen} mode={formMode} onClose={() => setFormOpen(false)} onSuccess={showToast} />

            {/* Delete Modal */}
            <FAQDeleteModal faq={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={showToast} />
        </div>
    );
};

export default FAQsView;
