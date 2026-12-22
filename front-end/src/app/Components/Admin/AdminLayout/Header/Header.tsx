"use client";

import { Menu, Store } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import NotificationsBell from "./NotificationsBell";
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

type HeaderProps = {
    onOpenMenu: () => void;
    unreadNotifications: number;
    onCountsChanged: () => void;
};

export default function Header({
    onOpenMenu,
    unreadNotifications,
    onCountsChanged,
}: HeaderProps) {
    const pathname = usePathname();
    const locale = useLocale();
    const isArabic = locale === "ar";
    const t = useTranslations("Admin.Layout");

    const titleKey = pageTitleKeys[pathname];
    const pageTitle = titleKey ? t(`titles.${titleKey}`) : t("defaultTitle");

    return (
        <header className={styles.header} dir={isArabic ? "rtl" : "ltr"}>
            <div className={styles.pageInfo}>
                <button
                    type="button"
                    className={styles.menuButton}
                    onClick={onOpenMenu}
                    aria-label={t("openMenu")}
                >
                    <Menu size={20} />
                </button>
                <div>
                    <span>{t("breadcrumb")}</span>
                    <h1>{pageTitle}</h1>
                </div>
            </div>

            <div className={styles.headerActions}>
                <NotificationsBell
                    ar={isArabic}
                    unread={unreadNotifications}
                    onCountsChanged={onCountsChanged}
                />
                <Link
                    href="/"
                    className={styles.backToSite}
                    aria-label={t("backToSite")}
                    title={t("backToSite")}
                >
                    <Store size={20} />
                </Link>
            </div>
        </header>
    );
}
