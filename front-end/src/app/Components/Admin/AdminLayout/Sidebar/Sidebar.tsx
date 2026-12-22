"use client";

import { useLocale, useTranslations } from "next-intl";
import {
    Flame,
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

type SidebarProps = {
    open: boolean;
    onNavigate: () => void;
};

export default function Sidebar({ open, onNavigate }: SidebarProps) {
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
                <span className={styles.logoMark}>
                    <Flame size={20} />
                </span>
                <span className={styles.logoText}>
                    <strong>MOODS</strong>
                    <small>{t("panelSubtitle")}</small>
                </span>
            </div>

            <nav className={styles.navigation} aria-label={t("menuLabel")}>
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
                            onClick={onNavigate}
                            aria-current={isActive ? "page" : undefined}
                            className={`${styles.navItem} ${isActive ? styles.active : ""}`}
                        >
                            <Icon size={19} />
                            <span>{t(`nav.${item.key}`)}</span>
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
                        <small>{t("superAdmin")}</small>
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
