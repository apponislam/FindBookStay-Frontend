"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { TAdminAddress, useDeleteAddressMutation } from "@/redux/features/address/addressApi";
import { useLocale } from "@/hooks/useLocale";
import { getAddressErrorMessage } from "./addressConfig";
import { AddressTypeBadge } from "./AddressTypeBadge";

interface AddressDeleteModalProps {
    address: (TAdminAddress & { childrenCount?: number }) | null;
    onClose: () => void;
    onDeleted?: (message: string) => void;
}

/**
 * Inner keyed confirmation dialog so transient error state resets cleanly per selected address.
 */
const AddressDeleteDialogInner = ({
    address,
    onClose,
    onDeleted,
}: {
    address: TAdminAddress & { childrenCount?: number };
    onClose: () => void;
    onDeleted?: (message: string) => void;
}) => {
    const { isBn } = useLocale();
    const [deleteAddress, { isLoading }] = useDeleteAddressMutation();
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isLoading) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isLoading, onClose]);

    const hasChildren = (address.childrenCount ?? 0) > 0;

    const handleConfirmDelete = async () => {
        setErrorMessage("");
        try {
            await deleteAddress(address._id).unwrap();
            onDeleted?.(isBn ? "লোকেশন সফলভাবে মুছে ফেলা হয়েছে।" : "Location deleted successfully.");
            onClose();
        } catch (err) {
            setErrorMessage(
                getAddressErrorMessage(
                    err,
                    isBn
                        ? "লোকেশন মুছে ফেলা যায়নি। এর অধীনে থাকা সাব-লোকেশন আগে সরিয়ে নিন।"
                        : "Failed to delete location."
                )
            );
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
            <div
                className="absolute inset-0"
                onClick={() => {
                    if (!isLoading) onClose();
                }}
            />
            <div
                role="dialog"
                aria-modal="true"
                className="relative z-10 w-full max-w-md rounded-3xl bg-background border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            >
                <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-destructive/5">
                    <div className="flex items-center gap-2.5 text-destructive">
                        <div className="size-9 rounded-xl bg-destructive/15 flex items-center justify-center">
                            <Trash2 className="size-4.5" />
                        </div>
                        <h3 className="text-base font-extrabold">
                            {isBn ? "লোকেশন মুছে ফেলুন?" : "Delete Location?"}
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isLoading}
                        className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div className="p-3.5 rounded-2xl bg-surface border border-border flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-foreground truncate">{address.address}</span>
                        <AddressTypeBadge type={address.addressType} compact />
                    </div>

                    {hasChildren && (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold flex items-start gap-2">
                            <AlertTriangle className="size-4 shrink-0 mt-0.5" />
                            <span>
                                {isBn
                                    ? `এই লোকেশনের অধীনে ${address.childrenCount}টি সাব-লোকেশন যুক্ত আছে। ডিলিট করতে হলে আগে সেগুলো মুছে ফেলুন বা স্থানান্তর করুন।`
                                    : `${address.childrenCount} child location(s) are attached under this address. Backend rules prevent deleting a parent while children remain.`}
                            </span>
                        </div>
                    )}

                    {errorMessage && (
                        <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/25 text-destructive text-xs font-semibold">
                            {errorMessage}
                        </div>
                    )}

                    <p className="text-xs text-muted-foreground leading-relaxed">
                        {isBn
                            ? "এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না। আপনি কি নিশ্চিত যে আপনি এই প্রশাসনিক ঠিকানাটি মুছে ফেলতে চান?"
                            : "This action cannot be undone. Are you sure you want to permanently remove this administrative location?"}
                    </p>

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer"
                        >
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button
                            type="button"
                            onClick={handleConfirmDelete}
                            disabled={isLoading}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                        >
                            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isBn ? "হ্যাঁ, মুছে ফেলুন" : "Delete Permanently"}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * Reusable confirmation modal for deleting an administrative location, surfacing child-attachment warnings.
 */
export const AddressDeleteModal = ({ address, onClose, onDeleted }: AddressDeleteModalProps) => {
    if (!address) return null;
    return (
        <AddressDeleteDialogInner
            key={address._id}
            address={address}
            onClose={onClose}
            onDeleted={onDeleted}
        />
    );
};

export default AddressDeleteModal;

