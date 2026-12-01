import { notFound } from "next/navigation";

/**
 * Catch-all route inside [locale] so any unmatched localized or middleware-rewritten path
 * invokes Next.js notFound() and renders app/[locale]/not-found.tsx with full layout/theme.
 */
export default function CatchAllNotFoundPage() {
    notFound();
}
