"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Plus, ShieldCheck } from "@/components/Icons";
import { useLocale } from "@/hooks/useLocale";

interface PublishSuccessProps {
    title: string;
    summary: string;
    price: string;
    referenceId: string;
    pillar: string;
    status?: string;
    detailHref?: string;
    onReset: () => void;
}

export const PublishSuccess = ({
    title,
    summary,
    price,
    referenceId,
    pillar,
    status,
    detailHref,
    onReset,
}: PublishSuccessProps) => {
    const { isBn, locale } = useLocale();
    const isPending = status === "PENDING_APPROVAL";

    const directoryHref = `/${locale}/${pillar === "sports" || pillar === "Sports Turf" ? "sports" : pillar === "book" || pillar === "Stay & Resort" ? "book" : pillar === "buy" || pillar === "Real Estate" ? "buy" : "rent"}`;

    return (
        <div className="py-12 sm:py-16 max-w-2xl mx-auto text-center space-y-8 animate-fadeIn">
            {/* Celebration Icon */}
            <div className="inline-flex items-center justify-center">
                <div className="size-20 sm:size-24 rounded-3xl bg-accent/15 border-2 border-accent text-accent flex items-center justify-center shadow-lg shadow-accent/20">
                    <CheckCircle2 className="size-10 sm:size-12" />
                </div>
            </div>

            {/* Headline */}
            <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-accent/15 text-accent border border-accent/30">
                    <ShieldCheck className="size-3.5" />
                    <span>
                        {isPending
                            ? isBn
                                ? "রিভিউয়ের জন্য জমা হয়েছে"
                                : "Submitted for Moderation Review"
                            : isBn
                              ? "বিজ্ঞাপন লাইভ ও সক্রিয়"
                              : "Listing Live & Verified"}
                    </span>
                </div>
                <h1 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight">
                    {isPending
                        ? isBn
                            ? "ধন্যবাদ! আপনার বিজ্ঞাপনটি সফলভাবে জমা হয়েছে"
                            : `Your ${pillar} Listing Has Been Submitted!`
                        : isBn
                          ? "অভিনন্দন! আপনার লিস্টিং সফলভাবে প্রকাশিত হয়েছে"
                          : `Congratulations! Your ${pillar} Listing is Published`}
                </h1>
                <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto">
                    {isPending
                        ? isBn
                            ? "আমাদের টিম দ্রুত তথ্য যাচাই করে বিজ্ঞাপনটি অনুমোদন করবে। অনুমোদনের পর ভাড়াটিয়ারা সরাসরি আপনার নম্বরে যোগাযোগ করতে পারবেন।"
                            : "Our moderation team will review and activate your listing shortly. Once approved, tenants can contact you directly."
                        : isBn
                          ? "আপনার বিজ্ঞাপনটি এখন সারা বাংলাদেশের ভেরিফায়েড গ্রাহকদের কাছে দৃশ্যমান। যেকোনো অনুসন্ধান সরাসরি আপনার ফোন ও হোয়াটসঅ্যাপে আসবে।"
                          : "Your listing is now searchable by thousands of verified users across Bangladesh. Inquiries will be sent directly to your phone and WhatsApp."}
                </p>
            </div>

            {/* Listing Summary Card */}
            <div className="p-6 rounded-3xl bg-white dark:bg-card border border-border shadow-md text-left space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-border text-xs text-muted-foreground">
                    <span className="font-semibold">{isBn ? "রেফারেন্স ট্র্যাকিং আইডি:" : "Listing Reference ID:"}</span>
                    <span className="font-mono font-bold text-foreground bg-surface-secondary dark:bg-surface px-2.5 py-1 rounded-md">
                        {referenceId}
                    </span>
                </div>

                <div className="space-y-1">
                    <h3 className="text-lg font-black text-foreground">{title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{summary}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border">
                    <span className="text-xs font-semibold text-muted-foreground">{isBn ? "সরাসরি মূল্য:" : "Direct Pricing:"}</span>
                    <span className="text-lg font-black text-primary">{price}</span>
                </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                <Link
                    href={detailHref || directoryHref}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-extrabold text-sm shadow-md transition-all duration-200"
                >
                    <span>
                        {detailHref
                            ? isBn
                                ? "আপনার বিজ্ঞাপন দেখুন"
                                : "View Your Listing"
                            : isBn
                              ? "সার্চ ডিরেক্টরিতে দেখুন"
                              : "Browse Search Directory"}
                    </span>
                    <ArrowRight className="size-4" />
                </Link>

                <button
                    type="button"
                    onClick={onReset}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-surface-secondary dark:bg-surface hover:bg-surface-secondary/80 border border-border text-foreground font-bold text-sm transition-all duration-200 cursor-pointer"
                >
                    <Plus className="size-4" />
                    <span>{isBn ? "আরেকটি বিজ্ঞাপন দিন" : "Publish Another Listing"}</span>
                </button>
            </div>
        </div>
    );
};

export default PublishSuccess;
