"use client";

import { useState } from "react";
import { ChevronDown, ShoppingBag } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { CustomerOrder } from "@/services/orders";
import { dateTime } from "../../Admin/AdminUI";
import styles from "./CustomerDashboard.module.scss";

const STATUSES = [
    "pending",
    "confirmed",
    "preparing",
    "out_for_delivery",
    "delivered",
] as const;

const statusLabel: Record<CustomerOrder["status"], { ar: string; en: string }> = {
    pending: { ar: "قيد الانتظار", en: "Pending" },
    confirmed: { ar: "تم التأكيد", en: "Confirmed" },
    preparing: { ar: "قيد التحضير", en: "Preparing" },
    out_for_delivery: { ar: "في الطريق", en: "Out for delivery" },
    delivered: { ar: "تم التوصيل", en: "Delivered" },
    cancelled: { ar: "ملغي", en: "Cancelled" },
};

type Props = {
    ar: boolean;
    orders: CustomerOrder[];
    loading: boolean;
    error: string;
};

/** The customer's orders with a status progress bar and item details. */
export default function OrdersSection({ ar, orders, loading, error }: Props) {
    const [openId, setOpenId] = useState<number | null>(null);
    const money = new Intl.NumberFormat(ar ? "ar-EG" : "en-EG", {
        style: "currency",
        currency: "EGP",
        maximumFractionDigits: 0,
    });

    if (loading) {
        return (
            <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        className="h-24 animate-pulse rounded-[20px] border border-line bg-white"
                    />
                ))}
            </div>
        );
    }
    if (error) {
        return (
            <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
                {error}
            </p>
        );
    }
    if (!orders.length) {
        return (
            <div className={`${styles.card} text-center`}>
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-flame-soft text-flame-deep">
                    <ShoppingBag size={26} />
                </span>
                <p className="mt-4 font-bold">
                    {ar ? "لسه ماعملتش أي طلبات." : "You haven't placed any orders yet."}
                </p>
                <Link
                    href="/menu"
                    className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-flame px-6 text-sm font-extrabold text-ink transition hover:bg-flame-deep hover:text-white"
                >
                    {ar ? "شوف المنيو واطلب" : "Browse the menu"}
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {orders.map((order, index) => {
                const open = openId === order.id;
                const step = STATUSES.indexOf(
                    order.status as (typeof STATUSES)[number]
                );
                return (
                    <article
                        key={order.id}
                        className={`${styles.card} ${styles.rise}`}
                        style={{ animationDelay: `${index * 70}ms` }}
                    >
                        <button
                            type="button"
                            onClick={() => setOpenId(open ? null : order.id)}
                            aria-expanded={open}
                            className="flex w-full flex-wrap items-center gap-3 text-start"
                        >
                            <span className="min-w-0 flex-1">
                                <strong className="block">
                                    {ar ? `طلب رقم ${order.id}` : `Order #${order.id}`}
                                </strong>
                                <span className="text-sm text-muted">
                                    {dateTime(order.created_at, ar)} ·{" "}
                                    {order.items.reduce((sum, i) => sum + i.quantity, 0)}{" "}
                                    {ar ? "صنف" : "items"}
                                </span>
                            </span>
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                                    order.status === "delivered"
                                        ? "bg-emerald-100 text-emerald-800"
                                        : order.status === "cancelled"
                                          ? "bg-red-100 text-red-700"
                                          : "bg-flame-soft text-flame-deep"
                                }`}
                            >
                                {statusLabel[order.status][ar ? "ar" : "en"]}
                            </span>
                            <strong>{money.format(order.total)}</strong>
                            <ChevronDown
                                size={18}
                                className={`text-muted transition-transform ${open ? "rotate-180" : ""}`}
                            />
                        </button>

                        {order.status !== "cancelled" && (
                            <div className="mt-4 flex gap-1.5" aria-hidden="true">
                                {STATUSES.map((status, i) => (
                                    <span
                                        key={status}
                                        className={`${styles.progressSegment} ${
                                            i <= step ? styles.progressDone : ""
                                        }`}
                                    />
                                ))}
                            </div>
                        )}

                        {open && (
                            <ul className={`${styles.expand} mt-4 divide-y divide-line border-t border-line`}>
                                {order.items.map((item, i) => (
                                    <li
                                        key={i}
                                        className="flex items-center justify-between gap-3 py-2.5 text-sm"
                                    >
                                        <span>
                                            <strong>{item.quantity}×</strong>{" "}
                                            {item.product_name}
                                        </span>
                                        <span className="font-bold">
                                            {money.format(item.unit_price * item.quantity)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </article>
                );
            })}
        </div>
    );
}
