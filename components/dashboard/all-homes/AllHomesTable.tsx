"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertCircle, BadgeCheck, Ban, Building2, Check, ChevronLeft, ChevronRight, Eye, Loader2, RefreshCw, Sparkles, Trash2 } from "lucide-react";
import { THome, THomeMeta } from "@/redux/features/home/homeApi";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomSelect } from "@/components/ui/custom-select";
import { extractHomeUser, formatHomeDate, formatHomePrice, resolveHomeMediaUrl } from "./homeConfig";
import { HomeAvailabilityBadge, HomeListingStatusBadge, HomeSubCategoryBadge } from "./HomeStatusBadge";

interface AllHomesTableProps {
    homes: THome[];
    meta?: THomeMeta;
    limit: number;
    isAdmin: boolean;
    busyId: string | null;
    isLoading?: boolean;
    isError?: boolean;
    errorMessage?: string;
    onRetry?: () => void;
    onPageChange: (nextPage: number) => void;
    onLimitChange: (nextLimit: number) => void;
    onApprove: (home: THome) => void;
    onReject: (home: THome) => void;
    onToggleVerify: (home: THome) => void;
    onToggleFeature: (home: THome) => void;
    onDelete: (home: THome) => void;
}

/**
 * Reusable server-paginated Homes directory table with inline moderation controls.
 */
