"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Building2, ImageIcon, PlayCircle } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import { toBengaliDigits } from "@/lib/utils";

interface HomeMediaGalleryProps {
    title: string;
    images: string[];
    videoUrl?: string;
}

/**
 * Reusable photo gallery & video preview component for Home Details.
 */
export const HomeMediaGallery = ({ title, images, videoUrl }: HomeMediaGalleryProps) => {
    const { isBn } = useLocale();
    const [activeIndex, setActiveIndex] = useState(0);

    const safeIndex = activeIndex < images.length ? activeIndex : 0;
    const activeUrl = images[safeIndex];

    return (
        <div className="rounded-3xl bg-surface border border-border overflow-hidden shadow-xs">
            {/* Main Image Frame */}
            <div className="relative aspect-video sm:aspect-21/10 bg-surface-secondary flex items-center justify-center overflow-hidden">
                {activeUrl ? (
                    <Image src={activeUrl} alt={title} fill unoptimized className="object-cover" priority />
                ) : (
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground p-6">
                        <Building2 className="size-10 opacity-50" />
                        <span className="text-xs font-semibold">{isBn ? "কোনো ছবি আপলোড করা হয়নি" : "No images uploaded"}</span>
                    </div>
                )}

                <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 text-white text-xs font-bold backdrop-blur-xs">
                        <ImageIcon className="size-3.5" />
                        <span>{images.length > 0 ? (isBn ? `${toBengaliDigits(safeIndex + 1)} / ${toBengaliDigits(images.length)}` : `${safeIndex + 1} / ${images.length} Photos`) : "0 Photos"}</span>
                    </span>

                    {videoUrl && (
                        <a href={videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-bold shadow-sm hover:bg-primary-hover transition-colors">
                            <PlayCircle className="size-3.5" />
                            <span>{isBn ? "ভিডিও দেখুন" : "Watch Video"}</span>
                        </a>
                    )}
                </div>
            </div>

            {/* Thumbnail Strip */}
            {images.length > 1 && (
                <div className="p-3 border-t border-border bg-surface-secondary/40 flex items-center gap-2 overflow-x-auto scrollbar-thin">
                    {images.map((url, idx) => {
                        const active = idx === safeIndex;
                        return (
                            <button key={url} type="button" onClick={() => setActiveIndex(idx)} className={`relative w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${active ? "border-primary ring-2 ring-primary/25" : "border-transparent opacity-70 hover:opacity-100"}`}>
                                <Image src={url} alt={`${title} ${idx + 1}`} fill unoptimized className="object-cover" />
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default HomeMediaGallery;
