"use client";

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
    ArrowLeft
} from "lucide-react";

import { Link, usePathname } from "@/i18n/navigation";
import styles from "./Sidebar.module.scss";

const navigationItems = [
    {
        label: "Overview",
        href: "/admin",
        icon: LayoutDashboard,
    },
    {
        label: "Orders",
        href: "/admin/orders",
        icon: ShoppingBag,
    },
    {
        label: "Products",
        href: "/admin/products",
        icon: Package,
    },
    {
        label: "Categories",
        href: "/admin/categories",
        icon: Tags,
    },
    {
        label: "Bundles & Offers",
        href: "/admin/bundles",
        icon: Layers,
    },
    {
        label: "Users",
        href: "/admin/users",
        icon: Users,
    },
    {
        label: "Reviews",
        href: "/admin/reviews",
        icon: Star,
    },
    {
        label: "Messages",
        href: "/admin/messages",
        icon: MessageSquare,
    },
    {
        label: "Settings",
        href: "/admin/settings",
        icon: Settings,
    },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className={styles.sidebar}>
            <div className={styles.logo}>
                <span>MOODS</span>
                <small>ADMIN PANEL</small>
            </div>

            <nav className={styles.navigation}>
                <span className={styles.navLabel}>
                    MENU
                </span>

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
                            className={`${styles.navItem} ${isActive ? styles.active : ""
                                }`}
                        >
                            <Icon size={20} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className={styles.sidebarFooter}>
                <span>MOODS Restaurant</span>
                <small>Management System</small>

                <Link href="/" className={styles.backToSite}>
                    <ArrowLeft size={17} />
                    <span>Back to Website</span>
                </Link>
            </div>
        </aside>
    );
}