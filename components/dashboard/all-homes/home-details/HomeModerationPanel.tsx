"use client";

import React, { useMemo } from "react";
import { BadgeCheck, Ban, Bookmark, Check, Eye, Heart, Loader2, Mail, MessageCircle, Phone, Sparkles, Star, Trash2, User } from "lucide-react";
import { AvailabilityStatus, THome } from "@/redux/features/home/homeApi";
import { useLocale } from "@/hooks/useLocale";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import { AVAILABILITY_STATUS_CONFIG, extractHomeUser, formatHomeDate, HOME_AVAILABILITY_STATUSES } from "../homeConfig";
import { HomeAvailabilityBadge, HomeListingStatusBadge } from "../HomeStatusBadge";

interface HomeModerationPanelProps {
    home: THome;
    isAdmin: boolean;
    isBusy: boolean;
    onApprove: () => void;
    onReject: () => void;
    onToggleVerify: () => void;
    onToggleFeature: () => void;
    onAvailabilityChange: (status: AvailabilityStatus) => void;
    onDelete: () => void;
}

/**
 * Reusable Admin Moderation & Host Contact sidebar panel for Home Details.
 */
export const HomeModerationPanel = ({ home, isAdmin, isBusy, onApprove, onReject, onToggleVerify, onToggleFeature, onAvailabilityChange, onDelete }: HomeModerationPanelProps) => {
    const { isBn } = useLocale();
    const creator = extractHomeUser(home.createdBy);
    const owner = extractHomeUser(home.owner);
    const contactUser = owner || creator;

    const availabilityOptions: CustomSelectOption[] = useMemo(
        () =>
            HOME_AVAILABILITY_STATUSES.map((st) => ({
                value: st,
                label: isBn ? AVAILABILITY_STATUS_CONFIG[st].labelBn : AVAILABILITY_STATUS_CONFIG[st].labelEn,
            })),
        [isBn],
    );

    return (
        <div className="space-y-4">
            {/* Moderation Actions Card */}
            <div className="p-5 rounded-3xl bg-surface border border-border space-y-4 shadow-xs">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-border/70">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">{isBn ? "অ্যাডমিন মডারেশন" : "Admin Moderation"}</span>
                    <div className="flex items-center gap-1.5">
                        <HomeListingStatusBadge status={home.status} />
                        <HomeAvailabilityBadge status={home.availabilityStatus} />
                    </div>
                </div>

                {/* Approve / Reject Controls */}
                <div className="grid grid-cols-2 gap-2.5">
                    <button type="button" disabled={!isAdmin || isBusy || home.status === "ACTIVE"} onClick={onApprove} className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed">
                        {isBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                        <span>{isBn ? "অনুমোদন" : "Approve"}</span>
                    </button>

                    <button
                        type="button"
                        disabled={!isAdmin || isBusy || home.status === "REJECTED"}
                        onClick={onReject}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-600 text-amber-700 dark:text-amber-300 hover:text-white border border-amber-500/30 text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                        <Ban className="size-3.5" />
                        <span>{isBn ? "প্রত্যাখ্যান" : "Reject"}</span>
                    </button>
                </div>

                {/* Verify & Feature Flags */}
                <div className="grid grid-cols-2 gap-2.5">
                    <button
                        type="button"
                        disabled={!isAdmin || isBusy}
                        onClick={onToggleVerify}
                        className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${home.isVerified ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300" : "bg-background border-border text-foreground hover:bg-surface-secondary"}`}
                    >
                        <BadgeCheck className="size-3.5" />
                        <span>{home.isVerified ? "Verified" : "Mark Verified"}</span>
                    </button>

                    <button
                        type="button"
                        disabled={!isAdmin || isBusy}
                        onClick={onToggleFeature}
                        className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${home.isFeatured ? "bg-amber-500/15 border-amber-500/35 text-amber-700 dark:text-amber-300" : "bg-background border-border text-foreground hover:bg-surface-secondary"}`}
                    >
                        <Sparkles className="size-3.5" />
                        <span>{home.isFeatured ? "Featured" : "Feature Home"}</span>
                    </button>
                </div>

                {/* Custom Availability Dropdown */}
                <div className="space-y-1.5 pt-1">
                    <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "উপলভ্যতা পরিবর্তন" : "Occupancy Availability"}</label>
                    <CustomSelect ariaLabel="Update occupancy availability" disabled={!isAdmin || isBusy} value={home.availabilityStatus} onChange={(val) => onAvailabilityChange(val as AvailabilityStatus)} options={availabilityOptions} />
                </div>

                {/* Delete Button */}
                <div className="pt-2 border-t border-border/70">
                    <button type="button" disabled={!isAdmin || isBusy} onClick={onDelete} className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-600 text-red-700 dark:text-red-300 hover:text-white border border-red-500/30 text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed">
                        <Trash2 className="size-3.5" />
                        <span>{isBn ? "লিস্টিং মুছে ফেলুন" : "Delete Listing"}</span>
                    </button>
                </div>
            </div>

            {/* Host & Contact Card */}
            <div className="p-5 rounded-3xl bg-surface border border-border space-y-3 shadow-xs">
                <div className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <User className="size-3.5 text-primary" />
                    <span>{isBn ? "মালিক ও যোগাযোগ" : "Host & Contact Info"}</span>
                </div>

                {contactUser ? (
                    <div className="p-3 rounded-2xl bg-background border border-border space-y-1">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-sm text-foreground">{contactUser.name}</span>
                            {contactUser.isVerified && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                                    <BadgeCheck className="size-3" /> Verified User
                                </span>
                            )}
                        </div>
                        {contactUser.email && <div className="text-xs text-muted-foreground break-all">{contactUser.email}</div>}
                        <div className="text-[11px] font-semibold text-primary">{home.isOwner ? (isBn ? "সরাসরি মালিক" : "Direct Property Owner") : isBn ? "ম্যানেজার / প্রতিনিধি" : "Managed / Representative"}</div>
                    </div>
                ) : (
                    <div className="text-xs text-muted-foreground">{isBn ? "হোস্টের তথ্য প্রদর্শিত হচ্ছে না" : "Direct host profile unavailable"}</div>
                )}

                <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-foreground font-semibold">
                        <Phone className="size-3.5 text-primary shrink-0" />
                        <span>{home.contactPhone}</span>
                    </div>
                    {home.contactWhatsApp && (
                        <div className="flex items-center gap-2 text-foreground font-semibold">
                            <MessageCircle className="size-3.5 text-emerald-500 shrink-0" />
                            <span>WhatsApp: {home.contactWhatsApp}</span>
                        </div>
                    )}
                    {home.contactEmail && (
                        <div className="flex items-center gap-2 text-muted-foreground break-all">
                            <Mail className="size-3.5 text-primary shrink-0" />
                            <span>{home.contactEmail}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Engagement & Timeline Card */}
            <div className="p-5 rounded-3xl bg-surface border border-border space-y-3 shadow-xs">
                <div className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">{isBn ? "পরিসংখ্যান ও সময়সূচী" : "Engagement & Timeline"}</div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-background border border-border flex items-center gap-2">
                        <Eye className="size-3.5 text-primary" />
                        <div>
                            <div className="font-extrabold text-foreground">{home.viewsCount}</div>
                            <div className="text-[10px] text-muted-foreground">Views</div>
                        </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-background border border-border flex items-center gap-2">
                        <Heart className="size-3.5 text-red-500" />
                        <div>
                            <div className="font-extrabold text-foreground">{home.favoritesCount}</div>
                            <div className="text-[10px] text-muted-foreground">Favorites</div>
                        </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-background border border-border flex items-center gap-2">
                        <Bookmark className="size-3.5 text-amber-500" />
                        <div>
                            <div className="font-extrabold text-foreground">{home.bookmarksCount ?? 0}</div>
                            <div className="text-[10px] text-muted-foreground">Bookmarks</div>
                        </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-background border border-border flex items-center gap-2">
                        <Star className="size-3.5 text-amber-400" />
                        <div>
                            <div className="font-extrabold text-foreground">
                                {home.ratingAverage} ({home.totalReviews})
                            </div>
                            <div className="text-[10px] text-muted-foreground">Rating</div>
                        </div>
                    </div>
                </div>

                <div className="space-y-1 text-xs pt-2 border-t border-border/70">
                    <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Created:</span>
                        <span className="font-semibold text-foreground">{formatHomeDate(home.createdAt, isBn)}</span>
                    </div>
                    {home.publishedAt && (
                        <div className="flex justify-between gap-2">
                            <span className="text-muted-foreground">Published:</span>
                            <span className="font-semibold text-foreground">{formatHomeDate(home.publishedAt, isBn)}</span>
                        </div>
                    )}
                    <div className="flex justify-between gap-2">
                        <span className="text-muted-foreground">Updated:</span>
                        <span className="font-semibold text-foreground">{formatHomeDate(home.updatedAt, isBn)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HomeModerationPanel;
