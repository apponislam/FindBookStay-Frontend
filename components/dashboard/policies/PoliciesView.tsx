"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, FileText, Plus, RefreshCw, Search, ShieldAlert, X } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard/DashboardPageHeader";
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
        <div className="space-y-3">
            <DashboardPageHeader
                icon={<FileText className="size-4" />}
                title={isBn ? "প্ল্যাটফর্ম পলিসি ও শর্তাবলী" : "Policies & Legal Docs"}
                subtitle={
                    isBn
                        ? "শর্তাবলী, গোপনীয়তা নীতি, রিফান্ড ও কমিউনিটি নির্দেশিকা পরিচালনা করুন।"
                        : "Manage Terms, Privacy Policy, Refund Policy & Guidelines."
                }
                action={
                    <button
                        type="button"
                        onClick={() => {
                            setFormMode({ kind: "create" });
                            setFormOpen(true);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-extrabold shadow-xs transition-all cursor-pointer shrink-0"
                    >
                        <Plus className="size-3.5" />
                        <span>{isBn ? "নতুন পলিসি" : "New Policy"}</span>
                    </button>
                }
            />

            {/* Admin Note */}
            {!isAdmin && (
                <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-2">
                    <ShieldAlert className="size-4 shrink-0" />
                    <span>{isBn ? "পলিসি তৈরি, সম্পাদনা বা মুছে ফেলার জন্য ADMIN অ্যাকাউন্ট প্রয়োজন।" : "Creating, editing, or deleting legal policies requires an active ADMIN session."}</span>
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

            {/* Compact Single-Row Filter Bar */}
            <div className="p-3 rounded-2xl bg-surface border border-border">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="relative flex-1 max-w-md">
                        <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={isBn ? "শিরোনাম, ধরন বা স্লাগ খুঁজুন..." : "Search title, type or slug..."} className="w-full h-9 pl-9 pr-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground" />
                    </div>

                    <CustomSelect ariaLabel="Filter policies visibility" value={includeInactive ? "true" : "false"} onChange={(val) => setIncludeInactive(val === "true")} options={visibilityOptions} className="w-full sm:w-52" buttonClassName="h-9 px-3 text-xs" align="right" />

                    <div className="flex items-center justify-end gap-1.5 shrink-0">
                        {activeFilterCount > 0 && (
                            <button type="button" onClick={handleResetFilters} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-primary hover:bg-primary/10 transition-colors cursor-pointer">
                                <X className="size-3" />
                                <span>{isBn ? "মুছুন" : `Reset (${activeFilterCount})`}</span>
                            </button>
                        )}
                        <button type="button" onClick={() => void refetch()} disabled={isFetching} className="size-9 rounded-xl border border-border bg-background hover:bg-surface-secondary inline-flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-50" title={isBn ? "রিফ্রেশ" : "Refresh"}>
                            <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
                        </button>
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
