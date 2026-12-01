"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useLocale } from "@/hooks/useLocale";
import { LanguageSwitch } from "@/components/header/LanguageSwitch";
import { ModeToggle } from "@/components/mode-toggle";
import { Printer, Sparkles, CheckCircle2, FileText, QrCode, ShieldCheck, Search, MapPin, ArrowRight, RotateCw } from "lucide-react";

export const ToletHubView = () => {
    const t = useTranslations("Tolet");
    const { isBn, locale } = useLocale();

    const popularAreas = [
        { nameEn: "Mirpur", nameBn: "মিরপুর", countBn: "১,৪৫০+ টু-লেট", countEn: "1,450+ To-Lets", query: "Mirpur" },
        { nameEn: "Uttara", nameBn: "উত্তরা", countBn: "১,২০০+ টু-লেট", countEn: "1,200+ To-Lets", query: "Uttara" },
        { nameEn: "Dhanmondi", nameBn: "ধানমন্ডি", countBn: "৮৫০+ টু-লেট", countEn: "850+ To-Lets", query: "Dhanmondi" },
        { nameEn: "Bashundhara R/A", nameBn: "বসুন্ধরা আ/এ", countBn: "৯৮০+ টু-লেট", countEn: "980+ To-Lets", query: "Bashundhara" },
        { nameEn: "Mohammadpur", nameBn: "মোহাম্মদপুর", countBn: "৭২০+ টু-লেট", countEn: "720+ To-Lets", query: "Mohammadpur" },
        { nameEn: "Badda / Rampura", nameBn: "বাড্ডা / রামপুরা", countBn: "৬৫০+ টু-লেট", countEn: "650+ To-Lets", query: "Badda" },
        { nameEn: "Banani / Gulshan", nameBn: "বনানী / গুলশান", countBn: "৪৩০+ টু-লেট", countEn: "430+ To-Lets", query: "Banani" },
        { nameEn: "Chittagong", nameBn: "চট্টগ্রাম", countBn: "১,১০০+ টু-লেট", countEn: "1,100+ To-Lets", query: "Chittagong" },
    ];

    const benefits = [
        {
            icon: Printer,
            titleEn: "Authentic A4 Print Typography",
            titleBn: "প্রফেশনাল A4 প্রিন্ট ফন্ট ও ডিজাইন",
            descEn: "Crisp Noto Serif Bengali & classic Times headline typography with huge scannable phone numbers ready for gates and walls.",
            descBn: "স্পষ্ট বাংলা ও ইংরেজি সেরিফ ফন্ট, বড় অক্ষরের ফোন নম্বর এবং গোছানো তথ্য—বাসার গেট বা দেওয়ালে লাগানোর জন্য পারফেক্ট।",
        },
        {
            icon: RotateCw,
            titleEn: "A4 Portrait & Rotated Landscape",
            titleBn: "পোর্ট্রেট ও আড়াআড়ি (Rotated) সাইজ",
            descEn: "Switch seamlessly between standard A4 Portrait (210×297mm) and Landscape (297×210mm) with auto-calibrated margins.",
            descBn: "স্ট্যান্ডার্ড A4 লম্বালম্বি (Portrait) কিংবা আড়াআড়ি (Landscape)—যেকোনো সাইজে অটোমেটিক পারফেক্ট মার্জিনে প্রিন্ট ও PDF সুবিধা।",
        },
        {
            icon: QrCode,
            titleEn: "Real Scannable QR Code",
            titleBn: "স্মার্ট স্ক্যানযোগ্য কিউআর কোড",
            descEn: "Automatically embed a camera-scannable QR code on your poster so tenants can check listing photos and location instantly.",
            descBn: "পোস্টারে যুক্ত থাকবে রিয়েল QR কোড, যা স্ক্যান করেই ভাড়াটিয়ারা অনলাইনে বাসার ছবি ও বিস্তারিত লোকেশন দেখতে পারবে।",
        },
        {
            icon: ShieldCheck,
            titleEn: "100% Free & Zero Watermarks",
            titleBn: "১০০% ফ্রি ও কোনো ওয়াটারমার্ক নেই",
            descEn: "No login required, no agent commissions, and clean printouts tailored directly for house owners, families, and bachelors.",
            descBn: "কোনো রেজিস্ট্রেশন বা দালাল ফি ছাড়াই সরাসরি বাড়িওয়ালা ও ভাড়াটিয়ার জন্য পরিচ্ছন্ন নোটিস তৈরি করুন সম্পূর্ণ বিনামূল্যে।",
        },
    ];

    const faqs = [
        {
            qEn: "How do I print the To-Let notice?",
            qBn: "টু-লেট নোটিসটি কীভাবে প্রিন্ট করব?",
            aEn: "Click 'Print A4 / PDF' in the builder. Your browser print dialog opens automatically with calibrated A4 Portrait or Landscape margins so you can print directly or save as PDF.",
            aBn: "বিল্ডারে থাকা 'A4 প্রিন্ট / PDF' বাটনে ক্লিক করলেই প্রিন্ট ডায়ালগ ওপেন হবে। সেখান থেকে সরাসরি প্রিন্ট করতে পারেন কিংবা PDF সেভ করে দোকানে নিয়ে প্রিন্ট করাতে পারেন।",
        },
        {
            qEn: "Can I use this for Bachelor Seats or Sublets?",
            qBn: "ব্যাচেলর সিট কিংবা সাবলেটের জন্যও কি নোটিস বানানো যাবে?",
            aEn: "Yes! Use the Quick Presets for Family Flat, Sublet / Bachelor Seat, or Flat Rent to pre-fill details and customize rent, gas, lift, and floor specs.",
            aBn: "হ্যাঁ, অবশ্যই! ফ্যামিলি ফ্ল্যাট, সাবলেট বা ব্যাচেলর সিটের জন্য দ্রুত প্রিসেট রয়েছে। রুম, গ্যাস, লিফট ও ভাড়াসহ সব তথ্য নিজের মতো পরিবর্তন করা যায়।",
        },
        {
            qEn: "Is there any watermark on the printed paper?",
            qBn: "প্রিন্ট করা নোটিসে কি কোনো ওয়াটারমার্ক থাকবে?",
            aEn: "No. Your printed A4 flyer is high-contrast, sharp, and clean—designed specifically for apartment gates, doors, and notice boards.",
            aBn: "না, প্রিন্ট করা কাগজে কোনো বিরক্তিকর ওয়াটারমার্ক থাকবে না। এটি গেট, দরজা ও নোটিস বোর্ডে লাগানোর জন্য একদম প্রফেশনাল ও পরিষ্কার।",
        },
    ];

    return (
        <div className="tolet-notice-sans min-h-screen w-full flex flex-col bg-background text-foreground">
            {/* Clean Single-Row Studio Navigation Header */}
            <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 backdrop-blur-md">
                <div className="container mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                    {/* Left: Official Brand Logo */}
                    <div className="shrink-0">
                        <Link href={`/${locale}`} className="flex items-center shrink-0 group" title={t("home")}>
                            <Image src="/findbookstay-logo.png" alt="FindBookStay" width={170} height={44} className="h-7 sm:h-8.5 w-auto object-contain dark:brightness-0 dark:invert transition-opacity duration-200 group-hover:opacity-85" priority />
                        </Link>
                    </div>

                    {/* Center: Unified Pill Navigation Rail */}
                    <nav aria-label="To-Let Navigation" className="hidden md:flex items-center gap-1 p-1 rounded-full bg-surface-secondary/80 dark:bg-surface border border-border/70">
                        <Link href={`/${locale}`} className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap">
                            {t("home")}
                        </Link>
                        <span className="px-3.5 py-1.5 rounded-full bg-background text-foreground text-xs font-bold shadow-2xs border border-border/60 whitespace-nowrap select-none">{isBn ? "টু-লেট হাব" : "To-Let Hub"}</span>
                        <Link href={`/${locale}/tolet/builder`} className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap">
                            {isBn ? "নোটিস মেকার" : "Notice Maker"}
                        </Link>
                        <Link href={`/${locale}/rent`} className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap">
                            {isBn ? "ভাড়া বাসা" : "Rentals"}
                        </Link>
                    </nav>

                    {/* Right: Height-Matched Action Controls (36px baseline) */}
                    <div className="flex items-center gap-2 shrink-0">
                        <ModeToggle className="size-9 rounded-full shrink-0" />
                        <LanguageSwitch variant="dropdown" />
                        <Link href={`/${locale}/tolet/builder`} className="inline-flex items-center gap-1.5 h-9 px-3.5 sm:px-4 rounded-full bg-primary hover:bg-primary-hover text-primary-foreground text-xs font-bold shadow-xs shadow-primary/20 active:scale-98 transition-all cursor-pointer whitespace-nowrap shrink-0">
                            <Printer className="size-3.5 shrink-0" />
                            <span className="hidden sm:inline">{isBn ? "নোটিস তৈরি করুন" : "Create Notice"}</span>
                            <span className="sm:hidden">{isBn ? "তৈরি" : "Create"}</span>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Polished 2-Column Hero Section with Live Poster Preview */}
            <section className="relative overflow-hidden border-b border-border bg-linear-to-b from-primary/6 via-background to-background">
                {/* Subtle Ambient Accents */}
                <div className="absolute -top-24 -right-24 size-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 size-80 rounded-full bg-primary/10 blur-3xl pointer-events-none" />

                <div className="relative container mx-auto px-3 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                        {/* Left Column: Crisp Copy & Primary Actions */}
                        <div className="lg:col-span-6 text-center lg:text-left flex flex-col items-center lg:items-start">
                            {/* Badge */}
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold mb-5">
                                <Sparkles className="size-3.5 text-primary shrink-0" />
                                <span>{isBn ? "বাংলাদেশের প্রথম ডিজিটাল টু-লেট ও নোটিস মেকার" : "Bangladesh's #1 Digital To-Let & Notice Maker"}</span>
                            </div>

                            {/* Clean Headline — Zero Overlapping Wavy Underlines */}
                            <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold text-foreground tracking-tight leading-[1.3] sm:leading-[1.28]">
                                {isBn ? (
                                    <>
                                        প্রফেশনাল <span className="text-primary">টু-লেট নোটিস</span> তৈরি করুন — সম্পূর্ণ বিনামূল্যে
                                    </>
                                ) : (
                                    <>
                                        Create Professional <span className="text-primary">To-Let Posters</span> & Notices — 100% Free
                                    </>
                                )}
                            </h1>

                            {/* Subtitle */}
                            <p className="mt-4 sm:mt-5 text-sm sm:text-base lg:text-[17px] text-muted-foreground leading-relaxed max-w-xl">
                                {isBn ? "ফ্যামিলি ফ্ল্যাট, ব্যাচেলর সিট কিংবা সাবলেটের জন্য এক ক্লিকেই প্রিন্ট-রেডি A4 নোটিস বানান। বাসার গেটে লাগান কিংবা PDF শেয়ার করুন।" : "Generate print-ready A4 flyers for family flats, bachelor rooms, or sublets in seconds. Hang cleanly on gates or share as PDF."}
                            </p>

                            {/* Hero Action Buttons */}
                            <div className="mt-7 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                                <Link href={`/${locale}/tolet/builder`} className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-primary text-primary-foreground font-bold text-sm sm:text-base shadow-lg shadow-primary/25 hover:bg-primary-hover hover:-translate-y-0.5 transition-all cursor-pointer">
                                    <Printer className="size-4.5" />
                                    <span>{t("createNotice")}</span>
                                    <ArrowRight className="size-4" />
                                </Link>

                                <Link href={`/${locale}/rent`} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-card border border-border text-foreground font-bold text-sm sm:text-base hover:bg-surface-secondary hover:border-border/80 transition-all cursor-pointer">
                                    <Search className="size-4 text-muted-foreground" />
                                    <span>{t("browseRent")}</span>
                                </Link>
                            </div>

                            {/* Key Trust Highlights */}
                            <div className="mt-8 pt-6 border-t border-border/70 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs sm:text-sm font-medium text-muted-foreground w-full">
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    {t("a4Perfect")}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    {t("noRegistration")}
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    {t("smartQr")}
                                </span>
                            </div>
                        </div>

                        {/* Right Column: Live Studio Miniature Poster Preview */}
                        <div className="lg:col-span-6 flex justify-center">
                            <Link href={`/${locale}/tolet/builder`} className="group relative w-full max-w-115 rounded-3xl bg-card border border-border p-3 sm:p-4 shadow-xl hover:shadow-2xl hover:border-primary/40 transition-all duration-300">
                                {/* Studio Frame Top Chrome */}
                                <div className="flex items-center justify-between px-2 pb-3 text-[11px] font-bold text-muted-foreground">
                                    <span className="inline-flex items-center gap-1.5">
                                        <FileText className="size-3.5 text-primary" />
                                        {isBn ? "লাইভ A4 প্রিন্ট স্যাম্পল" : "Live A4 Print Sample"}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-[10px]">{isBn ? "ক্লিক করে এডিট করুন" : "Click to Customize"}</span>
                                </div>

                                {/* Authentic Double-Bordered Bangladeshi A4 Flyer Preview */}
                                <div className="tolet-notice-paper bg-white text-black border-[5px] border-double border-black p-5 sm:p-6 shadow-inner flex flex-col justify-between gap-4 rounded-sm">
                                    {/* Banner */}
                                    <div className="text-center border-b border-black/15 pb-2.5">
                                        <div className="tolet-notice-heading text-3xl sm:text-4xl font-black tracking-[0.18em] text-black leading-none">TO-LET</div>
                                        <p className="text-xs sm:text-sm font-bold text-black/90 mt-1.5">{isBn ? "১লা জানুয়ারি থেকে ফ্ল্যাট ভাড়া হবে" : "From 1st January — Flat For Rent"}</p>
                                    </div>

                                    {/* Summary Copy */}
                                    <p className="text-center text-xs sm:text-sm font-bold leading-relaxed text-black/90 px-1">{isBn ? "৪র্থ তলায় টাইলসকৃত ফ্ল্যাট বাসায় ৩টি রুম, ৩টি বাথরুম, ২টি বারান্দা ও ১টি ডাইনিং সহ ফ্ল্যাট ভাড়া হবে।" : "On 4th Floor: Spacious tiled apartment with 3 Bed, 3 Bath, 2 Balcony & Drawing-Dining."}</p>

                                    {/* Mini Facilities Grid */}
                                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] sm:text-[11px] font-bold bg-black/3 border border-black/15 rounded-lg p-2.5 text-black/85">
                                        <div>• {isBn ? "তিতাস লাইনের গ্যাস" : "Titas Pipeline Gas"}</div>
                                        <div>• {isBn ? "লিফট সুবিধা রয়েছে" : "Lift Available"}</div>
                                        <div>• {isBn ? "২৪ ঘণ্টা জেনারেটর" : "24/7 Generator"}</div>
                                        <div>• {isBn ? "নিরাপদ পার্কিং" : "Dedicated Parking"}</div>
                                    </div>

                                    {/* Tenant Badge & Rent */}
                                    <div className="text-center space-y-0.5">
                                        <div className="text-xs font-bold text-black/80">{isBn ? "মাসিক ভাড়াঃ ৳ ২৮,০০০/-" : "Monthly Rent: BDT 28,000/-"}</div>
                                        <div className="text-sm sm:text-base font-black text-black">{isBn ? "(ফ্যামিলি বাসার জন্য)" : "(For Family Only)"}</div>
                                    </div>

                                    {/* Footer Address, Phone & Mini QR Badge */}
                                    <div className="border-t border-black/15 pt-2.5 flex items-center justify-between gap-2">
                                        <div className="flex-1 text-center">
                                            <div className="text-[10px] font-bold text-black/75 truncate">{isBn ? "ঠিকানাঃ ব্লক-সি, বসুন্ধরা আ/এ, ঢাকা।" : "Address: Block-C, Bashundhara R/A, Dhaka."}</div>
                                            <div className="text-lg sm:text-xl font-black font-mono tracking-tight text-black mt-0.5">01711-234567</div>
                                        </div>
                                        <div className="shrink-0 p-1 border border-black rounded flex flex-col items-center bg-white">
                                            <QrCode className="size-8 text-black" strokeWidth={1.75} />
                                            <span className="text-[6px] font-black uppercase tracking-tighter text-black">FindBookStay</span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Benefits & Features Grid */}
            <section id="features" className="py-16 sm:py-20 container mx-auto px-3 sm:px-6 lg:px-8 w-full">
                <div className="text-center max-w-3xl mx-auto mb-12">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">{t("whyUs")}</h2>
                    <p className="mt-2.5 text-sm sm:text-base text-muted-foreground">{isBn ? "প্রচলিত সাদা কাগজে হাতে লেখার দিন শেষ। সহজে তৈরি করুন দৃষ্টিনন্দন ও তথ্যবহুল নোটিস।" : "No more handwritten pen notes on paper. Create clean, structured notices that attract tenants faster."}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                    {benefits.map((b, idx) => {
                        const Icon = b.icon;
                        return (
                            <div key={idx} className="p-6 rounded-2xl bg-card border border-border shadow-xs hover:shadow-md hover:border-primary/40 transition-all flex flex-col items-start gap-4">
                                <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                    <Icon className="size-6" />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold text-foreground">{isBn ? b.titleBn : b.titleEn}</h3>
                                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">{isBn ? b.descBn : b.descEn}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Popular Dhaka / BD Areas */}
            <section id="locations" className="py-14 bg-surface/60 dark:bg-card/40 border-y border-border w-full">
                <div className="container mx-auto px-3 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                        <div>
                            <h2 className="text-xl sm:text-2xl font-extrabold text-foreground flex items-center gap-2">
                                <MapPin className="size-5 text-primary" />
                                <span>{t("popularLocations")}</span>
                            </h2>
                            <p className="text-xs sm:text-sm text-muted-foreground mt-1">{isBn ? "আপনার পছন্দের এলাকায় বাসা বা সিট ভাড়া খুঁজুন" : "Find flats and rooms in prime residential hubs"}</p>
                        </div>

                        <Link href={`/${locale}/rent`} className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary hover:underline">
                            <span>{t("allLocations")}</span>
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                        {popularAreas.map((area, idx) => (
                            <Link key={idx} href={`/${locale}/rent?area=${encodeURIComponent(area.query)}`} className="p-4 rounded-xl bg-card border border-border hover:border-primary/50 hover:shadow-xs transition-all flex flex-col justify-between group">
                                <span className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">{isBn ? area.nameBn : area.nameEn}</span>
                                <span className="text-[11px] text-muted-foreground mt-1">{isBn ? area.countBn : area.countEn}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section id="faq" className="py-16 container mx-auto px-3 sm:px-6 lg:px-8 w-full">
                <div className="text-center mb-10">
                    <h2 className="text-2xl font-extrabold text-foreground">{t("faq")}</h2>
                    <p className="mt-1.5 text-sm text-muted-foreground">{isBn ? "টু-লেট নোটিস বিল্ডার সম্পর্কিত প্রয়োজনীয় তথ্যাদি" : "Everything you need to know about creating To-Let notices"}</p>
                </div>

                <div className="flex flex-col gap-4">
                    {faqs.map((faq, idx) => (
                        <div key={idx} className="p-5 sm:p-6 rounded-2xl bg-card border border-border shadow-xs flex flex-col gap-2">
                            <h3 className="text-sm sm:text-base font-bold text-foreground">{isBn ? faq.qBn : faq.qEn}</h3>
                            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{isBn ? faq.aBn : faq.aEn}</p>
                        </div>
                    ))}
                </div>

                {/* Final Call To Action Banner */}
                <div className="mt-12 p-8 sm:p-10 rounded-3xl bg-primary text-primary-foreground text-center flex flex-col items-center shadow-xl shadow-primary/20">
                    <h3 className="text-xl sm:text-2xl font-extrabold">{isBn ? "এখনই তৈরি করুন আপনার টু-লেট নোটিস" : "Ready to Create Your To-Let Poster?"}</h3>
                    <p className="mt-2 text-xs sm:text-sm text-primary-foreground/90 max-w-xl">{isBn ? "মাত্র ২ মিনিটে তথ্য দিয়ে ডাউনলোড বা প্রিন্ট করুন। কোনো ফি নেই।" : "It takes under 2 minutes. Fill details, choose Portrait or Landscape, and print instantly."}</p>
                    <Link href={`/${locale}/tolet/builder`} className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-primary font-extrabold text-sm shadow-md hover:bg-white/95 hover:-translate-y-0.5 transition-all cursor-pointer">
                        <Printer className="size-4.5" />
                        <span>{isBn ? "নোটিস মেকার শুরু করুন" : "Launch Notice Maker"}</span>
                    </Link>
                </div>
            </section>

            {/* Clean Compact Studio Footer Strip */}
            <footer className="mt-auto border-t border-border bg-card/50 py-6">
                <div className="container mx-auto px-3 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
                    <span>
                        © {new Date().getFullYear()} FindBookStay — {isBn ? "ডিজিটাল টু-লেট নোটিস স্টুডিও" : "Digital To-Let Notice Studio"}
                    </span>
                    <div className="flex items-center gap-4 font-semibold">
                        <Link href={`/${locale}`} className="hover:text-foreground transition-colors">
                            {t("home")}
                        </Link>
                        <Link href={`/${locale}/tolet/builder`} className="hover:text-foreground transition-colors">
                            {t("createNotice")}
                        </Link>
                        <Link href={`/${locale}/rent`} className="hover:text-foreground transition-colors">
                            {t("browseRent")}
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
};
