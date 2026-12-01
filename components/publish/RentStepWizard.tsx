"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    Home,
    MapPin,
    Banknote,
    Bed,
    Bath,
    UploadCloud,
    Check,
    PhoneCall,
    ArrowRight,
    ArrowLeft,
    Trash2,
    Calendar,
    Layers,
    ChevronDown,
    Mail,
} from "@/components/Icons";
import { AlertCircle, ImagePlus, Loader2, Lock, Star, Video, X } from "lucide-react";
import { PublishStepper, StepItem } from "./PublishStepper";
import { PublishLiveCard, LivePreviewData } from "./PublishLiveCard";
import { PublishSuccess } from "./PublishSuccess";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { currentToken, currentUser, setRedirectPath } from "@/redux/features/auth/authSlice";
import {
    buildHomeFormData,
    ElectricityType,
    GasType,
    HomeSubCategory,
    ParkingType,
    TargetTenant,
    TCreateHomePayload,
    THome,
    useCreateHomeMutation,
} from "@/redux/features/home/homeApi";

interface GalleryMediaItem {
    id: string;
    previewUrl: string;
    file?: File;
    remoteUrl?: string;
}

const DIVISIONS = [
    { en: "Dhaka", bn: "ঢাকা", defaultCity: "Dhaka" },
    { en: "Chattogram", bn: "চট্টগ্রাম", defaultCity: "Chattogram" },
    { en: "Sylhet", bn: "সিলেট", defaultCity: "Sylhet" },
    { en: "Rajshahi", bn: "রাজশাহী", defaultCity: "Rajshahi" },
    { en: "Khulna", bn: "খুলনা", defaultCity: "Khulna" },
    { en: "Barishal", bn: "বরিশাল", defaultCity: "Barishal" },
    { en: "Rangpur", bn: "রংপুর", defaultCity: "Rangpur" },
    { en: "Mymensingh", bn: "ময়মনসিংহ", defaultCity: "Mymensingh" },
];

const POPULAR_AREAS = [
    "Bashundhara R/A",
    "Gulshan",
    "Banani",
    "Dhanmondi",
    "Uttara",
    "Mirpur",
    "Mohammadpur",
    "Badda",
    "Rampura",
    "Azimpur",
    "Baridhara",
    "Khilkhet",
    "Mohakhali",
    "Farmgate",
    "Motijheel",
    "Agrabad",
    "GEC Circle",
    "Zindabazar",
];

const getFirstOfNextMonthDate = (): string => {
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const year = nextMonth.getFullYear();
    const month = String(nextMonth.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}-01`;
};

interface TagChipInputProps {
    label: string;
    placeholder: string;
    hint: string;
    tags: string[];
    inputValue: string;
    onInputChange: (val: string) => void;
    onTagsChange: (next: string[]) => void;
}

const TagChipInput = ({
    label,
    placeholder,
    hint,
    tags,
    inputValue,
    onInputChange,
    onTagsChange,
}: TagChipInputProps) => {
    const appendItems = (rawItems: string[]) => {
        const cleaned = rawItems.map((s) => s.trim()).filter(Boolean);
        if (cleaned.length === 0) return;
        const next = [...tags];
        cleaned.forEach((item) => {
            if (!next.includes(item)) next.push(item);
        });
        onTagsChange(next);
    };

    const handleChange = (val: string) => {
        if (val.includes(",")) {
            const parts = val.split(",");
            const completed = parts.slice(0, -1);
            const remainder = parts[parts.length - 1];
            appendItems(completed);
            onInputChange(remainder);
            return;
        }
        onInputChange(val);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            if (inputValue.trim()) {
                appendItems([inputValue]);
                onInputChange("");
            }
        }
    };

    return (
        <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {label}
                </label>
                <span className="text-[11px] text-muted-foreground font-medium">{hint}</span>
            </div>
            <input
                type="text"
                value={inputValue}
                onChange={(e) => handleChange(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-secondary/40 dark:bg-surface border border-border text-xs font-medium text-foreground outline-hidden focus:border-accent"
            />
            {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                    {tags.map((tag, idx) => (
                        <span
                            key={`${tag}-${idx}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20 text-xs font-bold"
                        >
                            <span>{tag}</span>
                            <button
                                type="button"
                                onClick={() => onTagsChange(tags.filter((_, i) => i !== idx))}
                                className="hover:text-destructive transition-colors cursor-pointer"
                                aria-label={`Remove ${tag}`}
                            >
                                <X className="size-3" />
                            </button>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
};

