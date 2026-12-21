"use client";

import { usePathname } from "@/i18n/navigation";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import type { ReactNode } from "react";

type AppShellProps = {
    children: ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
    const pathname = usePathname();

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