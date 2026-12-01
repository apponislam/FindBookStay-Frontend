import React from "react";
import { getLocale, getTranslations } from "next-intl/server";
import NotFoundView from "@/components/NotFoundView";

const NotFound = async () => {
    const locale = await getLocale();
    const t = await getTranslations("NotFound");

    return (
        <NotFoundView
            locale={locale}
            code={t("code")}
            title={t("title")}
            description={t("description")}
            backHome={t("backHome")}
            copyright={t("copyright")}
        />
    );
};

export default NotFound;
