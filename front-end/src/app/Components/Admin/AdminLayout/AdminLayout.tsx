"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { X } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import useAuth from "@/context/Auth/useAuth";
import useAuthed from "@/hooks/useAuthed";
import { fetchAdminCached } from "@/lib/admin-cache";
import {
    getNotificationCounts,
    type NotificationCounts,
} from "@/services/notifications";
import { getOrders } from "@/services/orders";
import { getOverviewData } from "@/services/admin";
import { getAdminCategories, getAdminProducts } from "@/services/products";
import { getCatalog } from "@/services/catalog";
import { getSiteSettings } from "@/services/settings";
import {
    getAdminReviews,
    getMessages,
    getUsers,
} from "@/services/admin-pages";
import Sidebar from "./Sidebar/Sidebar";
import Header from "./Header/Header";
import styles from "./AdminLayout.module.scss";

const ADMIN_ROUTES = [
    "/admin",
    "/admin/orders",
    "/admin/products",
    "/admin/categories",
    "/admin/bundles",
    "/admin/users",
    "/admin/reviews",
    "/admin/messages",
    "/admin/settings",
] as const;

/**
 * Dashboard shell for both roles:
 * - super admin sees every panel, admin sees the day-to-day panels
 * - notification counts feed the bell and the sidebar badges (30s poll)
 * - on first entry every panel's code is prefetched and its first page
 *   of data is warmed into the admin cache, so switching panels is instant
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
    const locale = useLocale();
    const isArabic = locale === "ar";
    const t = useTranslations("Admin.Layout");
    const router = useRouter();
    const pathname = usePathname();
    const { user } = useAuth();
    const authed = useAuthed();
    const [menuOpen, setMenuOpen] = useState(false);
    const [counts, setCounts] = useState<NotificationCounts | null>(null);

    const refreshCounts = useCallback(() => {
        authed((token) => getNotificationCounts(token))
            .then(setCounts)
            .catch(() => {
                // Older back-end: badges just stay hidden.
            });
    }, [authed]);

    // Counts now, then every 30 seconds and whenever the tab regains focus.
    useEffect(() => {
        refreshCounts();
        const timer = setInterval(refreshCounts, 30_000);
        window.addEventListener("focus", refreshCounts);
        return () => {
            clearInterval(timer);
            window.removeEventListener("focus", refreshCounts);
        };
    }, [refreshCounts]);

    // Prefetch every panel's code + warm the data cache once per entry.
    useEffect(() => {
        ADMIN_ROUTES.forEach((route) => router.prefetch(route));

        const isSuper = user?.role === "super_admin";
        let pageSize = 50;
        try {
            pageSize = Number(localStorage.getItem("moods-admin-page-size")) || 50;
        } catch {
            // Private mode fallback
        }

        const warm = (key: string, loader: (token: string) => Promise<unknown>) =>
            fetchAdminCached(key, () => authed(loader)).catch(() => undefined);

        warm(
            `overview:${isSuper ? "super" : "admin"}`,
            (token) => getOverviewData(token, isSuper)
        );
        warm("orders:all:1", (token) => getOrders(token, { page: 1, size: 15 }));
        warm("categories:admin", () => getAdminCategories());
        warm(`products:${pageSize}:all::1`, () =>
            getAdminProducts({ page: 1, size: pageSize })
        );
        warm("catalog:/categories", (token) => getCatalog("/categories", token));
        warm("catalog:/bundles", (token) => getCatalog("/bundles", token));
        warm("reviews:pending:1", (token) =>
            getAdminReviews(token, { is_approved: false, page: 1, size: 15 })
        );
        warm("messages:all:1", (token) =>
            getMessages(token, { page: 1, size: 15 })
        );
        warm("settings:site", (token) => getSiteSettings(token));
        if (isSuper) {
            warm("users:all::1", (token) => getUsers(token, { page: 1, size: 15 }));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Lock page scroll while the mobile drawer is open; Esc closes it.
    useEffect(() => {
        if (!menuOpen) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setMenuOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener("keydown", onKey);
        };
    }, [menuOpen]);

    return (
        <div className={styles.adminLayout} dir={isArabic ? "rtl" : "ltr"}>
            <Sidebar
                open={menuOpen}
                counts={counts}
                onNavigate={() => setMenuOpen(false)}
            />

            {menuOpen && (
                <button
                    type="button"
                    className={styles.overlay}
                    aria-label={t("closeMenu")}
                    onClick={() => setMenuOpen(false)}
                >
                    <X size={20} />
                </button>
            )}

            <div className={styles.mainWrapper}>
                <Header
                    onOpenMenu={() => setMenuOpen(true)}
                    unreadNotifications={counts?.total ?? 0}
                    onCountsChanged={refreshCounts}
                />
                <main key={pathname} className={styles.mainContent}>
                    {children}
                </main>
            </div>
        </div>
    );
}