export const RentStepWizard = () => {
    const { isBn, locale } = useLocale();
    const dispatch = useAppDispatch();
    const user = useAppSelector(currentUser);
    const token = useAppSelector(currentToken);
    const isAuthenticated = Boolean(user && token);

    const [createHome, { isLoading: isSubmitting }] = useCreateHomeMutation();

    const [currentStep, setCurrentStep] = useState(1);
    const [stepError, setStepError] = useState("");
    const [createdHome, setCreatedHome] = useState<THome | null>(null);

    // Step 1: Category, Tenant & Headline
    const [subCategory, setSubCategory] = useState<HomeSubCategory>("FAMILY_FLAT");
    const [targetTenant, setTargetTenant] = useState<TargetTenant>("ANY");
    const [title, setTitle] = useState("");
    const [availableFrom, setAvailableFrom] = useState(getFirstOfNextMonthDate);
    const [isOwner, setIsOwner] = useState(true);

    // Step 2: Location & Floor
    const [division, setDivision] = useState("Dhaka");
    const [city, setCity] = useState("Dhaka");
    const [area, setArea] = useState("");
    const [zipCode, setZipCode] = useState("");
    const [address, setAddress] = useState("");
    const [floorLevel, setFloorLevel] = useState("");
    const [totalFloors, setTotalFloors] = useState("");

    // Step 3: Specs, Utilities & Amenities
    const [bedrooms, setBedrooms] = useState(1);
    const [bathrooms, setBathrooms] = useState(1);
    const [balconies, setBalconies] = useState(1);
    const [kitchenCount, setKitchenCount] = useState(1);
    const [sizeSqFt, setSizeSqFt] = useState("");
    const [totalSeats, setTotalSeats] = useState("");
    const [availableSeats, setAvailableSeats] = useState("");

    const [hasDrawingRoom, setHasDrawingRoom] = useState(true);
    const [hasDiningRoom, setHasDiningRoom] = useState(true);
    const [attachedBath, setAttachedBath] = useState(false);
    const [isFurnished, setIsFurnished] = useState(false);
    const [hasLift, setHasLift] = useState(true);
    const [hasGenerator, setHasGenerator] = useState(true);
    const [hasCCTV, setHasCCTV] = useState(true);
    const [hasSecurityGuard, setHasSecurityGuard] = useState(true);
    const [mealSystemAvailable, setMealSystemAvailable] = useState(false);
    const [petsAllowed, setPetsAllowed] = useState(false);
    const [smokingAllowed, setSmokingAllowed] = useState(false);

    const [gasType, setGasType] = useState<GasType>("LINE_GAS");
    const [electricityType, setElectricityType] = useState<ElectricityType>("PREPAID");
    const [parkingType, setParkingType] = useState<ParkingType>("NONE");
    const [waterBillIncluded, setWaterBillIncluded] = useState(false);
    const [gasBillIncluded, setGasBillIncluded] = useState(false);
    const [internetIncluded, setInternetIncluded] = useState(false);

    const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
    const [rules, setRules] = useState<string[]>([]);
    const [rulesInput, setRulesInput] = useState("");
    const [nearbyPlaces, setNearbyPlaces] = useState<string[]>([]);
    const [nearbyInput, setNearbyInput] = useState("");

    // Step 4: Photos & Media
    const [gallery, setGallery] = useState<GalleryMediaItem[]>([]);
    const [coverIndex, setCoverIndex] = useState(0);
    const [videoUrl, setVideoUrl] = useState("");
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const galleryRef = useRef<GalleryMediaItem[]>([]);

    // Keep ref synced for cleanup on unmount
    useEffect(() => {
        galleryRef.current = gallery;
    }, [gallery]);

    useEffect(() => {
        return () => {
            galleryRef.current.forEach((item) => {
                if (item.file && item.previewUrl.startsWith("blob:")) {
                    URL.revokeObjectURL(item.previewUrl);
                }
            });
        };
    }, []);

    // Step 5: Financials, Lease & Direct Contact
    const [price, setPrice] = useState("");
    const [serviceCharge, setServiceCharge] = useState("");
    const [securityDeposit, setSecurityDeposit] = useState("");
    const [advanceMonths, setAdvanceMonths] = useState("1");
    const [isNegotiable, setIsNegotiable] = useState(false);
    const [minimumLeaseMonths, setMinimumLeaseMonths] = useState("1");
    const [preferredViewingTime, setPreferredViewingTime] = useState("");
    const [contactPhone, setContactPhone] = useState(() => user?.phone || "");
    const [contactWhatsApp, setContactWhatsApp] = useState(() => user?.phone || "");
    const [contactEmail, setContactEmail] = useState(() => user?.email || "");
    const [allowWhatsApp, setAllowWhatsApp] = useState(true);
    const [description, setDescription] = useState("");

    const rentSteps: StepItem[] = [
        { id: 1, title: isBn ? "ক্যাটাগরি" : "Category", icon: Home },
        { id: 2, title: isBn ? "লোকেশন" : "Location", icon: MapPin },
        { id: 3, title: isBn ? "স্পেসিফিকেশন" : "Specs & Utilities", icon: Layers },
        { id: 4, title: isBn ? "ছবি ও মিডিয়া" : "Photos & Video", icon: UploadCloud },
        { id: 5, title: isBn ? "ভাড়া ও প্রকাশ" : "Pricing & Publish", icon: Banknote },
    ];

    const subCategories: { id: HomeSubCategory; label: string; badge: string }[] = [
        { id: "FAMILY_FLAT", label: isBn ? "পারিবারিক ফ্ল্যাট" : "Family Flat", badge: isBn ? "সর্বাধিক জনপ্রিয়" : "Most Popular" },
        { id: "BACHELOR_SEAT", label: isBn ? "ব্যাচেলর সিট / মেস" : "Bachelor Seat / Mess", badge: isBn ? "সিঙ্গেল / শেয়ার্ড" : "Shared / Seat" },
        { id: "SINGLE_ROOM", label: isBn ? "সিঙ্গেল রুম" : "Single Room", badge: isBn ? "একক ভাড়া" : "Private Room" },
        { id: "SUBLET", label: isBn ? "সাবলেট রুম" : "Sublet Room", badge: isBn ? "শেয়ার্ড ফ্ল্যাট" : "Shared Flat" },
        { id: "STUDIO_APARTMENT", label: isBn ? "স্টুডিও অ্যাপার্টমেন্ট" : "Studio Apartment", badge: isBn ? "কমপ্যাক্ট" : "Compact" },
        { id: "HOSTEL", label: isBn ? "হোস্টেল" : "Hostel", badge: isBn ? "ছাত্র / কর্মজীবী" : "Student / Hosteler" },
    ];

    const targetTenants: { id: TargetTenant; label: string }[] = [
        { id: "ANY", label: isBn ? "সবার জন্য" : "Anyone" },
        { id: "FAMILY", label: isBn ? "শুধুমাত্র ফ্যামিলি" : "Family" },
        { id: "BACHELOR_MALE", label: isBn ? "ব্যাচেলর (পুরুষ)" : "Male Bachelor" },
        { id: "BACHELOR_FEMALE", label: isBn ? "ব্যাচেলর (মহিলা)" : "Female Bachelor" },
        { id: "STUDENT", label: isBn ? "শিক্ষার্থী" : "Student" },
        { id: "JOB_HOLDER", label: isBn ? "চাকুরিজীবী" : "Job Holder" },
    ];

    const facilityToggles: { key: string; label: string; checked: boolean; setter: (val: boolean) => void }[] = [
        { key: "hasDrawingRoom", label: isBn ? "আলাদা ড্রয়িং রুম" : "Drawing Room", checked: hasDrawingRoom, setter: setHasDrawingRoom },
        { key: "hasDiningRoom", label: isBn ? "আলাদা ডাইনিং রুম" : "Dining Room", checked: hasDiningRoom, setter: setHasDiningRoom },
        { key: "attachedBath", label: isBn ? "সংযুক্ত বাথরুম (Attached)" : "Attached Bath", checked: attachedBath, setter: setAttachedBath },
        { key: "isFurnished", label: isBn ? "আসবাবপত্রসহ (Furnished)" : "Furnished", checked: isFurnished, setter: setIsFurnished },
        { key: "hasLift", label: isBn ? "লিফট সুবিধা" : "Lift / Elevator", checked: hasLift, setter: setHasLift },
        { key: "hasGenerator", label: isBn ? "২৪/৭ জেনারেটর" : "24/7 Generator", checked: hasGenerator, setter: setHasGenerator },
        { key: "hasCCTV", label: isBn ? "সিসিটিভি নিরাপত্তা" : "CCTV Surveillance", checked: hasCCTV, setter: setHasCCTV },
        { key: "hasSecurityGuard", label: isBn ? "নিরাপত্তা প্রহরী" : "Security Guard", checked: hasSecurityGuard, setter: setHasSecurityGuard },
        { key: "mealSystemAvailable", label: isBn ? "খাবারের ব্যবস্থা (মিল)" : "Meal System", checked: mealSystemAvailable, setter: setMealSystemAvailable },
        { key: "petsAllowed", label: isBn ? "পোষা প্রাণী অনুমোদিত" : "Pets Allowed", checked: petsAllowed, setter: setPetsAllowed },
        { key: "smokingAllowed", label: isBn ? "ধূমপান অনুমোদিত" : "Smoking Allowed", checked: smokingAllowed, setter: setSmokingAllowed },
    ];

    const amenityOptions = [
        { id: "South Facing", label: isBn ? "দক্ষিণমুখী (আলো-বাতাস)" : "South Facing" },
        { id: "High Speed WiFi", label: isBn ? "হাই-স্পিড ওয়াইফাই" : "High Speed WiFi" },
        { id: "Fully Tiled", label: isBn ? "সম্পূর্ণ টাইলসকৃত" : "Fully Tiled" },
        { id: "Deep Tube Well Water", label: isBn ? "ডিপ টিউবওয়েল পানি" : "Deep Tube Well Water" },
        { id: "Rooftop Access", label: isBn ? "ছাদ ব্যবহারের সুবিধা" : "Rooftop Access" },
        { id: "IPS / Solar Backup", label: isBn ? "আইপিএস / সোলার ব্যাকআপ" : "IPS / Solar Backup" },
        { id: "AC Provision", label: isBn ? "এসি লাইন ব্যবস্থা" : "AC Provision" },
        { id: "Intercom", label: isBn ? "ইন্টারকম সুবিধা" : "Intercom" },
    ];

    const toggleAmenity = (id: string) => {
        setSelectedAmenities((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));
    };

    const handleFilesAdded = (fileList: FileList | null) => {
        if (!fileList || fileList.length === 0) return;
        const remaining = Math.max(0, 15 - gallery.length);
        const incoming = Array.from(fileList)
            .filter((f) => f.type.startsWith("image/"))
            .slice(0, remaining)
            .map((file, idx) => ({
                id: `${Date.now()}-${idx}-${file.name}`,
                previewUrl: URL.createObjectURL(file),
                file,
            }));

        if (incoming.length > 0) {
            setGallery((prev) => [...prev, ...incoming]);
            setStepError("");
        }
    };

    const handleRemoveImage = (index: number) => {
        const target = gallery[index];
        if (target?.file && target.previewUrl.startsWith("blob:")) {
            URL.revokeObjectURL(target.previewUrl);
        }
        setGallery((prev) => prev.filter((_, i) => i !== index));
        if (coverIndex === index) {
            setCoverIndex(0);
        } else if (coverIndex > index) {
            setCoverIndex((c) => Math.max(0, c - 1));
        }
    };

    const handleDivisionChange = (nextDivision: string) => {
        setDivision(nextDivision);
        const matched = DIVISIONS.find((d) => d.en === nextDivision);
        if (matched) {
            setCity(matched.defaultCity);
        }
    };

    // Quality completeness score
    const calculateScore = () => {
        let score = 20;
        if (title.trim().length >= 5) score += 20;
        if (address.trim().length >= 2 && area.trim().length >= 2 && city.trim().length >= 2) score += 20;
        if (gallery.length >= 1) score += 20;
        if (Number(price) > 0 && contactPhone.trim().length >= 11 && description.trim().length >= 10) score += 20;
        return score;
    };

    const selectedCategoryObj = subCategories.find((c) => c.id === subCategory);
    const categoryLabel = selectedCategoryObj ? selectedCategoryObj.label : subCategory;
    const activeCover = gallery[coverIndex] || gallery[0];

    const livePreviewData: LivePreviewData = {
        pillar: "rent",
        title: title || (isBn ? "ভাড়া বাসার বিজ্ঞাপনের শিরোনাম" : "Rental Space Headline"),
        category: categoryLabel,
        division: city || division,
        area,
        price: price ? Number(price) : 0,
        priceUnit: isBn ? "/ মাস" : "/ month",
        coverImage: activeCover?.previewUrl || "",
        specs: [
            { label: isBn ? "বেড" : "Beds", value: bedrooms },
            { label: isBn ? "বাথ" : "Baths", value: bathrooms },
            ...(sizeSqFt.trim()
                ? [{ label: isBn ? "বর্গফুট" : "Sqft", value: isBn ? toBengaliDigits(sizeSqFt.trim()) : sizeSqFt.trim() }]
                : []),
        ],
        amenitiesCount: selectedAmenities.length,
    };

    // Validate current step before navigating forward
    const validateStep = (step: number): string | null => {
        if (step === 1) {
            if (title.trim().length < 5) {
                return isBn
                    ? "বিজ্ঞাপনের শিরোনাম কমপক্ষে ৫ অক্ষরের হতে হবে।"
                    : "Listing title must be at least 5 characters.";
            }
        }
        if (step === 2) {
            if (city.trim().length < 2) {
                return isBn ? "শহরের নাম লিখুন।" : "Please enter a valid city name.";
            }
            if (area.trim().length < 2) {
                return isBn ? "এলাকা / মহল্লার নাম লিখুন।" : "Please enter your neighborhood or area.";
            }
            if (address.trim().length < 2) {
                return isBn ? "বাসার পূর্ণাঙ্গ ঠিকানা লিখুন।" : "Please enter the street address.";
            }
        }
        if (step === 5) {
            if (price === "" || Number(price) < 0 || isNaN(Number(price))) {
                return isBn ? "সঠিক মাসিক ভাড়া উল্লেখ করুন।" : "Please enter a valid monthly rent amount.";
            }
            if (contactPhone.trim().length < 11) {
                return isBn
                    ? "কমপক্ষে ১১ ডিজিটের সঠিক মোবাইল নম্বর দিন।"
                    : "Contact phone number must be at least 11 characters.";
            }
            if (description.trim().length < 10) {
                return isBn
                    ? "বাসার বিবরণ কমপক্ষে ১০ অক্ষরের লিখুন।"
                    : "Description must be at least 10 characters.";
            }
        }
        return null;
    };

    const handlePublish = async () => {
        // Validate all critical steps first
        for (const s of [1, 2, 5]) {
            const errMsg = validateStep(s);
            if (errMsg) {
                setStepError(errMsg);
                if (s !== currentStep) setCurrentStep(s);
                window.scrollTo({ top: 100, behavior: "smooth" });
                return;
            }
        }

        if (!isAuthenticated) {
            setStepError(
                isBn
                    ? "বিজ্ঞাপন প্রকাশ করার আগে অনুগ্রহ করে আপনার অ্যাকাউন্টে লগইন করুন।"
                    : "Please log in to your account before publishing a listing."
            );
            return;
        }

        setStepError("");

        const mergeTags = (tags: string[], pendingInput: string): string[] | undefined => {
            const extra = pendingInput
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
            const merged = [...tags];
            extra.forEach((item) => {
                if (!merged.includes(item)) merged.push(item);
            });
            return merged.length > 0 ? merged : undefined;
        };

        const remoteUrls = gallery
            .map((item) => item.remoteUrl)
            .filter((url): url is string => Boolean(url));

        const payload: TCreateHomePayload = {
            subCategory,
            targetTenant,
            title: title.trim(),
            description: description.trim(),
            images: remoteUrls,
            featuredImage: activeCover?.remoteUrl || remoteUrls[0] || undefined,
            videoUrl: videoUrl.trim() || undefined,

            price: Number(price),
            serviceCharge: serviceCharge ? Number(serviceCharge) : 0,
            securityDeposit: securityDeposit ? Number(securityDeposit) : 0,
            advanceMonths: advanceMonths !== "" ? Number(advanceMonths) : 1,
            isNegotiable,

            utilities: {
                gasType,
                electricityType,
                waterBillIncluded,
                gasBillIncluded,
                internetIncluded,
            },

            location: {
                address: address.trim(),
                area: area.trim(),
                city: city.trim(),
                division: division || undefined,
                zipCode: zipCode.trim() || undefined,
                country: "Bangladesh",
                geo: {
                    type: "Point",
                    coordinates: [90.4125, 23.8103],
                },
            },

            contactPhone: contactPhone.trim(),
            contactWhatsApp: allowWhatsApp ? (contactWhatsApp.trim() || contactPhone.trim()) : undefined,
            contactEmail: contactEmail.trim() || undefined,

            sizeSqFt: sizeSqFt.trim() ? Number(sizeSqFt) : undefined,
            bedrooms,
            bathrooms,
            balconies,
            kitchenCount,
            hasDrawingRoom,
            hasDiningRoom,
            floorLevel: floorLevel !== "" ? Number(floorLevel) : undefined,
            totalFloors: totalFloors ? Number(totalFloors) : undefined,
            totalSeats: totalSeats ? Number(totalSeats) : undefined,
            availableSeats: availableSeats !== "" ? Number(availableSeats) : undefined,

            isOwner,
            isFurnished,
            attachedBath,
            hasLift,
            hasGenerator,
            parkingType,
            hasCCTV,
            hasSecurityGuard,
            mealSystemAvailable,
            petsAllowed,
            smokingAllowed,

            amenities: selectedAmenities,
            rules: mergeTags(rules, rulesInput),
            nearbyPlaces: mergeTags(nearbyPlaces, nearbyInput),

            availableFrom: availableFrom || undefined,
            minimumLeaseMonths: minimumLeaseMonths ? Number(minimumLeaseMonths) : undefined,
            preferredViewingTime: preferredViewingTime.trim() || undefined,
        };

        // Separate binary files for multipart upload when files exist
        const hasBinaryFiles = gallery.some((item) => Boolean(item.file));
        let requestBody: TCreateHomePayload | FormData = payload;

        if (hasBinaryFiles) {
            const featuredFile = activeCover?.file;
            const galleryFiles = gallery
                .map((item) => item.file)
                .filter((file): file is File => Boolean(file));

            requestBody = buildHomeFormData(payload, {
                featuredImage: featuredFile,
                images: galleryFiles,
            });
        }

        try {
            const response = await createHome(requestBody).unwrap();
            setCreatedHome(response.data);
            window.scrollTo({ top: 60, behavior: "smooth" });
        } catch (err: unknown) {
            const apiErr = err as { data?: { message?: string; errorSources?: { path?: string; message?: string }[] } };
            const firstSource = apiErr?.data?.errorSources?.[0];
            const msg = firstSource?.message
                ? `${firstSource.path ? `${firstSource.path}: ` : ""}${firstSource.message}`
                : apiErr?.data?.message;
            setStepError(
                msg ||
                    (isBn
                        ? "বিজ্ঞাপন জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে সব তথ্য যাচাই করুন।"
                        : "Failed to publish listing. Please review your details and try again.")
            );
        }
    };

    const handleNext = () => {
        const err = validateStep(currentStep);
        if (err) {
            setStepError(err);
            return;
        }
        setStepError("");

        if (currentStep < 5) {
            setCurrentStep((s) => s + 1);
            window.scrollTo({ top: 100, behavior: "smooth" });
        } else {
            void handlePublish();
        }
    };

    const handleBack = () => {
        setStepError("");
        if (currentStep > 1) {
            setCurrentStep((s) => s - 1);
            window.scrollTo({ top: 100, behavior: "smooth" });
        }
    };

    const handleResetWizard = () => {
        setCreatedHome(null);
        setCurrentStep(1);
        setTitle("");
        setAvailableFrom(getFirstOfNextMonthDate());
        setAddress("");
        setArea("");
        setBedrooms(1);
        setBathrooms(1);
        setBalconies(1);
        setKitchenCount(1);
        setRules([]);
        setRulesInput("");
        setNearbyPlaces([]);
        setNearbyInput("");
        setPrice("");
        setDescription("");
        setGallery([]);
        setCoverIndex(0);
        setStepError("");
    };

    if (createdHome) {
        return (
            <div className="container mx-auto px-4 py-8">
                <PublishSuccess
                    title={createdHome.title}
                    summary={`${categoryLabel} — ${createdHome.location.area}, ${createdHome.location.city}. ৳${isBn ? toBengaliDigits(createdHome.price.toLocaleString()) : createdHome.price.toLocaleString()}/${isBn ? "মাস" : "month"}.`}
                    price={`৳${isBn ? toBengaliDigits(createdHome.price.toLocaleString()) : createdHome.price.toLocaleString()} / ${isBn ? "মাস" : "month"}`}
                    referenceId={createdHome.propertyNumber || createdHome._id}
                    pillar={isBn ? "ভাড়া প্রপার্টি" : "Rental Property"}
                    status={createdHome.status}
                    detailHref={createdHome.status === "ACTIVE" ? `/${locale}/rent/${createdHome.slug}` : undefined}
                    onReset={handleResetWizard}
                />
            </div>
        );
    }

    return (
        <div className="flex flex-col flex-1">
            {/* Top Stepper Track */}
            <PublishStepper
                steps={rentSteps}
                currentStep={currentStep}
                onSelectStep={(stepId) => {
                    setStepError("");
                    setCurrentStep(stepId);
                }}
                pillarTitle={isBn ? "ভাড়া প্রপার্টি প্রকাশ করুন" : "Post Property For Rent"}
                pillarBadge={isBn ? "বাসা ও ব্যাচেলর সিট ভাড়া" : "Rent Homes & Bachelor Seats"}
            />

            {/* Main 2-Column Work Area */}
            <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-6">
                {/* Auth Notice Banner when not signed in */}
                {!isAuthenticated && (
                    <div className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-foreground">
                            <Lock className="size-4 text-amber-600 dark:text-amber-400 shrink-0" />
                            <span>
                                {isBn
                                    ? "বিজ্ঞাপন সাবমিট করতে লগইন করা প্রয়োজন। তথ্য পূরণ করে লগইন করতে পারেন।"
                                    : "Sign in is required to publish a live listing. You can preview steps first and sign in anytime."}
                            </span>
                        </div>
                        <Link
                            href={`/${locale}/auth/login?redirect=${encodeURIComponent(`/${locale}/post-listing/rent`)}`}
                            onClick={() => dispatch(setRedirectPath(`/${locale}/post-listing/rent`))}
                            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 transition-colors"
                        >
                            {isBn ? "লগইন করুন" : "Sign In"}
                        </Link>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
                    {/* Left Form Column (Steps 1 to 5) */}
                    <div className="lg:col-span-7 xl:col-span-8 space-y-4">
                        {/* Step Error Alert */}
                        {stepError && (
                            <div className="p-3.5 rounded-2xl bg-destructive/10 border border-destructive/30 text-destructive flex items-start gap-2.5 text-xs sm:text-sm font-bold animate-fadeIn">
                                <AlertCircle className="size-4.5 shrink-0 mt-0.5" />
                                <span>{stepError}</span>
                            </div>
                        )}

                        {/* Step 1: Category, Target Tenant & Space Essentials */}
                        {currentStep === 1 && (
                            <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-card border border-border shadow-xs space-y-5 animate-fadeIn">
                                <div className="pb-5 border-b border-border">
                                    <div className="space-y-1">
                                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-accent/15 text-accent border border-accent/25">
                                            {isBn ? "ধাপ ০১ / ০৫" : "STEP 01 OF 05"}
                                        </span>
                                        <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
                                            {isBn ? "স্পেসের ধরন ও বিজ্ঞাপনের শিরোনাম" : "Space Type & Rental Headline"}
                                        </h2>
                                        <p className="text-xs sm:text-sm text-muted-foreground">
                                            {isBn
                                                ? "সঠিক ক্যাটাগরি নির্বাচন করুন যাতে উপযুক্ত ভাড়াটিয়ারা আপনার বিজ্ঞাপনটি সহজে খুঁজে পান।"
                                                : "Select the exact category and preferred tenant type to reach targeted renters."}
                                        </p>
                                    </div>
                                </div>

                                {/* Backend HomeSubCategory Cards */}
                                <div className="space-y-2.5">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                        {isBn ? "ভাড়ার ক্যাটাগরি *" : "Rental Category *"}
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {subCategories.map((cat) => {
                                            const isSelected = subCategory === cat.id;
                                            return (
                                                <button
                                                    key={cat.id}
                                                    type="button"
                                                    onClick={() => setSubCategory(cat.id)}
                                                    className={`p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all duration-200 cursor-pointer ${
                                                        isSelected
                                                            ? "bg-accent/10 border-accent ring-2 ring-accent/30 shadow-xs"
                                                            : "bg-surface-secondary/40 hover:bg-surface-secondary dark:bg-surface/40 dark:hover:bg-surface/70 border-border text-muted-foreground"
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className={`size-9 rounded-xl flex items-center justify-center shrink-0 ${
                                                                isSelected ? "bg-accent text-white" : "bg-white dark:bg-card border border-border text-foreground"
                                                            }`}
                                                        >
                                                            <Home className="size-4.5" />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-sm font-black text-foreground">{cat.label}</h4>
                                                            <span className="text-[11px] font-semibold text-muted-foreground block">{cat.badge}</span>
                                                        </div>
                                                    </div>
                                                    <div
                                                        className={`size-5 rounded-full flex items-center justify-center shrink-0 border ${
                                                            isSelected ? "bg-accent border-accent text-white" : "border-border bg-white dark:bg-card"
                                                        }`}
                                                    >
                                                        {isSelected && <Check className="size-3 stroke3" />}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* TargetTenant Chips */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                        {isBn ? "কাদের জন্য ভাড়া?" : "Preferred Tenant"}
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {targetTenants.map((tenant) => {
                                            const active = targetTenant === tenant.id;
                                            return (
                                                <button
                                                    key={tenant.id}
                                                    type="button"
                                                    onClick={() => setTargetTenant(tenant.id)}
                                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                                        active
                                                            ? "bg-primary text-primary-foreground border-primary shadow-xs"
                                                            : "bg-surface-secondary/40 dark:bg-surface border-border text-foreground hover:bg-surface-secondary"
                                                    }`}
                                                >
                                                    {tenant.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Listing Title */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "বিজ্ঞাপনের শিরোনাম *" : "Listing Headline / Title *"}
                                        </label>
                                        <span className="text-[11px] text-muted-foreground font-semibold">
                                            {isBn ? toBengaliDigits(title.length) : title.length} / {isBn ? "২০০" : "200"}
                                        </span>
                                    </div>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder={
                                            isBn
                                                ? "যেমন: বসুন্ধরা ডি ব্লকে ৩ বেডের দক্ষিণমুখী আলো-বাতাসপূর্ণ অ্যাপার্টমেন্ট"
                                                : "e.g. Modern 3BHK South-Facing Apartment in Bashundhara D Block"
                                        }
                                        maxLength={200}
                                        className="w-full px-4 py-3.5 rounded-2xl bg-surface-secondary/40 focus:bg-white dark:bg-surface dark:focus:bg-card border border-border focus:border-accent focus:ring-2 focus:ring-accent/20 outline-hidden text-sm font-bold text-foreground transition-all"
                                    />
                                </div>

                                {/* Available From Date + Owner Switch */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "ওঠার সম্ভাব্য তারিখ *" : "Available From *"}
                                        </label>
                                        <div className="relative">
                                            <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                                            <input
                                                type="date"
                                                value={availableFrom}
                                                onChange={(e) => setAvailableFrom(e.target.value)}
                                                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "আপনি কে?" : "Posted By"}
                                        </label>
                                        <div className="grid grid-cols-2 gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setIsOwner(true)}
                                                className={`py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                                                    isOwner
                                                        ? "bg-accent/15 border-accent text-accent"
                                                        : "bg-surface-secondary/40 dark:bg-surface border-border text-muted-foreground"
                                                }`}
                                            >
                                                {isBn ? "বাসার মালিক" : "Direct Owner"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setIsOwner(false)}
                                                className={`py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                                                    !isOwner
                                                        ? "bg-accent/15 border-accent text-accent"
                                                        : "bg-surface-secondary/40 dark:bg-surface border-border text-muted-foreground"
                                                }`}
                                            >
                                                {isBn ? "প্রতিনিধি / ম্যানেজার" : "Manager / Caretaker"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Location & Floor Details */}
                        {currentStep === 2 && (
                            <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-card border border-border shadow-xs space-y-5 animate-fadeIn">
                                <div className="pb-4 border-b border-border">
                                    <h2 className="text-xl sm:text-2xl font-black text-foreground">
                                        {isBn ? "ধাপ ২: অবস্থান ও নির্দিষ্ট এলাকা" : "Step 2: Location & Address"}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                                        {isBn
                                            ? "ভাড়াটিয়ারা শহর ও এলাকার নাম দিয়ে বাসা খুঁজেন।"
                                            : "Tenants search primarily by city, area, and exact street address."}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "বিভাগ" : "Division"}
                                        </label>
                                        <div className="relative">
                                            <select
                                                value={division}
                                                onChange={(e) => handleDivisionChange(e.target.value)}
                                                className="w-full px-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground cursor-pointer appearance-none pr-10"
                                            >
                                                {DIVISIONS.map((div) => (
                                                    <option key={div.en} value={div.en}>
                                                        {isBn ? div.bn : div.en}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "শহর *" : "City *"}
                                        </label>
                                        <input
                                            type="text"
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            placeholder={isBn ? "যেমন: Dhaka" : "e.g. Dhaka"}
                                            className="w-full px-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "এলাকা / নেইবারহুড *" : "Area / Neighborhood *"}
                                        </label>
                                        <input
                                            type="text"
                                            list="bd-popular-areas"
                                            value={area}
                                            onChange={(e) => setArea(e.target.value)}
                                            placeholder={isBn ? "যেমন: Bashundhara R/A" : "e.g. Bashundhara R/A"}
                                            className="w-full px-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                        />
                                        <datalist id="bd-popular-areas">
                                            {POPULAR_AREAS.map((a) => (
                                                <option key={a} value={a} />
                                            ))}
                                        </datalist>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                                    <div className="sm:col-span-2 space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "পূর্ণাঙ্গ রাস্তার ঠিকানা / বাড়ি ও রোড *" : "Street Address / House & Road *"}
                                        </label>
                                        <div className="relative">
                                            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                            <input
                                                type="text"
                                                value={address}
                                                onChange={(e) => setAddress(e.target.value)}
                                                placeholder={isBn ? "যেমন: বাড়ি ১২, রোড ৫, ব্লক বি" : "e.g. House 12, Road 5, Block B"}
                                                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "পোস্ট কোড (ঐচ্ছিক)" : "Zip Code (Optional)"}
                                        </label>
                                        <input
                                            type="text"
                                            value={zipCode}
                                            onChange={(e) => setZipCode(e.target.value)}
                                            placeholder="1229"
                                            className="w-full px-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3.5">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "কত তলা (ফ্লোর নম্বর)" : "Floor Level (Number)"}
                                        </label>
                                        <input
                                            type="number"
                                            min={0}
                                            value={floorLevel}
                                            onChange={(e) => setFloorLevel(e.target.value)}
                                            placeholder={isBn ? "যেমন: 4" : "e.g. 4"}
                                            className="w-full px-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "মোট ভবনের তলা" : "Total Building Floors"}
                                        </label>
                                        <input
                                            type="number"
                                            min={1}
                                            value={totalFloors}
                                            onChange={(e) => setTotalFloors(e.target.value)}
                                            placeholder={isBn ? "যেমন: 8" : "e.g. 8"}
                                            className="w-full px-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Specifications, Utilities & Amenities */}
                        {currentStep === 3 && (
                            <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-card border border-border shadow-xs space-y-6 animate-fadeIn">
                                <div className="pb-4 border-b border-border">
                                    <h2 className="text-xl sm:text-2xl font-black text-foreground">
                                        {isBn ? "ধাপ ৩: স্পেসিফিকেশন ও ইউটিলিটি" : "Step 3: Specs, Utilities & Facilities"}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                                        {isBn
                                            ? "রুম সংখ্যা, বর্গফুট, গ্যাস-বিদ্যুৎ এবং ভবনের সুবিধাসমূহ নির্ধারণ করুন।"
                                            : "Configure room counts, floor area, utilities, and building facilities."}
                                    </p>
                                </div>

                                {/* Counters & Size */}
                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                                    {[
                                        { label: isBn ? "বেডরুম" : "Bedrooms", val: bedrooms, min: 0, setter: setBedrooms, Icon: Bed },
                                        { label: isBn ? "বাথরুম" : "Bathrooms", val: bathrooms, min: 0, setter: setBathrooms, Icon: Bath },
                                        { label: isBn ? "বারান্দা" : "Balconies", val: balconies, min: 0, setter: setBalconies, Icon: Layers },
                                        { label: isBn ? "কিচেন" : "Kitchen", val: kitchenCount, min: 0, setter: setKitchenCount, Icon: Home },
                                    ].map((item, idx) => (
                                        <div key={idx} className="p-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border text-center space-y-2">
                                            <div className="flex items-center justify-center gap-1 text-xs font-bold text-muted-foreground">
                                                <item.Icon className="size-3.5 text-accent" />
                                                <span>{item.label}</span>
                                            </div>
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => item.setter(Math.max(item.min, item.val - 1))}
                                                    className="size-7 rounded-lg bg-background border border-border font-black text-sm hover:bg-surface-secondary cursor-pointer"
                                                >
                                                    -
                                                </button>
                                                <span className="text-base font-black text-foreground w-5">
                                                    {isBn ? toBengaliDigits(item.val) : item.val}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => item.setter(item.val + 1)}
                                                    className="size-7 rounded-lg bg-background border border-border font-black text-sm hover:bg-surface-secondary cursor-pointer"
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    <div className="col-span-2 sm:col-span-1 p-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border text-center space-y-1.5">
                                        <div className="text-xs font-bold text-muted-foreground">
                                            {isBn ? "বর্গফুট (ঐচ্ছিক)" : "Size Sqft (Optional)"}
                                        </div>
                                        <input
                                            type="number"
                                            min={0}
                                            value={sizeSqFt}
                                            onChange={(e) => setSizeSqFt(e.target.value)}
                                            placeholder={isBn ? "ঐচ্ছিক" : "Optional"}
                                            className="w-full text-center text-base font-black text-foreground placeholder:text-xs placeholder:font-semibold placeholder:text-muted-foreground/60 bg-transparent outline-hidden"
                                        />
                                    </div>
                                </div>

                                {/* Seat Counts for Bachelor Seat / Hostel */}
                                {(subCategory === "BACHELOR_SEAT" || subCategory === "HOSTEL") && (
                                    <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-primary/5 border border-primary/20">
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-muted-foreground">{isBn ? "মোট সিট সংখ্যা" : "Total Seats"}</label>
                                            <input
                                                type="number"
                                                min={1}
                                                value={totalSeats}
                                                onChange={(e) => setTotalSeats(e.target.value)}
                                                placeholder="4"
                                                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm font-bold text-foreground outline-hidden"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-muted-foreground">{isBn ? "খালি সিট সংখ্যা" : "Available Seats"}</label>
                                            <input
                                                type="number"
                                                min={0}
                                                value={availableSeats}
                                                onChange={(e) => setAvailableSeats(e.target.value)}
                                                placeholder="2"
                                                className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-sm font-bold text-foreground outline-hidden"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Utilities: Gas, Electricity, Parking */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{isBn ? "গ্যাস সুবিধা" : "Gas Supply"}</label>
                                        <select
                                            value={gasType}
                                            onChange={(e) => setGasType(e.target.value as GasType)}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-secondary/40 dark:bg-surface border border-border text-xs font-bold text-foreground outline-hidden"
                                        >
                                            <option value="LINE_GAS">{isBn ? "তিতাস / লাইনের গ্যাস" : "Pipeline Gas"}</option>
                                            <option value="CYLINDER">{isBn ? "সিলিন্ডার গ্যাস" : "Cylinder Gas"}</option>
                                            <option value="NONE">{isBn ? "গ্যাস নেই" : "None"}</option>
                                        </select>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{isBn ? "বিদ্যুৎ মিটার" : "Electricity"}</label>
                                        <select
                                            value={electricityType}
                                            onChange={(e) => setElectricityType(e.target.value as ElectricityType)}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-secondary/40 dark:bg-surface border border-border text-xs font-bold text-foreground outline-hidden"
                                        >
                                            <option value="PREPAID">{isBn ? "প্রিপেইড মিটার" : "Prepaid"}</option>
                                            <option value="POSTPAID">{isBn ? "পোস্টপেইড মিটার" : "Postpaid"}</option>
                                            <option value="INCLUDED">{isBn ? "ভাড়ার সাথে যুক্ত" : "Included in Rent"}</option>
                                        </select>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{isBn ? "পার্কিং" : "Parking"}</label>
                                        <select
                                            value={parkingType}
                                            onChange={(e) => setParkingType(e.target.value as ParkingType)}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-secondary/40 dark:bg-surface border border-border text-xs font-bold text-foreground outline-hidden"
                                        >
                                            <option value="NONE">{isBn ? "পার্কিং নেই" : "None"}</option>
                                            <option value="BIKE">{isBn ? "শুধু বাইক" : "Bike Only"}</option>
                                            <option value="CAR">{isBn ? "শুধু গাড়ি" : "Car Only"}</option>
                                            <option value="BOTH">{isBn ? "গাড়ি ও বাইক উভয়" : "Car & Bike"}</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Bill Inclusions */}
                                <div className="flex flex-wrap gap-2">
                                    {[
                                        { label: isBn ? "পানির বিল ভাড়ার সাথে যুক্ত" : "Water Bill Included", val: waterBillIncluded, set: setWaterBillIncluded },
                                        { label: isBn ? "গ্যাস বিল যুক্ত" : "Gas Bill Included", val: gasBillIncluded, set: setGasBillIncluded },
                                        { label: isBn ? "ওয়াইফাই বিল যুক্ত" : "Internet Included", val: internetIncluded, set: setInternetIncluded },
                                    ].map((b, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => b.set(!b.val)}
                                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                                                b.val ? "bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300" : "bg-surface border-border text-muted-foreground"
                                            }`}
                                        >
                                            <Check className={`size-3.5 ${b.val ? "opacity-100" : "opacity-30"}`} />
                                            <span>{b.label}</span>
                                        </button>
                                    ))}
                                </div>

                                {/* Building & Lifestyle Booleans */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                        {isBn ? "ভবনের প্রধান বৈশিষ্ট্য" : "Key Property Features"}
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                        {facilityToggles.map((item) => (
                                            <button
                                                key={item.key}
                                                type="button"
                                                onClick={() => item.setter(!item.checked)}
                                                className={`p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-bold transition-all cursor-pointer ${
                                                    item.checked
                                                        ? "bg-accent/15 border-accent text-accent shadow-xs"
                                                        : "bg-surface-secondary/30 dark:bg-surface/40 border-border text-foreground hover:bg-surface-secondary"
                                                }`}
                                            >
                                                <span className="truncate">{item.label}</span>
                                                <div
                                                    className={`size-4 rounded-md flex items-center justify-center border shrink-0 ${
                                                        item.checked ? "bg-accent border-accent text-white" : "border-border bg-surface"
                                                    }`}
                                                >
                                                    {item.checked && <Check className="size-3 stroke3" />}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Extra Amenity Tags */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                        {isBn ? "অতিরিক্ত সুবিধাসমূহ" : "Additional Amenities"}
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {amenityOptions.map((am) => {
                                            const active = selectedAmenities.includes(am.id);
                                            return (
                                                <button
                                                    key={am.id}
                                                    type="button"
                                                    onClick={() => toggleAmenity(am.id)}
                                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                                        active ? "bg-primary text-primary-foreground border-primary" : "bg-surface-secondary/40 dark:bg-surface border-border text-foreground"
                                                    }`}
                                                >
                                                    {am.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Rules & Nearby Places */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <TagChipInput
                                        label={isBn ? "বাড়ির নিয়মাবলী" : "House Rules"}
                                        hint={isBn ? "লিখে কমা (,) চাপুন" : "Type & press comma (,)"}
                                        placeholder={isBn ? "যেমন: গেট বন্ধ রাত ১১টা," : "e.g. Gate closes at 11 PM,"}
                                        tags={rules}
                                        inputValue={rulesInput}
                                        onInputChange={setRulesInput}
                                        onTagsChange={setRules}
                                    />
                                    <TagChipInput
                                        label={isBn ? "আশেপাশের পরিচিত স্থান" : "Nearby Places"}
                                        hint={isBn ? "লিখে কমা (,) চাপুন" : "Type & press comma (,)"}
                                        placeholder={isBn ? "যেমন: এনএসইউ ক্যাম্পাস," : "e.g. NSU Campus,"}
                                        tags={nearbyPlaces}
                                        inputValue={nearbyInput}
                                        onInputChange={setNearbyInput}
                                        onTagsChange={setNearbyPlaces}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Step 4: Real File Upload & Video */}
                        {currentStep === 4 && (
                            <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-card border border-border shadow-xs space-y-6 animate-fadeIn">
                                <div className="pb-4 border-b border-border">
                                    <h2 className="text-xl sm:text-2xl font-black text-foreground">
                                        {isBn ? "ধাপ ৪: প্রপার্টির বাস্তব ছবি ও ভিডিও" : "Step 4: Real Photos & Video"}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                                        {isBn
                                            ? "আপনার ডিভাইস থেকে সরাসরি প্রপার্টির ছবি আপলোড করুন (সর্বোচ্চ ১৫টি)।"
                                            : "Upload photos directly from your device (up to 15 photos)."}
                                    </p>
                                </div>

                                {/* Drag-and-drop File Dropzone */}
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setIsDragging(false);
                                        handleFilesAdded(e.dataTransfer.files);
                                    }}
                                    className={`p-6 rounded-3xl border-2 border-dashed text-center space-y-3 transition-colors ${
                                        isDragging
                                            ? "border-accent bg-accent/10"
                                            : "border-border hover:border-accent/60 bg-surface-secondary/20 dark:bg-surface/30"
                                    }`}
                                >
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp,image/gif"
                                        multiple
                                        onChange={(e) => handleFilesAdded(e.target.files)}
                                        className="hidden"
                                    />

                                    <div className="size-12 rounded-2xl bg-accent/15 text-accent flex items-center justify-center mx-auto shadow-xs">
                                        <ImagePlus className="size-6" />
                                    </div>
                                    <div className="space-y-1">
                                        <h4 className="text-sm font-black text-foreground">
                                            {isBn ? "কম্পিউটার বা মোবাইল থেকে ছবি নির্বাচন করুন" : "Choose or Drag Photos Here"}
                                        </h4>
                                        <p className="text-xs text-muted-foreground">
                                            {isBn ? "JPG, PNG, WebP সমর্থিত — স্বয়ংক্রিয়ভাবে WebP তে অপ্টিমাইজ হবে" : "Supports JPG, PNG, WebP — auto-optimized on upload"}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                                    >
                                        <UploadCloud className="size-4" />
                                        <span>{isBn ? "ফাইল ব্রাউজ করুন" : "Browse Files"}</span>
                                    </button>
                                </div>

                                {/* Photo Gallery Grid with Cover Selector */}
                                {gallery.length > 0 && (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                                {isBn ? "সংযুক্ত ছবি" : "Selected Photos"} ({isBn ? toBengaliDigits(gallery.length) : gallery.length} / {isBn ? "১৫" : "15"})
                                            </label>
                                            <span className="text-[11px] text-muted-foreground">
                                                {isBn ? "কভার সেট করতে তারকায় ক্লিক করুন" : "Click star to set cover image"}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                            {gallery.map((item, i) => {
                                                const isCover = coverIndex === i;
                                                return (
                                                    <div
                                                        key={item.id}
                                                        className={`group relative aspect-4/3 rounded-2xl overflow-hidden border shadow-xs bg-surface ${
                                                            isCover ? "border-accent ring-2 ring-accent/40" : "border-border"
                                                        }`}
                                                    >
                                                        <Image
                                                            src={item.previewUrl}
                                                            alt={`Listing photo ${i + 1}`}
                                                            fill
                                                            unoptimized
                                                            className="object-cover"
                                                            sizes="(max-width: 768px) 50vw, 250px"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setCoverIndex(i)}
                                                            className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md cursor-pointer transition-colors ${
                                                                isCover
                                                                    ? "bg-accent text-white"
                                                                    : "bg-black/60 text-white hover:bg-accent"
                                                            }`}
                                                        >
                                                            <Star className="size-3" />
                                                            <span>{isCover ? (isBn ? "কভার" : "Cover") : isBn ? "কভার করুন" : "Make Cover"}</span>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveImage(i)}
                                                            className="absolute top-2 right-2 size-7 rounded-lg bg-black/60 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                                                            title={isBn ? "ছবি মুছে ফেলুন" : "Remove photo"}
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Optional Video URL */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                        {isBn ? "ভিডিও ট্যুর লিংক (ঐচ্ছিক)" : "Video Tour URL (Optional)"}
                                    </label>
                                    <div className="relative">
                                        <Video className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                        <input
                                            type="url"
                                            value={videoUrl}
                                            onChange={(e) => setVideoUrl(e.target.value)}
                                            placeholder="https://www.youtube.com/watch?v=..."
                                            className="w-full pl-10 pr-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-medium text-foreground"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 5: Pricing, Lease Terms, Contact & Description */}
                        {currentStep === 5 && (
                            <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-card border border-border shadow-xs space-y-5 animate-fadeIn">
                                <div className="pb-4 border-b border-border">
                                    <h2 className="text-xl sm:text-2xl font-black text-foreground">
                                        {isBn ? "ধাপ ৫: মাসিক ভাড়া, বিবরণ ও যোগাযোগ" : "Step 5: Rent, Details & Contact"}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                                        {isBn ? "স্পষ্ট ভাড়া ও বিস্তারিত বিবরণ দিলে সঠিক ভাড়াটিয়া দ্রুত পাবেন।" : "Provide transparent pricing and a clear description."}
                                    </p>
                                </div>

                                {/* Financials Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "মাসিক ভাড়া (টাকা) *" : "Monthly Rent (BDT) *"}
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-black text-muted-foreground">৳</span>
                                            <input
                                                type="number"
                                                min={0}
                                                value={price}
                                                onChange={(e) => setPrice(e.target.value)}
                                                placeholder="25000"
                                                className="w-full pl-8 pr-3 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-black text-foreground"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "সার্ভিস চার্জ (টাকা)" : "Service Charge"}
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-black text-muted-foreground">৳</span>
                                            <input
                                                type="number"
                                                min={0}
                                                value={serviceCharge}
                                                onChange={(e) => setServiceCharge(e.target.value)}
                                                placeholder="3500"
                                                className="w-full pl-8 pr-3 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "জামানত (BDT)" : "Security Deposit"}
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-black text-muted-foreground">৳</span>
                                            <input
                                                type="number"
                                                min={0}
                                                value={securityDeposit}
                                                onChange={(e) => setSecurityDeposit(e.target.value)}
                                                placeholder="50000"
                                                className="w-full pl-8 pr-3 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Advance Months, Min Lease, Viewing Time & Negotiable */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "অগ্রিম মাস" : "Advance Months"}
                                        </label>
                                        <select
                                            value={advanceMonths}
                                            onChange={(e) => setAdvanceMonths(e.target.value)}
                                            className="w-full px-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border text-sm font-bold text-foreground outline-hidden"
                                        >
                                            <option value="0">{isBn ? "কোনো অগ্রিম নয়" : "0 Months"}</option>
                                            <option value="1">{isBn ? "১ মাসের অগ্রিম" : "1 Month"}</option>
                                            <option value="2">{isBn ? "২ মাসের অগ্রিম" : "2 Months"}</option>
                                            <option value="3">{isBn ? "৩ মাসের অগ্রিম" : "3 Months"}</option>
                                        </select>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "সর্বনিম্ন চুক্তি (মাস)" : "Min Lease (Months)"}
                                        </label>
                                        <input
                                            type="number"
                                            min={1}
                                            value={minimumLeaseMonths}
                                            onChange={(e) => setMinimumLeaseMonths(e.target.value)}
                                            placeholder="1"
                                            className="w-full px-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border text-sm font-bold text-foreground outline-hidden"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "বাসা দেখার সময়" : "Viewing Hours"}
                                        </label>
                                        <input
                                            type="text"
                                            value={preferredViewingTime}
                                            onChange={(e) => setPreferredViewingTime(e.target.value)}
                                            maxLength={120}
                                            placeholder={isBn ? "বিকাল ৪টা - সন্ধ্যা ৭টা" : "4 PM - 7 PM"}
                                            className="w-full px-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border text-sm font-bold text-foreground outline-hidden"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border">
                                    <div>
                                        <div className="text-xs font-black text-foreground">{isBn ? "ভাড়া আলোচনা সাপেক্ষ" : "Rent is Negotiable"}</div>
                                        <div className="text-[11px] text-muted-foreground">
                                            {isBn ? "আগ্রহী ভাড়াটিয়াদের সাথে কথা বলে ভাড়া নির্ধারণ করা যাবে" : "Indicate that monthly rent can be discussed"}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsNegotiable(!isNegotiable)}
                                        className={`size-6 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                                            isNegotiable ? "bg-accent text-white" : "bg-background border border-border text-transparent"
                                        }`}
                                    >
                                        <Check className="size-4 stroke3" />
                                    </button>
                                </div>

                                {/* Contact Numbers & Email */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "মোবাইল নম্বর *" : "Contact Phone *"}
                                        </label>
                                        <div className="relative">
                                            <PhoneCall className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                            <input
                                                type="tel"
                                                value={contactPhone}
                                                onChange={(e) => setContactPhone(e.target.value)}
                                                placeholder="01711000000"
                                                className="w-full pl-10 pr-3 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "হোয়াটসঅ্যাপ নম্বর" : "WhatsApp Number"}
                                        </label>
                                        <input
                                            type="tel"
                                            value={contactWhatsApp}
                                            onChange={(e) => setContactWhatsApp(e.target.value)}
                                            placeholder="01711000000"
                                            disabled={!allowWhatsApp}
                                            className="w-full px-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground disabled:opacity-50"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "যোগাযোগের ইমেইল" : "Contact Email"}
                                        </label>
                                        <div className="relative">
                                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                            <input
                                                type="email"
                                                value={contactEmail}
                                                onChange={(e) => setContactEmail(e.target.value)}
                                                placeholder="owner@example.com"
                                                className="w-full pl-10 pr-3 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* WhatsApp Toggle */}
                                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border">
                                    <div>
                                        <div className="text-xs font-black text-foreground">
                                            {isBn ? "হোয়াটসঅ্যাপে অনুসন্ধানের সুবিধা" : "Allow Inquiries via WhatsApp"}
                                        </div>
                                        <div className="text-[11px] text-muted-foreground">
                                            {isBn
                                                ? "আগ্রহী ভাড়াটিয়ারা সরাসরি আপনার সাথে হোয়াটসঅ্যাপে চ্যাট করতে পারবেন"
                                                : "Prospective tenants can message you directly on WhatsApp"}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setAllowWhatsApp(!allowWhatsApp)}
                                        className={`size-6 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                                            allowWhatsApp ? "bg-accent text-white" : "bg-background border border-border text-transparent"
                                        }`}
                                    >
                                        <Check className="size-4 stroke3" />
                                    </button>
                                </div>

                                {/* Description (Required by backend min 10 chars) */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "বিস্তারিত বিবরণ *" : "Full Property Description *"}
                                        </label>
                                        <span className="text-[11px] text-muted-foreground font-semibold">
                                            {isBn ? "কমপক্ষে ১০ অক্ষর" : "Min 10 chars"}
                                        </span>
                                    </div>
                                    <textarea
                                        rows={4}
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder={
                                            isBn
                                                ? "বাসার অবস্থান, রুমের মাপ, আলো-বাতাস, পরিবেশ এবং অন্যান্য সুবিধা বিস্তারিত লিখুন..."
                                                : "Describe the flat, sunlight, neighborhood safety, proximity to main road/transport, and terms..."
                                        }
                                        className="w-full px-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-medium text-foreground resize-none"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Navigation Actions Bar */}
                        <div className="flex items-center justify-between gap-2 sm:gap-3 pt-4 border-t border-border/60">
                            {currentStep > 1 ? (
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    disabled={isSubmitting}
                                    className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-2xl border border-border bg-white dark:bg-card hover:bg-surface-secondary text-foreground text-xs sm:text-sm font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
                                >
                                    <ArrowLeft className="size-4" />
                                    <span>{isBn ? "পেছনে" : "Back"}</span>
                                </button>
                            ) : (
                                <div />
                            )}

                            <button
                                type="button"
                                onClick={handleNext}
                                disabled={isSubmitting}
                                className="inline-flex items-center gap-1.5 sm:gap-2 px-5 sm:px-8 py-3 sm:py-3.5 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs sm:text-sm font-black shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer ml-auto disabled:opacity-70 disabled:cursor-wait"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="size-4 animate-spin" />
                                        <span>{isBn ? "প্রকাশ হচ্ছে..." : "Publishing..."}</span>
                                    </>
                                ) : (
                                    <>
                                        <span>
                                            {currentStep === 5
                                                ? isBn
                                                    ? "বিজ্ঞাপন প্রকাশ করুন"
                                                    : "Publish Listing"
                                                : isBn
                                                  ? "পরবর্তী ধাপ"
                                                  : "Continue"}
                                        </span>
                                        <ArrowRight className="size-4" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Right Sticky Live Card Preview Column */}
                    <div className="lg:col-span-5 xl:col-span-4">
                        <PublishLiveCard data={livePreviewData} completenessScore={calculateScore()} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RentStepWizard;
