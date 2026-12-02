"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    Banknote,
    Bed,
    Check,
    Coffee,
    Hotel,
    Mail,
    MapPin,
    Palmtree,
    PhoneCall,
    Trash2,
    UploadCloud,
    Users,
} from "@/components/Icons";
import { AlertCircle, Clock, ImagePlus, Loader2, Lock, Star, Video } from "lucide-react";
import { PublishStepper, StepItem } from "./PublishStepper";
import { PublishLiveCard, LivePreviewData } from "./PublishLiveCard";
import { PublishSuccess } from "./PublishSuccess";
import { TagChipInput } from "./TagChipInput";
import { HighlightsBuilder } from "./HighlightsBuilder";
import {
    createDefaultOperatingSchedule,
    format24hTo12h,
    STAY_TIME_OPTIONS,
    WeeklyScheduleBuilder,
} from "./WeeklyScheduleBuilder";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { currentToken, currentUser, setRedirectPath } from "@/redux/features/auth/authSlice";
import {
    buildStayFormData,
    RoomType,
    StayCancellationPolicy,
    StayPriceUnit,
    StayType,
    TCreateStayPayload,
    TStay,
    TStayHighlight,
    TStayWeeklySchedule,
    useCreateStayMutation,
} from "@/redux/features/stay/stayApi";

interface GalleryMediaItem {
    id: string;
    previewUrl: string;
    file?: File;
    remoteUrl?: string;
}

const DESTINATIONS = [
    { value: "Cox's Bazar", labelEn: "Cox's Bazar", labelBn: "কক্সবাজার", state: "Chattogram" },
    { value: "Sylhet", labelEn: "Sylhet & Sreemangal", labelBn: "সিলেট ও শ্রীমঙ্গল", state: "Sylhet" },
    { value: "Rangamati", labelEn: "Sajek Valley / Rangamati", labelBn: "সাজেক ভ্যালি / রাঙামাটি", state: "Chattogram" },
    { value: "Bandarban", labelEn: "Bandarban", labelBn: "বান্দরবান", state: "Chattogram" },
    { value: "Kuakata", labelEn: "Kuakata", labelBn: "কুয়াকাটা", state: "Barishal" },
    { value: "Dhaka", labelEn: "Dhaka City", labelBn: "ঢাকা শহর", state: "Dhaka" },
    { value: "Chattogram", labelEn: "Chattogram", labelBn: "চট্টগ্রাম", state: "Chattogram" },
    { value: "Gazipur", labelEn: "Gazipur Resorts", labelBn: "গাজীপুর রিসোর্ট", state: "Dhaka" },
    { value: "Saint Martin", labelEn: "Saint Martin's Island", labelBn: "সেন্ট মার্টিন দ্বীপ", state: "Chattogram" },
];

