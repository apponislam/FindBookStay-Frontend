"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Trash2, X } from "lucide-react";
import { TFAQ, useDeleteFAQMutation } from "@/redux/features/faq/faqApi";
import { useLocale } from "@/hooks/useLocale";
import { getFAQErrorMessage } from "./faqConfig";
import { FAQCategoryBadge } from "./FAQCategoryBadge";

interface FAQDeleteModalProps {
    faq: TFAQ | null;
    onClose: () => void;
    onDeleted?: (message: string) => void;
}

const FAQDeleteInner = ({ faq, onClose, onDeleted }: { faq: TFAQ; onClose: () => void; onDeleted?: (message: string) => void }) => {
    const { isBn } = useLocale();
    const [deleteFAQ, { isLoading }] = useDeleteFAQMutation();
    const [hardDelete, setHardDelete] = useState(false);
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
            await deleteFAQ({ id: faq._id, hardDelete }).unwrap();
            onDeleted?.(hardDelete ? (isBn ? "FAQ স্থায়ীভাবে মুছে ফেলা হয়েছে।" : "FAQ permanently deleted.") : isBn ? "FAQ আর্কাইভ / মুছে ফেলা হয়েছে।" : "FAQ deleted successfully.");
            onClose();
        } catch (err) {
            setErrorMessage(getFAQErrorMessage(err, isBn ? "FAQ মুছে ফেলা যায়নি।" : "Failed to delete FAQ."));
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
                        <h3 className="text-base font-extrabold">{isBn ? "FAQ মুছে ফেলবেন?" : "Delete FAQ?"}</h3>
                    </div>
                    <button type="button" onClick={onClose} disabled={isLoading} className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer">
                        <X className="size-4" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div className="p-3.5 rounded-2xl bg-surface border border-border space-y-2">
                        <FAQCategoryBadge category={faq.category} />
                        <div className="text-sm font-bold text-foreground">{faq.question}</div>
                    </div>

                    {errorMessage && <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold">{errorMessage}</div>}

                    <label className="p-3 rounded-xl bg-surface border border-border flex items-start gap-2.5 cursor-pointer">
                        <input type="checkbox" checked={hardDelete} onChange={(e) => setHardDelete(e.target.checked)} className="mt-0.5 rounded border-border accent-red-600 cursor-pointer" />
                        <div className="text-xs">
                            <div className="font-bold text-foreground">{isBn ? "স্থায়ীভাবে ডিলিট করুন (Hard Delete)" : "Permanently remove (Hard Delete)"}</div>
                            <div className="text-[11px] text-muted-foreground">{isBn ? "চেক না করলে শুধু সফট-ডিলিট হবে।" : "Leave unchecked for soft delete (`isDeleted: true`)."}</div>
                        </div>
                    </label>

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                        <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer">
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button type="button" onClick={handleConfirmDelete} disabled={isLoading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60">
                            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isBn ? "হ্যাঁ, মুছে ফেলুন" : "Confirm Delete"}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * Reusable confirmation modal for deleting an FAQ (`DELETE /faqs/:id?hardDelete=...`).
 */
export const FAQDeleteModal = ({ faq, onClose, onDeleted }: FAQDeleteModalProps) => {
    if (!faq) return null;
    return <FAQDeleteInner key={faq._id} faq={faq} onClose={onClose} onDeleted={onDeleted} />;
};

export default FAQDeleteModal;
