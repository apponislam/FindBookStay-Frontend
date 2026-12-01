"use client";

import React, { useEffect } from "react";
import { Calendar, Edit3, FileText, Trash2, User, X } from "lucide-react";
import { TPolicy } from "@/redux/features/policy/policyApi";
import { useLocale } from "@/hooks/useLocale";
import { extractPolicyEditor, formatPolicyDate } from "./policyConfig";
import { PolicyStatusBadge, PolicyTypeBadge } from "./PolicyTypeBadge";

interface PolicyPreviewModalProps {
    policy: TPolicy | null;
    isAdmin: boolean;
    onClose: () => void;
    onEdit: (policy: TPolicy) => void;
    onDelete: (policy: TPolicy) => void;
}

const PreviewInner = ({ policy, isAdmin, onClose, onEdit, onDelete }: { policy: TPolicy; isAdmin: boolean; onClose: () => void; onEdit: (policy: TPolicy) => void; onDelete: (policy: TPolicy) => void }) => {
    const { isBn } = useLocale();
    const editor = extractPolicyEditor(policy.lastUpdatedBy);

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="absolute inset-0" onClick={onClose} />
            <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl bg-background border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
                {/* Header */}
                <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-3 bg-surface shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="size-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
                            <FileText className="size-4.5" />
                        </div>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                                <PolicyTypeBadge type={policy.type} />
                                <PolicyStatusBadge isActive={policy.isActive} />
                                <span className="px-2 py-0.5 rounded-md bg-surface-secondary border border-border text-[10px] font-extrabold text-foreground">v{policy.version || "1.0"}</span>
                            </div>
                            <h2 className="text-base font-extrabold text-foreground truncate mt-1">{policy.title}</h2>
                        </div>
                    </div>

                    <button type="button" onClick={onClose} className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-secondary cursor-pointer shrink-0" aria-label="Close modal">
                        <X className="size-4" />
                    </button>
                </div>

                {/* Metadata Strip */}
                <div className="px-6 py-2.5 border-b border-border bg-surface-secondary/50 flex flex-wrap items-center gap-4 text-[11px] font-semibold text-muted-foreground shrink-0">
                    {policy.slug && <span className="font-mono text-foreground">/{policy.slug}</span>}
                    <span className="inline-flex items-center gap-1">
                        <Calendar className="size-3.5 text-primary" />
                        Effective: {formatPolicyDate(policy.effectiveDate, isBn)}
                    </span>
                    {editor && (
                        <span className="inline-flex items-center gap-1">
                            <User className="size-3.5 text-primary" />
                            Updated by {editor.name}
                        </span>
                    )}
                </div>

                {/* Body Content */}
                <div className="p-6 overflow-y-auto scrollbar-thin">
                    <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border text-xs sm:text-sm text-foreground leading-relaxed whitespace-pre-wrap">{policy.content}</div>
                </div>

                {/* Footer */}
                <div className="px-6 py-3.5 border-t border-border bg-surface flex items-center justify-between gap-2 shrink-0">
                    {isAdmin ? (
                        <div className="flex items-center gap-2">
                            <button type="button" onClick={() => onEdit(policy)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold transition-colors cursor-pointer">
                                <Edit3 className="size-3.5" />
                                <span>{isBn ? "সম্পাদনা করুন" : "Edit Policy"}</span>
                            </button>
                            <button type="button" onClick={() => onDelete(policy)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-600 text-red-700 dark:text-red-300 hover:text-white border border-red-500/30 text-xs font-bold transition-colors cursor-pointer">
                                <Trash2 className="size-3.5" />
                                <span>{isBn ? "মুছে ফেলুন" : "Delete"}</span>
                            </button>
                        </div>
                    ) : (
                        <span />
                    )}

                    <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-border bg-background hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer">
                        {isBn ? "বন্ধ করুন" : "Close"}
                    </button>
                </div>
            </div>
        </div>
    );
};

/**
 * Reusable full-document preview modal for inspecting policy content.
 */
export const PolicyPreviewModal = ({ policy, isAdmin, onClose, onEdit, onDelete }: PolicyPreviewModalProps) => {
    if (!policy) return null;
    return <PreviewInner key={policy._id} policy={policy} isAdmin={isAdmin} onClose={onClose} onEdit={onEdit} onDelete={onDelete} />;
};

export default PolicyPreviewModal;
