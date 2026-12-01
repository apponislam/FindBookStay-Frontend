"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
    ArrowRight,
    User,
    Mail,
    Phone,
    MapPin,
    Building,
    Gift,
    Lock,
    Camera,
    Trash2,
} from "lucide-react";
import AuthHeader from "./AuthHeader";
import AuthInput from "./AuthInput";
import AuthCheckbox from "./AuthCheckbox";
import AuthButton from "./AuthButton";
import AuthFooterLink from "./AuthFooterLink";
import { cn, compressImage } from "@/lib/utils";
import {
    useRegisterMutation,
    useLazyValidateReferralCodeQuery,
} from "@/redux/features/auth/authApi";
import { useAppDispatch } from "@/redux/hooks";
import { setUser } from "@/redux/features/auth/authSlice";
import { useLocale } from "@/hooks/useLocale";

interface RegisterFormProps {
    onSuccess?: () => void;
    redirectUrl?: string;
}

const registerSchema = z
    .object({
        profileImage: z.string().optional(),
        name: z
            .string()
            .trim()
            .min(2, "Name must be at least 2 characters")
            .max(60, "Name cannot exceed 60 characters"),
        email: z
            .string()
            .trim()
            .min(1, "Email is required")
            .email("Enter a valid email address"),
        phone: z
            .string()
            .trim()
            .min(6, "Phone number is required")
            .regex(
                /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{6,15}$/,
                "Enter a valid phone number"
            ),
        street: z
            .string()
            .trim()
            .min(2, "Street address / area is required"),
        city: z
            .string()
            .trim()
            .min(2, "City is required"),
        state: z.string().trim().optional(),
        zipCode: z.string().trim().optional(),
        country: z
            .string()
            .trim()
            .min(2, "Country is required"),
        referralCode: z.string().trim().optional(),
        password: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .regex(/[0-9]/, "Password must contain at least 1 number"),
        confirmPassword: z.string().min(1, "Please confirm your password"),
        agreeToTerms: z
            .boolean()
            .refine((val) => val === true, "Must accept terms of service"),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

type RegisterFormData = z.infer<typeof registerSchema>;

export const RegisterForm = ({ onSuccess, redirectUrl = "/" }: RegisterFormProps) => {
    const { isBn } = useLocale();
    const router = useRouter();
    const dispatch = useAppDispatch();

    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [registerMutation] = useRegisterMutation();
    const [triggerValidateReferral, { isFetching: isValidatingReferral }] = useLazyValidateReferralCodeQuery();

    const [referrerInfo, setReferrerInfo] = useState<{ id: string; name: string } | null>(null);
    const [referralStatus, setReferralStatus] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        control,
        setValue,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            profileImage: "",
            name: "",
            email: "",
            phone: "",
            street: "",
            city: "",
            state: "",
            zipCode: "",
            country: "Bangladesh",
            referralCode: "",
            password: "",
            confirmPassword: "",
            agreeToTerms: false,
        },
        mode: "onTouched",
    });

    const passwordValue = useWatch({ control, name: "password" }) || "";
    const agreeToTermsValue = useWatch({ control, name: "agreeToTerms" });
    const referralCodeValue = useWatch({ control, name: "referralCode" }) || "";

    // Image upload handler with client-side compression
    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 10 * 1024 * 1024) {
            setError("profileImage", {
                message: isBn ? "ছবির সাইজ ১০ মেগাবাইটের কম হতে হবে" : "Image size must be under 10MB",
            });
            return;
        }

        try {
            const compressedBase64 = await compressImage(file, 400, 400, 0.82);
            setImagePreview(compressedBase64);
            setValue("profileImage", compressedBase64, { shouldValidate: true });
        } catch {
            setError("profileImage", {
                message: isBn
                    ? "ছবি প্রক্রিয়াকরণ ব্যর্থ হয়েছে। অন্য ছবি দিন।"
                    : "Failed to process image. Please try another.",
            });
        }
    };

    const handleRemoveImage = () => {
        setImagePreview(null);
        setValue("profileImage", "");
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    // Calculate password strength score
    const getPasswordScore = (pass: string) => {
        let score = 0;
        if (pass.length >= 8) score++;
        if (/[A-Z]/.test(pass)) score++;
        if (/[0-9]/.test(pass)) score++;
        if (/[^A-Za-z0-9]/.test(pass)) score++;
        return score;
    };

    const passwordScore = getPasswordScore(passwordValue);

    // Validate referral code
    const handleCheckReferral = async () => {
        if (!referralCodeValue.trim()) return;
        setReferralStatus(isBn ? "কোড যাচাই করা হচ্ছে..." : "Checking code...");
        try {
            const res = await triggerValidateReferral(referralCodeValue.trim()).unwrap();
            if (res.data?.valid) {
                setReferrerInfo({ id: res.data.referrerId, name: res.data.referrerName });
                setReferralStatus(isBn ? `${res.data.referrerName} দ্বারা আমন্ত্রিত` : `Invited by ${res.data.referrerName}`);
            } else {
                setReferrerInfo(null);
                setReferralStatus(isBn ? "ভুল রেফারেল কোড" : "Invalid referral code");
            }
        } catch {
            setReferrerInfo(null);
            setReferralStatus(isBn ? "মেয়াদোত্তীর্ণ বা ভুল রেফারেল কোড" : "Invalid or expired referral code");
        }
    };

    // Final Form Submission
    const onSubmit = async (data: RegisterFormData) => {
        try {
            const address = {
                street: data.street.trim() || undefined,
                city: data.city.trim() || undefined,
                state: data.state?.trim() || undefined,
                zipCode: data.zipCode?.trim() || undefined,
                country: data.country.trim() || undefined,
            };

            const res = await registerMutation({
                name: data.name.trim(),
                email: data.email.trim().toLowerCase(),
                phone: data.phone.trim() || undefined,
                profileImage: data.profileImage || undefined,
                password: data.password,
                role: "USER",
                presentAddress: address,
                permanentAddress: address,
                referredBy: referrerInfo?.id || data.referralCode?.trim() || undefined,
            }).unwrap();

            if (res.data?.user) {
                dispatch(
                    setUser({
                        user: res.data.user,
                        token: res.data.accessToken || "",
                    })
                );
            }

            if (onSuccess) {
                onSuccess();
            }

            const cleanEmail = data.email.trim().toLowerCase();
            const redirectParam = redirectUrl && redirectUrl !== "/" ? `&redirectUrl=${encodeURIComponent(redirectUrl)}` : "";
            router.push(`/auth/verify-email?email=${encodeURIComponent(cleanEmail)}${redirectParam}`);
        } catch (err: unknown) {
            const apiError = err as { data?: { message?: string }; error?: string };
            const errorMessage =
                apiError?.data?.message ||
                apiError?.error ||
                (isBn
                    ? "অ্যাকাউন্ট তৈরি ব্যর্থ হয়েছে। তথ্য পরীক্ষা করে আবার চেষ্টা করুন।"
                    : "Failed to create account. Please verify details and try again.");
            setError("root", { message: errorMessage });
        }
    };

    return (
        <div className="w-full animate-in fade-in duration-150">
            <AuthHeader
                category={isBn ? "বিনামূল্যে নিবন্ধন" : "Create Account"}
                title={isBn ? "আপনার অ্যাকাউন্ট তৈরি করুন" : "Join FindBookStay"}
                subtitle={
                    isBn
                        ? "অ্যাকাউন্ট খুলতে নিচের প্রয়োজনীয় তথ্যগুলো পূরণ করুন।"
                        : "Fill in your details below to create your free account."
                }
            />

            {errors.root?.message && (
                <div className="mb-3 p-2.5 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive font-medium animate-in fade-in duration-150">
                    {errors.root.message}
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3" noValidate>
                {/* Profile Photo Uploader */}
                <div className="flex items-center gap-3.5 py-1">
                    <div className="relative group shrink-0">
                        <div
                            className={cn(
                                "relative size-16 rounded-full flex items-center justify-center overflow-hidden bg-surface-secondary shadow-2xs transition-colors",
                                imagePreview
                                    ? "border-2 border-primary/50"
                                    : "border-2 border-dashed border-border group-hover:border-primary"
                            )}
                        >
                            {imagePreview ? (
                                <Image
                                    src={imagePreview}
                                    alt="Profile Preview"
                                    fill
                                    sizes="64px"
                                    unoptimized
                                    className="object-cover rounded-full"
                                />
                            ) : (
                                <User className="size-6 text-text-secondary" />
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="cursor-pointer absolute -bottom-0.5 -right-0.5 size-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-xs hover:bg-primary-hover transition-colors ring-2 ring-background z-10"
                            title={isBn ? "ছবি আপলোড করুন" : "Upload photo"}
                        >
                            <Camera className="size-3" />
                        </button>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                    />

                    <div className="space-y-0.5">
                        <div className="text-xs font-semibold text-foreground">
                            {isBn ? "প্রোফাইল ছবি (ঐচ্ছিক)" : "Profile Photo (Optional)"}
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                            >
                                {imagePreview
                                    ? (isBn ? "ছবি পরিবর্তন করুন" : "Change Photo")
                                    : (isBn ? "ছবি নির্বাচন করুন" : "Upload Photo")}
                            </button>
                            {imagePreview && (
                                <>
                                    <span className="text-text-secondary text-xs">•</span>
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="text-[11px] font-semibold text-destructive hover:underline cursor-pointer inline-flex items-center gap-0.5"
                                    >
                                        <Trash2 className="size-3" />
                                        <span>{isBn ? "মুছে ফেলুন" : "Remove"}</span>
                                    </button>
                                </>
                            )}
                        </div>
                        {errors.profileImage && (
                            <p className="text-[11px] text-destructive">{errors.profileImage.message}</p>
                        )}
                    </div>
                </div>

                {/* Full Name */}
                <AuthInput
                    label={isBn ? "আপনার পুরো নাম" : "Full Name"}
                    type="text"
                    placeholder={isBn ? "যেমন: তানভীর আহমেদ" : "e.g. Alex Tan"}
                    icon={User}
                    error={errors.name ? (isBn ? "নাম কমপক্ষে ২ অক্ষরের হতে হবে" : errors.name.message) : undefined}
                    required
                    autoComplete="name"
                    {...register("name")}
                />

                {/* Email Address */}
                <AuthInput
                    label={isBn ? "ইমেইল ঠিকানা" : "Email Address"}
                    type="email"
                    placeholder="name@example.com"
                    icon={Mail}
                    error={errors.email ? (isBn ? "সঠিক ইমেইল ঠিকানা দিন" : errors.email.message) : undefined}
                    required
                    autoComplete="email"
                    {...register("email")}
                />

                {/* Phone Number */}
                <AuthInput
                    label={isBn ? "মোবাইল নম্বর" : "Phone Number"}
                    type="tel"
                    placeholder="+880 1700-000000"
                    icon={Phone}
                    error={errors.phone ? (isBn ? "সঠিক মোবাইল নম্বর দিন" : errors.phone.message) : undefined}
                    required
                    autoComplete="tel"
                    {...register("phone")}
                />

                {/* Street / Road Address */}
                <AuthInput
                    label={isBn ? "রাস্তা / এলাকা / হোল্ডিং ঠিকানা" : "Street / Road / Area Address"}
                    type="text"
                    placeholder={isBn ? "যেমন: রোড নং ৪, বাড়ি ১২, ধানমন্ডি" : "e.g. 123 Main St, Apt 4B"}
                    icon={MapPin}
                    error={errors.street ? (isBn ? "ঠিকানা প্রদান আবশ্যক" : errors.street.message) : undefined}
                    required
                    autoComplete="street-address"
                    {...register("street")}
                />

                {/* City & State / Division Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <AuthInput
                        label={isBn ? "শহর / জেলা" : "City"}
                        type="text"
                        placeholder={isBn ? "যেমন: ঢাকা" : "e.g. Dhaka"}
                        icon={Building}
                        error={errors.city ? (isBn ? "শহরের নাম আবশ্যক" : errors.city.message) : undefined}
                        required
                        autoComplete="address-level2"
                        {...register("city")}
                    />
                    <AuthInput
                        label={isBn ? "বিভাগ (ঐচ্ছিক)" : "State / Division (Optional)"}
                        type="text"
                        placeholder={isBn ? "যেমন: ঢাকা বিভাগ" : "e.g. Dhaka"}
                        error={errors.state?.message}
                        autoComplete="address-level1"
                        {...register("state")}
                    />
                </div>

                {/* Postal Code & Country Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <AuthInput
                        label={isBn ? "পোস্টাল কোড (ঐচ্ছিক)" : "Postal / Zip Code (Optional)"}
                        type="text"
                        placeholder="1212"
                        error={errors.zipCode?.message}
                        autoComplete="postal-code"
                        {...register("zipCode")}
                    />
                    <AuthInput
                        label={isBn ? "দেশ" : "Country"}
                        type="text"
                        placeholder={isBn ? "যেমন: বাংলাদেশ" : "e.g. Bangladesh"}
                        error={errors.country ? (isBn ? "দেশের নাম আবশ্যক" : errors.country.message) : undefined}
                        required
                        autoComplete="country-name"
                        {...register("country")}
                    />
                </div>

                {/* Optional Referral Code */}
                <div className="space-y-1">
                    <AuthInput
                        label={isBn ? "রেফারেল কোড (ঐচ্ছিক)" : "Referral Code (Optional)"}
                        type="text"
                        placeholder="FB8K2026"
                        icon={Gift}
                        autoCapitalize="characters"
                        error={errors.referralCode?.message}
                        rightElement={
                            referralCodeValue.trim() ? (
                                <button
                                    type="button"
                                    onClick={handleCheckReferral}
                                    disabled={isValidatingReferral}
                                    className="text-[11px] font-semibold text-primary hover:underline cursor-pointer disabled:opacity-50"
                                >
                                    {isValidatingReferral
                                        ? (isBn ? "যাচাই হচ্ছে..." : "Checking...")
                                        : (isBn ? "যাচাই করুন" : "Validate")}
                                </button>
                            ) : null
                        }
                        {...register("referralCode")}
                    />
                    {referralStatus && (
                        <p
                            className={cn(
                                "text-[11px] font-medium px-1",
                                referrerInfo ? "text-primary" : "text-destructive"
                            )}
                        >
                            {referralStatus}
                        </p>
                    )}
                </div>

                {/* Create Password */}
                <div className="space-y-1.5">
                    <AuthInput
                        label={isBn ? "পাসওয়ার্ড তৈরি করুন" : "Create Password"}
                        type="password"
                        placeholder={isBn ? "কমপক্ষে ৮ অক্ষর ও একটি সংখ্যা" : "Min. 8 characters with at least 1 number"}
                        icon={Lock}
                        error={errors.password ? (isBn ? "পাসওয়ার্ড কমপক্ষে ৮ অক্ষর ও সংখ্যা থাকতে হবে" : errors.password.message) : undefined}
                        required
                        autoComplete="new-password"
                        {...register("password")}
                    />

                    {/* Live Password Strength Meter */}
                    {passwordValue && (
                        <div>
                            <div className="grid grid-cols-4 gap-1 h-1">
                                {[1, 2, 3, 4].map((level) => (
                                    <div
                                        key={level}
                                        className={cn(
                                            "rounded-full h-full transition-colors",
                                            passwordScore >= level
                                                ? passwordScore <= 1
                                                    ? "bg-destructive"
                                                    : passwordScore === 2
                                                    ? "bg-warning"
                                                    : "bg-success"
                                                : "bg-border"
                                        )}
                                    />
                                ))}
                            </div>
                            <p className="text-[10px] text-text-secondary mt-1">
                                {passwordScore <= 1
                                    ? (isBn ? "দুর্বল পাসওয়ার্ড" : "Weak password")
                                    : passwordScore === 2
                                    ? (isBn ? "মাঝারি পাসওয়ার্ড" : "Medium strength")
                                    : passwordScore === 3
                                    ? (isBn ? "শক্তিশালী পাসওয়ার্ড" : "Strong password")
                                    : (isBn ? "খুব শক্তিশালী পাসওয়ার্ড" : "Very strong password")}
                            </p>
                        </div>
                    )}
                </div>

                {/* Confirm Password */}
                <AuthInput
                    label={isBn ? "পাসওয়ার্ড নিশ্চিত করুন" : "Confirm Password"}
                    type="password"
                    placeholder={isBn ? "পুনরায় পাসওয়ার্ড লিখুন" : "Re-type your password"}
                    icon={Lock}
                    error={errors.confirmPassword ? (isBn ? "উভয় পাসওয়ার্ড মিলতে হবে" : errors.confirmPassword.message) : undefined}
                    required
                    autoComplete="new-password"
                    {...register("confirmPassword")}
                />

                {/* Terms of Service Checkbox */}
                <div className="pt-1">
                    <AuthCheckbox
                        id="agree-terms"
                        checked={Boolean(agreeToTermsValue)}
                        onChange={(checked) =>
                            setValue("agreeToTerms", checked, { shouldValidate: true })
                        }
                        error={errors.agreeToTerms ? (isBn ? "শর্তাবলীতে সম্মতি আবশ্যক" : errors.agreeToTerms.message) : undefined}
                        label={
                            <span>
                                {isBn ? (
                                    <>
                                        আমি{" "}
                                        <Link href="/terms" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                                            ব্যবহারের শর্তাবলী
                                        </Link>{" "}
                                        এবং{" "}
                                        <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                                            গোপনীয়তা নীতি
                                        </Link>{" "}
                                        মেনে নিচ্ছি।
                                    </>
                                ) : (
                                    <>
                                        I accept the{" "}
                                        <Link href="/terms" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                                            Terms of Service
                                        </Link>{" "}
                                        and acknowledge the{" "}
                                        <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                                            Privacy Policy
                                        </Link>
                                        .
                                    </>
                                )}
                            </span>
                        }
                    />
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                    <AuthButton
                        type="submit"
                        isLoading={isSubmitting}
                        icon={<ArrowRight className="size-3.5" />}
                    >
                        {isBn ? "অ্যাকাউন্ট তৈরি করুন" : "Create Account"}
                    </AuthButton>
                </div>
            </form>

            <div className="pt-3 border-t border-border mt-4">
                <AuthFooterLink
                    promptText={isBn ? "ইতিমধ্যে একটি অ্যাকাউন্ট আছে?" : "Already have an account?"}
                    linkText={isBn ? "লগইন করুন" : "Sign in"}
                    href="/auth/login"
                />
            </div>
        </div>
    );
};

export default RegisterForm;
