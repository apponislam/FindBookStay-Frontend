"use client";

import React, { useMemo, useState } from "react";
import {
    AlertTriangle,
    ChevronDown,
    Eye,
    EyeOff,
    KeyRound,
    Loader2,
    Mail,
    ShieldCheck,
} from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import { emitGlobalToast } from "@/lib/sessionEvents";
import {
    useChangePasswordMutation,
    useUpdateEmailMutation,
} from "@/redux/features/auth/authApi";

function computePasswordStrength(password: string): {
    score: number;
    labelEn: string;
    labelBn: string;
    colorClass: string;
} {
    if (!password) {
        return { score: 0, labelEn: "", labelBn: "", colorClass: "bg-border" };
    }
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) {
        return { score: 1, labelEn: "Weak", labelBn: "দুর্বল", colorClass: "bg-red-500" };
    }
    if (score === 2) {
        return { score: 2, labelEn: "Fair", labelBn: "মাঝারি", colorClass: "bg-amber-500" };
    }
    if (score === 3) {
        return { score: 3, labelEn: "Good", labelBn: "ভালো", colorClass: "bg-sky-500" };
    }
    return { score: 4, labelEn: "Strong", labelBn: "শক্তিশালী", colorClass: "bg-emerald-500" };
}

export const ProfileSecurityCard: React.FC<{ currentEmail: string }> = ({
    currentEmail,
}) => {
    const { isBn } = useLocale();
    const [changePassword, { isLoading: isChangingPassword }] =
        useChangePasswordMutation();
    const [updateEmail, { isLoading: isUpdatingEmail }] = useUpdateEmailMutation();

    // Password change state
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [passwordError, setPasswordError] = useState("");

    // Secondary email change accordion
    const [showEmailForm, setShowEmailForm] = useState(false);
    const [newEmail, setNewEmail] = useState("");
    const [emailPassword, setEmailPassword] = useState("");
    const [emailError, setEmailError] = useState("");

    const strength = useMemo(
        () => computePasswordStrength(newPassword),
        [newPassword]
    );

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError("");

        if (!currentPassword || !newPassword) {
            setPasswordError(
                isBn ? "বর্তমান ও নতুন পাসওয়ার্ড দিন।" : "Enter both current and new passwords."
            );
            return;
        }
        if (newPassword.length < 6) {
            setPasswordError(
                isBn
                    ? "নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।"
                    : "New password must be at least 6 characters."
            );
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError(
                isBn ? "পাসওয়ার্ড দুটি মিলছে না।" : "New passwords do not match."
            );
            return;
        }

        try {
            const res = await changePassword({
                currentPassword,
                newPassword,
            }).unwrap();
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            emitGlobalToast(
                res.message ||
                    (isBn ? "পাসওয়ার্ড আপডেট হয়েছে।" : "Password changed successfully."),
                "success"
            );
        } catch (err: unknown) {
            const apiErr = err as { data?: { message?: string }; error?: string };
            setPasswordError(
                apiErr?.data?.message ||
                    apiErr?.error ||
                    (isBn ? "পাসওয়ার্ড পরিবর্তন করা যায়নি।" : "Could not change password.")
            );
        }
    };

    const handleEmailChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setEmailError("");
        const trimmed = newEmail.trim().toLowerCase();

        if (!trimmed || !emailPassword) {
            setEmailError(
                isBn
                    ? "নতুন ইমেইল ও বর্তমান পাসওয়ার্ড দিন।"
                    : "Enter both the new email and your current password."
            );
            return;
        }
        if (trimmed === currentEmail.toLowerCase()) {
            setEmailError(
                isBn
                    ? "নতুন ইমেইলটি বর্তমান ইমেইল থেকে ভিন্ন হতে হবে।"
                    : "New email must differ from your current email."
            );
            return;
        }

        try {
            const res = await updateEmail({
                email: trimmed,
                password: emailPassword,
            }).unwrap();
            setNewEmail("");
            setEmailPassword("");
            setShowEmailForm(false);
            emitGlobalToast(
                res.message ||
                    (isBn
                        ? "নতুন ইমেইলে ভেরিফিকেশন লিংক পাঠানো হয়েছে।"
                        : "Verification link sent to your new email address."),
                "success"
            );
        } catch (err: unknown) {
            const apiErr = err as { data?: { message?: string }; error?: string };
            setEmailError(
                apiErr?.data?.message ||
                    apiErr?.error ||
                    (isBn ? "ইমেইল আপডেট ব্যর্থ হয়েছে।" : "Failed to request email change.")
            );
        }
    };

    return (
        <div className="rounded-3xl border border-border bg-surface p-5 sm:p-6 shadow-xs space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-border/70">
                    <div className="flex items-center gap-2.5">
                        <div className="size-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
                            <KeyRound className="size-4" />
                        </div>
                        <div>
                            <h2 className="text-sm sm:text-base font-extrabold text-foreground">
                                {isBn ? "পাসওয়ার্ড ও নিরাপত্তা" : "Credentials & Security"}
                            </h2>
                            <p className="text-[11px] text-muted-foreground">
                                {isBn
                                    ? "পাসওয়ার্ড ও লগইন ইমেইল নিরাপদ রাখুন।"
                                    : "Rotate password or request email change."}
                            </p>
                        </div>
                    </div>
                    <ShieldCheck className="size-4.5 text-emerald-500 shrink-0" />
                </div>

                {/* Change Password Form */}
                <form onSubmit={handleChangePassword} className="space-y-3">
                    {passwordError && (
                        <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-bold">
                            {passwordError}
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">
                            {isBn ? "বর্তমান পাসওয়ার্ড" : "Current Password"}
                        </label>
                        <div className="relative">
                            <input
                                type={showCurrent ? "text" : "password"}
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full h-9 pl-3 pr-9 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                            />
                            <button
                                type="button"
                                onClick={() => setShowCurrent((v) => !v)}
                                aria-label="Toggle current password visibility"
                                className="size-7 rounded-lg text-muted-foreground hover:text-foreground flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                            >
                                {showCurrent ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <div className="flex items-center justify-between">
                            <label className="text-[11px] font-bold text-muted-foreground">
                                {isBn ? "নতুন পাসওয়ার্ড" : "New Password"}
                            </label>
                            {newPassword && (
                                <span className="text-[10.5px] font-extrabold text-foreground">
                                    {isBn ? strength.labelBn : strength.labelEn}
                                </span>
                            )}
                        </div>
                        <div className="relative">
                            <input
                                type={showNew ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Min 6 characters"
                                className="w-full h-9 pl-3 pr-9 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                            />
                            <button
                                type="button"
                                onClick={() => setShowNew((v) => !v)}
                                aria-label="Toggle new password visibility"
                                className="size-7 rounded-lg text-muted-foreground hover:text-foreground flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                            >
                                {showNew ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                            </button>
                        </div>
                        {newPassword && (
                            <div className="grid grid-cols-4 gap-1 pt-1">
                                {[1, 2, 3, 4].map((step) => (
                                    <div
                                        key={step}
                                        className={`h-1 rounded-full transition-colors ${
                                            strength.score >= step ? strength.colorClass : "bg-border"
                                        }`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-muted-foreground block">
                            {isBn ? "নতুন পাসওয়ার্ড নিশ্চিত করুন" : "Confirm New Password"}
                        </label>
                        <input
                            type={showNew ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Repeat new password"
                            className="w-full h-9 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                        />
                    </div>

                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-2">
                        <AlertTriangle className="size-3.5 shrink-0 mt-0.5" />
                        <span>
                            {isBn
                                ? "পাসওয়ার্ড পরিবর্তন করলে সব ডিভাইস স্বয়ংক্রিয়ভাবে সাইন আউট হবে।"
                                : "Changing your password immediately signs out all devices via real-time protection."}
                        </span>
                    </div>

                    <button
                        type="submit"
                        disabled={isChangingPassword}
                        className="w-full h-9 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                        {isChangingPassword && <Loader2 className="size-3.5 animate-spin" />}
                        <span>{isBn ? "পাসওয়ার্ড আপডেট করুন" : "Update Password"}</span>
                    </button>
                </form>
            </div>

            {/* Secondary: Collapsible Email Change Request */}
            <div className="pt-3 border-t border-border/70">
                <button
                    type="button"
                    onClick={() => setShowEmailForm((v) => !v)}
                    className="w-full flex items-center justify-between text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                    <span className="inline-flex items-center gap-1.5">
                        <Mail className="size-3.5 text-primary" />
                        {isBn ? "ইমেইল ঠিকানা পরিবর্তন" : "Change Primary Email Address"}
                    </span>
                    <ChevronDown
                        className={`size-4 transition-transform ${showEmailForm ? "rotate-180" : ""}`}
                    />
                </button>

                {showEmailForm && (
                    <form onSubmit={handleEmailChange} className="mt-3 space-y-2.5">
                        {emailError && (
                            <p className="text-[11px] font-bold text-red-500">{emailError}</p>
                        )}
                        <input
                            type="email"
                            value={newEmail}
                            onChange={(e) => setNewEmail(e.target.value)}
                            placeholder={isBn ? "নতুন ইমেইল ঠিকানা" : "new-email@example.com"}
                            className="w-full h-9 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                        />
                        <input
                            type="password"
                            value={emailPassword}
                            onChange={(e) => setEmailPassword(e.target.value)}
                            placeholder={isBn ? "নিশ্চিত করতে পাসওয়ার্ড দিন" : "Confirm with current password"}
                            className="w-full h-9 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                        />
                        <button
                            type="submit"
                            disabled={isUpdatingEmail}
                            className="w-full h-8 rounded-xl border border-primary/40 bg-primary/10 hover:bg-primary hover:text-white text-primary text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                        >
                            {isUpdatingEmail && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isBn ? "ভেরিফিকেশন লিংক পাঠান" : "Send Verification Link"}</span>
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ProfileSecurityCard;
