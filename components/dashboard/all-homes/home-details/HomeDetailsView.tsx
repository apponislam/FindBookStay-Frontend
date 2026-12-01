"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, BadgeCheck, Bath, BedDouble, Building2, Calendar, Car, CheckCircle2, Compass, Flame, Layers, MapPin, RefreshCw, Ruler, ShieldAlert, Sparkles, Users, Zap } from "lucide-react";
import { AvailabilityStatus, useApproveOrRejectHomeMutation, useGetHomeByIdOrSlugQuery, useToggleHomeFeatureMutation, useToggleHomeVerifyMutation, useUpdateHomeAvailabilityMutation } from "@/redux/features/home/homeApi";
import { useLocale } from "@/hooks/useLocale";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import { Skeleton } from "@/components/ui/skeleton";
import { collectHomeImages, ELECTRICITY_TYPE_LABELS, formatHomeDate, formatHomePrice, GAS_TYPE_LABELS, getHomeErrorMessage, PARKING_TYPE_LABELS, SUB_CATEGORY_LABELS, TARGET_TENANT_LABELS } from "../homeConfig";
import { HomeAvailabilityBadge, HomeListingStatusBadge, HomeSubCategoryBadge } from "../HomeStatusBadge";
import { HomeRejectModal } from "../HomeRejectModal";
import { HomeDeleteModal } from "../HomeDeleteModal";
import { HomeMediaGallery } from "./HomeMediaGallery";
import { HomeModerationPanel } from "./HomeModerationPanel";

interface HomeDetailsViewProps {
    idOrSlug: string;
}

/**
 * Full Admin Home Inspection & Moderation page view (`GET /homes/:idOrSlug`).
 */
