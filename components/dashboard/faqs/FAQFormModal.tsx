"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, HelpCircle, Loader2, Plus, X } from "lucide-react";
import { FAQ_CATEGORIES, FAQCategory, TFAQ, useCreateFAQMutation, useUpdateFAQMutation } from "@/redux/features/faq/faqApi";
import { useLocale } from "@/hooks/useLocale";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import { FAQ_CATEGORY_CONFIG, getFAQErrorMessage } from "./faqConfig";

export type FAQFormMode = { kind: "create"; defaultCategory?: FAQCategory } | { kind: "edit"; faq: TFAQ };

interface FAQFormModalProps {
    isOpen: boolean;
    mode: FAQFormMode | null;
    onClose: () => void;
    onSuccess?: (message: string) => void;
}

const FAQFormInner = ({ mode, onClose, onSuccess }: { mode: FAQFormMode; onClose: () => void; onSuccess?: (message: string) => void }) => {
    const { isBn } = useLocale();
    const [createFAQ, { isLoading: isCreating }] = useCreateFAQMutation();
    const [updateFAQ, { isLoading: isUpdating }] = useUpdateFAQMutation();
    const isSaving = isCreating || isUpdating;
    const isEdit = mode.kind === "edit";

    const [question, setQuestion] = useState(() => (mode.kind === "edit" ? mode.faq.question : ""));
    const [answer, setAnswer] = useState(() => (mode.kind === "edit" ? mode.faq.answer : ""));
    const [category, setCategory] = useState<FAQCategory>(() => (mode.kind === "edit" ? mode.faq.category : mode.defaultCategory || "GENERAL"));
    const [tags, setTags] = useState<string[]>(() => (mode.kind === "edit" ? mode.faq.tags || [] : []));
    const [tagInput, setTagInput] = useState("");
    const [order, setOrder] = useState<string>(() => (mode.kind === "edit" ? String(mode.faq.order ?? 0) : ""));
    const [isActive, setIsActive] = useState<boolean>(() => (mode.kind === "edit" ? mode.faq.isActive : true));
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isSaving) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isSaving, onClose]);

    const categoryOptions: CustomSelectOption[] = useMemo(
        () =>
            FAQ_CATEGORIES.map((cat) => ({
                value: cat,
                label: isBn ? FAQ_CATEGORY_CONFIG[cat].labelBn : FAQ_CATEGORY_CONFIG[cat].labelEn,
            })),
        [isBn],
    );

    const addTagFromInput = (raw: string) => {
        const parts = raw
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);
        if (parts.length === 0) return;
        setTags((prev) => Array.from(new Set([...prev, ...parts])));
        setTagInput("");
    };

    const handleTagChange = (val: string) => {
        if (val.includes(",")) {
            addTagFromInput(val);
        } else {
            setTagInput(val);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedQ = question.trim();
        const trimmedA = answer.trim();

        if (trimmedQ.length < 5 || trimmedQ.length > 300) {
            setErrorMessage(isBn ? "প্রশ্নটি কমপক্ষে ৫ এবং সর্বোচ্চ ৩০০ অক্ষরের হতে হবে।" : "Question must be between 5 and 300 characters.");
            return;
        }
        if (trimmedA.length < 5) {
            setErrorMessage(isBn ? "উত্তর কমপক্ষে ৫ অক্ষরের হতে হবে।" : "Answer must be at least 5 characters.");
            return;
        }

        const pendingTags = tagInput.trim()
            ? Array.from(
                  new Set([
                      ...tags,
                      ...tagInput
                          .split(",")
                          .map((t) => t.trim())
                          .filter(Boolean),
                  ]),
              )
            : tags;

        const parsedOrder = order.trim() !== "" ? Number(order.trim()) : undefined;

        setErrorMessage("");
        try {
            if (isEdit) {
                await updateFAQ({
                    id: mode.faq._id,
                    body: {
                        question: trimmedQ,
                        answer: trimmedA,
                        category,
                        tags: pendingTags,
                        ...(parsedOrder !== undefined && !Number.isNaN(parsedOrder) && { order: parsedOrder }),
                        isActive,
                    },
                }).unwrap();
                onSuccess?.(isBn ? "FAQ সফলভাবে আপডেট হয়েছে।" : "FAQ updated successfully.");
            } else {
                await createFAQ({
                    question: trimmedQ,
                    answer: trimmedA,
                    category,
                    tags: pendingTags,
                    ...(parsedOrder !== undefined && !Number.isNaN(parsedOrder) && { order: parsedOrder }),
                    isActive,
                }).unwrap();
                onSuccess?.(isBn ? "নতুন FAQ তৈরি হয়েছে।" : "FAQ created successfully.");
            }
            onClose();
        } catch (err) {
            setErrorMessage(getFAQErrorMessage(err, isBn ? "FAQ সংরক্ষণ করা যায়নি।" : "Failed to save FAQ."));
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
            <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-xl max-h-[90vh] flex flex-col rounded-3xl bg-background border border-border shadow-2xl overflow-visible animate-in zoom-in-95 duration-150">
                <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-3 bg-surface rounded-t-3xl shrink-0">
                    <div className="flex items-center gap-2.5">
                        <div className="size-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                            <HelpCircle className="size-4.5" />
                        </div>
                        <div>
                            <h2 className="text-base font-extrabold text-foreground">{isEdit ? (isBn ? "FAQ সম্পাদনা করুন" : "Edit FAQ Entry") : isBn ? "নতুন FAQ যোগ করুন" : "Create New FAQ"}</h2>
                            <p className="text-[11px] text-muted-foreground">{isBn ? "প্রশ্ন, উত্তর ও ক্যাটাগরি দিয়ে সহায়তা কেন্দ্র আপডেট করুন" : "Publish clear answers organized by category & display order"}</p>
                        </div>
                    </div>

                    <button type="button" onClick={onClose} disabled={isSaving} className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-secondary cursor-pointer">
                        <X className="size-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto scrollbar-thin">
                    {errorMessage && (
                        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold flex items-start gap-2">
                            <AlertCircle className="size-4 shrink-0 mt-0.5" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    {/* Category & Display Order */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2 space-y-1.5">
                            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">{isBn ? "ক্যাটাগরি *" : "Category *"}</label>
                            <CustomSelect ariaLabel="Select FAQ category" value={category} onChange={(val) => setCategory(val as FAQCategory)} options={categoryOptions} />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="faq-order-input" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                {isBn ? "ক্রম (Order)" : "Order"}
                            </label>
                            <input id="faq-order-input" type="number" min={0} value={order} onChange={(e) => setOrder(e.target.value)} placeholder={isBn ? "স্বয়ংক্রিয়" : "Auto"} className="w-full h-10 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs sm:text-sm font-bold text-foreground placeholder:text-muted-foreground" />
                        </div>
                    </div>

                    {/* Question */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <label htmlFor="faq-question-input" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                {isBn ? "প্রশ্ন *" : "Question *"}
                            </label>
                            <span className="text-[11px] font-semibold text-muted-foreground">{question.length}/300</span>
                        </div>
                        <input
                            id="faq-question-input"
                            type="text"
                            maxLength={300}
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            placeholder={isBn ? "যেমন: আমি কীভাবে বাসা ভাড়ার পোস্ট দেব?" : "e.g. How do I verify my rental property listing?"}
                            className="w-full h-11 px-3.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-sm font-semibold text-foreground placeholder:text-muted-foreground"
                        />
                    </div>

                    {/* Answer */}
                    <div className="space-y-1.5">
                        <label htmlFor="faq-answer-input" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                            {isBn ? "উত্তর *" : "Answer *"}
                        </label>
                        <textarea
                            id="faq-answer-input"
                            rows={4}
                            value={answer}
                            onChange={(e) => setAnswer(e.target.value)}
                            placeholder={isBn ? "বিস্তারিত ও স্পষ্ট উত্তর লিখুন..." : "Provide a clear, detailed answer..."}
                            className="w-full p-3.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs sm:text-sm font-medium text-foreground placeholder:text-muted-foreground resize-y"
                        />
                    </div>

                    {/* Tags (comma triggered chips) */}
                    <div className="space-y-1.5">
                        <label htmlFor="faq-tags-input" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                            {isBn ? "ট্যাগস (কমা দিয়ে আলাদা করুন)" : "Tags (Comma Separated)"}
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                id="faq-tags-input"
                                type="text"
                                value={tagInput}
                                onChange={(e) => handleTagChange(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        addTagFromInput(tagInput);
                                    }
                                }}
                                placeholder="e.g. verification, rent, refund,"
                                className="w-full h-10 px-3.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground"
                            />
                            <button type="button" onClick={() => addTagFromInput(tagInput)} className="h-10 px-3 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground inline-flex items-center gap-1 cursor-pointer shrink-0">
                                <Plus className="size-3.5" />
                                <span>{isBn ? "যোগ" : "Add"}</span>
                            </button>
                        </div>

                        {tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                                {tags.map((tag) => (
                                    <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary/15 text-primary border border-primary/25 text-xs font-bold">
                                        <span>#{tag}</span>
                                        <button type="button" onClick={() => setTags((prev) => prev.filter((t) => t !== tag))} className="hover:text-red-500 cursor-pointer" aria-label={`Remove ${tag}`}>
                                            <X className="size-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Published Toggle */}
                    <div className="p-3 rounded-2xl bg-surface border border-border flex items-center justify-between gap-3">
                        <div>
                            <div className="text-xs font-bold text-foreground">{isBn ? "পাবলিক পেজে দেখান" : "Published Visibility"}</div>
                            <div className="text-[11px] text-muted-foreground">{isBn ? "বন্ধ রাখলে শুধু অ্যাডমিন ড্যাশবোর্ডে দেখাবে।" : "Inactive FAQs remain hidden from public visitors."}</div>
                        </div>
                        <button type="button" role="switch" aria-checked={isActive} onClick={() => setIsActive((v) => !v)} className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${isActive ? "bg-primary" : "bg-surface-secondary border border-border"}`}>
                            <span className={`block size-4.5 rounded-full bg-white shadow-xs transition-transform ${isActive ? "translate-x-5.5" : "translate-x-0.5"}`} />
                        </button>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
                        <button type="button" onClick={onClose} disabled={isSaving} className="px-4 py-2.5 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer">
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button type="submit" disabled={isSaving} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60">
                            {isSaving && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isEdit ? (isBn ? "আপডেট করুন" : "Save Changes") : isBn ? "FAQ তৈরি করুন" : "Create FAQ"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/**
 * Reusable keyed modal for creating and editing FAQ items (`POST /faqs`, `PATCH /faqs/:id`).
 */
export const FAQFormModal = ({ isOpen, mode, onClose, onSuccess }: FAQFormModalProps) => {
    if (!isOpen || !mode) return null;
    const modalKey = mode.kind === "edit" ? `edit-${mode.faq._id}` : `create-${mode.defaultCategory || "GENERAL"}`;
    return <FAQFormInner key={modalKey} mode={mode} onClose={onClose} onSuccess={onSuccess} />;
};

export default FAQFormModal;
