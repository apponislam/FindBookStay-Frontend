"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useLocale } from "@/hooks/useLocale";
import { LanguageSwitch } from "@/components/header/LanguageSwitch";
import {
    INITIAL_TOLET_DATA,
    ToletNoticeData,
} from "../toletData";
import { ToletFormEditor } from "./ToletFormEditor";
import { ToletNoticePreview } from "./ToletNoticePreview";
import {
    Printer,
    Sparkles,
    ArrowLeft,
    RotateCcw,
    Eye,
    Edit3,
    ZoomIn,
    ZoomOut,
    Maximize2,
    Check,
    Share2,
    FileText,
    RotateCw,
} from "lucide-react";

export const ToletBuilderContainer = () => {
    const t = useTranslations("ToletBuilder");
    const { locale } = useLocale();
    const [noticeData, setNoticeData] = useState<ToletNoticeData>(() => ({
        ...INITIAL_TOLET_DATA,
        language: locale === "bn" ? "bn" : "en",
    }));
    const [activeMobileTab, setActiveMobileTab] = useState<"edit" | "preview">("edit");
    const [zoomScale, setZoomScale] = useState<number>(0.85);
    const [copiedShare, setCopiedShare] = useState(false);

    // Dynamic notice data synced with active next-intl route locale
    const effectiveNoticeData: ToletNoticeData = {
        ...noticeData,
        language: locale === "bn" ? "bn" : "en",
    };

    // Update field helper
    const handleUpdateField = <K extends keyof ToletNoticeData>(
        key: K,
        value: ToletNoticeData[K]
    ) => {
        setNoticeData((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    // Quick Presets matching authentic demos
    const applyFamilyPreset = () => {
        setNoticeData((prev) => ({
            ...prev,
            tenantType: "family",
            bedrooms: 3,
            bathrooms: 3,
            balconies: 2,
            hasDrawingDining: true,
            hasLift: true,
            hasGenerator: true,
            gasType: "pipeline",
            hasParking: true,
            titleEn: "TO-LET",
            titleBn: "TO-LET",
            monthBn: "১লা জানুয়ারি",
            monthEn: "1st January",
            customNoteBn: "পর্যাপ্ত আলো-বাতাসপূর্ণ মনোরম পরিবেশ ও সার্বক্ষণিক পানির সুব্যবস্থা।",
            customNoteEn: "Airy sunny flat with continuous 24/7 water supply & dedicated security.",
        }));
    };

    const applyBachelorPreset = () => {
        setNoticeData((prev) => ({
            ...prev,
            tenantType: "bachelor",
            bedrooms: 1,
            bathrooms: 1,
            balconies: 1,
            hasDrawingDining: false,
            hasLift: false,
            hasGenerator: true,
            gasType: "cylinder",
            rentAmount: "4,500",
            rentAmountBn: "৪,৫০০",
            serviceCharge: "500",
            serviceChargeBn: "৫০০",
            titleEn: "SUB-LET",
            titleBn: "SUB-LET",
            monthBn: "১লা জানুয়ারি",
            monthEn: "1st January",
            customNoteBn: "পড়াশোনার নিরিবিলি শান্ত পরিবেশ, হাই-স্পিড ওয়াইফাই সুবিধা বিদ্যমান।",
            customNoteEn: "Quiet study atmosphere with high-speed WiFi and meal facilities.",
        }));
    };

    const applySubletPreset = () => {
        setNoticeData((prev) => ({
            ...prev,
            tenantType: "female",
            bedrooms: 1,
            bathrooms: 1,
            balconies: 1,
            hasDrawingDining: false,
            hasLift: true,
            hasGenerator: true,
            gasType: "pipeline",
            rentAmount: "9,000",
            rentAmountBn: "৯,০০০",
            serviceCharge: "1,000",
            serviceChargeBn: "১,০০০",
            titleEn: "ফ্ল্যাট ভাড়া",
            titleBn: "ফ্ল্যাট ভাড়া",
            monthBn: "১লা জানুয়ারি",
            monthEn: "1st January",
            customNoteBn: "সংযুক্ত বাথরুম ও বারান্দাসহ রান্নাঘর শেয়ারিং, কর্মজীবী নারী বা ছাত্রীর জন্য উপযোগী।",
            customNoteEn: "Attached bath & private balcony with kitchen sharing for working women or female students.",
        }));
    };

    // Print handler
    const handlePrint = () => {
        if (typeof window !== "undefined") {
            window.print();
        }
    };

    // Share link handler
    const handleShare = async () => {
        if (typeof window !== "undefined") {
            try {
                await navigator.clipboard.writeText(window.location.href);
                setCopiedShare(true);
                setTimeout(() => setCopiedShare(false), 2500);
            } catch {
                // Ignore clipboard failures
            }
        }
    };

    return (
        <div className="w-full h-screen flex flex-col bg-background overflow-hidden select-none">
            {/* Top Studio Header Bar */}
            <header className="h-16 w-full border-b border-border bg-card px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0 z-30 print:hidden">
                {/* Left: Back Link & Document Title */}
                <div className="flex items-center gap-3 min-w-0">
                    <Link
                        href={`/${locale}/tolet`}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0"
                        title={t("back")}
                    >
                        <ArrowLeft className="size-4" />
                        <span className="hidden sm:inline">{t("back")}</span>
                    </Link>

                    {/* Official Brand Logo Tile */}
                    <Link href={`/${locale}`} className="size-9 rounded-xl border border-border/70 flex items-center justify-center p-1 hover:border-primary/50 transition-colors shrink-0">
                        <Image
                            src="/findbookstay-icon.png"
                            alt="FindBookStay"
                            width={32}
                            height={32}
                            className="size-full object-contain"
                            priority
                        />
                    </Link>

                    {/* Document Title */}
                    <div className="truncate hidden sm:block">
                        <h1 className="text-sm font-extrabold text-foreground truncate flex items-center gap-2">
                            <span>{t("title")}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/10 text-primary border border-primary/20">
                                {noticeData.orientation === "landscape" ? `${t("landscape")} (${t("rotated")})` : t("portrait")}
                            </span>
                        </h1>
                    </div>
                </div>

                {/* Center: Orientation, Language & Zoom Controls */}
                <div className="flex items-center gap-2">
                    {/* Orientation Switcher: Portrait vs Landscape (Rotated) */}
                    <div className="flex items-center bg-muted/80 p-0.5 rounded-xl border border-border">
                        <button
                            type="button"
                            onClick={() => handleUpdateField("orientation", "portrait")}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                                noticeData.orientation === "portrait"
                                    ? "bg-background text-foreground shadow-xs font-black"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                            title={`A4 ${t("portrait")}`}
                        >
                            <FileText className="size-3.5" />
                            <span className="hidden md:inline">{t("portrait")}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => handleUpdateField("orientation", "landscape")}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                                noticeData.orientation === "landscape"
                                    ? "bg-background text-foreground shadow-xs font-black"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                            title={`A4 ${t("landscape")} (${t("rotated")})`}
                        >
                            <RotateCw className="size-3.5" />
                            <span className="hidden md:inline">{t("landscape")}</span>
                        </button>
                    </div>

                    {/* Real Next-Intl Language Switcher */}
                    <div className="hidden sm:block">
                        <LanguageSwitch variant="pills" />
                    </div>

                    {/* Zoom Controls */}
                    <div className="hidden lg:flex items-center bg-muted/80 p-0.5 rounded-xl border border-border text-xs">
                        <button
                            type="button"
                            onClick={() => setZoomScale((prev) => Math.max(0.4, Number((prev - 0.1).toFixed(2))))}
                            className="size-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background/80 transition-colors cursor-pointer"
                            title={t("zoom")}
                        >
                            <ZoomOut className="size-3.5" />
                        </button>
                        <span className="px-2 font-mono font-bold text-[11px] text-foreground min-w-10 text-center">
                            {Math.round(zoomScale * 100)}%
                        </span>
                        <button
                            type="button"
                            onClick={() => setZoomScale((prev) => Math.min(1.4, Number((prev + 0.1).toFixed(2))))}
                            className="size-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background/80 transition-colors cursor-pointer"
                            title={t("zoom")}
                        >
                            <ZoomIn className="size-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setZoomScale(noticeData.orientation === "landscape" ? 0.75 : 0.85)}
                            className="px-2 py-1 rounded-lg text-[10px] font-bold text-muted-foreground hover:text-foreground hover:bg-background/80 transition-colors cursor-pointer"
                            title={t("fit")}
                        >
                            <Maximize2 className="size-3" />
                        </button>
                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setNoticeData(INITIAL_TOLET_DATA)}
                        className="size-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                        title={t("reset")}
                    >
                        <RotateCcw className="size-4" />
                    </button>

                    <button
                        type="button"
                        onClick={handleShare}
                        className="size-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                        title={t("share")}
                    >
                        {copiedShare ? (
                            <Check className="size-4 text-emerald-500" />
                        ) : (
                            <Share2 className="size-4" />
                        )}
                    </button>

                    {/* Primary Print / Save as PDF Button */}
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/25 active:scale-98 transition-all cursor-pointer"
                    >
                        <Printer className="size-4" />
                        <span>{t("printA4")}</span>
                    </button>
                </div>
            </header>

            {/* Mobile View Toggle Switcher */}
            <div className="lg:hidden flex items-center justify-between border-b border-border bg-card px-3 py-1.5 gap-2 shrink-0 print:hidden">
                <div className="flex-1 flex gap-1.5">
                    <button
                        type="button"
                        onClick={() => setActiveMobileTab("edit")}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                            activeMobileTab === "edit"
                                ? "bg-primary text-primary-foreground shadow-xs"
                                : "text-muted-foreground hover:bg-muted"
                        }`}
                    >
                        <Edit3 className="size-3.5" />
                        <span>{t("fillDetails")}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveMobileTab("preview")}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                            activeMobileTab === "preview"
                                ? "bg-primary text-primary-foreground shadow-xs"
                                : "text-muted-foreground hover:bg-muted"
                        }`}
                    >
                        <Eye className="size-3.5" />
                        <span>{t("preview")}</span>
                    </button>
                </div>
                <div className="shrink-0">
                    <LanguageSwitch variant="pills" />
                </div>
            </div>

            {/* Studio Workspace: Left Editor Sidebar + Right Canvas Workbench */}
            <div className="flex-1 w-full flex flex-col lg:flex-row overflow-hidden relative">
                {/* Left Panel: Form Editor Sidebar */}
                <aside
                    className={`w-full lg:w-[460px] xl:w-[500px] h-full overflow-y-auto bg-card border-r border-border p-5 space-y-5 shrink-0 print:hidden ${
                        activeMobileTab === "preview" ? "hidden lg:block" : "block"
                    }`}
                >
                    {/* Quick Demo Presets */}
                    <div className="p-3.5 rounded-xl bg-muted/40 border border-border/80 space-y-2">
                        <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
                            <Sparkles className="size-3.5 text-amber-500" />
                            <span>{t("presets")}</span>
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                            <button
                                type="button"
                                onClick={applyFamilyPreset}
                                className="px-2.5 py-2 rounded-lg text-xs font-bold bg-background hover:bg-primary/5 hover:border-primary/50 border border-border transition-all cursor-pointer text-center"
                            >
                                {t("familyFlat")}
                            </button>
                            <button
                                type="button"
                                onClick={applyBachelorPreset}
                                className="px-2.5 py-2 rounded-lg text-xs font-bold bg-background hover:bg-primary/5 hover:border-primary/50 border border-border transition-all cursor-pointer text-center"
                            >
                                {t("subletSeat")}
                            </button>
                            <button
                                type="button"
                                onClick={applySubletPreset}
                                className="px-2.5 py-2 rounded-lg text-xs font-bold bg-background hover:bg-primary/5 hover:border-primary/50 border border-border transition-all cursor-pointer text-center"
                            >
                                {t("flatRent")}
                            </button>
                        </div>
                    </div>

                    {/* The Full Form Editor */}
                    <ToletFormEditor
                        data={noticeData}
                        onChange={setNoticeData}
                    />
                </aside>

                {/* Right Panel: Interactive Workbench Canvas */}
                <main
                    className={`flex-1 h-full overflow-auto bg-zinc-200/80 dark:bg-zinc-950 p-6 sm:p-12 flex items-center justify-center relative ${
                        activeMobileTab === "edit" ? "hidden lg:flex" : "flex"
                    }`}
                >
                    {/* Centered A4 Paper on Studio Workbench */}
                    <div className="flex flex-col items-center">
                        <ToletNoticePreview
                            data={effectiveNoticeData}
                            zoomScale={zoomScale}
                        />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default ToletBuilderContainer;
