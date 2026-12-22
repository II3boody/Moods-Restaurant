"use client";

import { useLocale, useTranslations } from "next-intl";
import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Tags,
    Layers,
    Users,
    Star,
    MessageSquare,
    Settings,
    LogOut,
} from "lucide-react";

import useAuth from "@/context/Auth/useAuth";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import styles from "./Sidebar.module.scss";

const navigationItems = [
    { key: "overview", href: "/admin", icon: LayoutDashboard },
    { key: "orders", href: "/admin/orders", icon: ShoppingBag },
    { key: "products", href: "/admin/products", icon: Package },
    { key: "categories", href: "/admin/categories", icon: Tags },
    { key: "bundles", href: "/admin/bundles", icon: Layers },
    { key: "users", href: "/admin/users", icon: Users },
    { key: "reviews", href: "/admin/reviews", icon: Star },
    { key: "messages", href: "/admin/messages", icon: MessageSquare },
    { key: "settings", href: "/admin/settings", icon: Settings },
] as const;

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { logout } = useAuth();
    const locale = useLocale();
    const isArabic = locale === "ar";
    const t = useTranslations("Admin.Layout");

    return (
        <aside className={styles.sidebar} dir={isArabic ? "rtl" : "ltr"}>
            <div className={styles.logo}>
                <span>MOODS</span>
                <small>{t("panelSubtitle")}</small>
            </div>

            <nav className={styles.navigation}>
                <span className={styles.navLabel}>{t("menuLabel")}</span>

                {navigationItems.map((item) => {
                    const Icon = item.icon;

                    const isActive =
                        item.href === "/admin"
                            ? pathname === "/admin"
                            : pathname.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`${styles.navItem} ${
                                isActive ? styles.active : ""
                            }`}
                        >
                            <Icon size={20} />
                            <span>{t(`nav.${item.key}`)}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className={styles.sidebarFooter}>
                <span>{t("footerBrand")}</span>
                <small>{t("footerSystem")}</small>

                <button type="button" className={styles.logout}
                    onClick={() => { logout(); router.replace("/login"); }}>
                    <LogOut size={17} />
                    <span>{t("logout")}</span>
                </button>
            </div>
        </aside>
    );
}
