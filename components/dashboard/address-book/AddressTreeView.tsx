"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, ChevronDown, ChevronRight, Edit3, FolderTree, Plus, RefreshCw, Trash2 } from "lucide-react";
import { TAddressTreeNode, TAdminAddress } from "@/redux/features/address/addressApi";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ADDRESS_LEVEL_CONFIG } from "./addressConfig";
import { AddressTypeBadge } from "./AddressTypeBadge";

interface AddressTreeViewProps {
    nodes: TAddressTreeNode[];
    isLoading?: boolean;
    isError?: boolean;
    errorMessage?: string;
    onRetry?: () => void;
    onAddChild: (parent: TAddressTreeNode) => void;
    onEdit: (address: TAdminAddress) => void;
    onDelete: (address: TAdminAddress & { childrenCount?: number }) => void;
}

function collectAllNodeIds(nodes: TAddressTreeNode[]): Set<string> {
    const ids = new Set<string>();
    const walk = (list: TAddressTreeNode[]) => {
        for (const n of list) {
            if (n.children && n.children.length > 0) {
                ids.add(n._id);
                walk(n.children);
            }
        }
    };
    walk(nodes);
    return ids;
}

/**
 * Reusable collapsible tree explorer for Country -> State -> City -> Area -> Zone hierarchy.
 */
