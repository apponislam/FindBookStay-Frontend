"use client";

import React, { useState } from "react";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { TStayHighlight } from "@/redux/features/stay/stayApi";

interface HighlightsBuilderProps {
  highlights: TStayHighlight[];
  onChange: (highlights: TStayHighlight[]) => void;
  titleDraft?: string;
  descriptionDraft?: string;
  onTitleDraftChange?: (value: string) => void;
  onDescriptionDraftChange?: (value: string) => void;
  isBn?: boolean;
}

const SUGGESTED_HIGHLIGHTS: {
  en: TStayHighlight;
  bn: TStayHighlight;
}[] = [
  {
    en: {
      title: "24/7 Front Desk & Concierge",
      description: "Dedicated host support for late arrivals and local recommendations.",
    },
    bn: {
      title: "২৪/৭ ফ্রন্ট ডেস্ক ও সহায়তা",
      description: "যেকোনো সময় চেক-ইন ও ভ্রমণ সহায়তার জন্য সার্বক্ষণিক হোস্ট সাপোর্ট।",
    },
  },
  {
    en: {
      title: "High-Speed Fiber Wi-Fi",
      description: "Reliable work-ready connectivity across bedrooms and common areas.",
    },
    bn: {
      title: "হাই-স্পিড ওয়াই-ফাই",
      description: "রুম ও কমন এরিয়ায় নিরবচ্ছিন্ন দ্রুতগতির ইন্টারনেট সংযোগ।",
    },
  },
  {
    en: {
      title: "Private Balcony & Scenic View",
      description: "Uninterrupted outdoor seating overlooking serene natural surroundings.",
    },
    bn: {
      title: "ব্যক্তিগত ব্যালকনি ও মনোরম দৃশ্য",
      description: "প্রকৃতির চমৎকার দৃশ্য উপভোগের জন্য প্রশস্ত বসার জায়গা।",
    },
  },
];

export const HighlightsBuilder: React.FC<HighlightsBuilderProps> = ({
  highlights,
  onChange,
  titleDraft: controlledTitle,
  descriptionDraft: controlledDescription,
  onTitleDraftChange,
  onDescriptionDraftChange,
  isBn = false,
}) => {
  const [localTitle, setLocalTitle] = useState("");
  const [localDescription, setLocalDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const titleDraft = controlledTitle !== undefined ? controlledTitle : localTitle;
  const descriptionDraft =
    controlledDescription !== undefined ? controlledDescription : localDescription;

  const setTitleDraft = (val: string) => {
    if (onTitleDraftChange) onTitleDraftChange(val);
    else setLocalTitle(val);
    if (error) setError(null);
  };

  const setDescriptionDraft = (val: string) => {
    if (onDescriptionDraftChange) onDescriptionDraftChange(val);
    else setLocalDescription(val);
    if (error) setError(null);
  };

  const handleAddHighlight = () => {
    const cleanTitle = titleDraft.trim();
    const cleanDesc = descriptionDraft.trim();

    if (!cleanTitle || !cleanDesc) {
      setError(
        isBn
          ? "শিরোনাম ও সংক্ষিপ্ত বিবরণ দুটিই লিখুন।"
          : "Enter both a highlight title and a short description."
      );
      return;
    }

    onChange([...highlights, { title: cleanTitle, description: cleanDesc }]);
    setTitleDraft("");
    setDescriptionDraft("");
    setError(null);
  };

  const handleUpdateItem = (
    index: number,
    field: keyof TStayHighlight,
    value: string
  ) => {
    onChange(
      highlights.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  const handleRemoveItem = (index: number) => {
    onChange(highlights.filter((_, idx) => idx !== index));
  };

  const handleQuickAdd = (preset: TStayHighlight) => {
    const exists = highlights.some(
      (item) => item.title.trim().toLowerCase() === preset.title.toLowerCase()
    );
    if (exists) return;
    onChange([...highlights, preset]);
  };

  return (
    <div className="space-y-3 pt-2 border-t border-border/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {isBn
              ? `প্রপার্টির বিশেষ আকর্ষণ (${highlights.length})`
              : `Stay Highlights (${highlights.length})`}
          </label>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {isBn
              ? "অতিথিদের আকর্ষণ করতে মূল বৈশিষ্ট্য ও সংক্ষিপ্ত বিবরণ যোগ করুন।"
              : "Standout features shown prominently on your stay details page."}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_HIGHLIGHTS.map((item) => {
            const preset = isBn ? item.bn : item.en;
            const added = highlights.some(
              (h) => h.title.trim().toLowerCase() === preset.title.toLowerCase()
            );
            return (
              <button
                key={preset.title}
                type="button"
                disabled={added}
                onClick={() => handleQuickAdd(preset)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                  added
                    ? "cursor-default border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-border bg-surface-secondary/40 text-muted-foreground hover:border-accent/60 hover:text-foreground dark:bg-surface"
                }`}
              >
                <Sparkles className="h-3 w-3 text-accent" />
                {preset.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Add new highlight */}
      <div className="rounded-2xl border border-border bg-surface-secondary/30 dark:bg-surface p-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <input
            type="text"
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            placeholder={
              isBn
                ? "শিরোনাম (যেমন: ইনফিনিটি পুল)"
                : "Title (e.g. Rooftop Infinity Pool)"
            }
            className="sm:col-span-5 rounded-xl border border-border bg-white dark:bg-card px-3 py-2 text-xs font-semibold text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-hidden"
          />
          <input
            type="text"
            value={descriptionDraft}
            onChange={(e) => setDescriptionDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddHighlight();
              }
            }}
            placeholder={
              isBn
                ? "সংক্ষিপ্ত বিবরণ (যেমন: রাত ১০টা পর্যন্ত খোলা)"
                : "Description (e.g. Heated salt-water pool open till 10 PM)"
            }
            className="sm:col-span-5 rounded-xl border border-border bg-white dark:bg-card px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-hidden"
          />
          <button
            type="button"
            onClick={handleAddHighlight}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl bg-accent px-3 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            {isBn ? "যোগ করুন" : "Add"}
          </button>
        </div>
        {error && (
          <p className="mt-2 text-[11px] font-semibold text-destructive">{error}</p>
        )}
      </div>

      {/* Existing highlights list */}
      {highlights.length > 0 && (
        <div className="space-y-2">
          {highlights.map((item, idx) => (
            <div
              key={`${idx}-${item.title}`}
              className="grid grid-cols-1 items-center gap-2 rounded-xl border border-border bg-surface-secondary/20 dark:bg-surface/60 p-2.5 sm:grid-cols-12"
            >
              <input
                type="text"
                value={item.title}
                onChange={(e) => handleUpdateItem(idx, "title", e.target.value)}
                placeholder={isBn ? "শিরোনাম" : "Highlight title"}
                className="sm:col-span-4 rounded-lg border border-border bg-white dark:bg-card px-2.5 py-1.5 text-xs font-bold text-foreground focus:border-accent focus:outline-hidden"
              />
              <input
                type="text"
                value={item.description}
                onChange={(e) =>
                  handleUpdateItem(idx, "description", e.target.value)
                }
                placeholder={isBn ? "বিবরণ" : "Highlight description"}
                className="sm:col-span-7 rounded-lg border border-border bg-white dark:bg-card px-2.5 py-1.5 text-xs text-foreground focus:border-accent focus:outline-hidden"
              />
              <div className="flex justify-end sm:col-span-1">
                <button
                  type="button"
                  onClick={() => handleRemoveItem(idx)}
                  aria-label="Remove highlight"
                  className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