export const AllHomesTable = ({ homes, meta, limit, isAdmin, busyId, isLoading = false, isError = false, errorMessage, onRetry, onPageChange, onLimitChange, onApprove, onReject, onToggleVerify, onToggleFeature, onDelete }: AllHomesTableProps) => {
    const { isBn } = useLocale();

    if (isLoading) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-2xl" />
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <div className="rounded-3xl bg-surface border border-red-500/30 p-8 text-center space-y-3">
                <div className="size-11 rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
                    <AlertCircle className="size-5" />
                </div>
                <p className="text-xs sm:text-sm font-bold text-red-700 dark:text-red-300">{errorMessage || (isBn ? "হোম তালিকা লোড করা যায়নি।" : "Failed to load home listings.")}</p>
                {onRetry && (
                    <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-secondary hover:bg-border text-xs font-bold text-foreground transition-colors cursor-pointer">
                        <RefreshCw className="size-3.5" />
                        <span>{isBn ? "আবার চেষ্টা করুন" : "Retry"}</span>
                    </button>
                )}
            </div>
        );
    }

    if (homes.length === 0) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-10 text-center space-y-2">
                <div className="size-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
                    <Building2 className="size-6" />
                </div>
                <h3 className="text-sm font-extrabold text-foreground">{isBn ? "কোনো বাসা পাওয়া যায়নি" : "No Home Listings Found"}</h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">{isBn ? "বর্তমান ফিল্টার বা সার্চের সাথে কোনো বাসার লিস্টিং মেলেনি।" : "No property listings match your active search or filter criteria."}</p>
            </div>
        );
    }

    const currentPage = meta?.page ?? 1;
    const totalPages = Math.max(1, meta?.totalPage ?? 1);
    const totalRecords = meta?.total ?? homes.length;

    return (
        <div className="rounded-3xl bg-surface border border-border shadow-xs">
            {/* Top Strip */}
            <div className="px-4 sm:px-5 py-3 border-b border-border bg-surface-secondary/50 rounded-t-3xl flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                    <Building2 className="size-3.5 text-primary" />
                    <span>{isBn ? "হোম লিস্টিং ডিরেক্টরি" : "Homes Directory"}</span>
                </span>

                <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-muted-foreground">{isBn ? "প্রতি পেজ:" : "Rows:"}</span>
                    <CustomSelect
                        ariaLabel="Rows per page"
                        compact
                        align="right"
                        value={String(limit)}
                        onChange={(val) => onLimitChange(Number(val) || 10)}
                        options={[10, 20, 50].map((size) => ({
                            value: String(size),
                            label: String(size),
                        }))}
                        className="w-16"
                    />
                    <span className="px-2.5 py-0.5 rounded-full bg-background border border-border text-[11px] font-bold text-foreground">{isBn ? `মোট ${toBengaliDigits(totalRecords)}টি` : `${totalRecords} total`}</span>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-border bg-surface-secondary/35 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                            <th className="py-3.5 px-4 sm:px-5">{isBn ? "বাসা ও ধরন" : "Property & Type"}</th>
                            <th className="py-3.5 px-4 hidden md:table-cell">{isBn ? "অবস্থান ও মালিক" : "Location & Host"}</th>
                            <th className="py-3.5 px-4">{isBn ? "ভাড়া ও তথ্য" : "Rent & Specs"}</th>
                            <th className="py-3.5 px-4">{isBn ? "স্ট্যাটাস ও ফ্ল্যাগ" : "Status & Flags"}</th>
                            <th className="py-3.5 px-4 sm:px-5 text-right">{isBn ? "অ্যাকশন" : "Actions"}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-xs sm:text-sm">
                        {homes.map((home) => {
                            const thumb = resolveHomeMediaUrl(home.featuredImage || home.images?.[0]);
                            const host = extractHomeUser(home.owner) || extractHomeUser(home.createdBy);
                            const detailsHref = `/dashboard/all-homes/${encodeURIComponent(home.slug || home._id)}`;
                            const isRowBusy = busyId === home._id;

                            return (
                                <tr key={home._id} className="hover:bg-surface-secondary/60 transition-colors">
                                    {/* Property & Thumbnail */}
                                    <td className="py-3.5 px-4 sm:px-5">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <Link href={detailsHref} className="relative size-14 rounded-2xl bg-surface-secondary border border-border overflow-hidden shrink-0 flex items-center justify-center group">
                                                {thumb ? <Image src={thumb} alt={home.title} fill unoptimized className="object-cover group-hover:scale-105 transition-transform duration-200" /> : <Building2 className="size-5 text-muted-foreground" />}
                                            </Link>

                                            <div className="min-w-0 max-w-60 space-y-1">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-[10px] font-extrabold text-primary">{home.propertyNumber}</span>
                                                    <HomeSubCategoryBadge subCategory={home.subCategory} />
                                                </div>
                                                <Link href={detailsHref} className="font-bold text-foreground hover:text-primary transition-colors block truncate">
                                                    {home.title}
                                                </Link>
                                                <div className="text-[11px] text-muted-foreground md:hidden truncate">
                                                    {home.location?.area}, {home.location?.city}
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Location & Host */}
                                    <td className="py-3.5 px-4 hidden md:table-cell">
                                        <div className="font-semibold text-foreground text-xs">
                                            {home.location?.area}, {home.location?.city}
                                        </div>
                                        <div className="text-[11px] text-muted-foreground truncate max-w-48 mt-0.5">{host ? `${host.name} • ${host.phone || home.contactPhone}` : home.contactPhone}</div>
                                        <div className="text-[10px] text-muted-foreground mt-0.5">{formatHomeDate(home.createdAt, isBn)}</div>
                                    </td>

                                    {/* Pricing & Specs */}
                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                        <div className="font-extrabold text-foreground">
                                            {formatHomePrice(home.price)}
                                            <span className="text-[10px] font-semibold text-muted-foreground">/mo</span>
                                        </div>
                                        <div className="text-[11px] text-muted-foreground mt-0.5">
                                            {home.bedrooms} Bed • {home.bathrooms} Bath
                                            {home.sizeSqFt ? ` • ${home.sizeSqFt} sqft` : ""}
                                        </div>
                                    </td>

                                    {/* Status & Toggle Flags */}
                                    <td className="py-3.5 px-4">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <HomeListingStatusBadge status={home.status} />
                                            <HomeAvailabilityBadge status={home.availabilityStatus} />
                                        </div>
                                        <div className="flex items-center gap-1.5 mt-1.5">
                                            <button
                                                type="button"
                                                disabled={!isAdmin || isRowBusy}
                                                onClick={() => onToggleVerify(home)}
                                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold transition-colors ${
                                                    home.isVerified ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300" : "bg-background border-border text-muted-foreground hover:text-foreground"
                                                } ${isAdmin ? "cursor-pointer" : "opacity-60 cursor-not-allowed"}`}
                                                title="Toggle verification"
                                            >
                                                <BadgeCheck className="size-3" />
                                                <span>{home.isVerified ? "Verified" : "Unverified"}</span>
                                            </button>

                                            <button
                                                type="button"
                                                disabled={!isAdmin || isRowBusy}
                                                onClick={() => onToggleFeature(home)}
                                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold transition-colors ${home.isFeatured ? "bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300" : "bg-background border-border text-muted-foreground hover:text-foreground"} ${isAdmin ? "cursor-pointer" : "opacity-60 cursor-not-allowed"}`}
                                                title="Toggle featured"
                                            >
                                                <Sparkles className="size-3" />
                                                <span>{home.isFeatured ? "Featured" : "Standard"}</span>
                                            </button>
                                        </div>
                                    </td>

                                    {/* Inline Moderation Actions */}
                                    <td className="py-3.5 px-4 sm:px-5">
                                        <div className="flex items-center justify-end gap-1">
                                            <Link href={detailsHref} className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-background flex items-center justify-center text-muted-foreground hover:text-primary transition-colors" title={isBn ? "বিস্তারিত দেখুন" : "View Details"}>
                                                <Eye className="size-3.5" />
                                            </Link>

                                            {isAdmin && home.status !== "ACTIVE" && (
                                                <button
                                                    type="button"
                                                    disabled={isRowBusy}
                                                    onClick={() => onApprove(home)}
                                                    className="size-8 rounded-xl border border-transparent hover:border-emerald-500/30 hover:bg-emerald-500/15 flex items-center justify-center text-emerald-600 dark:text-emerald-400 transition-colors cursor-pointer disabled:opacity-50"
                                                    title={isBn ? "অনুমোদন করুন" : "Approve Listing"}
                                                >
                                                    {isRowBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                                                </button>
                                            )}

                                            {isAdmin && home.status !== "REJECTED" && (
                                                <button
                                                    type="button"
                                                    disabled={isRowBusy}
                                                    onClick={() => onReject(home)}
                                                    className="size-8 rounded-xl border border-transparent hover:border-amber-500/30 hover:bg-amber-500/15 flex items-center justify-center text-amber-600 dark:text-amber-400 transition-colors cursor-pointer disabled:opacity-50"
                                                    title={isBn ? "প্রত্যাখ্যান করুন" : "Reject Listing"}
                                                >
                                                    <Ban className="size-3.5" />
                                                </button>
                                            )}

                                            {isAdmin && (
                                                <button
                                                    type="button"
                                                    disabled={isRowBusy}
                                                    onClick={() => onDelete(home)}
                                                    className="size-8 rounded-xl border border-transparent hover:border-red-500/30 hover:bg-red-500/15 flex items-center justify-center text-muted-foreground hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer disabled:opacity-50"
                                                    title={isBn ? "মুছে ফেলুন" : "Delete Listing"}
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Pagination Footer */}
            <div className="px-4 sm:px-5 py-3 border-t border-border bg-surface-secondary/40 rounded-b-3xl flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-muted-foreground">{isBn ? `পৃষ্ঠা ${toBengaliDigits(currentPage)} / ${toBengaliDigits(totalPages)}` : `Page ${currentPage} of ${totalPages}`}</span>

                <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage <= 1} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-surface-secondary text-xs font-bold text-foreground transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                        <ChevronLeft className="size-3.5" />
                        <span>{isBn ? "পূর্ববর্তী" : "Prev"}</span>
                    </button>
                    <button type="button" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage >= totalPages} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-surface-secondary text-xs font-bold text-foreground transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                        <span>{isBn ? "পরবর্তী" : "Next"}</span>
                        <ChevronRight className="size-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AllHomesTable;
