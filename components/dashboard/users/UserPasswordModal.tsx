"use client";

import React, { useEffect, useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2, X } from "lucide-react";
import { TAdminListedUser, useChangeUserPasswordByAdminMutation } from "@/redux/features/user/userApi";
import { useLocale } from "@/hooks/useLocale";
import { getUserErrorMessage } from "./userConfig";

interface UserPasswordModalProps {
    user: TAdminListedUser | null;
    onClose: () => void;
    onSuccess?: (message: string) => void;
}

const PasswordInner = ({ user, onClose, onSuccess }: { user: TAdminListedUser; onClose: () => void; onSuccess?: (message: string) => void }) => {
    const { isBn } = useLocale();
    const [changePassword, { isLoading }] = useChangeUserPasswordByAdminMutation();
    const [newPassword, setNewPassword] = useState("");
    const [showPass, setShowPass] = useState(false);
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
        if (newPassword.length < 6) {
            setErrorMessage(isBn ? "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" : "New password must be at least 6 characters.");
            return;
        }
        setErrorMessage("");
        try {
            const res = await changePassword({ id: user._id, newPassword }).unwrap();
            onSuccess?.(res.message || "User password updated successfully.");
            onClose();
        } catch (err) {
            setErrorMessage(getUserErrorMessage(err, isBn ? "পাসওয়ার্ড পরিবর্তন করা যায়নি।" : "Failed to change password."));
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
                <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-surface">
                    <div className="flex items-center gap-2.5 text-primary">
                        <div className="size-9 rounded-xl bg-primary/15 flex items-center justify-center">
                            <KeyRound className="size-4.5" />
                        </div>
                        <h3 className="text-base font-extrabold text-foreground">{isBn ? "পাসওয়ার্ড রিসেট" : "Reset User Password"}</h3>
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

                    <div className="space-y-1.5">
                        <label htmlFor="admin-reset-password" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                            {isBn ? "নতুন পাসওয়ার্ড *" : "New Password *"}
                        </label>
                        <div className="relative">
                            <input id="admin-reset-password" type={showPass ? "text" : "password"} minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min. 6 characters" className="w-full h-11 pl-3.5 pr-10 rounded-xl bg-input border border-border focus:border-primary outline-none text-sm font-semibold text-foreground" />
                            <button type="button" onClick={() => setShowPass((v) => !v)} className="size-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer" aria-label="Toggle password visibility">
                                {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
                        <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer">
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button type="submit" disabled={isLoading} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60">
                            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isBn ? "পাসওয়ার্ড আপডেট" : "Set Password"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/**
 * Reusable modal for forcing a password update (`PATCH /users/:id/password`).
 */
export const UserPasswordModal = ({ user, onClose, onSuccess }: UserPasswordModalProps) => {
    if (!user) return null;
    return <PasswordInner key={user._id} user={user} onClose={onClose} onSuccess={onSuccess} />;
};

export default UserPasswordModal;
