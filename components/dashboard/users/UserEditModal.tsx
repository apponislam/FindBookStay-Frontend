"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2, UserCog, X } from "lucide-react";
import { UserRole } from "@/redux/features/auth/authSlice";
import { TAdminListedUser, useUpdateUserByAdminMutation } from "@/redux/features/user/userApi";
import { useLocale } from "@/hooks/useLocale";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import { getUserErrorMessage } from "./userConfig";

interface UserEditModalProps {
    user: TAdminListedUser | null;
    onClose: () => void;
    onSuccess?: (message: string) => void;
}

const EditInner = ({ user, onClose, onSuccess }: { user: TAdminListedUser; onClose: () => void; onSuccess?: (message: string) => void }) => {
    const { isBn } = useLocale();
    const [updateUser, { isLoading }] = useUpdateUserByAdminMutation();

    const [name, setName] = useState(user.name || "");
    const [phone, setPhone] = useState(user.phone || "");
    const [role, setRole] = useState<UserRole>(user.role);
    const [language, setLanguage] = useState(user.language || "en");
    const [isEmailVerified, setIsEmailVerified] = useState(Boolean(user.isEmailVerified));
    const [isActive, setIsActive] = useState(Boolean(user.isActive));
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isLoading) onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isLoading, onClose]);

    const roleOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "USER", label: isBn ? "সাধারণ ব্যবহারকারী (USER)" : "Standard User (USER)" },
            { value: "ADMIN", label: isBn ? "অ্যাডমিনিস্ট্রেটর (ADMIN)" : "Administrator (ADMIN)" },
        ],
        [isBn],
    );

    const languageOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "en", label: "English (en)" },
            { value: "bn", label: "বাংলা (bn)" },
        ],
        [],
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim().length < 2) {
            setErrorMessage(isBn ? "নাম কমপক্ষে ২ অক্ষরের হতে হবে।" : "Name must be at least 2 characters.");
            return;
        }
        setErrorMessage("");
        try {
            await updateUser({
                id: user._id,
                body: {
                    name: name.trim(),
                    ...(phone.trim() && { phone: phone.trim() }),
                    role,
                    language,
                    isEmailVerified,
                    isActive,
                },
            }).unwrap();
            onSuccess?.(isBn ? "ইউজারের তথ্য সফলভাবে আপডেট হয়েছে।" : "User profile updated successfully.");
            onClose();
        } catch (err) {
            setErrorMessage(getUserErrorMessage(err, isBn ? "ইউজারের তথ্য আপডেট করা যায়নি।" : "Failed to update user profile."));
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
            <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-lg rounded-3xl bg-background border border-border shadow-2xl overflow-visible animate-in zoom-in-95 duration-150">
                <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-3 bg-surface rounded-t-3xl">
                    <div className="flex items-center gap-2.5">
                        <div className="size-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                            <UserCog className="size-4.5" />
                        </div>
                        <div>
                            <h2 className="text-base font-extrabold text-foreground">{isBn ? "ব্যবহারকারীর তথ্য সম্পাদনা" : "Edit User Account"}</h2>
                            <p className="text-[11px] text-muted-foreground">{user.email}</p>
                        </div>
                    </div>

                    <button type="button" onClick={onClose} disabled={isLoading} className="size-8 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-surface-secondary cursor-pointer">
                        <X className="size-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {errorMessage && (
                        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold flex items-start gap-2">
                            <AlertCircle className="size-4 shrink-0 mt-0.5" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label htmlFor="edit-user-name" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                {isBn ? "পূর্ণ নাম *" : "Full Name *"}
                            </label>
                            <input id="edit-user-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full h-10 px-3.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs sm:text-sm font-semibold text-foreground" />
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="edit-user-phone" className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                {isBn ? "ফোন নম্বর" : "Phone Number"}
                            </label>
                            <input id="edit-user-phone" type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+8801..." className="w-full h-10 px-3.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs sm:text-sm font-semibold text-foreground" />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">{isBn ? "ভূমিকা (Role)" : "Role"}</label>
                            <CustomSelect ariaLabel="Select user role" value={role} onChange={(val) => setRole(val as UserRole)} options={roleOptions} />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">{isBn ? "পছন্দের ভাষা" : "Language"}</label>
                            <CustomSelect ariaLabel="Select user language" value={language} onChange={setLanguage} options={languageOptions} />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <label className="p-3 rounded-2xl bg-surface border border-border flex items-center justify-between gap-2 cursor-pointer">
                            <span className="text-xs font-bold text-foreground">{isBn ? "ইমেইল ভেরিফায়েড" : "Email Verified"}</span>
                            <input type="checkbox" checked={isEmailVerified} onChange={(e) => setIsEmailVerified(e.target.checked)} className="accent-primary size-4 cursor-pointer" />
                        </label>

                        <label className="p-3 rounded-2xl bg-surface border border-border flex items-center justify-between gap-2 cursor-pointer">
                            <span className="text-xs font-bold text-foreground">{isBn ? "অ্যাকাউন্ট সক্রিয়" : "Account Active"}</span>
                            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="accent-primary size-4 cursor-pointer" />
                        </label>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
                        <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 rounded-xl border border-border bg-surface hover:bg-surface-secondary text-xs font-bold text-foreground cursor-pointer">
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button type="submit" disabled={isLoading} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60">
                            {isLoading && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isBn ? "আপডেট করুন" : "Save Changes"}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/**
 * Reusable keyed modal for editing a user profile & role (`PATCH /users/:id`).
 */
export const UserEditModal = ({ user, onClose, onSuccess }: UserEditModalProps) => {
    if (!user) return null;
    return <EditInner key={user._id} user={user} onClose={onClose} onSuccess={onSuccess} />;
};

export default UserEditModal;
