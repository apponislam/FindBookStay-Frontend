"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpDown, BadgeCheck, Building2, CheckCircle2, Clock, Filter, Home, Plus, RefreshCw, Search, ShieldAlert, Sparkles, X } from "lucide-react";
import { AvailabilityStatus, HomeSubCategory, ListingStatus, TargetTenant, THome, useApproveOrRejectHomeMutation, useGetAllHomesQuery, useGetHomeStatsQuery, useToggleHomeFeatureMutation, useToggleHomeVerifyMutation } from "@/redux/features/home/homeApi";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import { AVAILABILITY_STATUS_CONFIG, getHomeErrorMessage, HOME_AVAILABILITY_STATUSES, HOME_LISTING_STATUSES, HOME_SUB_CATEGORIES, HOME_TARGET_TENANTS, LISTING_STATUS_CONFIG, SUB_CATEGORY_LABELS, TARGET_TENANT_LABELS } from "./homeConfig";
import { AllHomesTable } from "./AllHomesTable";
import { HomeRejectModal } from "./HomeRejectModal";
import { HomeDeleteModal } from "./HomeDeleteModal";

/**
 * Master Admin Homes Dashboard view backed directly by `GET /homes/stats`,
 * `GET /homes`, moderation mutations, and `<CustomSelect />` filters.
 */
