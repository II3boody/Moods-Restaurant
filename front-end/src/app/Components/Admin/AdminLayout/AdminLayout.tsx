"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { X } from "lucide-react";
import Sidebar from "./Sidebar/Sidebar";
import Header from "./Header/Header";
import styles from "./AdminLayout.module.scss";

type AdminLayoutProps = {
    children: ReactNode;
};

/**
 * Simple, practical dashboard shell: a slim sidebar on desktop,
 * a slide-in drawer on mobile, a sticky compact header, and the
 * content in one centered column.
 */
export default function AdminLayout({ children }: AdminLayoutProps) {
    const locale = useLocale();
    const isArabic = locale === "ar";
    const t = useTranslations("Admin.Layout");
    const [menuOpen, setMenuOpen] = useState(false);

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
            <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />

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
                <Header onOpenMenu={() => setMenuOpen(true)} />
                <main className={styles.mainContent}>{children}</main>
            </div>
        </div>
    );
}
