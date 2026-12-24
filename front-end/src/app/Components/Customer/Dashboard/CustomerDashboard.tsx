"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import {
    LogOut,
    MapPin,
    MessageSquareWarning,
    ShoppingBag,
    UserRound,
} from "lucide-react";
import { useRouter } from "@/i18n/navigation";
import useAuth from "@/context/Auth/useAuth";
import useAuthed from "@/hooks/useAuthed";
import { apiError } from "@/services/catalog";
import { getMyOrders, type CustomerOrder } from "@/services/orders";
import OrdersSection from "./OrdersSection";
import AddressesSection from "./AddressesSection";
import AccountSection from "./AccountSection";
import ComplaintsSection from "./ComplaintsSection";
import styles from "./CustomerDashboard.module.scss";

type Tab = "orders" | "addresses" | "account" | "complaints";

/**
 * Customer dashboard: orders with live status, saved places,
 * account + OTP password, and complaints. Staff are sent to /admin.
 */
export default function CustomerDashboard() {
    const ar = useLocale() === "ar";
    const router = useRouter();
    const { user, isAuthenticated, isLoading, logout } = useAuth();
    const authed = useAuthed();
    const [tab, setTab] = useState<Tab>("orders");
    const [orders, setOrders] = useState<CustomerOrder[]>([]);
    const [ordersLoading, setOrdersLoading] = useState(true);
    const [ordersError, setOrdersError] = useState("");

    const isCustomer = Boolean(
        isAuthenticated && user?.is_active && user.role === "customer"
    );

    useEffect(() => {
        if (isLoading) return;
        if (!isAuthenticated) {
            router.replace("/login");
        } else if (user?.role === "admin" || user?.role === "super_admin") {
            router.replace("/admin");
        } else if (!user?.is_active || user?.role !== "customer") {
            router.replace("/");
        }
    }, [isLoading, isAuthenticated, user, router]);

    useEffect(() => {
        if (!isCustomer) return;
        let cancelled = false;
        authed(getMyOrders)
            .then((data) => !cancelled && setOrders(data))
            .catch((e) => !cancelled && setOrdersError(apiError(e)))
            .finally(() => !cancelled && setOrdersLoading(false));
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isCustomer]);

    if (isLoading || !user || !isCustomer) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-flame border-t-transparent" />
            </div>
        );
    }

    const activeOrders = orders.filter(
        (o) => o.status !== "delivered" && o.status !== "cancelled"
    ).length;
    const delivered = orders.filter((o) => o.status === "delivered").length;
    const spent = orders
        .filter((o) => o.status === "delivered")
        .reduce((sum, o) => sum + o.total, 0);
    const money = new Intl.NumberFormat(ar ? "ar-EG" : "en-EG", {
        style: "currency",
        currency: "EGP",
        maximumFractionDigits: 0,
    });

    const tabs: { key: Tab; label: string; icon: typeof ShoppingBag }[] = [
        { key: "orders", label: ar ? "طلباتي" : "My orders", icon: ShoppingBag },
        { key: "addresses", label: ar ? "أماكني المحفوظة" : "Saved places", icon: MapPin },
        { key: "account", label: ar ? "حسابي" : "My account", icon: UserRound },
        { key: "complaints", label: ar ? "الشكاوى" : "Complaints", icon: MessageSquareWarning },
    ];

    const stats = [
        { label: ar ? "طلبات جارية" : "Active orders", value: String(activeOrders) },
        { label: ar ? "طلبات وصلت" : "Delivered", value: String(delivered) },
        { label: ar ? "إجمالي طلباتك" : "Total orders", value: String(orders.length) },
        { label: ar ? "صرفت معانا" : "Spent with us", value: money.format(spent) },
    ];

    return (
        <main className="mx-auto min-h-[60vh] w-full max-w-5xl px-4 py-8 sm:py-10">
            <section className={`${styles.hero} p-7 sm:p-10`}>
                <p className="text-sm font-extrabold tracking-wide text-flame">
                    {ar ? "لوحة حسابك" : "YOUR ACCOUNT"}
                </p>
                <h1 className="mt-2 text-3xl font-extrabold">
                    {ar ? `أهلًا ${user.full_name}` : `Welcome, ${user.full_name}`}
                </h1>
                <p className="mt-2 text-white/70">
                    {ar
                        ? "تابع طلباتك، أماكنك المحفوظة، وبيانات حسابك من مكان واحد."
                        : "Track your orders, saved places, and account from one place."}
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {stats.map((stat, i) => (
                        <div
                            key={stat.label}
                            className={styles.stat}
                            style={{ animationDelay: `${120 + i * 80}ms` }}
                        >
                            <strong className="block text-xl">{stat.value}</strong>
                            <span className="text-sm text-white/65">{stat.label}</span>
                        </div>
                    ))}
                </div>
            </section>

            <div className="mt-6 flex items-start gap-3">
            <nav
                className={`${styles.tabs} flex-1`}
                aria-label={ar ? "أقسام حسابك" : "Account sections"}
            >
                {tabs.map(({ key, label, icon: Icon }) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setTab(key)}
                        aria-pressed={tab === key}
                        className={`${styles.tab} ${tab === key ? styles.tabActive : ""}`}
                    >
                        <Icon size={17} />
                        {label}
                        {key === "orders" && activeOrders > 0 && (
                            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[0.65rem] font-extrabold text-white">
                                {activeOrders}
                            </span>
                        )}
                    </button>
                ))}
            </nav>
            <button
                type="button"
                onClick={() => {
                    logout();
                    router.replace("/login");
                }}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-line bg-surface px-5 text-sm font-extrabold text-muted transition hover:border-red-400 hover:text-red-600"
            >
                <LogOut size={17} />
                {ar ? "تسجيل الخروج" : "Log out"}
            </button>
            </div>

            <div key={tab} className={`${styles.expand} mt-5`}>
                {tab === "orders" && (
                    <OrdersSection
                        ar={ar}
                        orders={orders}
                        loading={ordersLoading}
                        error={ordersError}
                    />
                )}
                {tab === "addresses" && <AddressesSection ar={ar} />}
                {tab === "account" && <AccountSection ar={ar} />}
                {tab === "complaints" && (
                    <ComplaintsSection ar={ar} orders={orders} />
                )}
            </div>
        </main>
    );
}
