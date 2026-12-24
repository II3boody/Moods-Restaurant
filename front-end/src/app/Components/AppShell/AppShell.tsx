"use client";

import { usePathname } from "@/i18n/navigation";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import { useEffect, type ReactNode } from "react";

type AppShellProps = {
    children: ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
    const pathname = usePathname();

    // Locale switches can remount the document and drop data-theme;
    // re-apply the saved choice whenever the route changes.
    useEffect(() => {
        try {
            if (localStorage.getItem("moods-theme") === "dark") {
                document.documentElement.dataset.theme = "dark";
            } else {
                delete document.documentElement.dataset.theme;
            }
        } catch {
            // Private mode: nothing saved to re-apply.
        }
    }, [pathname]);

    const isAdminRoute = pathname.startsWith("/admin");

    if (isAdminRoute) {
        return <>{children}</>;
    }

    return (
        <>
            <Navbar />

            <div className="flex-1">
                {children}
            </div>

            <Footer />
        </>
    );
}