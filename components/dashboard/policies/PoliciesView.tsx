"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, FileText, Filter, Plus, RefreshCw, Search, ShieldAlert, X } from "lucide-react";
import { TPolicy, useGetAllPoliciesQuery, useUpdatePolicyByIdMutation } from "@/redux/features/policy/policyApi";
import { useLocale } from "@/hooks/useLocale";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import { getPolicyErrorMessage } from "./policyConfig";
import { PoliciesListCard } from "./PoliciesListCard";
import { PolicyFormModal, PolicyFormMode } from "./PolicyFormModal";
import { PolicyPreviewModal } from "./PolicyPreviewModal";
import { PolicyDeleteModal } from "./PolicyDeleteModal";

/**
 * Admin Dashboard Policies & Legal Documents view wired directly to `/policies`.
 */
export const PoliciesView = () => {
    const { isBn } = useLocale();
    const user = useAppSelector(currentUser);
    const isAdmin = user?.role === "ADMIN";

    // Filter state -> sent straight to GET /policies
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [includeInactive, setIncludeInactive] = useState(true);

    // Modals & action feedback
    const [formOpen, setFormOpen] = useState(false);
    const [formMode, setFormMode] = useState<PolicyFormMode | null>(null);
    const [previewTarget, setPreviewTarget] = useState<TPolicy | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TPolicy | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [toastMessage, setToastMessage] = useState("");
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm.trim());
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const {
        data: policiesRes,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetAllPoliciesQuery({
        includeInactive,
        ...(debouncedSearch && { search: debouncedSearch }),
    });

    const [updatePolicyById] = useUpdatePolicyByIdMutation();
    const policies = policiesRes?.data ?? [];

    const visibilityOptions: CustomSelectOption[] = useMemo(
        () => [
            {
                value: "true",
                label: isBn ? "সব পলিসি (সক্রিয় ও নিষ্ক্রিয়)" : "Include Inactive Policies",
            },
            {
                value: "false",
                label: isBn ? "শুধু প্রকাশিত পলিসি" : "Published Only",
            },
        ],
        [isBn],
    );

    const activeFilterCount = (debouncedSearch ? 1 : 0) + (!includeInactive ? 1 : 0);

    const showToast = (msg: string) => {
        setActionError("");
        setToastMessage(msg);
        setTimeout(() => setToastMessage(""), 3500);
    };

    const handleResetFilters = () => {
        setSearchTerm("");
        setDebouncedSearch("");
        setIncludeInactive(true);
    };

    const handleToggleActive = async (policy: TPolicy) => {
        setBusyId(policy._id);
        setActionError("");
        try {
            await updatePolicyById({
                id: policy._id,
                body: { isActive: !policy.isActive },
            }).unwrap();
            showToast(!policy.isActive ? (isBn ? "পলিসি প্রকাশিত হয়েছে।" : "Policy published.") : isBn ? "পলিসি নিষ্ক্রিয় করা হয়েছে।" : "Policy marked inactive.");
        } catch (err) {
            setActionError(getPolicyErrorMessage(err, "Failed to update policy status."));
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="space-y-5">
            {/* Dark-Theme Friendly Header */}
            <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 text-xs font-bold">
                            <FileText className="size-3.5" />
                            <span>{isBn ? "লিগ্যাল ও নীতিমালা" : "Legal & Compliance"}</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">{isBn ? "প্ল্যাটফর্ম পলিসি ও শর্তাবলী" : "Policies & Legal Documents"}</h1>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{isBn ? "শর্তাবলী, গোপনীয়তা নীতি, রিফান্ড ও কমিউনিটি নির্দেশিকা ভার্সনসহ পরিচালনা করুন।" : "Manage Terms & Conditions, Privacy Policy, Refund Policy, and About Us with version tracking."}</p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setFormMode({ kind: "create" });
                            setFormOpen(true);
                        }}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs sm:text-sm font-extrabold shadow-sm transition-all cursor-pointer shrink-0"
                    >
                        <Plus className="size-4" />
                        <span>{isBn ? "নতুন পলিসি যোগ করুন" : "New / Upsert Policy"}</span>
                    </button>
                </div>
            </div>

            {/* Admin Note */}
            {!isAdmin && (
                <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-2.5">
                    <ShieldAlert className="size-4 shrink-0" />
                    <span>{isBn ? "পলিসি তৈরি, সম্পাদনা বা মুছে ফেলার জন্য ADMIN অ্যাকাউন্ট প্রয়োজন।" : "Creating, editing, or deleting legal policies requires an active ADMIN session."}</span>
                </div>
            )}

            {/* Alerts */}
            {toastMessage && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{toastMessage}</span>
                </div>
            )}
            {actionError && (
                <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs sm:text-sm font-bold flex items-center justify-between gap-2">
                    <span>{actionError}</span>
                    <button type="button" onClick={() => setActionError("")} className="size-6 rounded-lg hover:bg-red-500/20 flex items-center justify-center cursor-pointer">
                        <X className="size-3.5" />
                    </button>
                </div>
            )}

            {/* Backend Filters Card */}
            <div className="p-4 sm:p-5 rounded-3xl bg-surface border border-border space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/70">
                    <div className="flex items-center gap-2">
                        <Filter className="size-4 text-primary" />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-foreground">{isBn ? "সার্ভার ফিল্টার" : "Backend Filters"}</span>
                        {activeFilterCount > 0 && <span className="px-2 py-0.5 rounded-full bg-primary/15 text-primary text-[11px] font-bold">{activeFilterCount}</span>}
                    </div>

                    <div className="flex items-center gap-2">
                        {activeFilterCount > 0 && (
                            <button type="button" onClick={handleResetFilters} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-primary hover:bg-primary/10 transition-colors cursor-pointer">
                                <X className="size-3.5" />
                                <span>{isBn ? "সব মুছুন" : "Reset Filters"}</span>
                            </button>
                        )}
                        <button type="button" onClick={() => void refetch()} disabled={isFetching} className="h-8 px-3 rounded-xl border border-border bg-background hover:bg-surface-secondary inline-flex items-center gap-1.5 text-xs font-bold text-foreground transition-colors cursor-pointer disabled:opacity-50">
                            <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
                            <span>{isBn ? "রিফ্রেশ" : "Refresh"}</span>
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "শিরোনাম / ধরন / স্লাগ খুঁজুন" : "Search Title, Type or Slug"}</label>
                        <div className="relative">
                            <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={isBn ? "যেমন: privacy, terms..." : "e.g. privacy, terms..."} className="w-full h-10 pl-9 pr-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground" />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "দৃশ্যমানতা" : "Visibility Filter"}</label>
                        <CustomSelect ariaLabel="Filter policies visibility" value={includeInactive ? "true" : "false"} onChange={(val) => setIncludeInactive(val === "true")} options={visibilityOptions} />
                    </div>
                </div>
            </div>

            {/* Policy Table */}
            <PoliciesListCard
                policies={policies}
                isAdmin={isAdmin}
                busyId={busyId}
                isLoading={isLoading || isFetching}
                isError={isError}
                errorMessage={getPolicyErrorMessage(error, isBn ? "সার্ভার থেকে পলিসি আনা যায়নি।" : "Could not load policies from backend.")}
                onRetry={() => void refetch()}
                onPreview={setPreviewTarget}
                onToggleActive={handleToggleActive}
                onEdit={(policy) => {
                    setFormMode({ kind: "edit", policy });
                    setFormOpen(true);
                }}
                onDelete={setDeleteTarget}
            />

            {/* Create / Edit Modal */}
            <PolicyFormModal isOpen={formOpen} mode={formMode} onClose={() => setFormOpen(false)} onSuccess={showToast} />

            {/* Preview Modal */}
            <PolicyPreviewModal
                policy={previewTarget}
                isAdmin={isAdmin}
                onClose={() => setPreviewTarget(null)}
                onEdit={(policy) => {
                    setPreviewTarget(null);
                    setFormMode({ kind: "edit", policy });
                    setFormOpen(true);
                }}
                onDelete={(policy) => {
                    setPreviewTarget(null);
                    setDeleteTarget(policy);
                }}
            />

            {/* Delete Modal */}
            <PolicyDeleteModal policy={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={showToast} />
        </div>
    );
};

export default PoliciesView;
