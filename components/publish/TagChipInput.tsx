"use client";

import React from "react";
import { X } from "lucide-react";

export interface TagChipInputProps {
    label: string;
    placeholder: string;
    hint: string;
    tags: string[];
    inputValue: string;
    onInputChange: (val: string) => void;
    onTagsChange: (next: string[]) => void;
}

/**
 * Reusable comma-triggered tag chip input that displays added items cleanly below the field.
 */
export const TagChipInput = ({ label, placeholder, hint, tags, inputValue, onInputChange, onTagsChange }: TagChipInputProps) => {
    const appendItems = (rawItems: string[]) => {
        const cleaned = rawItems.map((s) => s.trim()).filter(Boolean);
        if (cleaned.length === 0) return;
        const next = [...tags];
        cleaned.forEach((item) => {
            if (!next.includes(item)) next.push(item);
        });
        onTagsChange(next);
    };

    const handleChange = (val: string) => {
        if (val.includes(",")) {
            const parts = val.split(",");
            const completed = parts.slice(0, -1);
            const remainder = parts[parts.length - 1];
            appendItems(completed);
            onInputChange(remainder);
            return;
        }
        onInputChange(val);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            if (inputValue.trim()) {
                appendItems([inputValue]);
                onInputChange("");
            }
        }
    };

    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</label>
                <span className="text-[11px] text-muted-foreground font-medium">{hint}</span>
            </div>
            <input type="text" value={inputValue} onChange={(e) => handleChange(e.target.value)} onKeyDown={handleKeyDown} placeholder={placeholder} className="w-full px-3.5 py-2.5 rounded-xl bg-surface-secondary/40 dark:bg-surface border border-border text-xs font-medium text-foreground outline-hidden focus:border-accent" />
            {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                    {tags.map((tag, idx) => (
                        <span key={`${tag}-${idx}`} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20 text-xs font-bold">
                            <span>{tag}</span>
                            <button type="button" onClick={() => onTagsChange(tags.filter((_, i) => i !== idx))} className="hover:text-destructive transition-colors cursor-pointer" aria-label={`Remove ${tag}`}>
                                <X className="size-3" />
                            </button>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
};

export default TagChipInput;
