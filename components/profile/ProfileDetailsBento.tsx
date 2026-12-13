"use client";

import React, { useState } from "react";
import {
    Building2,
    Check,
    Edit3,
    Globe,
    Home,
    Hotel,
    Loader2,
    MapPin,
    Phone,
    Save,
    Sparkles,
    Trophy,
    User as UserIcon,
    X,
} from "lucide-react";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import { useLocale } from "@/hooks/useLocale";
import { emitGlobalToast } from "@/lib/sessionEvents";
import { useUpdateProfileMutation } from "@/redux/features/auth/authApi";
import { TAddress, TUser, updateUserState } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";

interface ProfileDetailsBentoProps {
    user: TUser;
    isEditing: boolean;
    onEditingChange: (editing: boolean) => void;
}

function formatAddressLines(addr?: TAddress): string[] {
    if (!addr) return [];
    const lines: string[] = [];
    if (addr.street) lines.push(addr.street);
    const cityLine = [addr.city, addr.state, addr.zipCode].filter(Boolean).join(", ");
    if (cityLine) lines.push(cityLine);
    if (addr.country) lines.push(addr.country);
    return lines;
}

function areAddressesMatching(a?: TAddress, b?: TAddress): boolean {
    if (!a || !b) return false;
    return (
        (a.street || "") === (b.street || "") &&
        (a.city || "") === (b.city || "") &&
        (a.state || "") === (b.state || "") &&
        (a.zipCode || "") === (b.zipCode || "") &&
        (a.country || "") === (b.country || "")
    );
}

