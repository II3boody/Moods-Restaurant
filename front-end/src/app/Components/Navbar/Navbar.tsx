

"use client";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { UserRound, ShoppingBag } from "lucide-react";
import useAuth from "@/context/Auth/useAuth";
import useCart from "@/context/Cart/useCart";
import LanguageSwitcher from "../LanguageSwitcher/LanguageSwitcher";
import Image from "next/image";

const links = [
    { href: "/", key: "home" },
    { href: "/menu", key: "menu" },
    { href: "/about", key: "about" },
    { href: "/contact", key: "contact" },
] as const;

export default function Navbar() {
    const t = useTranslations("Navbar");
    const pathname = usePathname();
    const { user, isAuthenticated } = useAuth();
    const { cartData } = useCart();
    const cartCount = cartData?.items_count ?? 0;

    const isStaff = Boolean(
        isAuthenticated &&
        user?.is_active &&
        (user.role === "admin" || user.role === "super_admin")
    );

    const accountHref = !isAuthenticated
        ? "/login"
        : !user?.is_active
            ? "/"
            : isStaff
                ? "/admin"
                : "/dashboard";

    const accountLabel = !isAuthenticated
        ? "Account"
        : isStaff
            ? "Dashboard"
            : user?.full_name || "Account";

    return (
        <header className="sticky top-0 z-40 bg-ink text-white">
            <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
                {/* Logo */}
                <Link href="/" aria-label="MOODS home">
                    <Image
                        src="/logo-white.png"
                        alt="MOODS"
                        width={44}
                        height={44}
                        priority
                        className="h-11 w-11 object-contain"
                    />
                </Link>

                {/* Desktop Navigation */}
                <nav aria-label="Main" className="hidden flex-1 gap-1 md:flex">
                    {links.map(({ href, key }) => {
                        const isActive =
                            pathname === href ||
                            (href !== "/" && pathname.startsWith(`${href}/`));

                        return (
                            <Link
                                key={href}
                                href={href}
                                className={`rounded-ctl px-3 py-2 text-sm font-medium transition-colors ${isActive
                                    ? "text-flame"
                                    : "text-white/80 hover:text-white"
                                    }`}
                            >
                                {t(key)}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex-1 md:hidden" />

                {/* Actions */}
                <div className="flex items-center gap-1">
                    <LanguageSwitcher />

                    <Link
                        href={accountHref}
                        className="relative rounded-ctl p-2 transition-colors hover:bg-ink-3"
                        aria-label={accountLabel}
                        title={accountLabel}
                    >
                        <UserRound
                            size={20}
                            className={isAuthenticated ? "text-flame" : undefined}
                        />
                        {isAuthenticated && (
                            <span
                                aria-hidden="true"
                                className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-flame ring-2 ring-ink"
                            />
                        )}
                    </Link>

                    <Link
                        href="/cart"
                        className="relative rounded-ctl p-2 transition-colors hover:bg-ink-3"
                        aria-label={cartCount > 0 ? `${t("cart")} (${cartCount})` : t("cart")}
                        title={t("cart")}
                    >
                        <ShoppingBag size={20} className={cartCount > 0 ? "text-flame" : undefined} />
                        {cartCount > 0 && (
                            <span
                                aria-hidden="true"
                                className="absolute -end-0.5 -top-0.5 grid min-h-[18px] min-w-[18px] place-items-center rounded-full bg-flame px-1 text-[0.65rem] font-extrabold text-ink ring-2 ring-ink"
                            >
                                {cartCount}
                            </span>
                        )}
                    </Link>
                </div>
            </div>

            {/* Mobile Navigation */}
            <nav
                aria-label="Mobile"
                className="flex gap-1 overflow-x-auto px-3 pb-2 md:hidden"
            >
                {links.map(({ href, key }) => {
                    const isActive =
                        pathname === href ||
                        (href !== "/" && pathname.startsWith(`${href}/`));

                    return (
                        <Link
                            key={href}
                            href={href}
                            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${isActive
                                ? "bg-flame text-ink"
                                : "text-white/80"
                                }`}
                        >
                            {t(key)}
                        </Link>
                    );
                })}
            </nav>
        </header>
    );
}
