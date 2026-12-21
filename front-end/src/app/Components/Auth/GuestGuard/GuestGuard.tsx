"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "@/i18n/navigation";
import useAuth from "@/context/Auth/useAuth";

type GuestGuardProps = {
    children: ReactNode;
};

export default function GuestGuard({ children }: GuestGuardProps) {
    const router = useRouter();
    const { user, isAuthenticated, isLoading } = useAuth();

    const isAdmin = Boolean(
        isAuthenticated &&
        user?.is_active &&
        user.role === "super_admin"
    );

    useEffect(() => {
        if (isLoading || !isAuthenticated) return;

        router.replace(isAdmin ? "/admin" : "/");
    }, [isLoading, isAuthenticated, isAdmin, router]);

    if (isLoading || isAuthenticated) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#FBB04D] border-t-transparent" />
            </div>
        );
    }

    return <>{children}</>;
}
