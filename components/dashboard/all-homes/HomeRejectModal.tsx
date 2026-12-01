"use client";

import React, { useEffect, useState } from "react";
import { Ban, Loader2, X } from "lucide-react";
import { THome, useApproveOrRejectHomeMutation } from "@/redux/features/home/homeApi";
import { useLocale } from "@/hooks/useLocale";
import { getHomeErrorMessage } from "./homeConfig";

interface HomeRejectModalProps {
    home: THome | null;
    onClose: () => void;
    onSuccess?: (message: string) => void;
}

const RejectInner = ({ home, onClose, onSuccess }: { home: THome; onClose: () => void; onSuccess?: (message: string) => void }) => {
    const { isBn } = useLocale();
    const [approveOrReject, { isLoading }] = useApproveOrRejectHomeMutation();
    const [reason, setReason] = useState(home.rejectionReason || "");
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isLoading) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isLoading, onClose]);

    const handleReject = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = reason.trim();
        if (!trimmed) {
            setErrorMessage(isBn ? "প্রত্যাখ্যানের কারণ উল্লেখ করুন।" : "Please enter a rejection reason.");
            return;
        }
        setErrorMessage("");
        try {
            await approveOrReject({
                id: home._id,
                action: "REJECT",
                rejectionReason: trimmed,
            }).unwrap();
            onSuccess?.(isBn ? "লিস্টিংটি প্রত্যাখ্যান করা হয়েছে।" : "Home listing rejected successfully.");
            onClose();
        } catch (err) {
            setErrorMessage(getHomeErrorMessage(err, isBn ? "লিস্টিংটি প্রত্যাখ্যান করা যায়নি।" : "Failed to reject home listing."));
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
                            <Ban className="size-4.5" />
                        </div>
                        <h3 className="text-base font-extrabold">{isBn ? "লিস্টিং প্রত্যাখ্যান করুন" : "Reject Home Listing"}</h3>
                    </div>
                    <button type="button" onClick={onClose} disabled={isLoading} className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer">
                        <X className="size-4" />
                    </button>
                </div>

                <form onSubmit={handleReject} className="p-6 space-y-4">
                    <div className="p-3 rounded-2xl bg-surface border border-border">
                        <div className="text-xs text-muted-foreground font-semibold">{home.propertyNumber}</div>
                        <div className="text-sm font-bold text-foreground truncate">{home.title}</div>
                    </div>

                    {errorMessage && <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold">{errorMessage}</div>}

                    <div className="space-y-1.5">
                        <label htmlFor="home-reject-reason" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                            {isBn ? "প্রত্যাখ্যানের কারণ *" : "Rejection Reason *"}
                        </label>
                        <textarea
                            id="home-reject-reason"
                            rows={3}
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder={isBn ? "যেমন: ছবি অস্পষ্ট বা ঠিকানা অসম্পূর্ণ..." : "e.g. Blurry photos or incomplete property details..."}
                            className="w-full p-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs sm:text-sm font-medium text-foreground placeholder:text-muted-foreground resize-none"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
                        <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer">
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button type="submit" disabled={isLoading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60">
                            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isBn ? "প্রত্যাখ্যান নিশ্চিত করুন" : "Confirm Rejection"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/**
 * Reusable keyed modal for rejecting a home listing with a reason (`PATCH /homes/:id/approve-reject`).
 */
export const HomeRejectModal = ({ home, onClose, onSuccess }: HomeRejectModalProps) => {
    if (!home) return null;
    return <RejectInner key={home._id} home={home} onClose={onClose} onSuccess={onSuccess} />;
};

export default HomeRejectModal;
