"use client";

import { ArrowLeft, ArrowRight, Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import useAuth from "@/context/Auth/useAuth";
import styles from "./Header.module.scss";

const pageTitleKeys: Record<string, string> = {
    "/admin": "overview",
    "/admin/orders": "orders",
    "/admin/products": "products",
    "/admin/categories": "categories",
    "/admin/bundles": "bundles",
    "/admin/users": "users",
    "/admin/reviews": "reviews",
    "/admin/messages": "messages",
    "/admin/settings": "settings",
};

export default function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const locale = useLocale();
    const isArabic = locale === "ar";
    const t = useTranslations("Admin.Layout");
    const { user } = useAuth();

    const titleKey = pageTitleKeys[pathname];
    const pageTitle = titleKey ? t(`titles.${titleKey}`) : t("defaultTitle");

    const nextLocale = isArabic ? "en" : "ar";

    const handleToggleLanguage = () => {
        router.replace(pathname, { locale: nextLocale });
    };

    return (
        <header className={styles.header} dir={isArabic ? "rtl" : "ltr"}>
            <div className={styles.pageInfo}>
                <span>{t("breadcrumb")}</span>
                <h1>{pageTitle}</h1>
            </div>

            <div className={styles.headerActions}>
                <Link href="/" className={styles.backToSite}>
                    {isArabic ? <ArrowRight size={17} /> : <ArrowLeft size={17} />}
                    <span>{t("backToSite")}</span>
                </Link>

                <div className={styles.userInfo}>
                    <div className={styles.avatar}>
                        {user?.full_name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <strong>{user?.full_name}</strong>
                        <span>{t("superAdmin")}</span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleToggleLanguage}
                    aria-label={t("switchLanguage")}
                    title={t("switchLanguage")}
                >
                    <Languages size={19} />
                </button>

            </div>
        </header>
    );
}
