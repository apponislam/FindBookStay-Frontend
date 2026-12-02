"use client";

import React, { useEffect, useState } from "react";
import { Loader2, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { TAdminListedUser, useUpdateUserStatusMutation } from "@/redux/features/user/userApi";
import { useLocale } from "@/hooks/useLocale";
import { getUserErrorMessage } from "./userConfig";

interface UserStatusModalProps {
    user: TAdminListedUser | null;
    onClose: () => void;
    onSuccess?: (message: string) => void;
}

const StatusInner = ({ user, onClose, onSuccess }: { user: TAdminListedUser; onClose: () => void; onSuccess?: (message: string) => void }) => {
    const { isBn } = useLocale();
    const [updateStatus, { isLoading }] = useUpdateUserStatusMutation();
    const nextIsActive = !user.isActive;
    const [reason, setReason] = useState(user.disabledReason || "");
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isLoading) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isLoading, onClose]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage("");
        try {
            const res = await updateStatus({
                id: user._id,
                isActive: nextIsActive,
                ...(!nextIsActive && reason.trim() ? { reason: reason.trim() } : {}),
            }).unwrap();
            onSuccess?.(res.message || (nextIsActive ? "User account enabled successfully." : "User account disabled successfully."));
            onClose();
        } catch (err) {
            setErrorMessage(getUserErrorMessage(err, isBn ? "অ্যাকাউন্টের অবস্থা পরিবর্তন করা যায়নি।" : "Failed to update account status."));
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
                <div className={`px-6 py-4 border-b border-border flex items-center justify-between ${nextIsActive ? "bg-emerald-500/10" : "bg-amber-500/10"}`}>
                    <div className={`flex items-center gap-2.5 ${nextIsActive ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                        <div className="size-9 rounded-xl bg-current/15 flex items-center justify-center">{nextIsActive ? <ShieldCheck className="size-4.5" /> : <ShieldAlert className="size-4.5" />}</div>
                        <h3 className="text-base font-extrabold">{nextIsActive ? (isBn ? "অ্যাকাউন্ট সক্রিয় করুন" : "Enable User Account") : isBn ? "অ্যাকাউন্ট নিষ্ক্রিয় করুন" : "Disable User Account"}</h3>
                    </div>
                    <button type="button" onClick={onClose} disabled={isLoading} className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer">
                        <X className="size-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="p-3.5 rounded-2xl bg-surface border border-border">
                        <div className="text-sm font-bold text-foreground">{user.name}</div>
                        <div className="text-xs text-muted-foreground">{user.email}</div>
                    </div>

                    {errorMessage && <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold">{errorMessage}</div>}

                    {!nextIsActive ? (
                        <>
                            <div className="space-y-1.5">
                                <label htmlFor="user-disable-reason" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                    {isBn ? "নিষ্ক্রিয় করার কারণ (ঐচ্ছিক)" : "Disable Reason (Optional)"}
                                </label>
                                <textarea
                                    id="user-disable-reason"
                                    rows={3}
                                    maxLength={500}
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    placeholder={isBn ? "যেমন: সন্দেহজনক লিস্টিং বা নীতিমালা ভঙ্গ..." : "e.g. Policy violation or suspicious listings..."}
                                    className="w-full p-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs sm:text-sm font-medium text-foreground resize-none"
                                />
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">{isBn ? "অ্যাকাউন্ট নিষ্ক্রিয় করলে ব্যবহারকারীর সব টোকেন বাতিল হবে এবং লিস্টিংগুলো সাময়িকভাবে বন্ধ হয়ে যাবে।" : "Disabling immediately revokes active refresh tokens and suspends the user's active listings."}</p>
                        </>
                    ) : (
                        <p className="text-xs text-muted-foreground leading-relaxed">{isBn ? "অ্যাকাউন্ট পুনরায় সক্রিয় করলে ব্যবহারকারী আবার লগইন করতে পারবেন।" : "Re-enabling this account restores user sign-in access."}</p>
                    )}

                    <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
                        <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer">
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button type="submit" disabled={isLoading} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60 ${nextIsActive ? "bg-primary hover:bg-primary-hover text-primary-foreground" : "bg-amber-600 hover:bg-amber-700 text-white"}`}>
                            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{nextIsActive ? (isBn ? "সক্রিয় করুন" : "Enable Account") : isBn ? "নিষ্ক্রিয় করুন" : "Disable Account"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/**
 * Reusable modal for enabling or disabling a user account (`PATCH /users/:id/status`).
 */
export const UserStatusModal = ({ user, onClose, onSuccess }: UserStatusModalProps) => {
    if (!user) return null;
    return <StatusInner key={user._id} user={user} onClose={onClose} onSuccess={onSuccess} />;
};

export default UserStatusModal;
