"use client";

import React, { useState } from "react";
import { AlertCircle, ChevronRight, Edit3, FolderOpen, Home, Plus, RefreshCw, Trash2 } from "lucide-react";
import { TAdminAddress, useGetAddressChildrenByParentIdQuery, useGetAddressParentsByIdQuery } from "@/redux/features/address/addressApi";
import { useLocale } from "@/hooks/useLocale";
import { Skeleton } from "@/components/ui/skeleton";
import { ADDRESS_LEVEL_CONFIG, getAddressErrorMessage } from "./addressConfig";
import { AddressTypeBadge } from "./AddressTypeBadge";

interface AddressExplorerViewProps {
    onAddChild: (parent: TAdminAddress) => void;
    onAddRoot: () => void;
    onEdit: (address: TAdminAddress) => void;
    onDelete: (address: TAdminAddress) => void;
}

/**
 * Interactive server-driven drilldown explorer backed by `GET /addresses/children/:parentId`
 * and `GET /addresses/:id/parents`.
 */
export const AddressExplorerView = ({ onAddChild, onAddRoot, onEdit, onDelete }: AddressExplorerViewProps) => {
    const { isBn } = useLocale();
    const [activeParentId, setActiveParentId] = useState<string>("root");

    const { data: childrenRes, isLoading: isChildrenLoading, isFetching: isChildrenFetching, isError: isChildrenError, error: childrenError, refetch: refetchChildren } = useGetAddressChildrenByParentIdQuery(activeParentId);

    const { data: parentsRes } = useGetAddressParentsByIdQuery(activeParentId, {
        skip: activeParentId === "root",
    });

    const children = childrenRes?.data ?? [];
    const breadcrumbs = activeParentId === "root" ? [] : (parentsRes?.data ?? []);

    if (isChildrenLoading) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-14 w-full rounded-2xl" />
                ))}
            </div>
        );
    }

    if (isChildrenError) {
        return (
            <div className="rounded-3xl bg-surface border border-red-500/30 p-6 text-center space-y-3">
                <div className="size-11 rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
                    <AlertCircle className="size-5" />
                </div>
                <p className="text-xs sm:text-sm font-bold text-red-700 dark:text-red-300">{getAddressErrorMessage(childrenError, isBn ? "সাব-লোকেশন লোড করা যায়নি।" : "Failed to load child locations.")}</p>
                <button type="button" onClick={() => void refetchChildren()} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-secondary hover:bg-border text-xs font-bold text-foreground transition-colors cursor-pointer">
                    <RefreshCw className="size-3.5" />
                    <span>{isBn ? "আবার চেষ্টা করুন" : "Retry"}</span>
                </button>
            </div>
        );
    }

    return (
        <div className="rounded-3xl bg-surface border border-border overflow-hidden shadow-xs">
            {/* Breadcrumb Bar (from GET /addresses/:id/parents) */}
            <div className="px-4 sm:px-5 py-3 border-b border-border bg-surface-secondary/50 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                    <button type="button" onClick={() => setActiveParentId("root")} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${activeParentId === "root" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-background"}`}>
                        <Home className="size-3.5" />
                        <span>{isBn ? "রুট (শীর্ষ স্তর)" : "Root Levels"}</span>
                    </button>

                    {breadcrumbs.map((crumb, idx) => {
                        const isLast = idx === breadcrumbs.length - 1;
                        return (
                            <React.Fragment key={crumb._id}>
                                <ChevronRight className="size-3.5 text-muted-foreground shrink-0" />
                                <button type="button" onClick={() => setActiveParentId(crumb._id)} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${isLast ? "bg-primary/15 text-primary border border-primary/25" : "text-muted-foreground hover:text-foreground hover:bg-background"}`}>
                                    <span>{crumb.address}</span>
                                </button>
                            </React.Fragment>
                        );
                    })}
                </div>

                <div className="flex items-center gap-2">
                    {isChildrenFetching && <RefreshCw className="size-3.5 animate-spin text-muted-foreground" />}
                    <button
                        type="button"
                        onClick={() => {
                            const current = breadcrumbs[breadcrumbs.length - 1];
                            if (current) {
                                onAddChild(current);
                            } else {
                                onAddRoot();
                            }
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary/15 hover:bg-primary text-primary hover:text-primary-foreground text-xs font-bold transition-colors cursor-pointer"
                    >
                        <Plus className="size-3.5" />
                        <span>{breadcrumbs.length > 0 ? (isBn ? "এখানে সাব-লোকেশন যোগ করুন" : "Add Child Here") : isBn ? "রুট লোকেশন যোগ করুন" : "Add Root Location"}</span>
                    </button>
                </div>
            </div>

            {/* Child Items List */}
            {children.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                    <div className="size-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
                        <FolderOpen className="size-6" />
                    </div>
                    <h3 className="text-sm font-extrabold text-foreground">{isBn ? "এই স্তরে কোনো লোকেশন নেই" : "No Locations Under This Level"}</h3>
                    <p className="text-xs text-muted-foreground max-w-md mx-auto">{isBn ? "নিচের স্তরের লোকেশন যোগ করতে উপরের বাটনে ক্লিক করুন।" : "Click Add Child Here above to attach a sub-location under this branch."}</p>
                </div>
            ) : (
                <div className="p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {children.map((item) => {
                        const childLevel = ADDRESS_LEVEL_CONFIG[item.addressType]?.defaultChild;
                        return (
                            <div key={item._id} className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-background border border-border hover:border-primary/40 hover:bg-surface-secondary/60 transition-all">
                                <button type="button" onClick={() => setActiveParentId(item._id)} className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer group">
                                    <div className="size-9 rounded-xl bg-surface-secondary text-primary flex items-center justify-center shrink-0 group-hover:bg-primary/15 transition-colors">
                                        <FolderOpen className="size-4" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="font-bold text-sm text-foreground truncate group-hover:text-primary transition-colors">{item.address}</div>
                                        <div className="mt-0.5 flex items-center gap-1.5">
                                            <AddressTypeBadge type={item.addressType} compact />
                                            <span className="text-[10px] font-semibold text-muted-foreground">{isBn ? "ভিতরে দেখুন →" : "Open children →"}</span>
                                        </div>
                                    </div>
                                </button>

                                <div className="flex items-center gap-1 shrink-0">
                                    {childLevel && (
                                        <button type="button" onClick={() => onAddChild(item)} className="size-8 rounded-xl bg-primary/15 hover:bg-primary text-primary hover:text-primary-foreground flex items-center justify-center transition-colors cursor-pointer" title={isBn ? "সাব-লোকেশন যোগ করুন" : "Add Child Location"}>
                                            <Plus className="size-3.5" />
                                        </button>
                                    )}
                                    <button type="button" onClick={() => onEdit(item)} className="size-8 rounded-xl border border-transparent hover:border-border hover:bg-surface-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer" title={isBn ? "সম্পাদনা" : "Edit"}>
                                        <Edit3 className="size-3.5" />
                                    </button>
                                    <button type="button" onClick={() => onDelete(item)} className="size-8 rounded-xl border border-transparent hover:border-red-500/30 hover:bg-red-500/15 flex items-center justify-center text-muted-foreground hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer" title={isBn ? "মুছে ফেলুন" : "Delete"}>
                                        <Trash2 className="size-3.5" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default AddressExplorerView;
