"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import useAuth from "@/context/Auth/useAuth";

type AdminGuardProps = {
    children: React.ReactNode;
};

export default function AdminGuard({ children }: AdminGuardProps) {
    const router = useRouter();

    const {
        user,
        isAuthenticated,
        isLoading,
    } = useAuth();

    const isAuthorized =
        isAuthenticated &&
        user?.is_active &&
        user.role === "super_admin";

    useEffect(() => {
        if (isLoading) return;

        if (!isAuthenticated) {
            router.replace("/login");
            return;
        }

        if (!user?.is_active || user.role !== "super_admin") {
            router.replace("/");
        }
    }, [isLoading, isAuthenticated, user, router]);

    if (isLoading || !isAuthorized) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#FBB04D] border-t-transparent" />
            </div>
        );
    }

    return <>{children}</>;
}