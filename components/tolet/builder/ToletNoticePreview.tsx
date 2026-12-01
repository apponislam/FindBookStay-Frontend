"use client";

import React, { forwardRef, useState, useEffect } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import { ToletNoticeData } from "../toletData";
import { toBengaliDigits } from "@/lib/utils";
import { useLocale } from "@/hooks/useLocale";

interface ToletNoticePreviewProps {
    data: ToletNoticeData;
    zoomScale?: number;
}

export const ToletNoticePreview = forwardRef<HTMLDivElement, ToletNoticePreviewProps>(({ data, zoomScale = 1 }, ref) => {
    const { isBn } = useLocale();
    const isLandscape = data.orientation === "landscape";
    const [qrDataUrl, setQrDataUrl] = useState<string>("");

    // Generate real scannable QR code
    useEffect(() => {
        const targetUrl = data.siteUrl || "https://findbookstay.com";
        QRCode.toDataURL(targetUrl, {
            margin: 1,
            width: 256,
            color: {
                dark: "#000000",
                light: "#ffffff",
            },
        })
            .then(setQrDataUrl)
            .catch(() => {});
    }, [data.siteUrl]);

    // Format Availability Date without double "থেকে থেকে"
    const formatAvailabilityLine = () => {
        const raw = (isBn ? data.monthBn : data.monthEn) || "";
        let clean = raw.trim();
        if (!clean) return isBn ? "ফ্ল্যাট ভাড়া হবে" : "Flat Available For Rent";
        if (isBn) {
            clean = clean.replace(/\s*(থেকে|হবে|ভাড়া হবে)+$/g, "").trim();
            return `${clean} থেকে ফ্ল্যাট ভাড়া হবে`;
        }
        clean = clean.replace(/^(from|available from)\s*/i, "").trim();
        return `From ${clean} — Flat Available For Rent`;
    };

    // Clean floor string (avoid "৪র্থ তলা-এ", use "৪র্থ তলায়")
    const formatFloor = () => {
        if (!data.floorBn && !data.floorEn) return "";
        if (isBn) {
            const f = (data.floorBn || "").trim();
            if (!f) return "";
            if (f.endsWith("তলায়") || f.endsWith("তলায়")) return `${f} `;
            if (f.endsWith("তলা")) return `${f}য় `;
            return `${f}-এ `;
        }
        const f = (data.floorEn || "").trim();
        return f ? `On ${f}: ` : "";
    };

    // Target Badges matching authentic Bangladeshi flyers
    const tenantBadges: Record<string, { bn: string; en: string }> = {
        family: { bn: "(ফ্যামিলি বাসার জন্য)", en: "(For Family Only)" },
        bachelor: { bn: "(ব্যাচেলর মেস / সিট)", en: "(For Bachelors Only)" },
        female: { bn: "(ফ্যামেলী অথবা সাবলেট মেয়ে)", en: "(Female / Working Women Only)" },
        sublet: { bn: "(সাবলেট রুমের জন্য)", en: "(Sublet Room Rental)" },
        commercial: { bn: "(অফিস / বাণিজ্যিক ব্যবহারের জন্য)", en: "(Commercial / Office Space)" },
    };

    const currentBadge = tenantBadges[data.tenantType] || tenantBadges.family;

    // Clean service charge display without nested double parentheses
    const renderRentAndService = () => {
        if (!data.rentAmount && !data.rentAmountBn) return null;
        const rent = isBn ? data.rentAmountBn || data.rentAmount : data.rentAmount || data.rentAmountBn;
        const service = isBn ? data.serviceChargeBn || data.serviceCharge : data.serviceCharge || data.serviceChargeBn;
        const cleanService = (service || "").trim().replace(/^\(+|\)+$/g, "");

        return (
            <div className={`text-center font-bold ${isLandscape ? "text-base sm:text-lg" : "text-lg sm:text-xl"}`}>
                <span>{isBn ? "মাসিক ভাড়াঃ " : "Monthly Rent: "}</span>
                <span className="font-black text-black">{isBn ? `৳ ${rent}/-` : `BDT ${rent}/-`}</span>
                {cleanService && <span className="font-semibold text-black/80 ml-2">{isBn ? `(সার্ভিস চার্জঃ ${cleanService})` : `(+ Service: ${cleanService})`}</span>}
            </div>
        );
    };

    // Contact numbers formatted cleanly without awkward spaces before comma
    const renderPhoneNumbers = () => {
        const p1 = (data.phonePrimary || "").trim();
        const p2 = (data.phoneSecondary || "").trim();
        if (!p1 && !p2) return null;
        return (
            <div className={`${isLandscape ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"} font-black font-mono tracking-tight text-black leading-none`}>
                {p1}
                {p2 && <span>, {p2}</span>}
            </div>
        );
    };

    return (
        <>
            {/* Dynamic Print CSS for Exact A4 Sheet Isolation */}
            <style
                dangerouslySetInnerHTML={{
                    __html: `
                    @media print {
                        @page {
                            size: A4 ${isLandscape ? "landscape" : "portrait"};
                            margin: 6mm;
                        }
                        body {
                            background: white !important;
                            color: black !important;
                            -webkit-print-color-adjust: exact !important;
                            print-color-adjust: exact !important;
                        }
                        #tolet-printable-poster {
                            width: ${isLandscape ? "285mm" : "198mm"} !important;
                            height: ${isLandscape ? "198mm" : "285mm"} !important;
                            max-width: none !important;
                            box-shadow: none !important;
                            border: 6px double black !important;
                            padding: ${isLandscape ? "8mm 12mm" : "12mm 14mm"} !important;
                            margin: 0 auto !important;
                            transform: none !important;
                        }
                    }
                `,
                }}
            />

            {/* Scalable Container for Studio Workbench */}
            <div
                style={{
                    transform: `scale(${zoomScale})`,
                    transformOrigin: "top center",
                }}
                className="transition-transform duration-200"
            >
                {/* Authentic Bangladeshi A4 Notice with Classic DTP / MS Word Typography */}
                <div
                    ref={ref}
                    id="tolet-printable-poster"
                    style={{
                        width: isLandscape ? "842px" : "595px",
                        height: isLandscape ? "595px" : "842px",
                        fontFamily: "'BanglaSerif', 'Noto Serif Bengali', 'SolaimanLipi', 'Kalpurush', 'Nikosh', 'SutonnyMJ', 'Times New Roman', Georgia, serif",
                    }}
                    className={`tolet-notice-paper bg-white text-black shrink-0 ${data.doubleBorder ? "border-[7px] border-double border-black" : "border-4 border-black"} shadow-2xl ${isLandscape ? "p-7 px-10" : "p-9 px-10"} flex flex-col justify-between select-none relative box-border overflow-hidden`}
                >
                    {/* 1. TOP HEADER BANNER: BOLD SERIF MS-WORD STYLE DISPLAY */}
                    <div className="text-center space-y-1">
                        <h1
                            style={{
                                fontFamily: "'Times New Roman', Times, 'BanglaSerif', 'Noto Serif Bengali', Georgia, serif",
                            }}
                            className={`tolet-notice-heading ${isLandscape ? "text-6xl sm:text-7xl" : "text-7xl sm:text-8xl"} font-black tracking-widest uppercase text-black leading-none drop-shadow-xs`}
                        >
                            {isBn ? data.titleBn || "TO-LET" : data.titleEn || "TO-LET"}
                        </h1>

                        <p className={`tolet-notice-paper ${isLandscape ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"} font-bold tracking-wide text-black/95 pt-1.5`}>{formatAvailabilityLine()}</p>
                    </div>

                    {/* 2. BODY CONTENT: NATURAL BANGLADESHI PHRASING */}
                    <div className="text-center px-4 max-w-3xl mx-auto my-auto py-1">
                        <p className={`tolet-notice-paper ${isLandscape ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"} font-bold leading-relaxed text-black`}>
                            {isBn ? (
                                <>
                                    {formatFloor()}টাইলসকৃত ফ্ল্যাট বাসায় {data.bedrooms > 0 && <span className="font-black">{toBengaliDigits(data.bedrooms)}টি রুম, </span>}
                                    {data.bathrooms > 0 && <span className="font-black">{toBengaliDigits(data.bathrooms)}টি বাথরুম, </span>}
                                    {data.balconies > 0 && <span className="font-black">{toBengaliDigits(data.balconies)}টি বারান্দা</span>}
                                    {data.hasDrawingDining ? ", ১টি ডাইনিং সহ সম্পূর্ণ ফ্ল্যাট ভাড়া হবে।" : " ভাড়া হবে।"}
                                </>
                            ) : (
                                <>
                                    {formatFloor()}Spacious fully tiled apartment with{" "}
                                    <span className="font-black">
                                        {data.bedrooms} Bed, {data.bathrooms} Bath, {data.balconies} Balcony
                                    </span>
                                    {data.hasDrawingDining ? ", Drawing & Dining included." : "."}
                                </>
                            )}
                        </p>
                    </div>

                    {/* 3. FACILITIES CHECKLIST: CLEAN, BALANCED BOX */}
                    <div className={`w-full ${isLandscape ? "max-w-2xl px-6 py-2.5 my-1" : "max-w-md px-6 py-3 my-2"} mx-auto bg-black/2 rounded-xl border border-black/20`}>
                        <div className={`text-center font-bold ${isLandscape ? "text-xs sm:text-sm mb-1" : "text-sm sm:text-base mb-1.5"} text-black`}>{isBn ? "— সুবিধাসমূহ —" : "— Facilities & Amenities —"}</div>
                        <div className={`grid grid-cols-2 ${isLandscape ? "gap-x-8 gap-y-1 text-xs sm:text-sm" : "gap-x-6 gap-y-1.5 text-sm sm:text-base"} font-bold text-black/90`}>
                            <div>• {data.gasType === "pipeline" ? (isBn ? "তিতাস লাইনের গ্যাস সুবিধা" : "Titas Pipeline Gas") : data.gasType === "cylinder" ? (isBn ? "গ্যাস সিলিন্ডার ব্যবহার করতে হবে" : "Cylinder Gas Supply") : isBn ? "গ্যাস সংযোগ নেই" : "No Gas Connection"}</div>

                            <div>• {isBn ? (data.hasLift ? "লিফট সুবিধা রয়েছে" : "প্রশস্ত সিঁড়ি ব্যবস্থা") : data.hasLift ? "Modern Lift Available" : "Wide Stairs"}</div>

                            <div>• {isBn ? (data.hasGenerator ? "২৪ ঘণ্টা জেনারেটর ব্যাকআপ" : "সার্বক্ষণিক বিদ্যুৎ ও পানি") : "24/7 Generator & Water Supply"}</div>

                            <div>• {data.hasParking ? (isBn ? "নিরাপদ গাড়ি/বাইক পার্কিং" : "Dedicated Parking Space") : isBn ? "২৪ ঘণ্টা নিজস্ব দারোয়ান" : "24/7 Dedicated Guard"}</div>

                            {data.customNoteBn && <div className="col-span-2 text-xs sm:text-sm font-semibold text-black/85 pt-0.5 text-center">• {isBn ? data.customNoteBn : data.customNoteEn}</div>}
                        </div>
                    </div>

                    {/* 4. RENT & TARGET TENANT BADGE */}
                    <div className="text-center space-y-1.5 my-auto py-1">
                        {renderRentAndService()}
                        <div>
                            <span className={`tolet-notice-paper ${isLandscape ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"} font-black uppercase tracking-wider text-black`}>{isBn ? currentBadge.bn : currentBadge.en}</span>
                        </div>
                    </div>

                    {/* 5. BOTTOM FOOTER: ADDRESS & CONTACT NUMBERS (MAXIMUM VISIBILITY) */}
                    <div className="pt-2 space-y-1.5 shrink-0">
                        {/* Address Line */}
                        <div className={`text-center ${isLandscape ? "text-xs sm:text-sm" : "text-sm sm:text-base"} font-bold text-black/90 truncate px-4`}>
                            <span>{isBn ? "ঠিকানাঃ " : "Address: "}</span>
                            <span className="font-black">{isBn ? `${data.addressBn}, ${data.areaBn}, ${data.cityBn}।` : `${data.addressEn}, ${data.areaEn}, ${data.cityEn}.`}</span>
                        </div>

                        {/* Perfectly Centered Phone Number with Balanced QR Placement */}
                        <div className="flex items-center justify-between gap-4 pt-1">
                            {/* Left balance spacer matching QR width */}
                            <div className="w-16 shrink-0 hidden sm:block" />

                            {/* Centered Phone Numbers */}
                            <div className="flex-1 text-center">
                                <span className={`${isLandscape ? "text-xs sm:text-sm" : "text-sm sm:text-base"} font-black uppercase tracking-wider block text-black`}>{isBn ? "যোগাযোগঃ" : "Contact / Mobile:"}</span>
                                <div className="pt-1">{renderPhoneNumbers()}</div>
                            </div>

                            {/* Camera-Scannable FindBookStay QR Code */}
                            {data.showQrCode && qrDataUrl ? (
                                <div className="shrink-0 flex flex-col items-center p-1 rounded-md border border-black bg-white text-center">
                                    <div className={`${isLandscape ? "size-12 sm:size-14" : "size-14 sm:size-16"} relative`}>
                                        <Image src={qrDataUrl} alt="FindBookStay QR Code" width={64} height={64} className="size-full object-contain" unoptimized />
                                    </div>
                                    <span className="text-[6.5px] font-black uppercase tracking-tighter text-black mt-0.5 font-sans">FindBookStay</span>
                                </div>
                            ) : (
                                <div className="w-16 shrink-0 hidden sm:block" />
                            )}
                        </div>

                        {/* Micro Footer Attribution */}
                        <div className="pt-1 flex items-center justify-between text-[7px] sm:text-[8px] font-bold text-black/50">
                            <span>FindBookStay A4 টু-লেট নোটিস প্রিন্টার</span>
                            <span>findbookstay.com/tolet</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
});

ToletNoticePreview.displayName = "ToletNoticePreview";

export default ToletNoticePreview;
