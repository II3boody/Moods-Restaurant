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
import Image from "next/image";

import useAuth from "@/context/Auth/useAuth";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import type { NotificationCounts } from "@/services/notifications";
import styles from "./Sidebar.module.scss";

// superOnly panels belong to the super admin dashboard; the admin
// dashboard keeps the day-to-day panels (orders, menu, reviews, messages).
const navigationItems = [
    { key: "overview", href: "/admin", icon: LayoutDashboard, superOnly: false },
    { key: "orders", href: "/admin/orders", icon: ShoppingBag, superOnly: false },
    { key: "products", href: "/admin/products", icon: Package, superOnly: false },
    { key: "categories", href: "/admin/categories", icon: Tags, superOnly: false },
    { key: "bundles", href: "/admin/bundles", icon: Layers, superOnly: false },
    { key: "users", href: "/admin/users", icon: Users, superOnly: true },
    { key: "reviews", href: "/admin/reviews", icon: Star, superOnly: false },
    { key: "messages", href: "/admin/messages", icon: MessageSquare, superOnly: false },
    { key: "settings", href: "/admin/settings", icon: Settings, superOnly: false },
] as const;

const badgeFor = (
    key: string,
    counts: NotificationCounts | null
): number => {
    if (!counts) return 0;
    switch (key) {
        case "orders":
            return counts.pending_orders;
        case "reviews":
            return counts.pending_reviews;
        case "messages":
            return counts.unread_messages + counts.complaints;
        default:
            return 0;
    }
};

type SidebarProps = {
    open: boolean;
    counts: NotificationCounts | null;
    onNavigate: () => void;
};

export default function Sidebar({ open, counts, onNavigate }: SidebarProps) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuth();
    const locale = useLocale();
    const isArabic = locale === "ar";
    const t = useTranslations("Admin.Layout");

    return (
        <aside
            className={`${styles.sidebar} ${open ? styles.open : ""}`}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.logo}>
                <Image
                    src="/logo-white.png"
                    alt=""
                    aria-hidden="true"
                    width={40}
                    height={40}
                    className={styles.logoMark}
                />
                <span className={styles.logoText}>
                    <strong>MOODS</strong>
                    <small>{t("panelSubtitle")}</small>
                </span>
            </div>

            <nav className={styles.navigation} aria-label={t("menuLabel")}>
                {navigationItems
                    .filter(
                        (item) =>
                            !item.superOnly || user?.role === "super_admin"
                    )
                    .map((item) => {
                    const Icon = item.icon;
                    const isActive =
                        item.href === "/admin"
                            ? pathname === "/admin"
                            : pathname.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={onNavigate}
                            aria-current={isActive ? "page" : undefined}
                            className={`${styles.navItem} ${isActive ? styles.active : ""}`}
                        >
                            <Icon size={19} />
                            <span>{t(`nav.${item.key}`)}</span>
                            {badgeFor(item.key, counts) > 0 && (
                                <span className={styles.navBadge}>
                                    {badgeFor(item.key, counts) > 99
                                        ? "99+"
                                        : badgeFor(item.key, counts)}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className={styles.sidebarFooter}>
                <div className={styles.userInfo}>
                    <span className={styles.avatar}>
                        {user?.full_name?.charAt(0).toUpperCase() ?? "M"}
                    </span>
                    <span className={styles.userText}>
                        <strong>{user?.full_name}</strong>
                        <small>
                            {user?.role === "super_admin"
                                ? t("superAdmin")
                                : isArabic
                                  ? "أدمن"
                                  : "Admin"}
                        </small>
                    </span>
                </div>

                <button
                    type="button"
                    className={styles.logout}
                    onClick={() => {
                        logout();
                        router.replace("/login");
                    }}
                >
                    <LogOut size={17} />
                    <span>{t("logout")}</span>
                </button>
            </div>
        </aside>
    );
}
