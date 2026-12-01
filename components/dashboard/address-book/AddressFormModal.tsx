"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, ChevronDown, Loader2, MapPin, X } from "lucide-react";
import {
    ADMIN_ADDRESS_TYPES,
    TAddressTreeNode,
    TAdminAddress,
    TAdminAddressType,
    useCreateAddressMutation,
    useUpdateAddressMutation,
} from "@/redux/features/address/addressApi";
import { useLocale } from "@/hooks/useLocale";
import {
    ADDRESS_LEVEL_CONFIG,
    collectSubtreeIds,
    extractParentId,
    flattenAddressTree,
    getAddressErrorMessage,
} from "./addressConfig";
import { AddressTypeBadge } from "./AddressTypeBadge";

export type AddressFormMode =
    | { kind: "create"; defaultType?: TAdminAddressType; defaultParentId?: string; parentName?: string }
    | { kind: "edit"; address: TAdminAddress };

interface AddressFormModalProps {
    isOpen: boolean;
    mode: AddressFormMode | null;
    treeNodes: TAddressTreeNode[];
    onClose: () => void;
    onSuccess?: (message: string) => void;
}

/**
 * Inner keyed form dialog so initial field state derives cleanly without setState in effects.
 */
const AddressFormDialogInner = ({
    mode,
    treeNodes,
    onClose,
    onSuccess,
}: {
    mode: AddressFormMode;
    treeNodes: TAddressTreeNode[];
    onClose: () => void;
    onSuccess?: (message: string) => void;
}) => {
    const { isBn } = useLocale();
    const [createAddress, { isLoading: isCreating }] = useCreateAddressMutation();
    const [updateAddress, { isLoading: isUpdating }] = useUpdateAddressMutation();
    const isSaving = isCreating || isUpdating;

    const [addressType, setAddressType] = useState<TAdminAddressType>(() =>
        mode.kind === "edit" ? mode.address.addressType : mode.defaultType || "COUNTRY"
    );
    const [addressName, setAddressName] = useState(() =>
        mode.kind === "edit" ? mode.address.address : ""
    );
    const [upperLevelId, setUpperLevelId] = useState(() =>
        mode.kind === "edit"
            ? extractParentId(mode.address.upperLevelAddress)
            : mode.defaultParentId || ""
    );
    const [errorMessage, setErrorMessage] = useState("");

    // Close on Escape
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isSaving) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isSaving, onClose]);

    // Exclude edited node & descendants to prevent circular parent selection
    const parentOptions = useMemo(() => {
        const excluded =
            mode.kind === "edit" ? collectSubtreeIds(treeNodes, mode.address._id) : new Set<string>();
        const allFlat = flattenAddressTree(treeNodes, excluded);

        const suggestedType = ADDRESS_LEVEL_CONFIG[addressType]?.suggestedParent;
        if (!suggestedType) return allFlat;

        // Sort suggested parent level first while still allowing any ancestor if hierarchy skips a tier
        return [...allFlat].sort((a, b) => {
            const aMatch = a.addressType === suggestedType ? 0 : 1;
            const bMatch = b.addressType === suggestedType ? 0 : 1;
            if (aMatch !== bMatch) return aMatch - bMatch;
            return a.depth - b.depth;
        });
    }, [treeNodes, mode, addressType]);

    const isEdit = mode.kind === "edit";
    const suggestedParentType = ADDRESS_LEVEL_CONFIG[addressType]?.suggestedParent;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedName = addressName.trim();

        if (!trimmedName) {
            setErrorMessage(isBn ? "অবস্থানের নাম লিখুন।" : "Please enter a location name.");
            return;
        }
        if (trimmedName.length > 200) {
            setErrorMessage(
                isBn ? "নাম সর্বোচ্চ ২০০ অক্ষরের হতে পারবে।" : "Address name cannot exceed 200 characters."
            );
            return;
        }

        setErrorMessage("");
        const payload = {
            addressType,
            address: trimmedName,
            upperLevelAddress: upperLevelId || null,
        };

        try {
            if (isEdit) {
                await updateAddress({ id: mode.address._id, body: payload }).unwrap();
                onSuccess?.(isBn ? "ঠিকানা সফলভাবে আপডেট হয়েছে।" : "Address updated successfully.");
            } else {
                await createAddress(payload).unwrap();
                onSuccess?.(isBn ? "নতুন ঠিকানা সফলভাবে যুক্ত হয়েছে।" : "New address added successfully.");
            }
            onClose();
        } catch (err) {
            setErrorMessage(
                getAddressErrorMessage(
                    err,
                    isBn ? "ঠিকানা সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।" : "Failed to save address."
                )
            );
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
            <div
                className="absolute inset-0"
                onClick={() => {
                    if (!isSaving) onClose();
                }}
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="address-modal-title"
                className="relative z-10 w-full max-w-lg rounded-3xl bg-background border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            >
                {/* Modal Header */}
                <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-3 bg-surface/60">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <MapPin className="size-4.5" />
                        </div>
                        <div className="min-w-0">
                            <h2 id="address-modal-title" className="text-base font-extrabold text-foreground truncate">
                                {isEdit
                                    ? isBn
                                        ? "লোকেশন সম্পাদনা করুন"
                                        : "Edit Location"
                                    : mode.parentName
                                      ? isBn
                                          ? `"${mode.parentName}" এর অধীনে নতুন লোকেশন`
                                          : `Add Child Under "${mode.parentName}"`
                                      : isBn
                                        ? "নতুন প্রশাসনিক লোকেশন যুক্ত করুন"
                                        : "Add Administrative Location"}
                            </h2>
                            <p className="text-[11px] text-muted-foreground truncate">
                                {isBn
                                    ? "দেশ → বিভাগ → শহর → এলাকা → জোন ক্রম অনুসরণ করুন"
                                    : "Follow Country → State → City → Area → Zone hierarchy"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-secondary transition-colors cursor-pointer disabled:opacity-50"
                        aria-label="Close modal"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {errorMessage && (
                        <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/25 text-destructive text-xs font-semibold flex items-start gap-2">
                            <AlertCircle className="size-4 shrink-0 mt-0.5" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    {/* Address Level Selector */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                            {isBn ? "অবস্থানের ধরন *" : "Address Level *"}
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {ADMIN_ADDRESS_TYPES.map((typeOption) => {
                                const selected = addressType === typeOption;
                                const meta = ADDRESS_LEVEL_CONFIG[typeOption];
                                return (
                                    <button
                                        key={typeOption}
                                        type="button"
                                        onClick={() => {
                                            setAddressType(typeOption);
                                            if (typeOption === "COUNTRY") {
                                                setUpperLevelId("");
                                            }
                                        }}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                            selected
                                                ? "bg-primary text-primary-foreground border-primary shadow-xs"
                                                : "bg-surface border-border text-foreground hover:bg-surface-secondary"
                                        }`}
                                    >
                                        {isBn ? meta.labelBn : meta.labelEn}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Location Name */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <label htmlFor="address-name-input" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                {isBn ? "লোকেশনের নাম *" : "Location Name *"}
                            </label>
                            <AddressTypeBadge type={addressType} compact />
                        </div>
                        <input
                            id="address-name-input"
                            type="text"
                            value={addressName}
                            onChange={(e) => setAddressName(e.target.value)}
                            maxLength={200}
                            autoFocus
                            placeholder={
                                addressType === "COUNTRY"
                                    ? isBn
                                        ? "যেমন: Bangladesh"
                                        : "e.g. Bangladesh"
                                    : addressType === "STATE"
                                      ? isBn
                                          ? "যেমন: Dhaka Division"
                                          : "e.g. Dhaka Division"
                                      : addressType === "CITY"
                                        ? isBn
                                            ? "যেমন: Dhaka"
                                            : "e.g. Dhaka"
                                        : addressType === "AREA"
                                          ? isBn
                                              ? "যেমন: Gulshan"
                                              : "e.g. Gulshan"
                                          : isBn
                                            ? "যেমন: Block C / Sector 7"
                                            : "e.g. Block C / Sector 7"
                            }
                            className="w-full h-11 px-3.5 rounded-xl bg-input border border-border focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none text-sm font-semibold text-foreground"
                        />
                    </div>

                    {/* Parent Hierarchy Selector */}
                    <div className="space-y-1.5">
                        <label htmlFor="parent-address-select" className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
                            <span>{isBn ? "ঊর্ধ্বতন লোকেশন (Parent)" : "Upper-Level Parent"}</span>
                            {suggestedParentType && (
                                <span className="text-[10px] font-semibold normal-case text-primary">
                                    {isBn
                                        ? `প্রস্তাবিত: ${ADDRESS_LEVEL_CONFIG[suggestedParentType].labelBn}`
                                        : `Suggested: ${ADDRESS_LEVEL_CONFIG[suggestedParentType].labelEn}`}
                                </span>
                            )}
                        </label>
                        <div className="relative">
                            <select
                                id="parent-address-select"
                                value={upperLevelId}
                                onChange={(e) => setUpperLevelId(e.target.value)}
                                className="w-full h-11 pl-3.5 pr-9 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs sm:text-sm font-semibold text-foreground appearance-none cursor-pointer"
                            >
                                <option value="" className="bg-popover text-popover-foreground">
                                    {isBn ? "কোনো প্যারেন্ট নেই (শীর্ষ স্তর / Root)" : "None (Top-Level Root)"}
                                </option>
                                {parentOptions.map((opt) => (
                                    <option key={opt._id} value={opt._id} className="bg-popover text-popover-foreground">
                                        [{opt.addressType}] {opt.lineage}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="size-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSaving}
                            className="px-4 py-2.5 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground transition-colors cursor-pointer disabled:opacity-50"
                        >
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold shadow-sm shadow-primary/20 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                        >
                            {isSaving && <Loader2 className="size-3.5 animate-spin" />}
                            <span>
                                {isEdit
                                    ? isBn
                                        ? "পরিবর্তন সংরক্ষণ করুন"
                                        : "Save Changes"
                                    : isBn
                                      ? "লোকেশন তৈরি করুন"
                                      : "Create Location"}
                            </span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/**
 * Reusable Create / Edit / Add-Child modal for the administrative Address hierarchy.
 */
export const AddressFormModal = ({
    isOpen,
    mode,
    treeNodes,
    onClose,
    onSuccess,
}: AddressFormModalProps) => {
    if (!isOpen || !mode) return null;

    const modalKey =
        mode.kind === "edit"
            ? `edit-${mode.address._id}`
            : `create-${mode.defaultType || "COUNTRY"}-${mode.defaultParentId || "root"}`;

    return (
        <AddressFormDialogInner
            key={modalKey}
            mode={mode}
            treeNodes={treeNodes}
            onClose={onClose}
            onSuccess={onSuccess}
        />
    );
};

export default AddressFormModal;

