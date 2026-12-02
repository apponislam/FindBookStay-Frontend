"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, FileText, Loader2, X } from "lucide-react";
import {
    POLICY_TYPES,
    TPolicy,
    useUpdatePolicyByIdMutation,
    useUpsertPolicyMutation,
} from "@/redux/features/policy/policyApi";
import { useLocale } from "@/hooks/useLocale";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import {
    getPolicyErrorMessage,
    getPolicyTypeMeta,
    isPresetPolicyType,
} from "./policyConfig";

export type PolicyFormMode =
    | { kind: "create"; defaultType?: string }
    | { kind: "edit"; policy: TPolicy };

interface PolicyFormModalProps {
    isOpen: boolean;
    mode: PolicyFormMode | null;
    onClose: () => void;
    onSuccess?: (message: string) => void;
}

const PolicyFormInner = ({
    mode,
    onClose,
    onSuccess,
}: {
    mode: PolicyFormMode;
    onClose: () => void;
    onSuccess?: (message: string) => void;
}) => {
    const { isBn } = useLocale();
    const [upsertPolicy, { isLoading: isUpserting }] = useUpsertPolicyMutation();
    const [updatePolicyById, { isLoading: isUpdating }] = useUpdatePolicyByIdMutation();
    const isSaving = isUpserting || isUpdating;
    const isEdit = mode.kind === "edit";

    const initialType =
        mode.kind === "edit" ? mode.policy.type : mode.defaultType || "PRIVACY_POLICY";
    const initialPreset = isPresetPolicyType(initialType) ? initialType : "CUSTOM";

    const [typePreset, setTypePreset] = useState<string>(initialPreset);
    const [customType, setCustomType] = useState<string>(() =>
        initialPreset === "CUSTOM" ? initialType : ""
    );
    const [title, setTitle] = useState<string>(() =>
        mode.kind === "edit"
            ? mode.policy.title
            : getPolicyTypeMeta(initialType).defaultTitleEn
    );
    const [content, setContent] = useState<string>(() =>
        mode.kind === "edit" ? mode.policy.content : ""
    );
    const [isActive, setIsActive] = useState<boolean>(() =>
        mode.kind === "edit" ? mode.policy.isActive : true
    );
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isSaving) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isSaving, onClose]);

    const typeOptions: CustomSelectOption[] = useMemo(
        () => [
            ...POLICY_TYPES.map((t) => {
                const meta = getPolicyTypeMeta(t);
                return {
                    value: t,
                    label: isBn ? meta.labelBn : meta.labelEn,
                };
            }),
            {
                value: "CUSTOM",
                label: isBn ? "কাস্টম পলিসি ধরন" : "Custom Policy Type",
            },
        ],
        [isBn]
    );

    const handleTypePresetChange = (nextVal: string) => {
        setTypePreset(nextVal);
        if (!isEdit && nextVal !== "CUSTOM") {
            const meta = getPolicyTypeMeta(nextVal);
            setTitle(meta.defaultTitleEn);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const resolvedType = (typePreset === "CUSTOM" ? customType : typePreset).trim();
        const trimmedTitle = title.trim();
        const trimmedContent = content.trim();

        if (!resolvedType) {
            setErrorMessage(
                isBn ? "পলিসির ধরন (Type) লিখুন।" : "Please specify a policy type."
            );
            return;
        }
        if (!trimmedTitle) {
            setErrorMessage(isBn ? "পলিসির শিরোনাম লিখুন।" : "Please provide a policy title.");
            return;
        }
        if (!trimmedContent) {
            setErrorMessage(
                isBn ? "পলিসির বিষয়বস্তু লিখুন।" : "Policy content cannot be empty."
            );
            return;
        }

        const payload = {
            type: resolvedType.toUpperCase().replace(/-/g, "_"),
            title: trimmedTitle,
            content: trimmedContent,
            isActive,
        };

        setErrorMessage("");
        try {
            if (isEdit) {
                await updatePolicyById({ id: mode.policy._id, body: payload }).unwrap();
                onSuccess?.(isBn ? "পলিসি সফলভাবে আপডেট হয়েছে।" : "Policy updated successfully.");
            } else {
                await upsertPolicy(payload).unwrap();
                onSuccess?.(isBn ? "পলিসি সফলভাবে সংরক্ষণ হয়েছে।" : "Policy saved successfully.");
            }
            onClose();
        } catch (err) {
            setErrorMessage(
                getPolicyErrorMessage(
                    err,
                    isBn ? "পলিসি সংরক্ষণ করা যায়নি।" : "Failed to save policy."
                )
            );
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div
                className="absolute inset-0"
                onClick={() => {
                    if (!isSaving) onClose();
                }}
            />
            <div
                role="dialog"
                aria-modal="true"
                className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-background border border-border shadow-2xl overflow-visible animate-in zoom-in-95 duration-150"
            >
                {/* Header */}
                <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-3 bg-surface rounded-t-3xl shrink-0">
                    <div className="flex items-center gap-2.5">
                        <div className="size-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                            <FileText className="size-4.5" />
                        </div>
                        <div>
                            <h2 className="text-base font-extrabold text-foreground">
                                {isEdit
                                    ? isBn
                                        ? "পলিসি সম্পাদনা করুন"
                                        : "Edit Policy Document"
                                    : isBn
                                      ? "নতুন / আপসার্ট পলিসি"
                                      : "Create or Update Policy"}
                            </h2>
                            <p className="text-[11px] text-muted-foreground">
                                {isEdit
                                    ? isBn
                                        ? "পলিসির শিরোনাম ও বিষয়বস্তু পরিবর্তন করুন"
                                        : "Update policy document title, content, or status"
                                    : isBn
                                      ? "একই টাইপ আগে থেকে থাকলে স্বয়ংক্রিয়ভাবে আপডেট হবে"
                                      : "Saving with an existing policy type updates that document automatically"}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSaving}
                        className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-secondary cursor-pointer"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto scrollbar-thin">
                    {errorMessage && (
                        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold flex items-start gap-2">
                            <AlertCircle className="size-4 shrink-0 mt-0.5" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    {/* Policy Type */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                            {isBn ? "পলিসির ধরন *" : "Policy Type *"}
                        </label>
                        <CustomSelect
                            ariaLabel="Select policy type"
                            value={typePreset}
                            onChange={handleTypePresetChange}
                            options={typeOptions}
                        />
                    </div>

                    {/* Custom Type Input if CUSTOM */}
                    {typePreset === "CUSTOM" && (
                        <div className="space-y-1.5">
                            <label
                                htmlFor="policy-custom-type-input"
                                className="text-xs font-bold uppercase tracking-wider text-muted-foreground block"
                            >
                                {isBn ? "কাস্টম টাইপ কী *" : "Custom Type Key *"}
                            </label>
                            <input
                                id="policy-custom-type-input"
                                type="text"
                                value={customType}
                                onChange={(e) => setCustomType(e.target.value)}
                                placeholder="e.g. COOKIE_POLICY"
                                className="w-full h-10 px-3.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs sm:text-sm font-bold uppercase text-foreground"
                            />
                        </div>
                    )}

                    {/* Title */}
                    <div className="space-y-1.5">
                        <label
                            htmlFor="policy-title-input"
                            className="text-xs font-bold uppercase tracking-wider text-muted-foreground block"
                        >
                            {isBn ? "শিরোনাম *" : "Document Title *"}
                        </label>
                        <input
                            id="policy-title-input"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g. Privacy Policy"
                            className="w-full h-10 px-3.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-sm font-semibold text-foreground"
                        />
                    </div>

                    {/* Content */}
                    <div className="space-y-1.5">
                        <label
                            htmlFor="policy-content-textarea"
                            className="text-xs font-bold uppercase tracking-wider text-muted-foreground block"
                        >
                            {isBn ? "মূল বিষয়বস্তু (টেক্সট বা HTML) *" : "Policy Content (Text or HTML) *"}
                        </label>
                        <textarea
                            id="policy-content-textarea"
                            rows={8}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder={
                                isBn
                                    ? "পলিসির পূর্ণ বিবরণ এখানে লিখুন..."
                                    : "Write or paste the full policy terms and clauses..."
                            }
                            className="w-full p-3.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs sm:text-sm font-medium text-foreground placeholder:text-muted-foreground resize-y"
                        />
                    </div>

                    {/* Active Visibility Switch */}
                    <div className="p-3 rounded-2xl bg-surface border border-border flex items-center justify-between gap-3">
                        <div>
                            <div className="text-xs font-bold text-foreground">
                                {isBn ? "সক্রিয় ও প্রকাশিত" : "Active & Published"}
                            </div>
                            <div className="text-[11px] text-muted-foreground">
                                {isBn
                                    ? "বন্ধ রাখলে পাবলিক পেজে ডকুমেন্টটি দেখাবে না।"
                                    : "Inactive policies are hidden from public policy endpoints."}
                            </div>
                        </div>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={isActive}
                            onClick={() => setIsActive((v) => !v)}
                            className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                                isActive ? "bg-primary" : "bg-surface-secondary border border-border"
                            }`}
                        >
                            <span
                                className={`block size-4.5 rounded-full bg-white shadow-xs transition-transform ${
                                    isActive ? "translate-x-5.5" : "translate-x-0.5"
                                }`}
                            />
                        </button>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSaving}
                            className="px-4 py-2.5 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer"
                        >
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                        >
                            {isSaving && <Loader2 className="size-3.5 animate-spin" />}
                            <span>
                                {isEdit
                                    ? isBn
                                        ? "পরিবর্তন সংরক্ষণ"
                                        : "Save Changes"
                                    : isBn
                                      ? "পলিসি সংরক্ষণ"
                                      : "Save Policy"}
                            </span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/**
 * Reusable keyed dialog for creating/upserting or updating a policy document.
 */
export const PolicyFormModal = ({ isOpen, mode, onClose, onSuccess }: PolicyFormModalProps) => {
    if (!isOpen || !mode) return null;
    const modalKey =
        mode.kind === "edit"
            ? `edit-${mode.policy._id}`
            : `create-${mode.defaultType || "PRIVACY_POLICY"}`;
    return <PolicyFormInner key={modalKey} mode={mode} onClose={onClose} onSuccess={onSuccess} />;
};

export default PolicyFormModal;
