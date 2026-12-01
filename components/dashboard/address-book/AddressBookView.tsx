"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
    CheckCircle2,
    Compass,
    Filter,
    FolderTree,
    List,
    MapPin,
    Plus,
    RefreshCw,
    Search,
    ShieldAlert,
    X,
} from "lucide-react";
import {
    ADMIN_ADDRESS_TYPES,
    TAddressTreeNode,
    TAdminAddress,
    TAdminAddressType,
    useGetAddressTreeQuery,
    useGetAllAddressesQuery,
} from "@/redux/features/address/addressApi";
import { useLocale } from "@/hooks/useLocale";
import { useAppSelector } from "@/redux/hooks";
import { currentUser } from "@/redux/features/auth/authSlice";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import {
    ADDRESS_LEVEL_CONFIG,
    flattenAddressTree,
    getAddressErrorMessage,
} from "./addressConfig";
import { AddressTreeView } from "./AddressTreeView";
import { AddressListTable } from "./AddressListTable";
import { AddressExplorerView } from "./AddressExplorerView";
import { AddressFormModal, AddressFormMode } from "./AddressFormModal";
import { AddressDeleteModal } from "./AddressDeleteModal";

type ViewMode = "tree" | "explorer" | "table";

/**
 * Master Dashboard Address Book view coordinating Hierarchy Tree (`GET /addresses/tree`),
 * Step Drilldown Explorer (`GET /addresses/children/:parentId` + `/:id/parents`), and
 * Server-Filtered Directory (`GET /addresses`) via `addressApi`.
 */