export const BookStepWizard = () => {
    const { isBn, locale } = useLocale();
    const dispatch = useAppDispatch();
    const user = useAppSelector(currentUser);
    const token = useAppSelector(currentToken);
    const isAuthenticated = Boolean(user && token);

    const [createStay, { isLoading: isSubmitting }] = useCreateStayMutation();

    const [currentStep, setCurrentStep] = useState(1);
    const [stepError, setStepError] = useState("");
    const [createdStay, setCreatedStay] = useState<TStay | null>(null);

    // Step 1: Stay Classification & Title
    const [stayType, setStayType] = useState<StayType>("RESORT");
    const [roomType, setRoomType] = useState<RoomType>("DELUXE");
    const [title, setTitle] = useState("");

    // Step 2: Location & Destination
    const [city, setCity] = useState("Cox's Bazar");
    const [stateName, setStateName] = useState("Chattogram");
    const [area, setArea] = useState("");
    const [zipCode, setZipCode] = useState("");
    const [address, setAddress] = useState("");

    // Step 3: Capacity, Schedule, Rules & Amenities
    const [maxGuests, setMaxGuests] = useState(1);
    const [bedCount, setBedCount] = useState(1);
    const [checkInTime, setCheckInTime] = useState("14:00");
    const [checkOutTime, setCheckOutTime] = useState("11:00");
    const [freeBreakfast, setFreeBreakfast] = useState(true);
    const [receptionAvailable24Hours, setReceptionAvailable24Hours] = useState(true);
    const [childrenAllowed, setChildrenAllowed] = useState(true);
    const [petsAllowed, setPetsAllowed] = useState(false);
    const [cancellationPolicy, setCancellationPolicy] =
        useState<StayCancellationPolicy>("FLEXIBLE");
    const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
    const [highlights, setHighlights] = useState<TStayHighlight[]>([]);
    const [highlightTitleDraft, setHighlightTitleDraft] = useState("");
    const [highlightDescDraft, setHighlightDescDraft] = useState("");
    const [operatingSchedule, setOperatingSchedule] = useState<TStayWeeklySchedule[]>(() =>
        createDefaultOperatingSchedule()
    );
    const [rules, setRules] = useState<string[]>([]);
    const [rulesInput, setRulesInput] = useState("");
    const [nearbyPlaces, setNearbyPlaces] = useState<string[]>([]);
    const [nearbyInput, setNearbyInput] = useState("");

    // Step 4: Device Photos & Video
    const [gallery, setGallery] = useState<GalleryMediaItem[]>([]);
    const [coverIndex, setCoverIndex] = useState(0);
    const [videoUrl, setVideoUrl] = useState("");
    const [virtualTourUrl, setVirtualTourUrl] = useState("");
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const galleryRef = useRef<GalleryMediaItem[]>([]);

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

    // Step 5: Rates, Booking Controls & Contact
    const [price, setPrice] = useState("");
    const [priceUnit, setPriceUnit] = useState<StayPriceUnit>("PER_NIGHT");
    const [extraGuestPrice, setExtraGuestPrice] = useState("");
    const [securityDeposit, setSecurityDeposit] = useState("");
    const [isNegotiable, setIsNegotiable] = useState(false);
    const [bookingEnabled, setBookingEnabled] = useState(true);
    const [allowSameDayBooking, setAllowSameDayBooking] = useState(true);
    const [requiresApproval, setRequiresApproval] = useState(false);
    const [contactPhone, setContactPhone] = useState(() => user?.phone || "");
    const [contactEmail, setContactEmail] = useState(() => user?.email || "");
    const [description, setDescription] = useState("");

    const bookSteps: StepItem[] = [
        { id: 1, title: isBn ? "থাকার ধরন" : "Stay Type", icon: Hotel },
        { id: 2, title: isBn ? "অবস্থান" : "Location", icon: MapPin },
        { id: 3, title: isBn ? "কক্ষ ও সুবিধা" : "Rooms & Policies", icon: Users },
        { id: 4, title: isBn ? "ছবি গ্যালারি" : "Photos & Video", icon: UploadCloud },
        { id: 5, title: isBn ? "ভাড়া ও প্রকাশ" : "Rates & Publish", icon: Banknote },
    ];

    const stayCategories: {
        id: StayType;
        label: string;
        badge: string;
        icon: React.ComponentType<{ className?: string }>;
    }[] = [
        {
            id: "RESORT",
            label: isBn ? "রিসোর্ট ও স্পা" : "Resort & Spa",
            badge: isBn ? "অবকাশ যাপন" : "Vacation",
            icon: Palmtree,
        },
        {
            id: "HOTEL",
            label: isBn ? "হোটেল" : "Hotel",
            badge: isBn ? "শহর / এক্সিকিউটিভ" : "City / Executive",
            icon: Hotel,
        },
        {
            id: "HOLIDAY_HOME",
            label: isBn ? "হলিডে হোম / ভিলা" : "Holiday Home / Villa",
            badge: isBn ? "একান্ত নিজস্ব" : "Private Villa",
            icon: Hotel,
        },
        {
            id: "GUEST_HOUSE",
            label: isBn ? "গেস্ট হাউস / কটেজ" : "Guest House / Cottage",
            badge: isBn ? "প্রকৃতির সান্নিধ্য" : "Eco & Cozy",
            icon: Coffee,
        },
        {
            id: "SERVICED_APARTMENT",
            label: isBn ? "সার্ভিসড অ্যাপার্টমেন্ট" : "Serviced Apartment",
            badge: isBn ? "স্বল্প/দীর্ঘ থাকা" : "Extended Stay",
            icon: Bed,
        },
    ];

    const roomTypes: { id: RoomType; label: string }[] = [
        { id: "SINGLE", label: isBn ? "সিঙ্গেল রুম" : "Single Room" },
        { id: "DOUBLE", label: isBn ? "ডাবল রুম" : "Double Room" },
        { id: "DELUXE", label: isBn ? "ডিলাক্স" : "Deluxe Room" },
        { id: "SUITE", label: isBn ? "স্যুট" : "Executive Suite" },
        { id: "VILLA", label: isBn ? "সম্পূর্ণ ভিলা" : "Full Villa" },
    ];

    const destinationOptions: CustomSelectOption[] = useMemo(
        () =>
            DESTINATIONS.map((d) => ({
                value: d.value,
                label: isBn ? d.labelBn : d.labelEn,
                description: d.state,
            })),
        [isBn]
    );

    const cancellationOptions: CustomSelectOption[] = useMemo(
        () => [
            {
                value: "FLEXIBLE",
                label: isBn ? "নমনীয় (Flexible)" : "Flexible (Free early cancellation)",
            },
            {
                value: "MODERATE",
                label: isBn ? "মধ্যম (Moderate)" : "Moderate (Partial notice)",
            },
            {
                value: "STRICT",
                label: isBn ? "কঠোর (Strict)" : "Strict (Non-refundable late)",
            },
        ],
        [isBn]
    );

    const priceUnitOptions: CustomSelectOption[] = useMemo(
        () => [
            { value: "PER_NIGHT", label: isBn ? "প্রতি রাত (/ Night)" : "Per Night (/ night)" },
            { value: "PER_DAY", label: isBn ? "প্রতি দিন (/ Day)" : "Per Day (/ day)" },
            { value: "PER_MONTH", label: isBn ? "প্রতি মাস (/ Month)" : "Per Month (/ month)" },
        ],
        [isBn]
    );

    const stayToggles = [
        {
            key: "freeBreakfast",
            label: isBn ? "ফ্রি সকালের নাস্তা" : "Complimentary Breakfast",
            checked: freeBreakfast,
            setter: setFreeBreakfast,
        },
        {
            key: "receptionAvailable24Hours",
            label: isBn ? "২৪ ঘণ্টা ফ্রন্ট ডেস্ক" : "24/7 Reception Desk",
            checked: receptionAvailable24Hours,
            setter: setReceptionAvailable24Hours,
        },
        {
            key: "childrenAllowed",
            label: isBn ? "শিশু অতিথি অনুমোদিত" : "Children Welcome",
            checked: childrenAllowed,
            setter: setChildrenAllowed,
        },
        {
            key: "petsAllowed",
            label: isBn ? "পোষা প্রাণী অনুমোদিত" : "Pets Allowed",
            checked: petsAllowed,
            setter: setPetsAllowed,
        },
    ];

    const resortAmenities = [
        { id: "Infinity Swimming Pool", label: isBn ? "সুইমিং পুল" : "Swimming Pool" },
        { id: "High Speed Free WiFi", label: isBn ? "উচ্চগতির ফ্রি ওয়াইফাই" : "High Speed Free WiFi" },
        { id: "Air Conditioned Rooms", label: isBn ? "শীতাতপ নিয়ন্ত্রিত (এসি)" : "Air Conditioned Rooms" },
        { id: "Free Parking", label: isBn ? "ফ্রি পার্কিং" : "Free Valet / Parking" },
        { id: "24/7 Room Service", label: isBn ? "২৪/৭ রুম সার্ভিস" : "24/7 Room Service" },
        { id: "Private Balcony / View", label: isBn ? "বারান্দা / মনোরম ভিউ" : "Balcony / Scenic View" },
        { id: "Kids Play Zone", label: isBn ? "শিশুদের খেলার জায়গা" : "Kids Play Zone" },
        { id: "BBQ & Campfire", label: isBn ? "বারবিকিউ ও ক্যাম্পফায়ার" : "BBQ & Campfire" },
        { id: "Airport Shuttle", label: isBn ? "এয়ারপোর্ট শাটল" : "Airport Shuttle" },
        { id: "Restaurant & Dining", label: isBn ? "রেস্তোরাঁ ও ডাইনিং" : "In-House Restaurant" },
    ];

    const toggleAmenity = (id: string) => {
        setSelectedAmenities((prev) =>
            prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
        );
    };

    const handleDestinationChange = (nextCity: string) => {
        setCity(nextCity);
        const match = DESTINATIONS.find((d) => d.value === nextCity);
        if (match) setStateName(match.state);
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

    const calculateScore = () => {
        let score = 20;
        if (title.trim().length >= 5) score += 20;
        if (address.trim().length >= 2 && area.trim().length >= 2 && city.trim().length >= 2)
            score += 20;
        if (gallery.length >= 1) score += 20;
        if (
            Number(price) > 0 &&
            contactPhone.trim().length >= 11 &&
            description.trim().length >= 10
        )
            score += 20;
        return score;
    };

    const selectedCategoryObj = stayCategories.find((c) => c.id === stayType);
    const categoryLabel = selectedCategoryObj ? selectedCategoryObj.label : stayType;
    const activeCover = gallery[coverIndex] || gallery[0];

    const unitShortLabel =
        priceUnit === "PER_DAY"
            ? isBn
                ? "/ দিন"
                : "/ day"
            : priceUnit === "PER_MONTH"
              ? isBn
                  ? "/ মাস"
                  : "/ month"
              : isBn
                ? "/ রাত"
                : "/ night";

    const livePreviewData: LivePreviewData = {
        pillar: "book",
        title: title || (isBn ? "রিসোর্ট ও হোটেলের নাম" : "Resort & Stay Property Name"),
        category: categoryLabel,
        division: city,
        area,
        price: price ? Number(price) : 0,
        priceUnit: unitShortLabel,
        coverImage: activeCover?.previewUrl || "",
        specs: [
            { label: isBn ? "অতিথি" : "Guests", value: maxGuests },
            { label: isBn ? "বেড" : "Beds", value: bedCount },
            { label: isBn ? "চেক-ইন" : "Check-in", value: format24hTo12h(checkInTime) },
        ],
        amenitiesCount: selectedAmenities.length,
    };

    const validateStep = (step: number): string | null => {
        if (step === 1 && title.trim().length < 5) {
            return isBn
                ? "শিরোনাম কমপক্ষে ৫ অক্ষরের হতে হবে।"
                : "Stay headline must be at least 5 characters.";
        }
        if (step === 2) {
            if (city.trim().length < 2) {
                return isBn ? "শহর / গন্তব্য নির্বাচন করুন।" : "Please select a city / destination.";
            }
            if (area.trim().length < 2) {
                return isBn ? "এলাকা / মহল্লার নাম লিখুন।" : "Please enter neighborhood or area.";
            }
            if (address.trim().length < 2) {
                return isBn ? "সঠিক ঠিকানা লিখুন।" : "Please enter street address.";
            }
        }
        if (step === 5) {
            if (price === "" || Number(price) < 0 || Number.isNaN(Number(price))) {
                return isBn ? "সঠিক ভাড়ার পরিমাণ লিখুন।" : "Please enter a valid rate amount.";
            }
            if (contactPhone.trim().length < 11) {
                return isBn
                    ? "কমপক্ষে ১১ ডিজিটের মোবাইল নম্বর দিন।"
                    : "Contact phone must be at least 11 digits.";
            }
            if (description.trim().length < 10) {
                return isBn
                    ? "বিবরণ কমপক্ষে ১০ অক্ষরের হতে হবে।"
                    : "Description must be at least 10 characters.";
            }
        }
        return null;
    };

    const handlePublish = async () => {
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
                    ? "পোস্ট করার আগে অনুগ্রহ করে আপনার অ্যাকাউন্টে লগইন করুন।"
                    : "Please log in to your account before publishing a stay."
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

        const normalizedHighlights: TStayHighlight[] = highlights
            .map((h) => ({ title: h.title.trim(), description: h.description.trim() }))
            .filter((h) => h.title.length > 0 && h.description.length > 0);
        if (highlightTitleDraft.trim() && highlightDescDraft.trim()) {
            normalizedHighlights.push({
                title: highlightTitleDraft.trim(),
                description: highlightDescDraft.trim(),
            });
        }

        const sanitizedSchedule: TStayWeeklySchedule[] = operatingSchedule.map((entry) => ({
            day: entry.day,
            isOpen: entry.isOpen,
            timeSlots: entry.isOpen
                ? entry.timeSlots
                      .filter((slot) => slot.startTime && slot.endTime)
                      .map((slot) => ({
                          startTime: slot.startTime.trim(),
                          endTime: slot.endTime.trim(),
                      }))
                : [],
        }));

        const payload: TCreateStayPayload = {
            stayType,
            roomType,
            title: title.trim(),
            description: description.trim(),
            images: remoteUrls,
            featuredImage: activeCover?.remoteUrl || remoteUrls[0] || undefined,
            videoUrl: videoUrl.trim() || undefined,
            virtualTourUrl: virtualTourUrl.trim() || undefined,

            price: Number(price),
            priceUnit,
            currency: "BDT",
            securityDeposit: securityDeposit ? Number(securityDeposit) : undefined,
            isNegotiable,

            location: {
                address: address.trim(),
                area: area.trim(),
                city: city.trim(),
                state: stateName.trim() || undefined,
                zipCode: zipCode.trim() || undefined,
                country: "Bangladesh",
                geo: {
                    type: "Point",
                    coordinates: [90.4125, 23.8103],
                },
            },

            contactPhone: contactPhone.trim(),
            contactEmail: contactEmail.trim() || undefined,

            amenities: selectedAmenities,
            highlights: normalizedHighlights.length > 0 ? normalizedHighlights : undefined,
            operatingSchedule: sanitizedSchedule,
            rules: mergeTags(rules, rulesInput),
            nearbyPlaces: mergeTags(nearbyPlaces, nearbyInput),

            bookingEnabled,
            bookingRules: {
                requiresApproval,
                allowSameDayBooking,
                cancellationPolicy,
            },

            maxGuests,
            bedCount,
            checkInTime: checkInTime.trim() || "14:00",
            checkOutTime: checkOutTime.trim() || "11:00",
            receptionAvailable24Hours,
            freeBreakfast,
            childrenAllowed,
            petsAllowed,
            extraGuestPrice: extraGuestPrice ? Number(extraGuestPrice) : undefined,
            cancellationPolicy,
        };

        const hasBinaryFiles = gallery.some((item) => Boolean(item.file));
        let requestBody: TCreateStayPayload | FormData = payload;

        if (hasBinaryFiles) {
            const featuredFile = activeCover?.file;
            const galleryFiles = gallery
                .map((item) => item.file)
                .filter((file): file is File => Boolean(file));

            requestBody = buildStayFormData(payload, {
                featuredImage: featuredFile,
                images: galleryFiles,
            });
        }

        try {
            const response = await createStay(requestBody).unwrap();
            setCreatedStay(response.data);
            window.scrollTo({ top: 60, behavior: "smooth" });
        } catch (err: unknown) {
            const apiErr = err as {
                data?: { message?: string; errorSources?: { path?: string; message?: string }[] };
            };
            const firstSource = apiErr?.data?.errorSources?.[0];
            const msg = firstSource?.message
                ? `${firstSource.path ? `${firstSource.path}: ` : ""}${firstSource.message}`
                : apiErr?.data?.message;
            setStepError(
                msg ||
                    (isBn
                        ? "বিজ্ঞাপন জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে তথ্য যাচাই করুন।"
                        : "Failed to publish stay listing. Please review your details and try again.")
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
        setCreatedStay(null);
        setCurrentStep(1);
        setTitle("");
        setAddress("");
        setArea("");
        setMaxGuests(1);
        setBedCount(1);
        setCheckInTime("14:00");
        setCheckOutTime("11:00");
        setHighlights([]);
        setHighlightTitleDraft("");
        setHighlightDescDraft("");
        setOperatingSchedule(createDefaultOperatingSchedule());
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

    if (createdStay) {
        return (
            <div className="container mx-auto px-4 py-8">
                <PublishSuccess
                    title={createdStay.title}
                    summary={`${categoryLabel} — ${createdStay.location.area}, ${createdStay.location.city}. ৳${isBn ? toBengaliDigits(createdStay.price.toLocaleString()) : createdStay.price.toLocaleString()} ${unitShortLabel}.`}
                    price={`৳${isBn ? toBengaliDigits(createdStay.price.toLocaleString()) : createdStay.price.toLocaleString()} ${unitShortLabel}`}
                    referenceId={createdStay.propertyNumber || createdStay._id}
                    pillar={isBn ? "রিসোর্ট ও হোটেল" : "Stay & Resort"}
                    status={createdStay.status}
                    detailHref={
                        createdStay.status === "ACTIVE"
                            ? `/${locale}/book/${createdStay.slug}`
                            : undefined
                    }
                    onReset={handleResetWizard}
                />
            </div>
        );
    }

    return (
        <div className="flex flex-col flex-1">
            <PublishStepper
                steps={bookSteps}
                currentStep={currentStep}
                onSelectStep={(stepId) => {
                    setStepError("");
                    setCurrentStep(stepId);
                }}
                pillarTitle={isBn ? "রিসোর্ট বা হোটেল প্রকাশ করুন" : "Post Resort, Stay or Hotel"}
                pillarBadge={isBn ? "বুক রিসোর্ট ও হোটেল" : "Book Stays & Resorts"}
            />

            <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-6">
                {/* Auth Notice Banner */}
                {!isAuthenticated && (
                    <div className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 text-amber-800 dark:text-amber-300 text-xs sm:text-sm font-bold">
                            <Lock className="size-4 shrink-0" />
                            <span>
                                {isBn
                                    ? "আপনার রিসোর্ট বা হোটেল লিস্টিং জমা দিতে অনুগ্রহ করে লগইন করুন।"
                                    : "Sign in to submit your stay listing for approval."}
                            </span>
                        </div>
                        <Link
                            href={`/${locale}/auth/login`}
                            onClick={() =>
                                dispatch(setRedirectPath(`/${locale}/post-listing/book`))
                            }
                            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-extrabold hover:bg-amber-600 transition-colors shrink-0"
                        >
                            {isBn ? "লগইন করুন" : "Sign In Now"}
                        </Link>
                    </div>
                )}

                {/* Validation / API Error Banner */}
                {stepError && (
                    <div className="mb-5 p-3.5 rounded-2xl bg-destructive/10 border border-destructive/30 text-destructive text-xs sm:text-sm font-bold flex items-center gap-2.5">
                        <AlertCircle className="size-4 shrink-0" />
                        <span>{stepError}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
                    {/* Left Form Column */}
                    <div className="lg:col-span-7 xl:col-span-8 space-y-4">
                        {/* Step 1: Stay Category, Room Type & Headline */}
                        {currentStep === 1 && (
                            <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-card border border-border shadow-xs space-y-6 animate-fadeIn">
                                <div className="pb-4 border-b border-border">
                                    <h2 className="text-xl sm:text-2xl font-black text-foreground">
                                        {isBn
                                            ? "ধাপ ১: থাকার ধরন, রুম এবং শিরোনাম"
                                            : "Step 1: Stay Classification & Headline"}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                                        {isBn
                                            ? "ভ্রমণকারীদের আকৃষ্ট করতে আপনার প্রপার্টি ও রুমের ধরন নির্বাচন করুন।"
                                            : "Choose your stay classification, room tier, and compelling headline."}
                                    </p>
                                </div>

                                {/* Stay Type Cards */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                        {isBn ? "প্রপার্টির ধরন *" : "Stay Type *"}
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {stayCategories.map((cat) => {
                                            const Icon = cat.icon;
                                            const isSelected = stayType === cat.id;
                                            return (
                                                <button
                                                    key={cat.id}
                                                    type="button"
                                                    onClick={() => setStayType(cat.id)}
                                                    className={`p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                                                        isSelected
                                                            ? "bg-teal-500/10 border-accent ring-1 ring-accent/30 shadow-xs"
                                                            : "bg-surface-secondary/40 hover:bg-surface-secondary dark:bg-surface/40 border-border"
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className={`size-9 rounded-xl flex items-center justify-center ${
                                                                isSelected
                                                                    ? "bg-accent text-white"
                                                                    : "bg-surface-secondary text-primary"
                                                            }`}
                                                        >
                                                            <Icon className="size-4" />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-sm font-extrabold text-foreground">
                                                                {cat.label}
                                                            </h4>
                                                            <span className="text-[11px] text-muted-foreground">
                                                                {cat.badge}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    {isSelected && (
                                                        <Check className="size-4 text-accent stroke3" />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Room Type Pills */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                        {isBn ? "রুমের ধরন *" : "Room Type *"}
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {roomTypes.map((rt) => (
                                            <button
                                                key={rt.id}
                                                type="button"
                                                onClick={() => setRoomType(rt.id)}
                                                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                                                    roomType === rt.id
                                                        ? "bg-primary text-primary-foreground border-primary shadow-xs"
                                                        : "bg-surface-secondary/40 dark:bg-surface border-border text-foreground hover:bg-surface-secondary"
                                                }`}
                                            >
                                                {rt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Headline */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "রিসোর্ট বা স্টের শিরোনাম *" : "Resort / Stay Headline *"}
                                        </label>
                                        <span className="text-[11px] text-muted-foreground font-semibold">
                                            {isBn ? toBengaliDigits(title.length) : title.length} /{" "}
                                            {isBn ? "২০০" : "200"}
                                        </span>
                                    </div>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        maxLength={200}
                                        placeholder={
                                            isBn
                                                ? "যেমন: ইনানী বিচে সি-ভিউ ডিলাক্স কটেজ ও পুল"
                                                : "e.g. Oceanfront Deluxe Villa with Infinity Pool in Inani Beach"
                                        }
                                        className="w-full px-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Step 2: Location & Destination */}
                        {currentStep === 2 && (
                            <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-card border border-border shadow-xs space-y-5 animate-fadeIn">
                                <div className="pb-4 border-b border-border">
                                    <h2 className="text-xl sm:text-2xl font-black text-foreground">
                                        {isBn
                                            ? "ধাপ ২: পর্যটন গন্তব্য ও অবস্থান"
                                            : "Step 2: Tourist Destination & Address"}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                                        {isBn
                                            ? "অতিথিরা যাতে সহজে আপনার অবস্থান খুঁজে পান সেজন্য সঠিক গন্তব্য দিন।"
                                            : "Provide exact destination and area details so guests can find you easily."}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                            {isBn ? "প্রধান গন্তব্য / শহর *" : "Destination / City *"}
                                        </label>
                                        <CustomSelect
                                            ariaLabel="Select destination city"
                                            searchable
                                            searchPlaceholder={
                                                isBn ? "শহর খুঁজুন..." : "Search city..."
                                            }
                                            value={city}
                                            onChange={handleDestinationChange}
                                            options={destinationOptions}
                                            buttonClassName="h-11 rounded-2xl text-sm"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                            {isBn ? "বিভাগ / অঞ্চল" : "Division / State"}
                                        </label>
                                        <input
                                            type="text"
                                            value={stateName}
                                            onChange={(e) => setStateName(e.target.value)}
                                            placeholder="e.g. Chattogram"
                                            className="w-full h-11 px-4 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="sm:col-span-2 space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "এলাকা / সৈকত *" : "Area / Point *"}
                                        </label>
                                        <input
                                            type="text"
                                            value={area}
                                            onChange={(e) => setArea(e.target.value)}
                                            placeholder={
                                                isBn
                                                    ? "যেমন: কলাতলী / মেরিন ড্রাইভ"
                                                    : "e.g. Marine Drive / Kolatoli"
                                            }
                                            className="w-full h-11 px-4 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "পোস্ট কোড" : "Zip Code"}
                                        </label>
                                        <input
                                            type="text"
                                            value={zipCode}
                                            onChange={(e) => setZipCode(e.target.value)}
                                            placeholder="4700"
                                            className="w-full h-11 px-4 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                        {isBn ? "সুনির্দিষ্ট ঠিকানা *" : "Exact Street Address *"}
                                    </label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                        <input
                                            type="text"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            placeholder={
                                                isBn
                                                    ? "যেমন: মেরিন ড্রাইভ রোড, ইনানী, কক্সবাজার"
                                                    : "e.g. Marine Drive Road, Inani, Cox's Bazar"
                                            }
                                            className="w-full pl-10 pr-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Capacity, Schedule, Rules & Amenities */}
                        {currentStep === 3 && (
                            <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-card border border-border shadow-xs space-y-6 animate-fadeIn">
                                <div className="pb-4 border-b border-border">
                                    <h2 className="text-xl sm:text-2xl font-black text-foreground">
                                        {isBn
                                            ? "ধাপ ৩: ধারণক্ষমতা, সময়সূচি ও সুবিধাসমূহ"
                                            : "Step 3: Capacity, Timing & Amenities"}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                                        {isBn
                                            ? "অতিথি সংখ্যা, বেড, চেক-ইন সময় ও সুবিধাসমূহ নির্ধারণ করুন।"
                                            : "Set guest capacity, beds, check-in hours, and leisure amenities."}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="p-3.5 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border text-center space-y-2">
                                        <div className="flex items-center justify-center gap-1 text-xs font-bold text-muted-foreground">
                                            <Users className="size-3.5 text-accent" />
                                            <span>{isBn ? "সর্বোচ্চ অতিথি" : "Max Guests"}</span>
                                        </div>
                                        <div className="flex items-center justify-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setMaxGuests(Math.max(1, maxGuests - 1))
                                                }
                                                className="size-8 rounded-lg bg-surface border border-border font-black text-sm cursor-pointer hover:border-accent/60 transition-colors"
                                            >
                                                -
                                            </button>
                                            <span className="text-lg font-black text-foreground w-8">
                                                {isBn ? toBengaliDigits(maxGuests) : maxGuests}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setMaxGuests(maxGuests + 1)}
                                                className="size-8 rounded-lg bg-surface border border-border font-black text-sm cursor-pointer hover:border-accent/60 transition-colors"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    <div className="p-3.5 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border text-center space-y-2">
                                        <div className="flex items-center justify-center gap-1 text-xs font-bold text-muted-foreground">
                                            <Bed className="size-3.5 text-accent" />
                                            <span>{isBn ? "বেড সংখ্যা" : "Beds"}</span>
                                        </div>
                                        <div className="flex items-center justify-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setBedCount(Math.max(1, bedCount - 1))
                                                }
                                                className="size-8 rounded-lg bg-surface border border-border font-black text-sm cursor-pointer hover:border-accent/60 transition-colors"
                                            >
                                                -
                                            </button>
                                            <span className="text-lg font-black text-foreground w-8">
                                                {isBn ? toBengaliDigits(bedCount) : bedCount}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => setBedCount(bedCount + 1)}
                                                className="size-8 rounded-lg bg-surface border border-border font-black text-sm cursor-pointer hover:border-accent/60 transition-colors"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Dedicated Check-In & Check-Out Time Pickers */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="p-3.5 rounded-2xl bg-surface-secondary/30 dark:bg-surface/40 border border-border space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                                <Clock className="size-3.5 text-accent" />
                                                <span>{isBn ? "চেক-ইন সময়" : "Check-In Time"}</span>
                                            </label>
                                            <span className="text-[11px] font-semibold text-accent">
                                                {isBn ? "শুরুর সময়" : `After ${format24hTo12h(checkInTime)}`}
                                            </span>
                                        </div>
                                        <CustomSelect
                                            searchable
                                            ariaLabel="Select check-in time"
                                            value={checkInTime}
                                            onChange={setCheckInTime}
                                            options={STAY_TIME_OPTIONS}
                                        />
                                    </div>

                                    <div className="p-3.5 rounded-2xl bg-surface-secondary/30 dark:bg-surface/40 border border-border space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                                <Clock className="size-3.5 text-accent" />
                                                <span>{isBn ? "চেক-আউট সময়" : "Check-Out Time"}</span>
                                            </label>
                                            <span className="text-[11px] font-semibold text-accent">
                                                {isBn ? "ছাড়ার সময়" : `Before ${format24hTo12h(checkOutTime)}`}
                                            </span>
                                        </div>
                                        <CustomSelect
                                            searchable
                                            ariaLabel="Select check-out time"
                                            value={checkOutTime}
                                            onChange={setCheckOutTime}
                                            options={STAY_TIME_OPTIONS}
                                        />
                                    </div>
                                </div>

                                {/* Cancellation Policy + Stay Toggles */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                            {isBn ? "বাতিলকরণ নীতিমালা" : "Cancellation Policy"}
                                        </label>
                                        <CustomSelect
                                            ariaLabel="Select cancellation policy"
                                            value={cancellationPolicy}
                                            onChange={(val) =>
                                                setCancellationPolicy(val as StayCancellationPolicy)
                                            }
                                            options={cancellationOptions}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        {stayToggles.map((item) => (
                                            <button
                                                key={item.key}
                                                type="button"
                                                onClick={() => item.setter(!item.checked)}
                                                className={`p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-[11px] font-bold transition-all cursor-pointer ${
                                                    item.checked
                                                        ? "bg-accent/15 border-accent text-accent"
                                                        : "bg-surface-secondary/30 dark:bg-surface/40 border-border text-foreground"
                                                }`}
                                            >
                                                <span className="truncate">{item.label}</span>
                                                <Check
                                                    className={`size-3.5 shrink-0 ${
                                                        item.checked ? "opacity-100" : "opacity-20"
                                                    }`}
                                                />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Amenities Grid */}
                                <div className="space-y-2 pt-1">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                        {isBn
                                            ? "রিসোর্ট ও হোটেলের সুবিধাসমূহ"
                                            : "Resort & Hotel Amenities"}
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                        {resortAmenities.map((am) => {
                                            const isSelected = selectedAmenities.includes(am.id);
                                            return (
                                                <button
                                                    key={am.id}
                                                    type="button"
                                                    onClick={() => toggleAmenity(am.id)}
                                                    className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 text-xs font-bold transition-all cursor-pointer ${
                                                        isSelected
                                                            ? "bg-accent/15 border-accent text-accent shadow-xs"
                                                            : "bg-surface-secondary/30 dark:bg-surface/40 border-border text-foreground hover:bg-surface-secondary"
                                                    }`}
                                                >
                                                    <span>{am.label}</span>
                                                    <div
                                                        className={`size-4 rounded-md flex items-center justify-center border ${
                                                            isSelected
                                                                ? "bg-accent border-accent text-white"
                                                                : "border-border bg-surface"
                                                        }`}
                                                    >
                                                        {isSelected && <Check className="size-3 stroke3" />}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Comma-triggered Rules & Nearby Places */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/60">
                                    <TagChipInput
                                        label={isBn ? "অতিথিদের নিয়মাবলী" : "House & Stay Rules"}
                                        hint={isBn ? "কমা (,) চাপলে যুক্ত হবে" : "Type comma (,) to add"}
                                        placeholder={
                                            isBn
                                                ? "যেমন: চেক-ইন এর সময় এনআইডি আবশ্যক,"
                                                : "e.g. NID required at check-in, No loud music,"
                                        }
                                        tags={rules}
                                        inputValue={rulesInput}
                                        onInputChange={setRulesInput}
                                        onTagsChange={setRules}
                                    />

                                    <TagChipInput
                                        label={isBn ? "কাছাকাছি দর্শনীয় স্থান" : "Nearby Places"}
                                        hint={isBn ? "কমা (,) চাপলে যুক্ত হবে" : "Type comma (,) to add"}
                                        placeholder={
                                            isBn
                                                ? "যেমন: ইনানী বিচ, হিমছড়ি,"
                                                : "e.g. Inani Beach, Marine Drive,"
                                        }
                                        tags={nearbyPlaces}
                                        inputValue={nearbyInput}
                                        onInputChange={setNearbyInput}
                                        onTagsChange={setNearbyPlaces}
                                    />
                                </div>

                                {/* Stay Highlights Builder */}
                                <HighlightsBuilder
                                    highlights={highlights}
                                    onChange={setHighlights}
                                    titleDraft={highlightTitleDraft}
                                    descriptionDraft={highlightDescDraft}
                                    onTitleDraftChange={setHighlightTitleDraft}
                                    onDescriptionDraftChange={setHighlightDescDraft}
                                    isBn={isBn}
                                />

                                {/* Weekly Operating Schedule Builder */}
                                <WeeklyScheduleBuilder
                                    schedule={operatingSchedule}
                                    onChange={setOperatingSchedule}
                                    isBn={isBn}
                                />
                            </div>
                        )}

                        {/* Step 4: Device File Upload ONLY + Video URL */}
                        {currentStep === 4 && (
                            <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-card border border-border shadow-xs space-y-6 animate-fadeIn">
                                <div className="pb-4 border-b border-border">
                                    <h2 className="text-xl sm:text-2xl font-black text-foreground">
                                        {isBn
                                            ? "ধাপ ৪: রিসোর্ট ও রুমের বাস্তব ছবি"
                                            : "Step 4: Real Photos & Video Tour"}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                                        {isBn
                                            ? "সরাসরি আপনার ডিভাইস থেকে সর্বোচ্চ ১৫টি ছবি আপলোড করুন।"
                                            : "Upload photos directly from your device (up to 15 photos)."}
                                    </p>
                                </div>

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
                                        accept="image/*"
                                        multiple
                                        className="hidden"
                                        onChange={(e) => {
                                            handleFilesAdded(e.target.files);
                                            e.target.value = "";
                                        }}
                                    />
                                    <div className="size-12 rounded-2xl bg-accent/15 text-accent flex items-center justify-center mx-auto shadow-xs">
                                        <UploadCloud className="size-6" />
                                    </div>
                                    <h4 className="text-sm font-black text-foreground">
                                        {isBn
                                            ? "রুম, পুল এবং বাইরের ছবি আপলোড করুন"
                                            : "Upload Resort & Room Photos"}
                                    </h4>
                                    <p className="text-xs text-muted-foreground max-w-md mx-auto">
                                        {isBn
                                            ? "ফাইল টেনে আনুন অথবা ব্রাউজ করুন (স্বয়ংক্রিয়ভাবে অপটিমাইজ হবে)।"
                                            : "Drag & drop images here or browse from device (automatically compressed & optimized)."}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-white text-xs font-extrabold hover:bg-accent-hover shadow-xs cursor-pointer"
                                    >
                                        <ImagePlus className="size-4" />
                                        <span>
                                            {isBn
                                                ? "ডিভাইস থেকে ছবি নির্বাচন"
                                                : "Browse Photos from Device"}
                                        </span>
                                    </button>
                                </div>

                                {gallery.length > 0 && (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                        {gallery.map((item, i) => {
                                            const isCover = i === coverIndex;
                                            return (
                                                <div
                                                    key={item.id}
                                                    className="group relative aspect-4/3 rounded-2xl overflow-hidden border border-border shadow-xs bg-surface"
                                                >
                                                    <Image
                                                        src={item.previewUrl}
                                                        alt={`Stay photo ${i + 1}`}
                                                        fill
                                                        unoptimized
                                                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                                                        sizes="(max-width: 768px) 50vw, 250px"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setCoverIndex(i)}
                                                        className={`absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider shadow-md cursor-pointer ${
                                                            isCover
                                                                ? "bg-accent text-white"
                                                                : "bg-black/60 text-white hover:bg-accent"
                                                        }`}
                                                    >
                                                        <Star className="size-2.5" />
                                                        <span>
                                                            {isCover
                                                                ? isBn
                                                                    ? "কভার ছবি"
                                                                    : "Cover"
                                                                : isBn
                                                                  ? "কভার সেট"
                                                                  : "Set Cover"}
                                                        </span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveImage(i)}
                                                        className="absolute top-2 right-2 size-7 rounded-lg bg-black/60 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                                                        title={isBn ? "ছবি মুছুন" : "Remove photo"}
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                                            <Video className="size-3.5 text-accent" />
                                            <span>
                                                {isBn
                                                    ? "ভিডিও লিঙ্ক (ঐচ্ছিক)"
                                                    : "Video URL (Optional)"}
                                            </span>
                                        </label>
                                        <input
                                            type="url"
                                            value={videoUrl}
                                            onChange={(e) => setVideoUrl(e.target.value)}
                                            placeholder="https://youtube.com/watch?v=..."
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-secondary/40 dark:bg-surface border border-border text-xs font-medium text-foreground outline-hidden focus:border-accent"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                            {isBn
                                                ? "৩৬০° ভার্চুয়াল ট্যুর লিঙ্ক (ঐচ্ছিক)"
                                                : "360° Virtual Tour URL (Optional)"}
                                        </label>
                                        <input
                                            type="url"
                                            value={virtualTourUrl}
                                            onChange={(e) => setVirtualTourUrl(e.target.value)}
                                            placeholder="https://..."
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-surface-secondary/40 dark:bg-surface border border-border text-xs font-medium text-foreground outline-hidden focus:border-accent"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 5: Rates, Booking Rules & Contact */}
                        {currentStep === 5 && (
                            <div className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-white dark:bg-card border border-border shadow-xs space-y-6 animate-fadeIn">
                                <div className="pb-4 border-b border-border">
                                    <h2 className="text-xl sm:text-2xl font-black text-foreground">
                                        {isBn
                                            ? "ধাপ ৫: ভাড়া, বিবরণ ও বুকিং যোগাযোগ"
                                            : "Step 5: Rates, Description & Reservation Contact"}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                                        {isBn
                                            ? "অবস্থান ও রুমের সম্পূর্ণ বিবরণ এবং রিজার্ভেশন যোগাযোগের তথ্য দিন।"
                                            : "Provide transparent rates, full property description, and direct reservation contacts."}
                                    </p>
                                </div>

                                {/* Single Rate + Price Unit */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "ভাড়া (BDT) *" : "Stay Rate (BDT) *"}
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-black text-muted-foreground select-none">
                                                ৳
                                            </span>
                                            <input
                                                type="number"
                                                min={0}
                                                value={price}
                                                onChange={(e) => setPrice(e.target.value)}
                                                placeholder="4500"
                                                className="w-full pl-8 pr-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-base font-black text-foreground"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                                            {isBn ? "ভাড়ার হিসাব (ইউনিট)" : "Rate Unit"}
                                        </label>
                                        <CustomSelect
                                            ariaLabel="Select stay price unit"
                                            value={priceUnit}
                                            onChange={(val) => setPriceUnit(val as StayPriceUnit)}
                                            options={priceUnitOptions}
                                            buttonClassName="h-12 rounded-2xl text-sm"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn
                                                ? "অতিরিক্ত অতিথির চার্জ (ঐচ্ছিক)"
                                                : "Extra Guest Charge (Optional)"}
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-black text-muted-foreground select-none">
                                                ৳
                                            </span>
                                            <input
                                                type="number"
                                                min={0}
                                                value={extraGuestPrice}
                                                onChange={(e) => setExtraGuestPrice(e.target.value)}
                                                placeholder="0"
                                                className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn
                                                ? "সিকিউরিটি ডিপোজিট (ঐচ্ছিক)"
                                                : "Security Deposit (Optional)"}
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-black text-muted-foreground select-none">
                                                ৳
                                            </span>
                                            <input
                                                type="number"
                                                min={0}
                                                value={securityDeposit}
                                                onChange={(e) => setSecurityDeposit(e.target.value)}
                                                placeholder="0"
                                                className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn
                                                ? "বিস্তারিত বিবরণ *"
                                                : "Full Property & Room Description *"}
                                        </label>
                                        <span className="text-[11px] text-muted-foreground">
                                            {isBn ? "সর্বনিম্ন ১০ অক্ষর" : "Min. 10 characters"}
                                        </span>
                                    </div>
                                    <textarea
                                        rows={4}
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder={
                                            isBn
                                                ? "রুমের পরিবেশ, দৃশ্য, খাবার ও যাতায়াতের বিবরণ লিখুন..."
                                                : "Describe the rooms, scenic views, dining options, and hospitality..."
                                        }
                                        className="w-full p-3.5 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-xs sm:text-sm font-medium text-foreground resize-y"
                                    />
                                </div>

                                {/* Reservation Contacts */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "বুকিং ফোন নম্বর *" : "Booking Phone *"}
                                        </label>
                                        <div className="relative">
                                            <PhoneCall className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                            <input
                                                type="tel"
                                                value={contactPhone}
                                                onChange={(e) => setContactPhone(e.target.value)}
                                                placeholder="018XXXXXXXX"
                                                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                            {isBn ? "রিজার্ভেশন ইমেইল (ঐচ্ছিক)" : "Contact Email (Optional)"}
                                        </label>
                                        <div className="relative">
                                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                                            <input
                                                type="email"
                                                value={contactEmail}
                                                onChange={(e) => setContactEmail(e.target.value)}
                                                placeholder="reservations@resort.com"
                                                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border focus:border-accent outline-hidden text-sm font-bold text-foreground"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Booking & Negotiation Switches */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {[
                                        {
                                            label: isBn ? "অনলাইন বুকিং চালু রাখুন" : "Enable Online Booking",
                                            checked: bookingEnabled,
                                            toggle: () => setBookingEnabled((v) => !v),
                                        },
                                        {
                                            label: isBn ? "একই দিনে বুকিং অনুমোদিত" : "Allow Same-Day Booking",
                                            checked: allowSameDayBooking,
                                            toggle: () => setAllowSameDayBooking((v) => !v),
                                        },
                                        {
                                            label: isBn ? "হোস্ট অনুমোদন আবশ্যক" : "Require Host Approval",
                                            checked: requiresApproval,
                                            toggle: () => setRequiresApproval((v) => !v),
                                        },
                                        {
                                            label: isBn ? "দাম আলোচনা সাপেক্ষ" : "Price Negotiable",
                                            checked: isNegotiable,
                                            toggle: () => setIsNegotiable((v) => !v),
                                        },
                                    ].map((opt) => (
                                        <button
                                            key={opt.label}
                                            type="button"
                                            onClick={opt.toggle}
                                            className="p-3 rounded-2xl bg-surface-secondary/40 dark:bg-surface border border-border flex items-center justify-between gap-2 text-xs font-bold text-foreground cursor-pointer"
                                        >
                                            <span>{opt.label}</span>
                                            <span
                                                className={`size-5 rounded-md flex items-center justify-center border ${
                                                    opt.checked
                                                        ? "bg-accent border-accent text-white"
                                                        : "border-border bg-surface text-transparent"
                                                }`}
                                            >
                                                <Check className="size-3.5 stroke3" />
                                            </span>
                                        </button>
                                    ))}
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
                                className="inline-flex items-center gap-1.5 sm:gap-2 px-5 sm:px-8 py-3 sm:py-3.5 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground text-xs sm:text-sm font-black shadow-md shadow-primary/20 hover:shadow-lg transition-all cursor-pointer ml-auto disabled:opacity-60 disabled:cursor-wait"
                            >
                                {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                                <span>
                                    {currentStep === 5
                                        ? isSubmitting
                                            ? isBn
                                                ? "প্রকাশ করা হচ্ছে..."
                                                : "Publishing..."
                                            : isBn
                                              ? "রিসোর্ট বিজ্ঞাপন প্রকাশ করুন"
                                              : "Publish Stay Listing"
                                        : isBn
                                          ? "পরবর্তী ধাপ"
                                          : "Continue"}
                                </span>
                                {!isSubmitting && <ArrowRight className="size-4" />}
                            </button>
                        </div>
                    </div>

                    {/* Right Sticky Live Card Preview Column */}
                    <div className="lg:col-span-5 xl:col-span-4">
                        <PublishLiveCard
                            data={livePreviewData}
                            completenessScore={calculateScore()}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookStepWizard;
