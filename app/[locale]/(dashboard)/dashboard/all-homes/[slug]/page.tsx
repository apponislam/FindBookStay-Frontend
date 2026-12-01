import React from "react";
import { HomeDetailsView } from "@/components/dashboard/all-homes/home-details/HomeDetailsView";

interface PageProps {
    params: Promise<{ slug: string }>;
}

export default async function HomeDetailsPage({ params }: PageProps) {
    const { slug } = await params;
    return <HomeDetailsView idOrSlug={decodeURIComponent(slug)} />;
}

