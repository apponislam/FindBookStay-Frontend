"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Trash2, X } from "lucide-react";
import { TPolicy, useDeletePolicyByIdMutation } from "@/redux/features/policy/policyApi";
import { useLocale } from "@/hooks/useLocale";
import { getPolicyErrorMessage } from "./policyConfig";
import { PolicyTypeBadge } from "./PolicyTypeBadge";

interface PolicyDeleteModalProps {
    policy: TPolicy | null;
    onClose: () => void;
    onDeleted?: (message: string) => void;
}

const DeleteInner = ({ policy, onClose, onDeleted }: { policy: TPolicy; onClose: () => void; onDeleted?: (message: string) => void }) => {
    const { isBn } = useLocale();
    const [deletePolicy, { isLoading }] = useDeletePolicyByIdMutation();
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isLoading) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isLoading, onClose]);

    const handleConfirmDelete = async () => {
        setErrorMessage("");
        try {
            await deletePolicy(policy._id).unwrap();
            onDeleted?.(isBn ? "পলিসি সফলভাবে মুছে ফেলা হয়েছে।" : "Policy document deleted successfully.");
            onClose();
        } catch (err) {
            setErrorMessage(getPolicyErrorMessage(err, isBn ? "পলিসি মুছে ফেলা যায়নি।" : "Failed to delete policy document."));
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div
                className="absolute inset-0"
                onClick={() => {
                    if (!isLoading) onClose();
                }}
            />
            <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-md rounded-3xl bg-background border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
                <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-red-500/10">
                    <div className="flex items-center gap-2.5 text-red-600 dark:text-red-400">
                        <div className="size-9 rounded-xl bg-red-500/15 flex items-center justify-center">
                            <Trash2 className="size-4.5" />
                        </div>
                        <h3 className="text-base font-extrabold">{isBn ? "পলিসি মুছে ফেলবেন?" : "Delete Policy Document?"}</h3>
                    </div>
                    <button type="button" onClick={onClose} disabled={isLoading} className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer">
                        <X className="size-4" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div className="p-3.5 rounded-2xl bg-surface border border-border space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                            <PolicyTypeBadge type={policy.type} />
                            <span className="text-[11px] font-bold text-muted-foreground">v{policy.version || "1.0"}</span>
                        </div>
                        <div className="text-sm font-bold text-foreground">{policy.title}</div>
                        {policy.slug && <div className="text-xs text-muted-foreground font-mono">/{policy.slug}</div>}
                    </div>

                    {errorMessage && <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold">{errorMessage}</div>}

                    <p className="text-xs text-muted-foreground leading-relaxed">{isBn ? "এই লিগ্যাল পলিসি ডকুমেন্টটি ডেটাবেস থেকে স্থায়ীভাবে মুছে যাবে। আপনি কি নিশ্চিত?" : "This policy document will be permanently removed from the database."}</p>

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                        <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer">
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button type="button" onClick={handleConfirmDelete} disabled={isLoading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60">
                            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isBn ? "হ্যাঁ, মুছে ফেলুন" : "Delete Policy"}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * Reusable confirmation modal for deleting a policy (`DELETE /policies/:id`).
 */
export const PolicyDeleteModal = ({ policy, onClose, onDeleted }: PolicyDeleteModalProps) => {
    if (!policy) return null;
    return <DeleteInner key={policy._id} policy={policy} onClose={onClose} onDeleted={onDeleted} />;
};

export default PolicyDeleteModal;
