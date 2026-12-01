"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Trash2, X } from "lucide-react";
import { THome, useDeleteHomeMutation } from "@/redux/features/home/homeApi";
import { useLocale } from "@/hooks/useLocale";
import { getHomeErrorMessage } from "./homeConfig";
import { HomeListingStatusBadge } from "./HomeStatusBadge";

interface HomeDeleteModalProps {
    home: THome | null;
    onClose: () => void;
    onDeleted?: (message: string) => void;
}

const DeleteInner = ({ home, onClose, onDeleted }: { home: THome; onClose: () => void; onDeleted?: (message: string) => void }) => {
    const { isBn } = useLocale();
    const [deleteHome, { isLoading }] = useDeleteHomeMutation();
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
            await deleteHome(home._id).unwrap();
            onDeleted?.(isBn ? "হোম লিস্টিংটি সফলভাবে মুছে ফেলা হয়েছে।" : "Home listing deleted successfully.");
            onClose();
        } catch (err) {
            setErrorMessage(getHomeErrorMessage(err, isBn ? "লিস্টিংটি মুছে ফেলা যায়নি।" : "Failed to delete home listing."));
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
                        <h3 className="text-base font-extrabold">{isBn ? "লিস্টিং মুছে ফেলবেন?" : "Delete Home Listing?"}</h3>
                    </div>
                    <button type="button" onClick={onClose} disabled={isLoading} className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer">
                        <X className="size-4" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div className="p-3.5 rounded-2xl bg-surface border border-border space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-primary">{home.propertyNumber}</span>
                            <HomeListingStatusBadge status={home.status} />
                        </div>
                        <div className="text-sm font-bold text-foreground truncate">{home.title}</div>
                        <div className="text-xs text-muted-foreground truncate">
                            {home.location?.area}, {home.location?.city}
                        </div>
                    </div>

                    {errorMessage && <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold">{errorMessage}</div>}

                    <p className="text-xs text-muted-foreground leading-relaxed">{isBn ? "এই প্রপার্টি লিস্টিংটি তালিকা থেকে সরিয়ে ফেলা হবে। আপনি কি নিশ্চিত?" : "This property listing will be soft-deleted and removed from public search."}</p>

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                        <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer">
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button type="button" onClick={handleConfirmDelete} disabled={isLoading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60">
                            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isBn ? "হ্যাঁ, মুছে ফেলুন" : "Delete Listing"}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * Reusable confirmation modal for deleting a home listing (`DELETE /homes/:id`).
 */
export const HomeDeleteModal = ({ home, onClose, onDeleted }: HomeDeleteModalProps) => {
    if (!home) return null;
    return <DeleteInner key={home._id} home={home} onClose={onClose} onDeleted={onDeleted} />;
};

export default HomeDeleteModal;
