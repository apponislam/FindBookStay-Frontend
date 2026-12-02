"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, Download, FileSpreadsheet, Loader2, X } from "lucide-react";
import { UserRole } from "@/redux/features/auth/authSlice";
import {
    TExportUsersParams,
    useLazyExportUsersQuery,
    UserExportFormat,
} from "@/redux/features/user/userApi";
import { useLocale } from "@/hooks/useLocale";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import { getUserErrorMessage } from "./userConfig";

interface UserExportModalProps {
    isOpen: boolean;
    initialFilters: {
        searchTerm: string;
        role: UserRole | "ALL";
        active: "ALL" | "true" | "false";
        verified: "ALL" | "true" | "false";
        deleted: "false" | "true" | "all";
    };
    onClose: () => void;
    onSuccess?: (message: string) => void;
}

const MIME_BY_FORMAT: Record<UserExportFormat, string> = {
    csv: "text/csv; charset=utf-8",
    json: "application/json; charset=utf-8",
    ndjson: "application/x-ndjson; charset=utf-8",
};

const ExportInner = ({
    initialFilters,
    onClose,
    onSuccess,
}: {
    initialFilters: UserExportModalProps["initialFilters"];
    onClose: () => void;
    onSuccess?: (message: string) => void;
}) => {
    const { isBn } = useLocale();
    const [triggerExport, { isFetching }] = useLazyExportUsersQuery();

    const [format, setFormat] = useState<UserExportFormat>("csv");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [rowLimit, setRowLimit] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isFetching) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isFetching, onClose]);

    const formatOptions: CustomSelectOption[] = useMemo(
        () => [
            {
                value: "csv",
                label: "CSV Spreadsheet (.csv)",
                description: "Excel / Google Sheets compatible columns",
            },
            {
                value: "json",
                label: "JSON Array (.json)",
                description: "Structured array for APIs & backups",
            },
            {
                value: "ndjson",
                label: "NDJSON Stream (.ndjson)",
                description: "Newline-delimited JSON for big datasets",
            },
        ],
        []
    );

    const handleDownload = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage("");

        const params: TExportUsersParams = {
            format,
            isDeleted: initialFilters.deleted,
            ...(initialFilters.searchTerm && { searchTerm: initialFilters.searchTerm }),
            ...(initialFilters.role !== "ALL" && { role: initialFilters.role }),
            ...(initialFilters.active !== "ALL" && {
                isActive: initialFilters.active === "true",
            }),
            ...(initialFilters.verified !== "ALL" && {
                isEmailVerified: initialFilters.verified === "true",
            }),
            ...(startDate && { startDate }),
            ...(endDate && { endDate }),
            ...(rowLimit.trim() && Number(rowLimit) > 0 && { limit: Number(rowLimit) }),
        };

        try {
            const rawText = await triggerExport(params).unwrap();
            const blob = new Blob([rawText], { type: MIME_BY_FORMAT[format] });
            const dlUrl = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = dlUrl;
            anchor.download = `users_export_${new Date().toISOString().slice(0, 10)}.${format}`;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            URL.revokeObjectURL(dlUrl);

            onSuccess?.(
                isBn
                    ? `ব্যবহারকারীদের ${format.toUpperCase()} ফাইল সফলভাবে ডাউনলোড হয়েছে।`
                    : `Users exported (${format.toUpperCase()}) successfully.`
            );
            onClose();
        } catch (err) {
            setErrorMessage(
                getUserErrorMessage(
                    err,
                    isBn ? "এক্সপোর্ট সম্পন্ন করা যায়নি।" : "Failed to export users stream."
                )
            );
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div
                className="absolute inset-0"
                onClick={() => {
                    if (!isFetching) onClose();
                }}
            />
            <div
                role="dialog"
                aria-modal="true"
                className="relative z-10 w-full max-w-md rounded-3xl bg-background border border-border shadow-2xl overflow-visible animate-in zoom-in-95 duration-150"
            >
                <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-surface rounded-t-3xl">
                    <div className="flex items-center gap-2.5 text-primary">
                        <div className="size-9 rounded-xl bg-primary/15 flex items-center justify-center">
                            <FileSpreadsheet className="size-4.5" />
                        </div>
                        <div>
                            <h3 className="text-base font-extrabold text-foreground">
                                {isBn ? "ইউজার ডেটা এক্সপোর্ট" : "Export Users Stream"}
                            </h3>
                            <p className="text-[11px] text-muted-foreground">
                                {isBn
                                    ? "বর্তমান সার্চ ও ফিল্টার অনুযায়ী ডাউনলোড"
                                    : "Streams matching records directly from backend cursor"}
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isFetching}
                        className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <form onSubmit={handleDownload} className="p-6 space-y-4">
                    {errorMessage && (
                        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold flex items-start gap-2">
                            <AlertCircle className="size-4 shrink-0 mt-0.5" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    {/* Format Custom Dropdown */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                            {isBn ? "ফাইল ফরম্যাট *" : "Export Format *"}
                        </label>
                        <CustomSelect
                            ariaLabel="Select export file format"
                            value={format}
                            onChange={(val) => setFormat(val as UserExportFormat)}
                            options={formatOptions}
                        />
                    </div>

                    {/* Created Date Range */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <label
                                htmlFor="export-start-date"
                                className="text-[11px] font-bold text-muted-foreground block"
                            >
                                {isBn ? "শুরুর তারিখ" : "Created From"}
                            </label>
                            <input
                                id="export-start-date"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full h-10 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-semibold text-foreground"
                            />
                        </div>

                        <div className="space-y-1">
                            <label
                                htmlFor="export-end-date"
                                className="text-[11px] font-bold text-muted-foreground block"
                            >
                                {isBn ? "শেষ তারিখ" : "Created To"}
                            </label>
                            <input
                                id="export-end-date"
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full h-10 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-semibold text-foreground"
                            />
                        </div>
                    </div>

                    {/* Max Rows Limit */}
                    <div className="space-y-1">
                        <label
                            htmlFor="export-max-rows"
                            className="text-[11px] font-bold text-muted-foreground block"
                        >
                            {isBn ? "সর্বোচ্চ সারি (ঐচ্ছিক)" : "Max Rows Limit (Optional)"}
                        </label>
                        <input
                            id="export-max-rows"
                            type="number"
                            min={1}
                            value={rowLimit}
                            onChange={(e) => setRowLimit(e.target.value)}
                            placeholder={isBn ? "সবগুলো (খালি রাখুন)" : "All matching rows (leave blank)"}
                            className="w-full h-10 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-semibold text-foreground placeholder:text-muted-foreground"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isFetching}
                            className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer"
                        >
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button
                            type="submit"
                            disabled={isFetching}
                            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                        >
                            {isFetching ? (
                                <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                                <Download className="size-3.5" />
                            )}
                            <span>{isBn ? "ডাউনলোড করুন" : `Download ${format.toUpperCase()}`}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/**
 * Reusable keyed streaming export dialog for CSV / JSON / NDJSON user exports (`GET /users/export`).
 */
export const UserExportModal = ({
    isOpen,
    initialFilters,
    onClose,
    onSuccess,
}: UserExportModalProps) => {
    if (!isOpen) return null;
    return (
        <ExportInner
            key="user-export-dialog"
            initialFilters={initialFilters}
            onClose={onClose}
            onSuccess={onSuccess}
        />
    );
};

export default UserExportModal;

