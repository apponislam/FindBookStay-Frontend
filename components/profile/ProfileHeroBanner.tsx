"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    BadgeCheck,
    Calendar,
    Camera,
    Check,
    Clock,
    Copy,
    Loader2,
    Mail,
    ShieldAlert,
    ShieldCheck,
    Sparkles,
} from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import { emitGlobalToast } from "@/lib/sessionEvents";
import { getImageUrl } from "@/lib/utils";
import { useUpdateProfileMutation } from "@/redux/features/auth/authApi";
import { TUser, updateUserState } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";

interface ProfileHeroBannerProps {
    user: TUser;
    sessionsCount: number;
    onEditClick: () => void;
}

function formatShortDate(iso?: string): string {
    if (!iso) return "—";
    try {
        return new Date(iso).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    } catch {
        return "—";
    }
}

export const ProfileHeroBanner: React.FC<ProfileHeroBannerProps> = ({
    user,
    sessionsCount,
    onEditClick,
}) => {
    const { locale, isBn } = useLocale();
    const dispatch = useAppDispatch();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [updateProfile, { isLoading: isUploadingPhoto }] =
        useUpdateProfileMutation();
    const [copiedCode, setCopiedCode] = useState(false);

    const initials = user.name
        ? user.name
              .split(" ")
              .filter(Boolean)
              .map((part) => part[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()
        : user.email?.[0]?.toUpperCase() || "U";

    // Calculate Profile & Security Posture Score (5 weighted checks)
    const postureChecks = [
        {
            key: "email",
            passed: Boolean(user.isEmailVerified),
            label: isBn ? "ইমেইল যাচাইকৃত" : "Email Verified",
        },
        {
            key: "phone",
            passed: Boolean(user.phone && user.phone.trim().length >= 6),
            label: isBn ? "ফোন যুক্ত" : "Phone Linked",
        },
        {
            key: "address",
            passed: Boolean(
                user.presentAddress?.city || user.presentAddress?.street
            ),
            label: isBn ? "ঠিকানা যুক্ত" : "Address Saved",
        },
        {
            key: "avatar",
            passed: Boolean(user.profileImage),
            label: isBn ? "ছবি যুক্ত" : "Avatar Added",
        },
        {
            key: "device",
            passed: sessionsCount > 0,
            label: isBn ? "ডিভাইস সুরক্ষা" : "Session Tracked",
        },
    ];

    const passedCount = postureChecks.filter((c) => c.passed).length;
    const scorePercent = Math.round((passedCount / postureChecks.length) * 100);
    const radius = 34;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (scorePercent / 100) * circumference;

    const handleCopyReferral = async () => {
        if (!user.referralCode) return;
        try {
            await navigator.clipboard.writeText(user.referralCode);
            setCopiedCode(true);
            emitGlobalToast(
                isBn
                    ? `রেফারেল কোড "${user.referralCode}" কপি হয়েছে`
                    : `Referral code "${user.referralCode}" copied`,
                "success"
            );
            setTimeout(() => setCopiedCode(false), 2000);
        } catch {
            // Clipboard blocked
        }
    };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            emitGlobalToast(
                isBn ? "অনুগ্রহ করে একটি ছবির ফাইল বেছে নিন।" : "Please select a valid image file.",
                "warning"
            );
            return;
        }

        const formData = new FormData();
        formData.append("profileImage", file);

        try {
            const res = await updateProfile(formData).unwrap();
            if (res.data) {
                dispatch(updateUserState(res.data));
            }
            emitGlobalToast(
                isBn ? "প্রোফাইল ছবি আপডেট হয়েছে।" : "Profile photo updated successfully.",
                "success"
            );
        } catch (err: unknown) {
            const apiErr = err as { data?: { message?: string } };
            emitGlobalToast(
                apiErr?.data?.message ||
                    (isBn ? "ছবি আপলোড করা যায়নি।" : "Failed to upload profile photo."),
                "error"
            );
        } finally {
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    return (
        <section className="relative overflow-hidden rounded-3xl border border-emerald-900/30 bg-linear-to-br from-[#052924] via-[#073B35] to-[#0C574D] text-white shadow-xl">
            {/* Subtle architectural mesh & emerald light blooms */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                    backgroundImage:
                        "radial-gradient(rgba(52, 211, 153, 0.35) 1px, transparent 1px)",
                    backgroundSize: "20px 20px",
                }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-emerald-400/20 blur-3xl"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 left-1/4 size-64 rounded-full bg-teal-300/10 blur-3xl"
            />

            <div className="relative z-10 p-5 sm:p-7 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                {/* Left: Avatar Studio + Identity Details */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 min-w-0">
                    {/* Interactive Avatar */}
                    <div className="relative group shrink-0">
                        <div className="relative size-22 sm:size-24 rounded-3xl bg-linear-to-tr from-emerald-400 to-teal-200 p-[2.5px] shadow-lg">
                            <div className="relative size-full rounded-[21px] bg-[#062E29] flex items-center justify-center text-2xl sm:text-3xl font-black tracking-tight text-white overflow-hidden">
                                {user.profileImage ? (
                                    <Image
                                        src={getImageUrl(user.profileImage)}
                                        alt={user.name}
                                        fill
                                        sizes="96px"
                                        className="object-cover"
                                    />
                                ) : (
                                    <span>{initials}</span>
                                )}
                                {isUploadingPhoto && (
                                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                        <Loader2 className="size-6 animate-spin text-emerald-300" />
                                    </div>
                                )}
                            </div>
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/avif"
                            onChange={handleAvatarChange}
                            className="hidden"
                        />
                        <button
                            type="button"
                            disabled={isUploadingPhoto}
                            onClick={() => fileInputRef.current?.click()}
                            title={isBn ? "ছবি পরিবর্তন করুন" : "Change profile photo"}
                            aria-label="Change profile photo"
                            className="absolute -bottom-1.5 -right-1.5 size-8 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#052924] shadow-md border-2 border-[#073B35] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer disabled:opacity-60"
                        >
                            <Camera className="size-4" />
                        </button>
                    </div>

                    {/* User Headline & Metadata Chips */}
                    <div className="space-y-2.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl sm:text-2xl lg:text-[26px] font-black tracking-tight text-white truncate">
                                {user.name}
                            </h1>

                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[10.5px] font-extrabold uppercase tracking-wider text-emerald-200">
                                <Sparkles className="size-3" />
                                {user.role}
                            </span>

                            {user.isEmailVerified ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-400/40 text-[10.5px] font-bold text-emerald-200">
                                    <BadgeCheck className="size-3.5 text-emerald-300" />
                                    {isBn ? "ইমেইল ভেরিফায়েড" : "Verified Account"}
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-[10.5px] font-bold text-amber-200">
                                    <ShieldAlert className="size-3.5 text-amber-300" />
                                    {isBn ? "ইমেইল অযাচাইকৃত" : "Email Unverified"}
                                </span>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-emerald-100/85">
                            <span className="inline-flex items-center gap-1.5">
                                <Mail className="size-3.5 text-emerald-300 shrink-0" />
                                <span className="truncate">{user.email}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Calendar className="size-3.5 text-emerald-300 shrink-0" />
                                <span>
                                    {isBn ? "যোগদান:" : "Joined"} {formatShortDate(user.createdAt)}
                                </span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Clock className="size-3.5 text-emerald-300 shrink-0" />
                                <span>
                                    {isBn ? "শেষ লগইন:" : "Last login"} {formatShortDate(user.lastLogin)}
                                </span>
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            {user.referralCode && (
                                <button
                                    type="button"
                                    onClick={handleCopyReferral}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-emerald-100 transition-colors cursor-pointer"
                                >
                                    <span className="text-emerald-300/90 uppercase tracking-wider text-[10px]">
                                        {isBn ? "রেফারেল:" : "Referral:"}
                                    </span>
                                    <span className="font-mono tracking-wider text-white">
                                        {user.referralCode}
                                    </span>
                                    {copiedCode ? (
                                        <Check className="size-3 text-emerald-300" />
                                    ) : (
                                        <Copy className="size-3 text-emerald-200/80" />
                                    )}
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={onEditClick}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#052924] text-[11px] font-extrabold shadow-xs transition-colors cursor-pointer"
                            >
                                <span>{isBn ? "প্রোফাইল এডিট করুন" : "Edit Profile"}</span>
                            </button>

                            {user.role === "ADMIN" && (
                                <Link
                                    href={`/${locale}/dashboard`}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-bold text-white transition-colors"
                                >
                                    <ShieldCheck className="size-3.5 text-emerald-300" />
                                    <span>{isBn ? "অ্যাডমিন প্যানেল" : "Admin Console"}</span>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right: Live SVG Security & Completeness Bento Pod */}
                <div className="shrink-0 rounded-2xl bg-black/25 backdrop-blur-md border border-white/15 p-3.5 sm:p-4 flex items-center gap-4">
                    <div className="relative size-20 shrink-0 flex items-center justify-center">
                        <svg className="size-20 -rotate-90" viewBox="0 0 80 80">
                            <circle
                                cx="40"
                                cy="40"
                                r={radius}
                                fill="none"
                                stroke="rgba(255,255,255,0.14)"
                                strokeWidth="6"
                            />
                            <circle
                                cx="40"
                                cy="40"
                                r={radius}
                                fill="none"
                                stroke="#34D399"
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeDasharray={circumference}
                                strokeDashoffset={dashOffset}
                                className="transition-all duration-500"
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-base font-black text-white leading-none">
                                {scorePercent}%
                            </span>
                            <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-300 mt-0.5">
                                {isBn ? "রেডি" : "Score"}
                            </span>
                        </div>
                    </div>

                    <div className="space-y-1.5 min-w-[140px]">
                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-200">
                            {isBn ? "সুরক্ষা ও প্রোফাইল" : "Account Health"}
                        </div>
                        <div className="space-y-1">
                            {postureChecks.map((check) => (
                                <div
                                    key={check.key}
                                    className="flex items-center gap-1.5 text-[11px]"
                                >
                                    <span
                                        className={`size-1.5 rounded-full shrink-0 ${
                                            check.passed ? "bg-emerald-400" : "bg-amber-400/70"
                                        }`}
                                    />
                                    <span
                                        className={
                                            check.passed
                                                ? "text-emerald-50 font-medium"
                                                : "text-white/60"
                                        }
                                    >
                                        {check.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ProfileHeroBanner;
