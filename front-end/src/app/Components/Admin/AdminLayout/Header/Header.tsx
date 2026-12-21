"use client";

import { LogOut } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import useAuth from "@/context/Auth/useAuth";
import styles from "./Header.module.scss";

const pageTitles: Record<string, string> = {
    "/admin": "Overview",
    "/admin/orders": "Orders",
    "/admin/products": "Products",
    "/admin/categories": "Categories",
    "/admin/bundles": "Bundles & Offers",
    "/admin/users": "Users Management",
    "/admin/reviews": "Reviews",
    "/admin/messages": "Contact Messages",
    "/admin/settings": "Settings",
};

export default function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuth();

    const pageTitle =
        pageTitles[pathname] ?? "Admin Dashboard";

    const handleLogout = () => {
        logout();
        router.replace("/login");
    };

    return (
        <header className={styles.header}>
            <div className={styles.pageInfo}>
                <span>MOODS / ADMIN</span>
                <h1>{pageTitle}</h1>
            </div>

            <div className={styles.headerActions}>
                <div className={styles.userInfo}>
                    <div className={styles.avatar}>
                        {user?.full_name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <strong>{user?.full_name}</strong>
                        <span>Super Admin</span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Logout"
                    title="Logout"
                >
                    <LogOut size={19} />
                </button>
            </div>
        </header>
    );
}