"use client";

import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import useAuth from "@/context/Auth/useAuth";
import { getAccessToken } from "@/lib/auth-storage";
import { getOverviewData, type OrderStatus } from "@/services/admin";

type Data = Awaited<ReturnType<typeof getOverviewData>>;

const statusLabels: Record<OrderStatus, string> = {
    pending: "Pending",
    confirmed: "Confirmed",
    preparing: "Preparing",
    out_for_delivery: "Out for delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
};

const money = (value: number) => `EGP ${value.toLocaleString("en-EG")}`;
// the API sends UTC timestamps without a timezone suffix
const dateTime = (value: string) =>
    new Date(`${value}Z`).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
const weekday = (value: string) =>
    new Date(value).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });

const card = "rounded-2xl border border-[#EEE3D4] bg-white p-6";

export default function Overview() {
    const { user, refreshUser } = useAuth();
    const [data, setData] = useState<Data | null>(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    const load = useCallback(async () => {
        try {
            return await getOverviewData(getAccessToken() ?? "");
        } catch (error) {
            if (!isAxiosError(error) || error.response?.status !== 401) throw error;
            await refreshUser();
            return getOverviewData(getAccessToken() ?? "");
        }
    }, [refreshUser]);

    useEffect(() => {
        let cancelled = false;

        load()
            .then((result) => !cancelled && setData(result))
            .catch(() => !cancelled && setFailed(true));

        return () => {
            cancelled = true;
        };
    }, [load, attempt]);

    if (failed) {
        return (
            <div className={card} role="alert">
                <p className="font-bold">Couldn’t load the overview.</p>
                <p className="mt-1 text-sm text-[#786C60]">Check that the API is running, then try again.</p>
                <button
                    type="button"
                    className="btn btn-primary mt-4"
                    onClick={() => {
                        setFailed(false);
                        setAttempt((n) => n + 1);
                    }}
                >
                    Try again
                </button>
            </div>
        );
    }

    if (!data) {
        return <p role="status" className="text-sm text-[#786C60]">Loading overview…</p>;
    }

    const { stats, overview, orders } = data;
    const peak = Math.max(...overview.days.map((d) => d.revenue), 1);
    const attention = [
        ["Pending orders", stats.pending_orders],
        ["Open complaints", stats.open_complaints],
        ["Unread messages", stats.unread_messages],
        ["Reviews to approve", stats.pending_reviews],
    ] as const;
    const totals = [
        ["Delivered revenue", money(stats.revenue)],
        ["All orders", stats.orders.toLocaleString("en-EG")],
        ["Customers", stats.customers.toLocaleString("en-EG")],
        ["Admins", overview.admins.toLocaleString("en-EG")],
    ];

    return (
        <div className="space-y-6 text-[#14110F]">
            <h2 className="text-2xl font-extrabold">Welcome back, {user?.full_name}</h2>

            <section className="rounded-2xl bg-[#14110F] p-6 text-[#FFFAF2]">
                <h3 className="font-bold">Waiting for action</h3>
                <dl className="mt-4 grid grid-cols-2 gap-5 lg:grid-cols-4">
                    {attention.map(([label, value]) => (
                        <div key={label} className="flex flex-col-reverse">
                            <dt className="text-sm text-[#D8CCBD]">{label}</dt>
                            <dd className={`text-4xl font-extrabold ${value ? "text-[#FBB04D]" : ""}`}>{value}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <dl className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {totals.map(([label, value]) => (
                    <div key={label} className={card}>
                        <dt className="text-sm text-[#786C60]">{label}</dt>
                        <dd className="mt-2 text-2xl font-extrabold">{value}</dd>
                    </div>
                ))}
            </dl>

            <div className="grid gap-6 xl:grid-cols-3">
                <section className={`${card} xl:col-span-2`}>
                    <h3 className="font-extrabold">Last 7 days</h3>
                    <p className="text-sm text-[#786C60]">Delivered revenue by order date (UTC)</p>
                    <ul className="mt-5 flex h-52 items-end gap-2">
                        {overview.days.map((day) => (
                            <li
                                key={day.date}
                                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1 text-xs"
                                title={`${money(day.revenue)}, ${day.orders} orders`}
                            >
                                <span className="font-bold">{Math.round(day.revenue).toLocaleString("en-EG")}</span>
                                <span
                                    className="w-full rounded-t-md bg-[#FBB04D]"
                                    style={{ height: `${(day.revenue / peak) * 70}%` }}
                                />
                                <span className="text-[#786C60]">{weekday(day.date)}</span>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className={card}>
                    <h3 className="font-extrabold">Orders by status</h3>
                    <ul className="mt-4 space-y-3 text-sm">
                        {(Object.keys(statusLabels) as OrderStatus[]).map((status) => (
                            <li key={status} className="flex justify-between">
                                <span>{statusLabels[status]}</span>
                                <strong>{overview.statuses[status]}</strong>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className={`${card} xl:col-span-2`}>
                    <h3 className="font-extrabold">Recent orders</h3>
                    {orders.length === 0 ? (
                        <p className="mt-3 text-sm text-[#786C60]">No orders yet.</p>
                    ) : (
                        <div className="mt-3 overflow-x-auto">
                            <table className="w-full whitespace-nowrap text-left text-sm">
                                <thead className="text-[#786C60]">
                                    <tr>
                                        {["Order", "Date", "Phone", "Status", "Total"].map((h) => (
                                            <th key={h} className="py-2 pe-4 font-medium">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map((order) => (
                                        <tr key={order.id} className="border-t border-[#EEE3D4]">
                                            <td className="py-3 pe-4 font-bold">#{order.id}</td>
                                            <td className="pe-4">{dateTime(order.created_at)}</td>
                                            <td className="pe-4">{order.phone}</td>
                                            <td className="pe-4">{statusLabels[order.status]}</td>
                                            <td className="font-bold">{money(order.total)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <section className={card}>
                    <h3 className="font-extrabold">Most ordered</h3>
                    {overview.top_items.length === 0 ? (
                        <p className="mt-3 text-sm text-[#786C60]">No orders yet.</p>
                    ) : (
                        <ol className="mt-4 list-inside list-decimal space-y-3 text-sm">
                            {overview.top_items.map((item) => (
                                <li key={item.name}>
                                    {item.name} <strong className="float-right">×{item.quantity}</strong>
                                </li>
                            ))}
                        </ol>
                    )}
                </section>
            </div>
        </div>
    );
}