export const HomeDetailsView = ({ idOrSlug }: HomeDetailsViewProps) => {
    const router = useRouter();
    const { isBn } = useLocale();
    const user = useAppSelector(currentUser);
    const isAdmin = user?.role === "ADMIN";

    const [rejectOpen, setRejectOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [toastMessage, setToastMessage] = useState("");
    const [actionError, setActionError] = useState("");

    const { data: homeRes, isLoading, isFetching, isError, error, refetch } = useGetHomeByIdOrSlugQuery(idOrSlug);

    const [approveOrReject, { isLoading: isModerating }] = useApproveOrRejectHomeMutation();
    const [toggleVerify, { isLoading: isVerifying }] = useToggleHomeVerifyMutation();
    const [toggleFeature, { isLoading: isFeaturing }] = useToggleHomeFeatureMutation();
    const [updateAvailability, { isLoading: isUpdatingAvail }] = useUpdateHomeAvailabilityMutation();

    const isBusy = isModerating || isVerifying || isFeaturing || isUpdatingAvail;
    const home = homeRes?.data;

    const showToast = (msg: string) => {
        setActionError("");
        setToastMessage(msg);
        setTimeout(() => setToastMessage(""), 3500);
    };

    if (isLoading) {
        return (
            <div className="space-y-5">
                <Skeleton className="h-12 w-64 rounded-2xl" />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    <div className="lg:col-span-2 space-y-4">
                        <Skeleton className="h-80 w-full rounded-3xl" />
                        <Skeleton className="h-48 w-full rounded-3xl" />
                    </div>
                    <Skeleton className="h-96 w-full rounded-3xl" />
                </div>
            </div>
        );
    }

    if (isError || !home) {
        return (
            <div className="rounded-3xl bg-surface border border-red-500/30 p-10 text-center space-y-4">
                <div className="size-12 rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
                    <AlertCircle className="size-6" />
                </div>
                <div className="space-y-1">
                    <h2 className="text-base font-extrabold text-foreground">{isBn ? "বাসার তথ্য পাওয়া যায়নি" : "Home Listing Not Found"}</h2>
                    <p className="text-xs text-red-700 dark:text-red-300 font-semibold">{getHomeErrorMessage(error, isBn ? "এই বাসার বিস্তারিত লোড করা যায়নি।" : "Could not load property details from backend.")}</p>
                </div>
                <div className="flex items-center justify-center gap-3">
                    <Link href="/dashboard/all-homes" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-background hover:bg-surface-secondary text-xs font-bold text-foreground transition-colors">
                        <ArrowLeft className="size-3.5" />
                        <span>{isBn ? "তালিকায় ফিরে যান" : "Back to All Homes"}</span>
                    </Link>
                    <button type="button" onClick={() => void refetch()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold cursor-pointer">
                        <RefreshCw className="size-3.5" />
                        <span>{isBn ? "আবার চেষ্টা করুন" : "Retry"}</span>
                    </button>
                </div>
            </div>
        );
    }

    const images = collectHomeImages(home);

    const booleanFeatures = [
        { label: "Furnished", value: home.isFurnished },
        { label: "Attached Bath", value: home.attachedBath },
        { label: "Lift / Elevator", value: home.hasLift },
        { label: "Generator Backup", value: home.hasGenerator },
        { label: "CCTV Security", value: home.hasCCTV },
        { label: "Security Guard", value: home.hasSecurityGuard },
        { label: "Drawing Room", value: home.hasDrawingRoom },
        { label: "Dining Room", value: home.hasDiningRoom },
        { label: "Meal System", value: home.mealSystemAvailable },
        { label: "Pets Allowed", value: home.petsAllowed },
        { label: "Smoking Allowed", value: home.smokingAllowed },
    ];

    const handleApprove = async () => {
        setActionError("");
        try {
            await approveOrReject({ id: home._id, action: "APPROVE" }).unwrap();
            showToast(isBn ? "হোম লিস্টিং অনুমোদিত হয়েছে।" : "Listing approved & activated.");
        } catch (err) {
            setActionError(getHomeErrorMessage(err, "Failed to approve listing."));
        }
    };

    const handleToggleVerify = async () => {
        setActionError("");
        try {
            const res = await toggleVerify(home._id).unwrap();
            showToast(res.message || "Verification status updated.");
        } catch (err) {
            setActionError(getHomeErrorMessage(err, "Failed to update verification."));
        }
    };

    const handleToggleFeature = async () => {
        setActionError("");
        try {
            const res = await toggleFeature(home._id).unwrap();
            showToast(res.message || "Featured status updated.");
        } catch (err) {
            setActionError(getHomeErrorMessage(err, "Failed to update featured flag."));
        }
    };

    const handleAvailabilityChange = async (availabilityStatus: AvailabilityStatus) => {
        setActionError("");
        try {
            await updateAvailability({ id: home._id, availabilityStatus }).unwrap();
            showToast("Availability status updated.");
        } catch (err) {
            setActionError(getHomeErrorMessage(err, "Failed to update availability."));
        }
    };

    return (
        <div className="space-y-5">
            {/* Top Bar */}
            <div className="p-4 sm:p-5 rounded-3xl bg-surface border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <Link href="/dashboard/all-homes" className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-primary transition-colors">
                            <ArrowLeft className="size-3.5" />
                            <span>{isBn ? "সকল বাসা" : "All Homes"}</span>
                        </Link>
                        <span className="text-muted-foreground">/</span>
                        <span className="text-xs font-extrabold text-primary">{home.propertyNumber}</span>
                        <HomeSubCategoryBadge subCategory={home.subCategory} />
                        <HomeListingStatusBadge status={home.status} />
                        <HomeAvailabilityBadge status={home.availabilityStatus} />
                        {home.isVerified && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                                <BadgeCheck className="size-3" /> Verified
                            </span>
                        )}
                        {home.isFeatured && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                                <Sparkles className="size-3" /> Featured
                            </span>
                        )}
                    </div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">{home.title}</h1>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <MapPin className="size-3.5 text-primary shrink-0" />
                        <span>
                            {home.location?.address}, {home.location?.area}, {home.location?.city}
                            {home.location?.district ? `, ${home.location.district}` : ""}
                            {home.location?.division ? `, ${home.location.division}` : ""}
                        </span>
                    </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                        <div className="text-2xl font-black text-primary">{formatHomePrice(home.price)}</div>
                        <div className="text-[11px] font-semibold text-muted-foreground">
                            {isBn ? "মাসিক ভাড়া" : "Per Month"} {home.isNegotiable ? (isBn ? "• আলোচনা সাপেক্ষ" : "• Negotiable") : ""}
                        </div>
                    </div>
                    <button type="button" onClick={() => void refetch()} disabled={isFetching} className="size-10 rounded-xl border border-border bg-background hover:bg-surface-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer" title="Refresh">
                        <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
                    </button>
                </div>
            </div>

            {/* Alerts */}
            {toastMessage && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{toastMessage}</span>
                </div>
            )}
            {actionError && <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs sm:text-sm font-bold">{actionError}</div>}
            {home.status === "REJECTED" && home.rejectionReason && (
                <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs flex items-start gap-2.5">
                    <ShieldAlert className="size-4 shrink-0 mt-0.5" />
                    <div>
                        <div className="font-extrabold">{isBn ? "প্রত্যাখ্যানের কারণ:" : "Rejection Reason:"}</div>
                        <p className="mt-0.5 font-medium">{home.rejectionReason}</p>
                    </div>
                </div>
            )}

            {/* Main 2-Column Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
                {/* Left Column: Gallery + Specs */}
                <div className="lg:col-span-2 space-y-5">
                    <HomeMediaGallery title={home.title} images={images} videoUrl={home.videoUrl} />

                    {/* Key Structural Metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="p-3.5 rounded-2xl bg-surface border border-border flex items-center gap-2.5">
                            <BedDouble className="size-5 text-primary shrink-0" />
                            <div>
                                <div className="text-sm font-extrabold text-foreground">{home.bedrooms}</div>
                                <div className="text-[11px] text-muted-foreground">Bedrooms</div>
                            </div>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-surface border border-border flex items-center gap-2.5">
                            <Bath className="size-5 text-primary shrink-0" />
                            <div>
                                <div className="text-sm font-extrabold text-foreground">{home.bathrooms}</div>
                                <div className="text-[11px] text-muted-foreground">Bathrooms</div>
                            </div>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-surface border border-border flex items-center gap-2.5">
                            <Ruler className="size-5 text-primary shrink-0" />
                            <div>
                                <div className="text-sm font-extrabold text-foreground">{home.sizeSqFt ? `${home.sizeSqFt} sqft` : "N/A"}</div>
                                <div className="text-[11px] text-muted-foreground">Floor Size</div>
                            </div>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-surface border border-border flex items-center gap-2.5">
                            <Layers className="size-5 text-primary shrink-0" />
                            <div>
                                <div className="text-sm font-extrabold text-foreground">{home.floorLevel !== undefined ? `${home.floorLevel}${home.totalFloors ? ` / ${home.totalFloors}` : ""}` : "N/A"}</div>
                                <div className="text-[11px] text-muted-foreground">Floor Level</div>
                            </div>
                        </div>
                    </div>

                    {/* Description & Highlights */}
                    <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border space-y-4">
                        <h2 className="text-base font-extrabold text-foreground">{isBn ? "প্রপার্টির বিস্তারিত বিবরণ" : "Property Description"}</h2>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{home.description}</p>

                        {home.highlights && home.highlights.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                                {home.highlights.map((hl, idx) => (
                                    <div key={`${hl.title}-${idx}`} className="p-3 rounded-2xl bg-background border border-border">
                                        <div className="text-xs font-extrabold text-primary">{hl.title}</div>
                                        <div className="text-xs text-muted-foreground mt-0.5">{hl.description}</div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Financials, Terms & Utilities */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="p-5 rounded-3xl bg-surface border border-border space-y-3">
                            <div className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                <Calendar className="size-3.5 text-primary" />
                                <span>{isBn ? "আর্থিক ও ভাড়ার শর্ত" : "Rent Terms & Classification"}</span>
                            </div>
                            <div className="space-y-2 text-xs">
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Category:</span>
                                    <span className="font-bold text-foreground">{SUB_CATEGORY_LABELS[home.subCategory]?.en || home.subCategory}</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Target Tenant:</span>
                                    <span className="font-bold text-foreground inline-flex items-center gap-1">
                                        <Users className="size-3 text-primary" />
                                        {TARGET_TENANT_LABELS[home.targetTenant]?.en || home.targetTenant}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Service Charge:</span>
                                    <span className="font-bold text-foreground">{formatHomePrice(home.serviceCharge)}</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Security Deposit:</span>
                                    <span className="font-bold text-foreground">{formatHomePrice(home.securityDeposit)}</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Advance Months:</span>
                                    <span className="font-bold text-foreground">{home.advanceMonths ?? "—"}</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Available From:</span>
                                    <span className="font-bold text-foreground">{formatHomeDate(home.availableFrom, isBn)}</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Balconies / Kitchens:</span>
                                    <span className="font-bold text-foreground">
                                        {home.balconies ?? 0} Balconies • {home.kitchenCount ?? 1} Kitchen
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="p-5 rounded-3xl bg-surface border border-border space-y-3">
                            <div className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                <Zap className="size-3.5 text-primary" />
                                <span>{isBn ? "ইউটিলিটি ও পার্কিং" : "Utilities & Parking"}</span>
                            </div>
                            <div className="space-y-2 text-xs">
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground flex items-center gap-1">
                                        <Flame className="size-3 text-amber-500" /> Gas:
                                    </span>
                                    <span className="font-bold text-foreground">{home.utilities?.gasType ? GAS_TYPE_LABELS[home.utilities.gasType] : "Not specified"}</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground flex items-center gap-1">
                                        <Zap className="size-3 text-sky-500" /> Electricity:
                                    </span>
                                    <span className="font-bold text-foreground">{home.utilities?.electricityType ? ELECTRICITY_TYPE_LABELS[home.utilities.electricityType] : "Not specified"}</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground flex items-center gap-1">
                                        <Car className="size-3 text-primary" /> Parking:
                                    </span>
                                    <span className="font-bold text-foreground">{home.parkingType ? PARKING_TYPE_LABELS[home.parkingType] : "Not specified"}</span>
                                </div>
                                <div className="flex justify-between gap-2">
                                    <span className="text-muted-foreground">Bills Included:</span>
                                    <span className="font-bold text-foreground">{[home.utilities?.waterBillIncluded && "Water", home.utilities?.gasBillIncluded && "Gas", home.utilities?.internetIncluded && "Internet"].filter(Boolean).join(", ") || "None"}</span>
                                </div>
                                {home.preferredViewingTime && (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">Viewing Time:</span>
                                        <span className="font-bold text-foreground">{home.preferredViewingTime}</span>
                                    </div>
                                )}
                                {home.location?.geo?.coordinates && (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground flex items-center gap-1">
                                            <Compass className="size-3 text-primary" /> Coordinates:
                                        </span>
                                        <span className="font-mono text-[11px] font-bold text-foreground">
                                            {home.location.geo.coordinates[1]}, {home.location.geo.coordinates[0]}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Facilities Boolean Badges + Tags */}
                    <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border space-y-5">
                        <div>
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground mb-2.5 flex items-center gap-1.5">
                                <Building2 className="size-3.5 text-primary" />
                                <span>{isBn ? "সুবিধাসমূহ" : "Property Features"}</span>
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {booleanFeatures.map((feat) => (
                                    <span key={feat.label} className={`px-2.5 py-1 rounded-xl border text-xs font-bold ${feat.value ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300" : "bg-background border-border text-muted-foreground opacity-65"}`}>
                                        {feat.value ? "✓ " : "✕ "}
                                        {feat.label}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {home.amenities && home.amenities.length > 0 && (
                            <div className="pt-3 border-t border-border/70">
                                <h4 className="text-xs font-bold text-muted-foreground mb-2">Amenities ({home.amenities.length})</h4>
                                <div className="flex flex-wrap gap-1.5">
                                    {home.amenities.map((item) => (
                                        <span key={item} className="px-2.5 py-1 rounded-xl bg-primary/15 text-primary border border-primary/25 text-xs font-bold">
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {home.rules && home.rules.length > 0 && (
                            <div className="pt-3 border-t border-border/70">
                                <h4 className="text-xs font-bold text-muted-foreground mb-2">House Rules ({home.rules.length})</h4>
                                <div className="flex flex-wrap gap-1.5">
                                    {home.rules.map((rule) => (
                                        <span key={rule} className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 text-xs font-bold">
                                            {rule}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {home.nearbyPlaces && home.nearbyPlaces.length > 0 && (
                            <div className="pt-3 border-t border-border/70">
                                <h4 className="text-xs font-bold text-muted-foreground mb-2">Nearby Landmarks ({home.nearbyPlaces.length})</h4>
                                <div className="flex flex-wrap gap-1.5">
                                    {home.nearbyPlaces.map((place) => (
                                        <span key={place} className="px-2.5 py-1 rounded-xl bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30 text-xs font-bold">
                                            {place}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Moderation & Host Sidebar */}
                <div>
                    <HomeModerationPanel home={home} isAdmin={isAdmin} isBusy={isBusy} onApprove={handleApprove} onReject={() => setRejectOpen(true)} onToggleVerify={handleToggleVerify} onToggleFeature={handleToggleFeature} onAvailabilityChange={handleAvailabilityChange} onDelete={() => setDeleteOpen(true)} />
                </div>
            </div>

            {/* Reject & Delete Modals */}
            <HomeRejectModal home={rejectOpen ? home : null} onClose={() => setRejectOpen(false)} onSuccess={showToast} />

            <HomeDeleteModal
                home={deleteOpen ? home : null}
                onClose={() => setDeleteOpen(false)}
                onDeleted={() => {
                    router.push("/dashboard/all-homes");
                }}
            />
        </div>
    );
};

export default HomeDetailsView;
