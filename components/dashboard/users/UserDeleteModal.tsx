"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Trash2, X } from "lucide-react";
import { TAdminListedUser, useDeleteUserByAdminMutation } from "@/redux/features/user/userApi";
import { useLocale } from "@/hooks/useLocale";
import { getUserErrorMessage } from "./userConfig";
import { UserRoleBadge } from "./UserStatusBadge";

interface UserDeleteModalProps {
    user: TAdminListedUser | null;
    onClose: () => void;
    onDeleted?: (message: string) => void;
}

const DeleteInner = ({ user, onClose, onDeleted }: { user: TAdminListedUser; onClose: () => void; onDeleted?: (message: string) => void }) => {
    const { isBn } = useLocale();
    const [deleteUser, { isLoading }] = useDeleteUserByAdminMutation();
    const [hardDelete, setHardDelete] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isLoading) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isLoading, onClose]);

    const handleDelete = async () => {
        setErrorMessage("");
        try {
            const res = await deleteUser({ id: user._id, hardDelete }).unwrap();
            onDeleted?.(res.message || (hardDelete ? "User permanently deleted." : "User account deactivated and deleted."));
            onClose();
        } catch (err) {
            setErrorMessage(getUserErrorMessage(err, isBn ? "ব্যবহারকারী মুছে ফেলা যায়নি।" : "Failed to delete user account."));
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div
                className="absolute inset-0"
                onClick={() => {
                    if (!isLoading) onClose();
                }}
            />
            <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-md rounded-3xl bg-background border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
                <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-red-500/10">
                    <div className="flex items-center gap-2.5 text-red-600 dark:text-red-400">
                        <div className="size-9 rounded-xl bg-red-500/15 flex items-center justify-center">
                            <Trash2 className="size-4.5" />
                        </div>
                        <h3 className="text-base font-extrabold">{isBn ? "ইউজার মুছে ফেলবেন?" : "Delete User Account?"}</h3>
                    </div>
                    <button type="button" onClick={onClose} disabled={isLoading} className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer">
                        <X className="size-4" />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div className="p-3.5 rounded-2xl bg-surface border border-border space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-foreground">{user.name}</span>
                            <UserRoleBadge role={user.role} />
                        </div>
                        <div className="text-xs text-muted-foreground">{user.email}</div>
                    </div>

                    {errorMessage && <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold">{errorMessage}</div>}

                    <label className="p-3 rounded-xl bg-surface border border-border flex items-start gap-2.5 cursor-pointer">
                        <input type="checkbox" checked={hardDelete} onChange={(e) => setHardDelete(e.target.checked)} className="mt-0.5 rounded border-border accent-red-600 cursor-pointer" />
                        <div className="text-xs">
                            <div className="font-bold text-foreground">{isBn ? "স্থায়ীভাবে ডিলিট (Hard Delete)" : "Permanently remove (Hard Delete)"}</div>
                            <div className="text-[11px] text-muted-foreground">{isBn ? "চেক না করলে শুধু সফট-ডিলিট ও সেশন বাতিল হবে।" : "Leave unchecked for soft delete and token revocation."}</div>
                        </div>
                    </label>

                    <div className="flex items-center justify-end gap-2.5 pt-2">
                        <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer">
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button type="button" onClick={handleDelete} disabled={isLoading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60">
                            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isBn ? "হ্যাঁ, মুছে ফেলুন" : "Confirm Delete"}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * Reusable confirmation modal for deleting a user (`DELETE /users/:id?hardDelete=...`).
 */
export const UserDeleteModal = ({ user, onClose, onDeleted }: UserDeleteModalProps) => {
    if (!user) return null;
    return <DeleteInner key={user._id} user={user} onClose={onClose} onDeleted={onDeleted} />;
};

export default UserDeleteModal;
