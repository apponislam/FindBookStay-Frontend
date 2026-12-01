import { TAddressTreeNode, TAdminAddress, TAdminAddressParentRef, TAdminAddressType } from "@/redux/features/address/addressApi";

export type AddressLevelMeta = {
    type: TAdminAddressType;
    labelEn: string;
    labelBn: string;
    pluralEn: string;
    pluralBn: string;
    badgeClass: string;
    suggestedParent: TAdminAddressType | null;
    defaultChild: TAdminAddressType | null;
};

export const ADDRESS_LEVEL_CONFIG: Record<TAdminAddressType, AddressLevelMeta> = {
    COUNTRY: {
        type: "COUNTRY",
        labelEn: "Country",
        labelBn: "দেশ",
        pluralEn: "Countries",
        pluralBn: "দেশসমূহ",
        badgeClass: "bg-primary/15 text-primary border-primary/30",
        suggestedParent: null,
        defaultChild: "STATE",
    },
    STATE: {
        type: "STATE",
        labelEn: "State / Division",
        labelBn: "বিভাগ / স্টেট",
        pluralEn: "States / Divisions",
        pluralBn: "বিভাগসমূহ",
        badgeClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
        suggestedParent: "COUNTRY",
        defaultChild: "CITY",
    },
    CITY: {
        type: "CITY",
        labelEn: "City / District",
        labelBn: "শহর / জেলা",
        pluralEn: "Cities / Districts",
        pluralBn: "শহরসমূহ",
        badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
        suggestedParent: "STATE",
        defaultChild: "AREA",
    },
    AREA: {
        type: "AREA",
        labelEn: "Area / Thana",
        labelBn: "এলাকা / থানা",
        pluralEn: "Areas",
        pluralBn: "এলাকাসমূহ",
        badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
        suggestedParent: "CITY",
        defaultChild: "ZONE",
    },
    ZONE: {
        type: "ZONE",
        labelEn: "Zone / Block",
        labelBn: "জোন / ব্লক",
        pluralEn: "Zones / Blocks",
        pluralBn: "জোনসমূহ",
        badgeClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
        suggestedParent: "AREA",
        defaultChild: null,
    },
};

export type FlattenedAddressOption = {
    _id: string;
    address: string;
    addressType: TAdminAddressType;
    lineage: string;
    depth: number;
};

/**
 * Flattens nested `TAddressTreeNode[]` while recording ancestor IDs for cycle prevention
 * and readable breadcrumb paths for parent dropdowns.
 */
export function flattenAddressTree(nodes: TAddressTreeNode[], excludedIds: Set<string> = new Set(), parentLineage = "", depth = 0): FlattenedAddressOption[] {
    const result: FlattenedAddressOption[] = [];

    for (const node of nodes) {
        if (excludedIds.has(node._id)) {
            continue;
        }
        const lineage = parentLineage ? `${node.address} ← ${parentLineage}` : node.address;
        result.push({
            _id: node._id,
            address: node.address,
            addressType: node.addressType,
            lineage,
            depth,
        });

        if (node.children && node.children.length > 0) {
            result.push(...flattenAddressTree(node.children, excludedIds, lineage, depth + 1));
        }
    }

    return result;
}

/**
 * Collects a node's ID and all descendant IDs so editing an address never allows circular parenting.
 */
export function collectSubtreeIds(nodes: TAddressTreeNode[], targetId: string): Set<string> {
    const ids = new Set<string>();

    const collectChildren = (node: TAddressTreeNode) => {
        ids.add(node._id);
        node.children?.forEach(collectChildren);
    };

    const findAndCollect = (list: TAddressTreeNode[]): boolean => {
        for (const node of list) {
            if (node._id === targetId) {
                collectChildren(node);
                return true;
            }
            if (node.children?.length && findAndCollect(node.children)) {
                return true;
            }
        }
        return false;
    };

    findAndCollect(nodes);
    if (targetId) ids.add(targetId);
    return ids;
}

/**
 * Formats populated upper-level parent lineage from `TAdminAddress.upperLevelAddress`.
 */
export function formatParentChain(upper?: string | TAdminAddressParentRef | null): string {
    const parts: string[] = [];
    let current = upper;

    while (current && typeof current === "object") {
        parts.push(current.address);
        current = current.upperLevelAddress;
    }

    return parts.join(" ← ");
}

/**
 * Extracts raw parent `_id` regardless of whether backend returned populated ref or string ID.
 */
export function extractParentId(upper?: TAdminAddress["upperLevelAddress"]): string {
    if (!upper) return "";
    if (typeof upper === "string") return upper;
    return upper._id || "";
}

/**
 * Normalizes RTK Query / backend error payload into readable user message.
 */
export function getAddressErrorMessage(err: unknown, fallback: string): string {
    const apiErr = err as {
        data?: { message?: string; errorSources?: { path?: string; message?: string }[] };
        error?: string;
    };
    const firstSource = apiErr?.data?.errorSources?.[0];
    if (firstSource?.message) {
        return firstSource.path ? `${firstSource.path}: ${firstSource.message}` : firstSource.message;
    }
    return apiErr?.data?.message || apiErr?.error || fallback;
}
