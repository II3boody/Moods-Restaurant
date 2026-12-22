"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import useAuth from "@/context/Auth/useAuth";

type AdminGuardProps = {
    children: React.ReactNode;
};

export default function AdminGuard({ children }: AdminGuardProps) {
    const router = useRouter();
    const pathname = usePathname();

    const {
        user,
        isAuthenticated,
        isLoading,
    } = useAuth();

    const isStaff =
        isAuthenticated &&
        user?.is_active &&
        (user.role === "super_admin" || user.role === "admin");
    // The Users panel belongs to the super admin dashboard only.
    const superOnlyPage = pathname.startsWith("/admin/users");
    const isAuthorized =
        isStaff && (!superOnlyPage || user?.role === "super_admin");

    useEffect(() => {
        if (isLoading) return;

        if (!isAuthenticated) {
            router.replace("/login");
            return;
        }

        if (!user?.is_active || (user.role !== "super_admin" && user.role !== "admin")) {
            router.replace("/");
            return;
        }
        if (superOnlyPage && user.role !== "super_admin") {
            router.replace("/admin");
        }
    }, [isLoading, isAuthenticated, user, router, superOnlyPage]);

    if (isLoading || !isAuthorized) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#FBB04D] border-t-transparent" />
            </div>
        );
    }

    return <>{children}</>;
}