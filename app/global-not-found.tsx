import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { Raleway } from "next/font/google";
import "./[locale]/globals.css";
import NotFoundView from "@/components/NotFoundView";
import bnMessages from "@/messages/bn.json";
import enMessages from "@/messages/en.json";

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
 * Resolves locale from NEXT_LOCALE cookie or Accept-Language, defaulting to "bn".
 */
export default async function GlobalNotFound() {
    const cookieStore = await cookies();
    const headerList = await headers();
    const cookieLocale = cookieStore.get("NEXT_LOCALE")?.value;
    const acceptLang = headerList.get("accept-language")?.toLowerCase() ?? "";

    const locale =
        cookieLocale === "en" || cookieLocale === "bn"
            ? cookieLocale
            : acceptLang.startsWith("en")
              ? "en"
              : "bn";

    const msg = locale === "en" ? enMessages.NotFound : bnMessages.NotFound;

    return (
        <html lang={locale} className={`${raleway.variable} font-sans h-full antialiased`}>
            <body className="min-h-full flex flex-col bg-background text-foreground">
                <NotFoundView
                    locale={locale}
                    code={msg.code}
                    title={msg.title}
                    description={msg.description}
                    backHome={msg.backHome}
                    copyright={msg.copyright}
                />
            </body>
        </html>
    );
}
