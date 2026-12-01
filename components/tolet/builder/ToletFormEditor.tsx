"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
    FileText,
    RotateCw,
    Building2,
    MapPin,
    PhoneCall,
    QrCode,
    Plus,
    Minus,
} from "lucide-react";
import { ToletNoticeData, TenantType, GasType } from "../toletData";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";

interface ToletFormEditorProps {
    data: ToletNoticeData;
    onChange: (updater: (prev: ToletNoticeData) => ToletNoticeData) => void;
}

export const ToletFormEditor = ({ data, onChange }: ToletFormEditorProps) => {
    const t = useTranslations("ToletBuilder");
    const { isBn } = useLocale();

    const updateField = <K extends keyof ToletNoticeData>(key: K, value: ToletNoticeData[K]) => {
        onChange((prev) => ({ ...prev, [key]: value }));
    };

    const tenantOptions: { id: TenantType; label: string }[] = [
        { id: "family", label: t("forFamily") },
        { id: "bachelor", label: t("forBachelor") },
        { id: "female", label: t("forFemale") },
        { id: "sublet", label: t("forSublet") },
        { id: "commercial", label: t("forCommercial") },
    ];

    const gasOptions: { id: GasType; label: string }[] = [
        { id: "pipeline", label: t("titasGas") },
        { id: "cylinder", label: t("cylinderGas") },
        { id: "none", label: t("noGas") },
    ];

    const bannerTitles = [
        { en: "TO-LET", bn: "TO-LET" },
        { en: "SUB-LET", bn: "SUB-LET" },
        { en: "FLAT RENT", bn: "ফ্ল্যাট ভাড়া" },
        { en: "TO-LET", bn: "টু-লেট" },
        { en: "BACHELOR SEAT", bn: "ব্যাচেলর সিট" },
    ];

    return (
        <div className="space-y-5">
            {/* 1. Format, Orientation & Target Category */}
            <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-foreground flex items-center gap-2">
                        <FileText className="size-4 text-primary" />
                        <span>{t("sectionCategory")}</span>
                    </h3>
                </div>

                {/* Orientation Switcher (Portrait vs Landscape / Rotated) */}
                <div className="space-y-1.5 pb-2 border-b border-border/60">
                    <label className="text-xs font-bold text-muted-foreground flex items-center justify-between">
                        <span>{t("orientation")}</span>
                        <span className="text-[10px] text-primary font-bold">Standard A4</span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => updateField("orientation", "portrait")}
                            className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                                data.orientation === "portrait"
                                    ? "bg-primary/10 border-primary text-primary font-black shadow-xs"
                                    : "bg-muted/40 border-border text-foreground hover:border-primary/40"
                            }`}
                        >
                            <FileText className="size-4.5 shrink-0" />
                            <div>
                                <span className="text-xs font-bold block">{t("portrait")} (210×297)</span>
                                <span className="text-[10px] text-muted-foreground block">A4 Portrait</span>
                            </div>
                        </button>

                        <button
                            type="button"
                            onClick={() => updateField("orientation", "landscape")}
                            className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                                data.orientation === "landscape"
                                    ? "bg-primary/10 border-primary text-primary font-black shadow-xs"
                                    : "bg-muted/40 border-border text-foreground hover:border-primary/40"
                            }`}
                        >
                            <RotateCw className="size-4.5 shrink-0" />
                            <div>
                                <span className="text-xs font-bold block">{t("landscape")} (297×210)</span>
                                <span className="text-[10px] text-muted-foreground block">A4 Landscape ({t("rotated")})</span>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Headline Banner Style Chips */}
                <div className="space-y-1.5 pb-2 border-b border-border/60">
                    <label className="text-xs font-bold text-muted-foreground">
                        {t("bannerStyle")}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                        {bannerTitles.map((item, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                    updateField("titleEn", item.en);
                                    updateField("titleBn", item.bn);
                                }}
                                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer border ${
                                    data.titleBn === item.bn || data.titleEn === item.en
                                        ? "bg-foreground text-background border-foreground shadow-xs"
                                        : "bg-muted/40 border-border text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                {isBn ? item.bn : item.en}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tenant Category Chips */}
                <div className="space-y-1.5 pb-2 border-b border-border/60">
                    <label className="text-xs font-bold text-muted-foreground">
                        {t("tenantCategory")}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                        {tenantOptions.map((item) => {
                            const isSelected = data.tenantType === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => updateField("tenantType", item.id)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                                        isSelected
                                            ? "bg-primary text-primary-foreground border-primary shadow-xs"
                                            : "bg-muted/40 border-border text-foreground hover:border-primary/40"
                                    }`}
                                >
                                    {item.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Month of Availability */}
                <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground block">
                        {t("availableMonth")}
                    </label>
                    <input
                        type="text"
                        value={isBn ? data.monthBn : data.monthEn}
                        onChange={(e) => {
                            if (isBn) updateField("monthBn", e.target.value);
                            else updateField("monthEn", e.target.value);
                        }}
                        placeholder={t("availableMonthPlaceholder")}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-muted/40 border border-border text-xs font-semibold text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                    />
                </div>
            </div>

            {/* 2. Room & Space Specifications */}
            <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border shadow-xs space-y-4">
                <h3 className="text-sm font-black text-foreground flex items-center gap-2">
                    <Building2 className="size-4 text-emerald-600" />
                    <span>{t("sectionRooms")}</span>
                </h3>

                {/* Steppers */}
                <div className="grid grid-cols-3 gap-2.5">
                    {/* Bedrooms */}
                    <div className="p-2.5 rounded-xl bg-muted/40 border border-border text-center space-y-1.5">
                        <span className="text-[11px] font-bold text-muted-foreground block">
                            {t("bedrooms")}
                        </span>
                        <div className="flex items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => updateField("bedrooms", Math.max(1, data.bedrooms - 1))}
                                className="size-7 rounded-lg bg-card border border-border flex items-center justify-center text-foreground hover:bg-muted cursor-pointer"
                            >
                                <Minus className="size-3" />
                            </button>
                            <span className="text-sm font-black font-mono min-w-5">
                                {isBn ? toBengaliDigits(data.bedrooms) : data.bedrooms}
                            </span>
                            <button
                                type="button"
                                onClick={() => updateField("bedrooms", data.bedrooms + 1)}
                                className="size-7 rounded-lg bg-card border border-border flex items-center justify-center text-foreground hover:bg-muted cursor-pointer"
                            >
                                <Plus className="size-3" />
                            </button>
                        </div>
                    </div>

                    {/* Bathrooms */}
                    <div className="p-2.5 rounded-xl bg-muted/40 border border-border text-center space-y-1.5">
                        <span className="text-[11px] font-bold text-muted-foreground block">
                            {t("bathrooms")}
                        </span>
                        <div className="flex items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => updateField("bathrooms", Math.max(1, data.bathrooms - 1))}
                                className="size-7 rounded-lg bg-card border border-border flex items-center justify-center text-foreground hover:bg-muted cursor-pointer"
                            >
                                <Minus className="size-3" />
                            </button>
                            <span className="text-sm font-black font-mono min-w-5">
                                {isBn ? toBengaliDigits(data.bathrooms) : data.bathrooms}
                            </span>
                            <button
                                type="button"
                                onClick={() => updateField("bathrooms", data.bathrooms + 1)}
                                className="size-7 rounded-lg bg-card border border-border flex items-center justify-center text-foreground hover:bg-muted cursor-pointer"
                            >
                                <Plus className="size-3" />
                            </button>
                        </div>
                    </div>

                    {/* Balconies */}
                    <div className="p-2.5 rounded-xl bg-muted/40 border border-border text-center space-y-1.5">
                        <span className="text-[11px] font-bold text-muted-foreground block">
                            {t("balconies")}
                        </span>
                        <div className="flex items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => updateField("balconies", Math.max(0, data.balconies - 1))}
                                className="size-7 rounded-lg bg-card border border-border flex items-center justify-center text-foreground hover:bg-muted cursor-pointer"
                            >
                                <Minus className="size-3" />
                            </button>
                            <span className="text-sm font-black font-mono min-w-5">
                                {isBn ? toBengaliDigits(data.balconies) : data.balconies}
                            </span>
                            <button
                                type="button"
                                onClick={() => updateField("balconies", data.balconies + 1)}
                                className="size-7 rounded-lg bg-card border border-border flex items-center justify-center text-foreground hover:bg-muted cursor-pointer"
                            >
                                <Plus className="size-3" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Floor Level */}
                <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground block">
                        {t("floor")}
                    </label>
                    <input
                        type="text"
                        value={isBn ? data.floorBn : data.floorEn}
                        onChange={(e) => {
                            if (isBn) updateField("floorBn", e.target.value);
                            else updateField("floorEn", e.target.value);
                        }}
                        placeholder={t("floorPlaceholder")}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-muted/40 border border-border text-xs font-semibold text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                    />
                </div>

                {/* Drawing / Dining, Lift, Generator Toggles */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                    <label className="p-2.5 rounded-xl border border-border bg-muted/20 flex items-center gap-2 cursor-pointer hover:bg-muted/40">
                        <input
                            type="checkbox"
                            checked={data.hasDrawingDining}
                            onChange={(e) => updateField("hasDrawingDining", e.target.checked)}
                            className="size-4 rounded accent-primary cursor-pointer"
                        />
                        <span className="text-xs font-bold text-foreground">{t("drawingDining")}</span>
                    </label>

                    <label className="p-2.5 rounded-xl border border-border bg-muted/20 flex items-center gap-2 cursor-pointer hover:bg-muted/40">
                        <input
                            type="checkbox"
                            checked={data.hasLift}
                            onChange={(e) => updateField("hasLift", e.target.checked)}
                            className="size-4 rounded accent-primary cursor-pointer"
                        />
                        <span className="text-xs font-bold text-foreground">{t("lift")}</span>
                    </label>

                    <label className="p-2.5 rounded-xl border border-border bg-muted/20 flex items-center gap-2 cursor-pointer hover:bg-muted/40">
                        <input
                            type="checkbox"
                            checked={data.hasGenerator}
                            onChange={(e) => updateField("hasGenerator", e.target.checked)}
                            className="size-4 rounded accent-primary cursor-pointer"
                        />
                        <span className="text-xs font-bold text-foreground">{t("generator")}</span>
                    </label>

                    <label className="p-2.5 rounded-xl border border-border bg-muted/20 flex items-center gap-2 cursor-pointer hover:bg-muted/40">
                        <input
                            type="checkbox"
                            checked={data.hasParking}
                            onChange={(e) => updateField("hasParking", e.target.checked)}
                            className="size-4 rounded accent-primary cursor-pointer"
                        />
                        <span className="text-xs font-bold text-foreground">{t("parking")}</span>
                    </label>
                </div>

                {/* Gas Supply Radios */}
                <div className="space-y-1.5 pt-1">
                    <label className="text-xs font-bold text-muted-foreground block">
                        {t("gasSupply")}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                        {gasOptions.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => updateField("gasType", item.id)}
                                className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
                                    data.gasType === item.id
                                        ? "bg-primary/10 border-primary text-primary font-black shadow-xs"
                                        : "bg-muted/30 border-border text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Custom Notes / Extra Details */}
                <div className="space-y-1 pt-1">
                    <label className="text-xs font-bold text-muted-foreground block">
                        {t("customNote")}
                    </label>
                    <input
                        type="text"
                        value={isBn ? data.customNoteBn : data.customNoteEn}
                        onChange={(e) => {
                            if (isBn) updateField("customNoteBn", e.target.value);
                            else updateField("customNoteEn", e.target.value);
                        }}
                        placeholder={isBn ? "যেমন: সার্বক্ষণিক পানির সুব্যবস্থা ও নিরিবিলি পরিবেশ" : "e.g. 24/7 continuous water & peaceful environment"}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-muted/40 border border-border text-xs font-semibold text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                    />
                </div>
            </div>

            {/* 3. Financials: Rent & Service Charge */}
            <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border shadow-xs space-y-3">
                <h3 className="text-sm font-black text-foreground">
                    {t("sectionFinancials")}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs font-bold text-muted-foreground mb-1 block">
                            {t("rent")}
                        </label>
                        <input
                            type="text"
                            value={isBn ? data.rentAmountBn : data.rentAmount}
                            onChange={(e) => {
                                if (isBn) updateField("rentAmountBn", e.target.value);
                                else updateField("rentAmount", e.target.value);
                            }}
                            placeholder={t("rentPlaceholder")}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-muted/40 border border-border text-xs font-bold font-mono text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-bold text-muted-foreground mb-1 block">
                            {t("serviceCharge")}
                        </label>
                        <input
                            type="text"
                            value={isBn ? data.serviceChargeBn : data.serviceCharge}
                            onChange={(e) => {
                                if (isBn) updateField("serviceChargeBn", e.target.value);
                                else updateField("serviceCharge", e.target.value);
                            }}
                            placeholder={t("serviceChargePlaceholder")}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-muted/40 border border-border text-xs font-semibold text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                        />
                    </div>
                </div>
            </div>

            {/* 4. Address & Contact Numbers */}
            <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border shadow-xs space-y-3">
                <h3 className="text-sm font-black text-foreground flex items-center gap-2">
                    <MapPin className="size-4 text-rose-600" />
                    <span>{t("sectionLocation")}</span>
                </h3>

                {/* Full Address */}
                <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground block">
                        {t("address")}
                    </label>
                    <input
                        type="text"
                        value={isBn ? data.addressBn : data.addressEn}
                        onChange={(e) => {
                            if (isBn) updateField("addressBn", e.target.value);
                            else updateField("addressEn", e.target.value);
                        }}
                        placeholder={t("addressPlaceholder")}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-muted/40 border border-border text-xs font-semibold text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                    />
                </div>

                {/* Primary & Secondary Phone Numbers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                        <label className="text-xs font-bold text-muted-foreground mb-1 block flex items-center gap-1">
                            <PhoneCall className="size-3 text-rose-600" />
                            <span>{t("primaryPhone")}</span>
                        </label>
                        <input
                            type="tel"
                            value={data.phonePrimary}
                            onChange={(e) => updateField("phonePrimary", e.target.value)}
                            placeholder="017XX-XXXXXX"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-muted/40 border border-border text-sm font-black font-mono text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-bold text-muted-foreground mb-1 block">
                            {t("secondaryPhone")}
                        </label>
                        <input
                            type="tel"
                            value={data.phoneSecondary}
                            onChange={(e) => updateField("phoneSecondary", e.target.value)}
                            placeholder="018XX-XXXXXX"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-muted/40 border border-border text-sm font-semibold font-mono text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                        />
                    </div>
                </div>
            </div>

            {/* 5. Smart QR Code Settings */}
            <div className="p-4 sm:p-5 rounded-2xl bg-card border border-border shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-black text-foreground flex items-center gap-2">
                            <QrCode className="size-4 text-primary" />
                            <span>{t("sectionQr")}</span>
                        </h3>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                            {t("qrDesc")}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => updateField("showQrCode", !data.showQrCode)}
                        className={`w-11 h-6 rounded-full transition-colors cursor-pointer relative p-0.5 ${
                            data.showQrCode ? "bg-primary" : "bg-muted"
                        }`}
                    >
                        <span
                            className={`size-5 rounded-full bg-white block shadow-xs transition-transform ${
                                data.showQrCode ? "translate-x-5" : "translate-x-0"
                            }`}
                        />
                    </button>
                </div>

                {data.showQrCode && (
                    <div className="pt-2 border-t border-border/60">
                        <label className="text-xs font-bold text-muted-foreground mb-1 block">
                            {t("qrTargetUrl")}
                        </label>
                        <input
                            type="url"
                            value={data.siteUrl || "https://findbookstay.com"}
                            onChange={(e) => updateField("siteUrl", e.target.value)}
                            placeholder="https://findbookstay.com"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-muted/40 border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default ToletFormEditor;