export const AddressBookView = () => {
    const { isBn } = useLocale();
    const user = useAppSelector(currentUser);
    const isAdmin = user?.role === "ADMIN";

    const [viewMode, setViewMode] = useState<ViewMode>("tree");
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [selectedType, setSelectedType] = useState<TAdminAddressType | "ALL">("ALL");
    const [selectedParentId, setSelectedParentId] = useState<string>("ALL");

    const [formModalOpen, setFormModalOpen] = useState(false);
    const [formMode, setFormMode] = useState<AddressFormMode | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<
        (TAdminAddress & { childrenCount?: number }) | null
    >(null);
    const [toastMessage, setToastMessage] = useState("");

    // Debounce search so server queries fire cleanly as user types
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm.trim());
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const hasBackendFilter =
        selectedType !== "ALL" || selectedParentId !== "ALL" || Boolean(debouncedSearch);
    const showDirectoryResults = hasBackendFilter || viewMode === "table";

    const {
        data: treeRes,
        isLoading: isTreeLoading,
        isFetching: isTreeFetching,
        isError: isTreeError,
        error: treeError,
        refetch: refetchTree,
    } = useGetAddressTreeQuery();

    const {
        data: listRes,
        isLoading: isListLoading,
        isFetching: isListFetching,
        isError: isListError,
        error: listError,
        refetch: refetchList,
    } = useGetAllAddressesQuery(
        {
            ...(selectedType !== "ALL" && { addressType: selectedType }),
            ...(selectedParentId !== "ALL" && { upperLevelAddress: selectedParentId }),
            ...(debouncedSearch && { search: debouncedSearch }),
        },
        { skip: !showDirectoryResults }
    );

    const treeNodes = useMemo(() => treeRes?.data ?? [], [treeRes?.data]);
    const parentSelectOptions: CustomSelectOption[] = useMemo(() => {
        const flat = flattenAddressTree(treeNodes);
        return [
            { value: "ALL", label: isBn ? "সব প্যারেন্ট লোকেশন" : "All Parent Locations" },
            { value: "null", label: isBn ? "শুধু শীর্ষ স্তর (Root Only)" : "Top-Level Roots Only" },
            ...flat.map((opt) => ({
                value: opt._id,
                label: opt.address,
                badge: opt.addressType,
                description: opt.lineage !== opt.address ? opt.lineage : undefined,
            })),
        ];
    }, [treeNodes, isBn]);
    const listItems = listRes?.data ?? [];
    const isRefreshing = isTreeFetching || isListFetching;

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(""), 3500);
    };

    const handleRefreshAll = () => {
        void refetchTree();
        if (showDirectoryResults) {
            void refetchList();
        }
    };

    const clearFilters = () => {
        setSearchTerm("");
        setDebouncedSearch("");
        setSelectedType("ALL");
        setSelectedParentId("ALL");
    };

    const openCreateRoot = (defaultType: TAdminAddressType = "COUNTRY") => {
        setFormMode({ kind: "create", defaultType });
        setFormModalOpen(true);
    };

    const openAddChild = (parent: TAddressTreeNode | TAdminAddress) => {
        const nextType = ADDRESS_LEVEL_CONFIG[parent.addressType]?.defaultChild || "AREA";
        setFormMode({
            kind: "create",
            defaultType: nextType,
            defaultParentId: parent._id,
            parentName: parent.address,
        });
        setFormModalOpen(true);
    };

    const openEditModal = (address: TAdminAddress) => {
        setFormMode({ kind: "edit", address });
        setFormModalOpen(true);
    };

    return (
        <div className="space-y-5">
            {/* Dark-Theme Friendly Header */}
            <div className="p-5 sm:p-6 rounded-3xl bg-surface border border-border shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-2 max-w-2xl">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 text-primary border border-primary/25 text-xs font-bold">
                            <MapPin className="size-3.5" />
                            <span>
                                {isBn ? "অ্যাডমিনিস্ট্রেটিভ লোকেশন মাস্টার" : "Administrative Location Master"}
                            </span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                            {isBn ? "অ্যাড্রেস বুক ও লোকেশন হায়ারার্কি" : "Address Book & Location Hierarchy"}
                        </h1>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                            {isBn
                                ? "দেশ, বিভাগ, শহর, এলাকা এবং জোনগুলো গুছিয়ে রাখুন যাতে সারা প্ল্যাটফর্মের প্রপার্টি সার্চ সঠিকভাবে কাজ করে।"
                                : "Manage countries, divisions, cities, neighborhoods, and zones directly through the backend location API."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => openCreateRoot(selectedType !== "ALL" ? selectedType : "COUNTRY")}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs sm:text-sm font-extrabold shadow-sm transition-all cursor-pointer shrink-0"
                    >
                        <Plus className="size-4" />
                        <span>{isBn ? "নতুন লোকেশন যোগ করুন" : "Add Location"}</span>
                    </button>
                </div>
            </div>

            {/* Non-admin informational banner */}
            {!isAdmin && (
                <div className="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-2.5">
                    <ShieldAlert className="size-4 shrink-0" />
                    <span>
                        {isBn
                            ? "নতুন লোকেশন তৈরি, সম্পাদনা বা ডিলিট করার জন্য ADMIN অ্যাকাউন্ট প্রয়োজন।"
                            : "Creating, editing, or deleting administrative addresses requires an ADMIN session."}
                    </span>
                </div>
            )}

            {/* Toast Notification */}
            {toastMessage && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2 animate-in fade-in duration-150">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{toastMessage}</span>
                </div>
            )}

            {/* Server-Filtered Search, Parent Filter, Level Chips & View Switcher Toolbar */}
            <div className="p-4 rounded-2xl bg-surface border border-border space-y-3">
                <div className="flex items-center justify-between gap-2 pb-1 border-b border-border/60">
                    <div className="flex items-center gap-2">
                        <Filter className="size-4 text-primary" />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                            {isBn ? "লোকেশন ফিল্টার" : "Location Filters"}
                        </span>
                    </div>
                    {hasBackendFilter && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                        >
                            <X className="size-3" />
                            <span>{isBn ? "সব মুছুন" : "Reset Filters"}</span>
                        </button>
                    )}
                </div>

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
                        <div className="relative flex-1 max-w-md">
                            <Search className="size-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder={
                                    isBn ? "সার্ভার থেকে লোকেশন খুঁজুন..." : "Search locations via backend API..."
                                }
                                className="w-full h-10 pl-10 pr-9 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs sm:text-sm font-medium text-foreground placeholder:text-muted-foreground"
                            />
                            {searchTerm && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchTerm("");
                                        setDebouncedSearch("");
                                    }}
                                    className="size-6 rounded-lg hover:bg-surface-secondary flex items-center justify-center text-muted-foreground hover:text-foreground absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                                    aria-label="Clear search"
                                >
                                    <X className="size-3.5" />
                                </button>
                            )}
                        </div>

                        {/* Custom Searchable Upper-Level Parent Filter (`GET /addresses?upperLevelAddress=...`) */}
                        <CustomSelect
                            ariaLabel="Filter by parent location"
                            searchable
                            searchPlaceholder={isBn ? "প্যারেন্ট খুঁজুন..." : "Search parent location..."}
                            value={selectedParentId}
                            onChange={setSelectedParentId}
                            options={parentSelectOptions}
                            className="w-full sm:w-64"
                        />
                    </div>

                    <div className="flex items-center justify-between lg:justify-end gap-2 flex-wrap">
                        {/* View Switcher: Tree / Explorer Drilldown / Table */}
                        <div className="p-1 rounded-xl bg-surface-secondary border border-border flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setViewMode("tree")}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    viewMode === "tree" && !hasBackendFilter
                                        ? "bg-background text-foreground border border-border/70 shadow-2xs"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <FolderTree className="size-3.5" />
                                <span>{isBn ? "ট্রি ভিউ" : "Tree"}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    clearFilters();
                                    setViewMode("explorer");
                                }}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    viewMode === "explorer" && !hasBackendFilter
                                        ? "bg-background text-foreground border border-border/70 shadow-2xs"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <Compass className="size-3.5" />
                                <span>{isBn ? "ড্রিলডাউন" : "Explorer"}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("table")}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    viewMode === "table" || hasBackendFilter
                                        ? "bg-background text-foreground border border-border/70 shadow-2xs"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <List className="size-3.5" />
                                <span>{isBn ? "তালিকা ভিউ" : "Directory"}</span>
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={handleRefreshAll}
                            disabled={isRefreshing}
                            className="size-10 rounded-xl border border-border bg-background hover:bg-surface-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-50"
                            title={isBn ? "রিফ্রেশ" : "Refresh"}
                        >
                            <RefreshCw className={`size-4 ${isRefreshing ? "animate-spin" : ""}`} />
                        </button>
                    </div>
                </div>

                {/* Backend AddressType Filter Pills (`GET /addresses?addressType=...`) */}
                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/60">
                    <button
                        type="button"
                        onClick={() => setSelectedType("ALL")}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            selectedType === "ALL"
                                ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                                : "bg-background border-border text-muted-foreground hover:text-foreground hover:bg-surface-secondary"
                        }`}
                    >
                        {isBn ? "সবগুলো" : "All Levels"}
                    </button>

                    {ADMIN_ADDRESS_TYPES.map((typeKey) => {
                        const meta = ADDRESS_LEVEL_CONFIG[typeKey];
                        const active = selectedType === typeKey;
                        return (
                            <button
                                key={typeKey}
                                type="button"
                                onClick={() => setSelectedType(active ? "ALL" : typeKey)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                    active
                                        ? "bg-primary text-primary-foreground border-primary shadow-2xs"
                                        : "bg-background border-border text-muted-foreground hover:text-foreground hover:bg-surface-secondary"
                                }`}
                            >
                                {isBn ? meta.pluralBn : meta.pluralEn}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Active Backend Data View */}
            {showDirectoryResults ? (
                <AddressListTable
                    addresses={listItems}
                    isLoading={isListLoading || isListFetching}
                    isError={isListError}
                    errorMessage={getAddressErrorMessage(
                        listError,
                        isBn ? "সার্ভার থেকে ডেটা আনা যায়নি।" : "Could not load addresses from API."
                    )}
                    onRetry={() => void refetchList()}
                    onAddChild={openAddChild}
                    onEdit={openEditModal}
                    onDelete={setDeleteTarget}
                />
            ) : viewMode === "explorer" ? (
                <AddressExplorerView
                    onAddChild={openAddChild}
                    onAddRoot={() => openCreateRoot("COUNTRY")}
                    onEdit={openEditModal}
                    onDelete={setDeleteTarget}
                />
            ) : (
                <AddressTreeView
                    nodes={treeNodes}
                    isLoading={isTreeLoading}
                    isError={isTreeError}
                    errorMessage={getAddressErrorMessage(
                        treeError,
                        isBn ? "অ্যাড্রেস ট্রি লোড করা যায়নি।" : "Could not load address hierarchy tree."
                    )}
                    onRetry={() => void refetchTree()}
                    onAddChild={openAddChild}
                    onEdit={openEditModal}
                    onDelete={setDeleteTarget}
                />
            )}

            {/* Reusable Create / Edit / Add Child Modal */}
            <AddressFormModal
                isOpen={formModalOpen}
                mode={formMode}
                treeNodes={treeNodes}
                onClose={() => setFormModalOpen(false)}
                onSuccess={showToast}
            />

            {/* Reusable Delete Confirmation Modal */}
            <AddressDeleteModal
                address={deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onDeleted={showToast}
            />
        </div>
    );
};

export default AddressBookView;