export const ProfileDetailsBento: React.FC<ProfileDetailsBentoProps> = ({
    user,
    isEditing,
    onEditingChange,
}) => {
    const { isBn } = useLocale();
    const dispatch = useAppDispatch();
    const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();

    // Form state (cleanly initialized from props; parent keys component on user.updatedAt)
    const [name, setName] = useState(user.name || "");
    const [phone, setPhone] = useState(user.phone || "");
    const [language, setLanguage] = useState(user.language || "en");

    const [hasHome, setHasHome] = useState(Boolean(user.hasHome));
    const [hasStay, setHasStay] = useState(Boolean(user.hasStay));
    const [hasTurf, setHasTurf] = useState(Boolean(user.hasTurf));
    const [hasProperty, setHasProperty] = useState(Boolean(user.hasProperty));

    const [presentStreet, setPresentStreet] = useState(user.presentAddress?.street || "");
    const [presentCity, setPresentCity] = useState(user.presentAddress?.city || "");
    const [presentState, setPresentState] = useState(user.presentAddress?.state || "");
    const [presentZip, setPresentZip] = useState(user.presentAddress?.zipCode || "");
    const [presentCountry, setPresentCountry] = useState(
        user.presentAddress?.country || "Bangladesh"
    );

    const [sameAsPresent, setSameAsPresent] = useState(() =>
        areAddressesMatching(user.presentAddress, user.permanentAddress)
    );
    const [permStreet, setPermStreet] = useState(user.permanentAddress?.street || "");
    const [permCity, setPermCity] = useState(user.permanentAddress?.city || "");
    const [permState, setPermState] = useState(user.permanentAddress?.state || "");
    const [permZip, setPermZip] = useState(user.permanentAddress?.zipCode || "");
    const [permCountry, setPermCountry] = useState(
        user.permanentAddress?.country || "Bangladesh"
    );

    const [errorMsg, setErrorMsg] = useState("");

    const languageOptions: CustomSelectOption[] = [
        { value: "en", label: "English (EN)", badge: "EN" },
        { value: "bn", label: "বাংলা (BN)", badge: "BN" },
    ];

    const roleBadges = [
        {
            key: "hasHome",
            label: isBn ? "হোম ওনার / ভাড়া" : "Home Rentals",
            active: hasHome,
            setter: setHasHome,
            icon: Home,
        },
        {
            key: "hasStay",
            label: isBn ? "স্টে ও রিসোর্ট হোস্ট" : "Stay & Resort Host",
            active: hasStay,
            setter: setHasStay,
            icon: Hotel,
        },
        {
            key: "hasTurf",
            label: isBn ? "টার্ফ ও স্পোর্টস" : "Sports & Turfs",
            active: hasTurf,
            setter: setHasTurf,
            icon: Trophy,
        },
        {
            key: "hasProperty",
            label: isBn ? "প্রপার্টি ডিলার" : "Property Sales",
            active: hasProperty,
            setter: setHasProperty,
            icon: Building2,
        },
    ];

    const buildAddress = (
        street: string,
        city: string,
        state: string,
        zipCode: string,
        country: string
    ): TAddress | undefined => {
        const cleaned = {
            ...(street.trim() && { street: street.trim() }),
            ...(city.trim() && { city: city.trim() }),
            ...(state.trim() && { state: state.trim() }),
            ...(zipCode.trim() && { zipCode: zipCode.trim() }),
            ...(country.trim() && { country: country.trim() }),
        };
        return Object.keys(cleaned).length > 0 ? cleaned : undefined;
    };

    const handleCancelEdit = () => {
        setName(user.name || "");
        setPhone(user.phone || "");
        setLanguage(user.language || "en");
        setHasHome(Boolean(user.hasHome));
        setHasStay(Boolean(user.hasStay));
        setHasTurf(Boolean(user.hasTurf));
        setHasProperty(Boolean(user.hasProperty));
        setPresentStreet(user.presentAddress?.street || "");
        setPresentCity(user.presentAddress?.city || "");
        setPresentState(user.presentAddress?.state || "");
        setPresentZip(user.presentAddress?.zipCode || "");
        setPresentCountry(user.presentAddress?.country || "Bangladesh");
        setSameAsPresent(areAddressesMatching(user.presentAddress, user.permanentAddress));
        setPermStreet(user.permanentAddress?.street || "");
        setPermCity(user.permanentAddress?.city || "");
        setPermState(user.permanentAddress?.state || "");
        setPermZip(user.permanentAddress?.zipCode || "");
        setPermCountry(user.permanentAddress?.country || "Bangladesh");
        setErrorMsg("");
        onEditingChange(false);
    };

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMsg("");

        if (name.trim().length < 2) {
            setErrorMsg(
                isBn ? "নাম কমপক্ষে ২ অক্ষরের হতে হবে।" : "Name must be at least 2 characters."
            );
            return;
        }

        const presentAddress = buildAddress(
            presentStreet,
            presentCity,
            presentState,
            presentZip,
            presentCountry
        );
        const permanentAddress = sameAsPresent
            ? presentAddress
            : buildAddress(permStreet, permCity, permState, permZip, permCountry);

        try {
            const res = await updateProfile({
                name: name.trim(),
                phone: phone.trim() || undefined,
                language,
                hasHome,
                hasStay,
                hasTurf,
                hasProperty,
                presentAddress,
                permanentAddress,
            }).unwrap();

            if (res.data) {
                dispatch(updateUserState(res.data));
            }
            emitGlobalToast(
                res.message ||
                    (isBn ? "প্রোফাইল তথ্য সংরক্ষিত হয়েছে।" : "Profile details saved successfully."),
                "success"
            );
            onEditingChange(false);
        } catch (err: unknown) {
            const apiErr = err as { data?: { message?: string }; error?: string };
            setErrorMsg(
                apiErr?.data?.message ||
                    apiErr?.error ||
                    (isBn ? "প্রোফাইল আপডেট করা যায়নি।" : "Could not update profile details.")
            );
        }
    };

    const presentLines = formatAddressLines(user.presentAddress);
    const permanentLines = formatAddressLines(user.permanentAddress);

    return (
        <div className="rounded-3xl border border-border bg-surface p-5 sm:p-6 shadow-xs space-y-5">
            {/* Tile Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-border/70">
                <div className="flex items-center gap-2.5">
                    <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
                        <UserIcon className="size-4" />
                    </div>
                    <div>
                        <h2 className="text-sm sm:text-base font-extrabold text-foreground">
                            {isEditing
                                ? isBn
                                    ? "ব্যক্তিগত তথ্য ও ঠিকানা হালনাগাদ"
                                    : "Update Personal Details & Addresses"
                                : isBn
                                  ? "ব্যক্তিগত তথ্য ও ঠিকানা"
                                  : "Identity, Contact & Addresses"}
                        </h2>
                        <p className="text-[11px] text-muted-foreground">
                            {isBn
                                ? "আপনার যোগাযোগের তথ্য, ভাষা, হোস্ট সক্ষমতা এবং বর্তমান/স্থায়ী ঠিকানা।"
                                : "Your contact profile, language, publisher capabilities, and saved locations."}
                        </p>
                    </div>
                </div>

                {!isEditing ? (
                    <button
                        type="button"
                        onClick={() => onEditingChange(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-surface-secondary/60 hover:border-primary/40 hover:text-primary text-xs font-bold text-foreground transition-colors cursor-pointer"
                    >
                        <Edit3 className="size-3.5" />
                        <span>{isBn ? "তথ্য এডিট করুন" : "Edit Details"}</span>
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                        <X className="size-3.5" />
                        <span>{isBn ? "বাতিল" : "Cancel"}</span>
                    </button>
                )}
            </div>

            {!isEditing ? (
                /* Clean Bento Read Mode */
                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-2xl bg-surface-secondary/40 border border-border/70">
                            <div className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
                                {isBn ? "পূর্ণ নাম" : "Full Name"}
                            </div>
                            <div className="text-sm font-extrabold text-foreground mt-1 truncate">
                                {user.name}
                            </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-surface-secondary/40 border border-border/70">
                            <div className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                                <Phone className="size-3 text-primary" />
                                <span>{isBn ? "ফোন নম্বর" : "Phone Number"}</span>
                            </div>
                            <div className="text-sm font-extrabold text-foreground mt-1">
                                {user.phone || (
                                    <span className="text-muted-foreground font-medium text-xs">
                                        {isBn ? "যুক্ত করা হয়নি" : "Not provided"}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-surface-secondary/40 border border-border/70">
                            <div className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                                <Globe className="size-3 text-primary" />
                                <span>{isBn ? "ভাষা" : "Language"}</span>
                            </div>
                            <div className="text-sm font-extrabold text-foreground mt-1">
                                {user.language === "bn" ? "বাংলা (BN)" : "English (EN)"}
                            </div>
                        </div>
                    </div>

                    {/* Publisher / Partner Capabilities */}
                    <div className="p-3.5 rounded-2xl bg-surface-secondary/30 border border-border/70 space-y-2">
                        <div className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                            <Sparkles className="size-3 text-accent" />
                            <span>{isBn ? "প্ল্যাটফর্ম ভূমিকা ও সক্ষমতা" : "Platform Capabilities"}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {roleBadges.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <span
                                        key={item.key}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                                            item.active
                                                ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300"
                                                : "bg-background/60 border-border text-muted-foreground"
                                        }`}
                                    >
                                        <Icon className="size-3.5" />
                                        <span>{item.label}</span>
                                        {item.active && <Check className="size-3" />}
                                    </span>
                                );
                            })}
                        </div>
                    </div>

                    {/* Present & Permanent Address Bento Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="p-4 rounded-2xl bg-surface-secondary/40 border border-border/70 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                                    <MapPin className="size-3.5 text-primary" />
                                    {isBn ? "বর্তমান ঠিকানা" : "Present Address"}
                                </span>
                                {user.presentAddress?.location?.coordinates && (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                                        {isBn ? "জিও-পিন যুক্ত" : "Geo Tagged"}
                                    </span>
                                )}
                            </div>
                            {presentLines.length > 0 ? (
                                <p className="text-xs font-semibold text-foreground leading-relaxed">
                                    {presentLines.join(" • ")}
                                </p>
                            ) : (
                                <p className="text-xs text-muted-foreground">
                                    {isBn ? "কোনো বর্তমান ঠিকানা সংরক্ষিত নেই।" : "No present address saved yet."}
                                </p>
                            )}
                        </div>

                        <div className="p-4 rounded-2xl bg-surface-secondary/40 border border-border/70 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                                    <MapPin className="size-3.5 text-accent" />
                                    {isBn ? "স্থায়ী ঠিকানা" : "Permanent Address"}
                                </span>
                                {user.permanentAddress?.location?.coordinates && (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                                        {isBn ? "জিও-পিন যুক্ত" : "Geo Tagged"}
                                    </span>
                                )}
                            </div>
                            {permanentLines.length > 0 ? (
                                <p className="text-xs font-semibold text-foreground leading-relaxed">
                                    {permanentLines.join(" • ")}
                                </p>
                            ) : (
                                <p className="text-xs text-muted-foreground">
                                    {isBn ? "কোনো স্থায়ী ঠিকানা সংরক্ষিত নেই।" : "No permanent address saved yet."}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                /* Interactive Edit Mode */
                <form onSubmit={handleSaveProfile} className="space-y-5">
                    {errorMsg && (
                        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-700 dark:text-red-300 text-xs font-bold">
                            {errorMsg}
                        </div>
                    )}

                    {/* Basic Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-muted-foreground block">
                                {isBn ? "পূর্ণ নাম *" : "Full Name *"}
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full h-10 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-semibold text-foreground"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-muted-foreground block">
                                {isBn ? "ফোন নম্বর" : "Phone Number"}
                            </label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+880 1XXX-XXXXXX"
                                className="w-full h-10 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs font-semibold text-foreground"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-muted-foreground block">
                                {isBn ? "পছন্দের ভাষা" : "Preferred Language"}
                            </label>
                            <CustomSelect
                                ariaLabel="Select preferred language"
                                value={language}
                                onChange={setLanguage}
                                options={languageOptions}
                            />
                        </div>
                    </div>

                    {/* Capabilities Toggle Grid */}
                    <div className="space-y-2">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block">
                            {isBn ? "আপনি কোন সেবাগুলো যুক্ত করতে আগ্রহী?" : "Creator & Partner Capabilities"}
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {roleBadges.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => item.setter(!item.active)}
                                        className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-bold transition-all cursor-pointer ${
                                            item.active
                                                ? "bg-primary/10 border-primary text-primary"
                                                : "bg-surface-secondary/30 border-border text-foreground hover:border-border/80"
                                        }`}
                                    >
                                        <span className="flex items-center gap-1.5 truncate">
                                            <Icon className="size-3.5 shrink-0" />
                                            <span className="truncate">{item.label}</span>
                                        </span>
                                        <Check
                                            className={`size-3.5 shrink-0 ${
                                                item.active ? "opacity-100" : "opacity-20"
                                            }`}
                                        />
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Present Address Inputs */}
                    <div className="p-4 rounded-2xl bg-surface-secondary/30 border border-border space-y-3">
                        <div className="text-xs font-extrabold text-foreground flex items-center gap-1.5">
                            <MapPin className="size-3.5 text-primary" />
                            <span>{isBn ? "বর্তমান ঠিকানা" : "Present Address"}</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                            <input
                                type="text"
                                value={presentStreet}
                                onChange={(e) => setPresentStreet(e.target.value)}
                                placeholder={isBn ? "বাসা / সড়ক" : "Street / Road"}
                                className="lg:col-span-2 h-9 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                            />
                            <input
                                type="text"
                                value={presentCity}
                                onChange={(e) => setPresentCity(e.target.value)}
                                placeholder={isBn ? "শহর" : "City"}
                                className="h-9 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                            />
                            <input
                                type="text"
                                value={presentState}
                                onChange={(e) => setPresentState(e.target.value)}
                                placeholder={isBn ? "বিভাগ" : "State / Division"}
                                className="h-9 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                            />
                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="text"
                                    value={presentZip}
                                    onChange={(e) => setPresentZip(e.target.value)}
                                    placeholder={isBn ? "পোস্ট কোড" : "ZIP"}
                                    className="h-9 px-2.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                                />
                                <input
                                    type="text"
                                    value={presentCountry}
                                    onChange={(e) => setPresentCountry(e.target.value)}
                                    placeholder={isBn ? "দেশ" : "Country"}
                                    className="h-9 px-2.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Permanent Address Inputs + Same Toggle */}
                    <div className="p-4 rounded-2xl bg-surface-secondary/30 border border-border space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-xs font-extrabold text-foreground flex items-center gap-1.5">
                                <MapPin className="size-3.5 text-accent" />
                                <span>{isBn ? "স্থায়ী ঠিকানা" : "Permanent Address"}</span>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSameAsPresent((prev) => !prev)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
                                    sameAsPresent
                                        ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                                        : "bg-background border-border text-muted-foreground"
                                }`}
                            >
                                <Check className="size-3" />
                                <span>
                                    {isBn ? "বর্তমান ঠিকানার অনুরূপ" : "Same as Present Address"}
                                </span>
                            </button>
                        </div>

                        {!sameAsPresent && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                                <input
                                    type="text"
                                    value={permStreet}
                                    onChange={(e) => setPermStreet(e.target.value)}
                                    placeholder={isBn ? "বাসা / সড়ক" : "Street / Road"}
                                    className="lg:col-span-2 h-9 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                                />
                                <input
                                    type="text"
                                    value={permCity}
                                    onChange={(e) => setPermCity(e.target.value)}
                                    placeholder={isBn ? "শহর" : "City"}
                                    className="h-9 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                                />
                                <input
                                    type="text"
                                    value={permState}
                                    onChange={(e) => setPermState(e.target.value)}
                                    placeholder={isBn ? "বিভাগ" : "State / Division"}
                                    className="h-9 px-3 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                                />
                                <div className="grid grid-cols-2 gap-2">
                                    <input
                                        type="text"
                                        value={permZip}
                                        onChange={(e) => setPermZip(e.target.value)}
                                        placeholder={isBn ? "পোস্ট কোড" : "ZIP"}
                                        className="h-9 px-2.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                                    />
                                    <input
                                        type="text"
                                        value={permCountry}
                                        onChange={(e) => setPermCountry(e.target.value)}
                                        placeholder={isBn ? "দেশ" : "Country"}
                                        className="h-9 px-2.5 rounded-xl bg-input border border-border focus:border-primary outline-none text-xs text-foreground"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="px-4 py-2 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-surface-secondary transition-colors cursor-pointer"
                        >
                            {isBn ? "বাতিল" : "Cancel"}
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-extrabold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                        >
                            {isSaving ? (
                                <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                                <Save className="size-3.5" />
                            )}
                            <span>{isBn ? "সংরক্ষণ করুন" : "Save Changes"}</span>
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default ProfileDetailsBento;
