"use client";

import type { ReactNode } from "react";
import { useLocale } from "next-intl";
import Sidebar from "./Sidebar/Sidebar";
import Header from "./Header/Header";
import styles from "./AdminLayout.module.scss";

type AdminLayoutProps = {
    children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
    const locale = useLocale();
    const isArabic = locale === "ar";

    return (
        <div className={styles.adminLayout} dir={isArabic ? "rtl" : "ltr"}>
            <Sidebar />

            <div className={styles.mainWrapper}>
                <Header />

                <main className={styles.mainContent}>
                    {children}
                </main>
            </div>
        </div>
    );
}
