import type { Metadata } from "next";
import { Raleway } from "next/font/google";
import "./[locale]/globals.css";
import NotFoundView from "@/components/NotFoundView";

const raleway = Raleway({
    variable: "--font-sans",
    subsets: ["latin"],
    display: "swap",
});

export const metadata: Metadata = {
    title: "404 — Page Not Found | FindBookStay",
    description: "The page you are looking for does not exist or has been moved.",
};

/**
 * Global root 404 fallback for URLs that bypass [locale] routing (e.g. paths with file extensions).
 */
export default function GlobalNotFound() {
    return (
        <html lang="en" className={`${raleway.variable} font-sans h-full antialiased`}>
            <body className="min-h-full flex flex-col bg-background text-foreground">
                <NotFoundView />
            </body>
        </html>
    );
}