export const AllHomesView = () => {
    const { isBn } = useLocale();
    const user = useAppSelector(currentUser);
    const isAdmin = user?.role === "ADMIN";

    // Filter & Pagination state -> passed directly to GET /homes
    const [searchTerm, setSearchTerm] = useState("");
    const [cityTerm, setCityTerm] = useState("");
    const [areaTerm, setAreaTerm] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [bedroomsFilter, setBedroomsFilter] = useState<string>("ALL");
    const [debouncedText, setDebouncedText] = useState({
        search: "",
        city: "",
        area: "",
        minPrice: "",
        maxPrice: "",
    });

    const [selectedStatus, setSelectedStatus] = useState<ListingStatus | "ALL">("ALL");
    const [selectedCategory, setSelectedCategory] = useState<HomeSubCategory | "ALL">("ALL");
    const [selectedAvailability, setSelectedAvailability] = useState<AvailabilityStatus | "ALL">("ALL");
    const [selectedTenant, setSelectedTenant] = useState<TargetTenant | "ALL">("ALL");
    const [verifiedOnly, setVerifiedOnly] = useState(false);
    const [featuredOnly, setFeaturedOnly] = useState(false);
    const [sortBy, setSortBy] = useState<"createdAt" | "price" | "viewsCount" | "sizeSqFt">("createdAt");
    const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);

    // Modals & Moderation mutations
    const [busyId, setBusyId] = useState<string | null>(null);
    const [rejectTarget, setRejectTarget] = useState<THome | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<THome | null>(null);
    const [toastMessage, setToastMessage] = useState("");
    const [actionError, setActionError] = useState("");

    const [approveOrReject] = useApproveOrRejectHomeMutation();
    const [toggleVerify] = useToggleHomeVerifyMutation();
    const [toggleFeature] = useToggleHomeFeatureMutation();

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedText({
                search: searchTerm.trim(),
                city: cityTerm.trim(),
                area: areaTerm.trim(),
                minPrice: minPrice.trim(),
                maxPrice: maxPrice.trim(),
            });
            setPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm, cityTerm, areaTerm, minPrice, maxPrice]);

    // Real backend stats (`GET /homes/stats`)
    const { data: statsRes, isLoading: isStatsLoading, refetch: refetchStats } = useGetHomeStatsQuery();

    // Real backend directory (`GET /homes`)
    const {
        data: homesRes,
        isLoading,
        isFetching,
        isError,
        error,
        refetch: refetchHomes,
    } = useGetAllHomesQuery({
        page,
        limit,
        sortBy,
        sortOrder,
        ...(debouncedText.search && { searchTerm: debouncedText.search }),
        ...(debouncedText.city && { city: debouncedText.city }),
        ...(debouncedText.area && { area: debouncedText.area }),
        ...(debouncedText.minPrice && { minPrice: Number(debouncedText.minPrice) }),
        ...(debouncedText.maxPrice && { maxPrice: Number(debouncedText.maxPrice) }),
        ...(bedroomsFilter !== "ALL" && { bedrooms: Number(bedroomsFilter) }),
        ...(selectedStatus !== "ALL" && { status: selectedStatus }),
        ...(selectedCategory !== "ALL" && { subCategory: selectedCategory }),
        ...(selectedAvailability !== "ALL" && { availabilityStatus: selectedAvailability }),
        ...(selectedTenant !== "ALL" && { targetTenant: selectedTenant }),
        ...(verifiedOnly && { isVerified: true }),
        ...(featuredOnly && { isFeatured: true }),
    });

    const stats = statsRes?.data;
    const homes = homesRes?.data ?? [];
    const meta = homesRes?.meta;

    // Dropdown option builders
    const categoryOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "ALL", label: isBn ? "সব ক্যাটাগরি" : "All Categories" },
            ...HOME_SUB_CATEGORIES.map((cat) => ({
                value: cat,
                label: isBn ? SUB_CATEGORY_LABELS[cat].bn : SUB_CATEGORY_LABELS[cat].en,
            })),
        ],
        [isBn],
    );

    const availabilityOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "ALL", label: isBn ? "সব উপলভ্যতা" : "All Availability" },
            ...HOME_AVAILABILITY_STATUSES.map((st) => ({
                value: st,
                label: isBn ? AVAILABILITY_STATUS_CONFIG[st].labelBn : AVAILABILITY_STATUS_CONFIG[st].labelEn,
            })),
        ],
        [isBn],
    );

    const tenantOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "ALL", label: isBn ? "সকল ভাড়াটিয়া" : "All Tenants" },
            ...HOME_TARGET_TENANTS.map((t) => ({
                value: t,
                label: isBn ? TARGET_TENANT_LABELS[t].bn : TARGET_TENANT_LABELS[t].en,
            })),
        ],
        [isBn],
    );

    const bedroomOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "ALL", label: isBn ? "যেকোনো বেডরুম" : "Any Bedrooms" },
            ...[1, 2, 3, 4, 5].map((n) => ({
                value: String(n),
                label: isBn ? `${toBengaliDigits(n)} বেডরুম` : `${n} Bedroom${n > 1 ? "s" : ""}`,
            })),
        ],
        [isBn],
    );

    const sortOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "createdAt", label: isBn ? "তারিখ" : "Created" },
            { value: "price", label: isBn ? "ভাড়া" : "Price" },
            { value: "viewsCount", label: isBn ? "ভিউ" : "Views" },
            { value: "sizeSqFt", label: isBn ? "আয়তন" : "Size (Sqft)" },
        ],
        [isBn],
    );

    const activeFilterCount = [
        debouncedText.search,
        debouncedText.city,
        debouncedText.area,
        debouncedText.minPrice,
        debouncedText.maxPrice,
        bedroomsFilter !== "ALL" ? bedroomsFilter : "",
        selectedStatus !== "ALL" ? selectedStatus : "",
        selectedCategory !== "ALL" ? selectedCategory : "",
        selectedAvailability !== "ALL" ? selectedAvailability : "",
        selectedTenant !== "ALL" ? selectedTenant : "",
        verifiedOnly ? "1" : "",
        featuredOnly ? "1" : "",
    ].filter(Boolean).length;

    const showToast = (msg: string) => {
        setActionError("");
        setToastMessage(msg);
        setTimeout(() => setToastMessage(""), 3500);
    };

    const handleResetFilters = () => {
        setSearchTerm("");
        setCityTerm("");
        setAreaTerm("");
        setMinPrice("");
        setMaxPrice("");
        setDebouncedText({ search: "", city: "", area: "", minPrice: "", maxPrice: "" });
        setBedroomsFilter("ALL");
        setSelectedStatus("ALL");
        setSelectedCategory("ALL");
        setSelectedAvailability("ALL");
        setSelectedTenant("ALL");
        setVerifiedOnly(false);
        setFeaturedOnly(false);
        setSortBy("createdAt");
        setSortOrder("desc");
        setPage(1);
    };

    const handleApprove = async (home: THome) => {
        setBusyId(home._id);
        setActionError("");
        try {
            await approveOrReject({ id: home._id, action: "APPROVE" }).unwrap();
            showToast(isBn ? "হোম লিস্টিং অনুমোদিত হয়েছে।" : "Home listing approved & activated.");
        } catch (err) {
            setActionError(getHomeErrorMessage(err, isBn ? "অনুমোদন করা যায়নি।" : "Failed to approve listing."));
        } finally {
            setBusyId(null);
        }
    };

    const handleToggleVerify = async (home: THome) => {
        setBusyId(home._id);
        setActionError("");
        try {
            const res = await toggleVerify(home._id).unwrap();
            showToast(res.message || "Verification status updated.");
        } catch (err) {
            setActionError(getHomeErrorMessage(err, "Failed to toggle verification status."));
        } finally {
            setBusyId(null);
        }
    };

    const handleToggleFeature = async (home: THome) => {
        setBusyId(home._id);
        setActionError("");
        try {
            const res = await toggleFeature(home._id).unwrap();
            showToast(res.message || "Featured status updated.");
        } catch (err) {
            setActionError(getHomeErrorMessage(err, "Failed to toggle featured status."));
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="space-y-5">
            {/* Dark-Theme Friendly Header */}
            <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 text-xs font-bold">
                            <Building2 className="size-3.5" />
                            <span>{isBn ? "রেন্টাল প্রপার্টি ম্যানেজমেন্ট" : "Homes Inventory & Moderation"}</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">{isBn ? "সকল বাসা ও অ্যাপার্টমেন্ট" : "All Homes & Rentals"}</h1>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{isBn ? "নতুন জমা দেওয়া বাসাগুলো যাচাই ও অনুমোদন করুন এবং ফিল্টারের মাধ্যমে সব লিস্টিং পরিচালনা করুন।" : "Review pending rental submissions, manage verification & featured badges, and inspect full listing specs."}</p>
                    </div>

                    <Link href="/post-listing/rent" className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs sm:text-sm font-extrabold shadow-sm transition-all shrink-0">
                        <Plus className="size-4" />
                        <span>{isBn ? "নতুন বাসা যুক্ত করুন" : "Post New Home"}</span>
                    </Link>
                </div>
            </div>

            {/* Real Backend Stats Strip (`GET /homes/stats`) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                    type="button"
                    onClick={() => {
                        setSelectedStatus("ALL");
                        setPage(1);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${selectedStatus === "ALL" ? "bg-primary/10 border-primary shadow-2xs" : "bg-surface border-border hover:border-primary/40"}`}
                >
                    <div>
                        <div className="text-xs font-bold text-muted-foreground">{isBn ? "মোট বাসা" : "Total Listings"}</div>
                        <div className="text-2xl font-extrabold text-foreground mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.total) : stats.total) : "—"}</div>
                    </div>
                    <div className="size-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                        <Home className="size-5" />
                    </div>
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setSelectedStatus("ACTIVE");
                        setPage(1);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${selectedStatus === "ACTIVE" ? "bg-emerald-500/15 border-emerald-500 shadow-2xs" : "bg-surface border-border hover:border-emerald-500/40"}`}
                >
                    <div>
                        <div className="text-xs font-bold text-muted-foreground">{isBn ? "সক্রিয় (লাইভ)" : "Active & Live"}</div>
                        <div className="text-2xl font-extrabold text-foreground mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.active) : stats.active) : "—"}</div>
                    </div>
                    <div className="size-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                        <CheckCircle2 className="size-5" />
                    </div>
                </button>

                <button
                    type="button"
                    onClick={() => {
                        setSelectedStatus("PENDING_APPROVAL");
                        setPage(1);
                    }}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${selectedStatus === "PENDING_APPROVAL" ? "bg-amber-500/15 border-amber-500 shadow-2xs" : "bg-surface border-border hover:border-amber-500/40"}`}
                >
                    <div>
                        <div className="text-xs font-bold text-muted-foreground">{isBn ? "অনুমোদনের অপেক্ষায়" : "Pending Approval"}</div>
                        <div className="text-2xl font-extrabold text-foreground mt-0.5">{isStatsLoading ? "..." : stats ? (isBn ? toBengaliDigits(stats.pendingApproval) : stats.pendingApproval) : "—"}</div>
                    </div>
                    <div className="size-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                        <Clock className="size-5" />
                    </div>
                </button>
            </div>

            {/* Non-admin note */}
            {!isAdmin && (
                <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-2.5">
                    <ShieldAlert className="size-4 shrink-0" />
                    <span>{isBn ? "পেন্ডিং/ড্রাফট বাসা দেখা এবং অনুমোদন/যাচাই করার জন্য ADMIN সেশন প্রয়োজন।" : "Viewing non-active listings and performing approve/reject/verify moderation requires an ADMIN session."}</span>
                </div>
            )}

            {/* Toast & Action Error */}
            {toastMessage && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2 animate-in fade-in duration-150">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{toastMessage}</span>
                </div>
            )}
            {actionError && (
                <div className="p-3.5 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs sm:text-sm font-bold flex items-center justify-between gap-2">
                    <span>{actionError}</span>
                    <button type="button" onClick={() => setActionError("")} className="size-6 rounded-lg hover:bg-red-500/20 flex items-center justify-center cursor-pointer">
                        <X className="size-3.5" />
                    </button>
                </div>
            )}

            {/* Server Filter Toolbar with CustomSelect Dropdowns */}
            <div className="p-4 sm:p-5 rounded-3xl bg-surface border border-border space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/70">
                    <div className="flex items-center gap-2">
                        <Filter className="size-4 text-primary" />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-foreground">{isBn ? "সার্ভার ফিল্টার" : "Backend Filters"}</span>
                        {activeFilterCount > 0 && <span className="px-2 py-0.5 rounded-full bg-primary/15 text-primary text-[11px] font-bold">{activeFilterCount}</span>}
                    </div>

                    <div className="flex items-center gap-2">
                        {activeFilterCount > 0 && (
                            <button type="button" onClick={handleResetFilters} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-primary hover:bg-primary/10 transition-colors cursor-pointer">
                                <X className="size-3.5" />
                                <span>{isBn ? "সব মুছুন" : "Reset Filters"}</span>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => {
                                void refetchHomes();
                                void refetchStats();
                            }}
                            disabled={isFetching}
                            className="h-8 px-3 rounded-xl border border-border bg-background hover:bg-surface-secondary inline-flex items-center gap-1.5 text-xs font-bold text-foreground transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
                            <span>{isBn ? "রিফ্রেশ" : "Refresh"}</span>
                        </button>
                    </div>
                </div>

                {/* Filter Grid Row 1 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "সার্চ" : "Search"}</label>
                        <div className="relative">
                            <Search className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={isBn ? "শিরোনাম বা বিবরণ..." : "Search title or keywords..."} className="w-full h-10 pl-9 pr-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground" />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "ক্যাটাগরি" : "Category"}</label>
                        <CustomSelect
                            ariaLabel="Filter by category"
                            value={selectedCategory}
                            onChange={(val) => {
                                setSelectedCategory(val as HomeSubCategory | "ALL");
                                setPage(1);
                            }}
                            options={categoryOptions}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "উপলভ্যতা" : "Availability"}</label>
                        <CustomSelect
                            ariaLabel="Filter by availability"
                            value={selectedAvailability}
                            onChange={(val) => {
                                setSelectedAvailability(val as AvailabilityStatus | "ALL");
                                setPage(1);
                            }}
                            options={availabilityOptions}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "ভাড়াটিয়ার ধরন" : "Target Tenant"}</label>
                        <CustomSelect
                            ariaLabel="Filter by target tenant"
                            value={selectedTenant}
                            onChange={(val) => {
                                setSelectedTenant(val as TargetTenant | "ALL");
                                setPage(1);
                            }}
                            options={tenantOptions}
                        />
                    </div>
                </div>

                {/* Filter Grid Row 2 */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "শহর (City)" : "City"}</label>
                        <input type="text" value={cityTerm} onChange={(e) => setCityTerm(e.target.value)} placeholder="e.g. Dhaka" className="w-full h-10 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground" />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "এলাকা (Area)" : "Area"}</label>
                        <input type="text" value={areaTerm} onChange={(e) => setAreaTerm(e.target.value)} placeholder="e.g. Bashundhara" className="w-full h-10 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground" />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "সর্বনিম্ন ভাড়া" : "Min Price"}</label>
                        <input type="number" min={0} value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="৳ 0" className="w-full h-10 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground" />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "সর্বোচ্চ ভাড়া" : "Max Price"}</label>
                        <input type="number" min={0} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="৳ 100000" className="w-full h-10 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-medium text-foreground placeholder:text-muted-foreground" />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "বেডরুম" : "Bedrooms"}</label>
                        <CustomSelect
                            ariaLabel="Filter by bedrooms"
                            value={bedroomsFilter}
                            onChange={(val) => {
                                setBedroomsFilter(val);
                                setPage(1);
                            }}
                            options={bedroomOptions}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">{isBn ? "সর্টিং" : "Sort By"}</label>
                        <div className="flex items-center gap-1.5">
                            <CustomSelect
                                ariaLabel="Sort field"
                                value={sortBy}
                                onChange={(val) => {
                                    setSortBy(val as "createdAt" | "price" | "viewsCount" | "sizeSqFt");
                                    setPage(1);
                                }}
                                options={sortOptions}
                                align="right"
                                className="flex-1"
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
                                    setPage(1);
                                }}
                                className="h-10 px-2.5 rounded-xl border border-border bg-background hover:bg-surface-secondary inline-flex items-center justify-center text-xs font-bold text-foreground transition-colors cursor-pointer shrink-0"
                                title="Toggle sort order"
                            >
                                <ArrowUpDown className="size-3.5 text-primary" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Status Pills + Flag Chips */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-border/70">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedStatus("ALL");
                                setPage(1);
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${selectedStatus === "ALL" ? "bg-primary text-primary-foreground border-primary shadow-2xs" : "bg-background border-border text-muted-foreground hover:text-foreground hover:bg-surface-secondary"}`}
                        >
                            {isBn ? "সব স্ট্যাটাস" : "All Statuses"}
                        </button>

                        {HOME_LISTING_STATUSES.map((st) => {
                            const cfg = LISTING_STATUS_CONFIG[st];
                            const active = selectedStatus === st;
                            return (
                                <button
                                    key={st}
                                    type="button"
                                    onClick={() => {
                                        setSelectedStatus(active ? "ALL" : st);
                                        setPage(1);
                                    }}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${active ? "bg-primary text-primary-foreground border-primary shadow-2xs" : "bg-background border-border text-muted-foreground hover:text-foreground hover:bg-surface-secondary"}`}
                                >
                                    {isBn ? cfg.labelBn : cfg.labelEn}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                setVerifiedOnly((v) => !v);
                                setPage(1);
                            }}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${verifiedOnly ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300" : "bg-background border-border text-muted-foreground hover:text-foreground"}`}
                        >
                            <BadgeCheck className="size-3.5" />
                            <span>{isBn ? "শুধু ভেরিফায়েড" : "Verified Only"}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setFeaturedOnly((v) => !v);
                                setPage(1);
                            }}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${featuredOnly ? "bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300" : "bg-background border-border text-muted-foreground hover:text-foreground"}`}
                        >
                            <Sparkles className="size-3.5" />
                            <span>{isBn ? "শুধু ফিচার্ড" : "Featured Only"}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Directory Table */}
            <AllHomesTable
                homes={homes}
                meta={meta}
                limit={limit}
                isAdmin={isAdmin}
                busyId={busyId}
                isLoading={isLoading || isFetching}
                isError={isError}
                errorMessage={getHomeErrorMessage(error, isBn ? "বাসার তালিকা লোড করা যায়নি।" : "Could not load homes from backend.")}
                onRetry={() => void refetchHomes()}
                onPageChange={(nextPage) => setPage(Math.max(1, nextPage))}
                onLimitChange={(nextLimit) => {
                    setLimit(nextLimit);
                    setPage(1);
                }}
                onApprove={handleApprove}
                onReject={setRejectTarget}
                onToggleVerify={handleToggleVerify}
                onToggleFeature={handleToggleFeature}
                onDelete={setDeleteTarget}
            />

            {/* Reject Reason Modal */}
            <HomeRejectModal home={rejectTarget} onClose={() => setRejectTarget(null)} onSuccess={showToast} />

            {/* Delete Confirmation Modal */}
            <HomeDeleteModal home={deleteTarget} onClose={() => setDeleteTarget(null)} onDeleted={showToast} />
        </div>
    );
};

export default AllHomesView;
