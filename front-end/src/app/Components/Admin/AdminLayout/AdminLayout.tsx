"use client";

import type { ReactNode } from "react";
import Sidebar from "./Sidebar/Sidebar";
import Header from "./Header/Header";
import styles from "./AdminLayout.module.scss";

type AdminLayoutProps = {
    children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
    return (
        <div className={styles.adminLayout}>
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