export const AddressTreeView = ({
    nodes,
    isLoading = false,
    isError = false,
    errorMessage,
    onRetry,
    onAddChild,
    onEdit,
    onDelete,
}: AddressTreeViewProps) => {
    const { isBn } = useLocale();
    const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

    const expandableIds = useMemo(() => collectAllNodeIds(nodes), [nodes]);

    const toggleExpand = (id: string) => {
        setCollapsedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    const handleExpandAll = () => setCollapsedIds(new Set());
    const handleCollapseAll = () => setCollapsedIds(new Set(expandableIds));

    if (isLoading) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-4 sm:p-5 space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-12 w-full rounded-2xl" />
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
                <p className="text-xs sm:text-sm font-bold text-red-700 dark:text-red-300">
                    {errorMessage || (isBn ? "অ্যাড্রেস ট্রি লোড করা যায়নি।" : "Failed to load address tree.")}
                </p>
                {onRetry && (
                    <button
                        type="button"
                        onClick={onRetry}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-secondary hover:bg-border text-xs font-bold text-foreground transition-colors cursor-pointer"
                    >
                        <RefreshCw className="size-3.5" />
                        <span>{isBn ? "আবার চেষ্টা করুন" : "Retry"}</span>
                    </button>
                )}
            </div>
        );
    }

    if (nodes.length === 0) {
        return (
            <div className="rounded-3xl bg-surface border border-border p-10 text-center space-y-2">
                <div className="size-12 rounded-2xl bg-primary/15 text-primary flex items-center justify-center mx-auto">
                    <FolderTree className="size-6" />
                </div>
                <h3 className="text-sm font-extrabold text-foreground">{isBn ? "কোনো প্রশাসনিক লোকেশন পাওয়া যায়নি" : "No Administrative Locations Found"}</h3>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">{isBn ? "প্রথমে দেশ, বিভাগ বা শহরের তথ্য যুক্ত করে আপনার লোকেশন হায়ারার্কি তৈরি করুন।" : "Add your first country, state, or city to start building the location hierarchy."}</p>
            </div>
        );
    }

    const renderBranch = (node: TAddressTreeNode, depth = 0): React.ReactNode => {
        const hasChildren = Boolean(node.children && node.children.length > 0);
        const isExpanded = !collapsedIds.has(node._id);
        const childLevel = ADDRESS_LEVEL_CONFIG[node.addressType]?.defaultChild;

        return (
            <div key={node._id} className="space-y-1">
                <div style={{ paddingLeft: `${depth * 20 + 10}px` }} className="group flex items-center justify-between gap-2 pr-3 py-2.5 rounded-2xl bg-background hover:bg-surface-secondary border border-border hover:border-primary/40 transition-all">
                    {/* Left: Caret + Location Name + Type Badge + Child Count */}
                    <div className="flex items-center gap-2 min-w-0">
                        {hasChildren ? (
                            <button type="button" onClick={() => toggleExpand(node._id)} className="size-6 rounded-lg hover:bg-surface-secondary border border-transparent hover:border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer shrink-0" aria-label={isExpanded ? "Collapse branch" : "Expand branch"}>
                                {isExpanded ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                            </button>
                        ) : (
                            <span className="size-6 flex items-center justify-center shrink-0">
                                <span className="size-1.5 rounded-full bg-border" />
                            </span>
                        )}

                        <span className="font-bold text-xs sm:text-sm text-foreground truncate">{node.address}</span>

                        <AddressTypeBadge type={node.addressType} compact />

                        {hasChildren && <span className="px-1.5 py-0.5 rounded-md bg-surface-secondary border border-border text-[10px] font-bold text-muted-foreground">{isBn ? toBengaliDigits(node.children.length) : node.children.length}</span>}
                    </div>

                    {/* Right: Inline Hierarchy Actions */}
                    <div className="flex items-center gap-1 shrink-0 opacity-95 sm:opacity-80 group-hover:opacity-100 transition-opacity">
                        {childLevel && (
                            <button type="button" onClick={() => onAddChild(node)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-primary/15 hover:bg-primary text-primary hover:text-primary-foreground text-[11px] font-bold transition-colors cursor-pointer" title={isBn ? "সাব-লোকেশন যোগ করুন" : "Add Child Location"}>
                                <Plus className="size-3" />
                                <span className="hidden md:inline">{isBn ? ADDRESS_LEVEL_CONFIG[childLevel].labelBn : ADDRESS_LEVEL_CONFIG[childLevel].labelEn}</span>
                            </button>
                        )}

                        <button type="button" onClick={() => onEdit(node)} className="size-7 rounded-xl border border-transparent hover:border-border hover:bg-background flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer" title={isBn ? "সম্পাদনা" : "Edit"}>
                            <Edit3 className="size-3.5" />
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                onDelete({
                                    ...node,
                                    childrenCount: node.children?.length || 0,
                                })
                            }
                            className="size-7 rounded-xl border border-transparent hover:border-red-500/30 hover:bg-red-500/15 flex items-center justify-center text-muted-foreground hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                            title={isBn ? "মুছে ফেলুন" : "Delete"}
                        >
                            <Trash2 className="size-3.5" />
                        </button>
                    </div>
                </div>

                {hasChildren && isExpanded && <div className="relative space-y-1">{node.children.map((child) => renderBranch(child, depth + 1))}</div>}
            </div>
        );
    };

    return (
        <div className="rounded-3xl bg-surface border border-border overflow-hidden shadow-xs">
            <div className="px-4 sm:px-5 py-3 border-b border-border flex items-center justify-between gap-2 bg-surface-secondary/50">
                <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                    <FolderTree className="size-3.5 text-primary" />
                    <span>{isBn ? "প্রশাসনিক হায়ারার্কি ট্রি" : "Administrative Location Tree"}</span>
                </span>

                <div className="flex items-center gap-2 text-[11px] font-bold">
                    <button type="button" onClick={handleExpandAll} className="px-2.5 py-1 rounded-lg hover:bg-surface-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                        {isBn ? "সব খুলুন" : "Expand All"}
                    </button>
                    <button type="button" onClick={handleCollapseAll} className="px-2.5 py-1 rounded-lg hover:bg-surface-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                        {isBn ? "সব বন্ধ করুন" : "Collapse All"}
                    </button>
                </div>
            </div>

            <div className="p-3 sm:p-4 space-y-1.5">{nodes.map((root) => renderBranch(root, 0))}</div>
        </div>
    );
};

export default AddressTreeView;
