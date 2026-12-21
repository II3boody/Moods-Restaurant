import type { ReactNode } from "react";
import AdminGuard from "@/app/Components/Admin/AdminGuard/AdminGuard";
import AdminLayoutContent from "@/app/Components/Admin/AdminLayout/AdminLayout";

type AdminLayoutProps = {
    children: ReactNode;
};

export default function AdminRouteLayout({
    children,
}: AdminLayoutProps) {
    return (
        <AdminGuard>
            <AdminLayoutContent>
                {children}
            </AdminLayoutContent>
        </AdminGuard>
    );
}