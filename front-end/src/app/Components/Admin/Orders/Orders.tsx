"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { ChevronDown, RefreshCw } from "lucide-react";
import useAuthed from "@/hooks/useAuthed";
import {
    fetchAdminCached,
    invalidateAdminCache,
    readAdminCache,
} from "@/lib/admin-cache";
import type { OrderStatus } from "@/services/admin";
import { getOrders, updateOrderStatus, type AdminOrder, type OrdersPage } from "@/services/orders";

const PAGE_SIZE = 15;

const labels: Record<OrderStatus, string> = {
    pending: "Pending",
    confirmed: "Confirmed",
    preparing: "Preparing",
    out_for_delivery: "Out for delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
};

// the next step an admin can take (the API only allows these moves)
const nextStep: Partial<Record<OrderStatus, { status: OrderStatus; action: string }>> = {
    pending: { status: "confirmed", action: "Confirm order" },
    confirmed: { status: "preparing", action: "Start preparing" },
    preparing: { status: "out_for_delivery", action: "Send out for delivery" },
    out_for_delivery: { status: "delivered", action: "Mark as delivered" },
};

const badge: Record<OrderStatus, string> = {
    pending: "bg-amber-100 text-amber-900",
    confirmed: "bg-sky-100 text-sky-900",
    preparing: "bg-violet-100 text-violet-900",
    out_for_delivery: "bg-indigo-100 text-indigo-900",
    delivered: "bg-green-100 text-green-900",
    cancelled: "bg-red-100 text-red-900",
};

const money = (value: number) => `EGP ${value.toLocaleString("en-EG")}`;
// the API sends UTC timestamps without a timezone suffix
const dateTime = (value: string) =>
    new Date(`${value}Z`).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

export default function Orders() {
    const authed = useAuthed();
    const [filter, setFilter] = useState<OrderStatus | "all">("all");
    const [page, setPage] = useState(1);
    const cacheKey = `orders:${filter}:${page}`;
    const [data, setData] = useState<OrdersPage | null>(() =>
        readAdminCache<OrdersPage>("orders:all:1")
    );
    const [failed, setFailed] = useState(false);
    const [reload, setReload] = useState(0);
    const forceRef = useRef(false);
    const [openId, setOpenId] = useState<number | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [cancelId, setCancelId] = useState<number | null>(null);
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        let cancelled = false;
        const force = forceRef.current;
        forceRef.current = false;

        fetchAdminCached(
            cacheKey,
            () =>
                authed((token) =>
                    getOrders(token, {
                        status: filter === "all" ? undefined : filter,
                        page,
                        size: PAGE_SIZE,
                    })
                ),
            force
        )
            .then((result) => {
                if (!cancelled) {
                    setData(result);
                    setFailed(false);
                }
            })
            .catch(() => !cancelled && setFailed(true));

        return () => {
            cancelled = true;
        };
    }, [authed, cacheKey, filter, page, reload]);

    const triggerRefresh = () => {
        forceRef.current = true;
        setReload((n) => n + 1);
    };

    const changeFilter = (next: OrderStatus | "all") => {
        setFilter(next);
        setPage(1);
        setOpenId(null);
        setData(readAdminCache<OrdersPage>(`orders:${next}:1`));
    };

    const changePage = (next: number) => {
        setPage(next);
        setOpenId(null);
        const cached = readAdminCache<OrdersPage>(`orders:${filter}:${next}`);
        if (cached) setData(cached);
    };

    const move = async (order: AdminOrder, status: OrderStatus) => {
        setBusyId(order.id);
        setActionError("");

        try {
            await authed((token) => updateOrderStatus(token, order.id, status));
            setCancelId(null);
            invalidateAdminCache("orders:", "overview:");
            triggerRefresh();
        } catch (error) {
            const detail = isAxiosError(error) ? error.response?.data?.detail : null;
            setActionError(
                typeof detail === "string" ? detail : `Couldn’t update order #${order.id}. Try again.`
            );
        } finally {
            setBusyId(null);
        }
    };

    const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;
    const filters: (OrderStatus | "all")[] = ["all", ...(Object.keys(labels) as OrderStatus[])];

    return (
        <div className="space-y-5 text-ink">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-extrabold">Orders</h2>
                    <p className="text-sm text-muted">
                        {data ? `${data.total} ${filter === "all" ? "orders" : labels[filter].toLowerCase()}` : "Loading…"}
                    </p>
                </div>
                <button type="button" className="btn btn-ghost" onClick={triggerRefresh}>
                    <RefreshCw size={16} aria-hidden="true" /> Refresh
                </button>
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
                {filters.map((item) => (
                    <button
                        key={item}
                        type="button"
                        aria-pressed={filter === item}
                        onClick={() => changeFilter(item)}
                        className={`min-h-[40px] rounded-full border px-4 text-sm font-semibold transition ${
                            filter === item
                                ? "border-ink bg-ink text-cream"
                                : "border-line bg-white hover:bg-cream-2"
                        }`}
                    >
                        {item === "all" ? "All" : labels[item]}
                    </button>
                ))}
            </div>

            {actionError && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
                    {actionError}
                </p>
            )}

            {failed && !data ? (
                <div role="alert" className="rounded-2xl border border-line bg-white p-6">
                    <p className="font-bold">Couldn’t load orders.</p>
                    <p className="mt-1 text-sm text-muted">Check that the API is running, then try again.</p>
                    <button type="button" className="btn btn-primary mt-4" onClick={triggerRefresh}>
                        Try again
                    </button>
                </div>
            ) : !data ? (
                <p role="status" className="text-sm text-muted">Loading orders…</p>
            ) : data.items.length === 0 ? (
                <p className="rounded-2xl border border-line bg-white p-6 text-sm text-muted">
                    No orders here yet.
                </p>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-line bg-white">
                    <table className="w-full whitespace-nowrap text-left text-sm">
                        <thead className="bg-cream text-muted">
                            <tr>
                                {["Order", "Date", "Phone", "Payment", "Status", "Total", ""].map((h, i) => (
                                    <th key={i} className="px-4 py-3 font-medium">
                                        {h || <span className="sr-only">Details</span>}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {data.items.map((order) => {
                                const isOpen = openId === order.id;
                                const step = nextStep[order.status];
                                const canCancel = order.status !== "delivered" && order.status !== "cancelled";

                                return (
                                    <Fragment key={order.id}>
                                        <tr className="border-t border-line">
                                            <td className="px-4 py-3 font-bold">#{order.id}</td>
                                            <td className="px-4">{dateTime(order.created_at)}</td>
                                            <td className="px-4">{order.phone}</td>
                                            <td className="px-4 capitalize">{order.payment_method}</td>
                                            <td className="px-4">
                                                <span className={`rounded-full px-3 py-1 text-xs font-bold ${badge[order.status]}`}>
                                                    {labels[order.status]}
                                                </span>
                                            </td>
                                            <td className="px-4 font-bold">{money(order.total)}</td>
                                            <td className="px-4 text-right">
                                                <button
                                                    type="button"
                                                    aria-expanded={isOpen}
                                                    aria-label={`${isOpen ? "Hide" : "Show"} details of order ${order.id}`}
                                                    onClick={() => setOpenId(isOpen ? null : order.id)}
                                                    className="grid h-9 w-9 place-items-center rounded-lg hover:bg-cream-2"
                                                >
                                                    <ChevronDown
                                                        size={18}
                                                        className={isOpen ? "rotate-180" : ""}
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            </td>
                                        </tr>

                                        {isOpen && (
                                            <tr className="bg-cream">
                                                <td colSpan={7} className="whitespace-normal px-4 py-5">
                                                    <div className="grid gap-6 md:grid-cols-2">
                                                        <div>
                                                            <h3 className="font-bold">Items</h3>
                                                            <ul className="mt-2 space-y-1">
                                                                {order.items.map((item, i) => (
                                                                    <li key={i} className="flex justify-between gap-4">
                                                                        <span>{item.quantity} × {item.product_name}</span>
                                                                        <span>{money(item.unit_price * item.quantity)}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                            {order.discount > 0 && (
                                                                <p className="mt-2 flex justify-between border-t border-line pt-2">
                                                                    <span>Discount</span>
                                                                    <span>−{money(order.discount)}</span>
                                                                </p>
                                                            )}
                                                            <p className="mt-2 flex justify-between border-t border-line pt-2">
                                                                <span>Delivery fee</span>
                                                                <span>{money(order.delivery_fee ?? 0)}</span>
                                                            </p>
                                                            <p className="mt-2 flex justify-between font-extrabold">
                                                                <span>Total</span>
                                                                <span>{money(order.total)}</span>
                                                            </p>
                                                        </div>

                                                        <div className="space-y-3">
                                                            <div>
                                                                <h3 className="font-bold">Delivery address</h3>
                                                                <p className="mt-1">{order.delivery_address}</p>
                                                                {order.delivery_latitude != null &&
                                                                    order.delivery_longitude != null && (
                                                                        <a
                                                                            href={`https://www.google.com/maps?q=${order.delivery_latitude},${order.delivery_longitude}`}
                                                                            target="_blank"
                                                                            rel="noreferrer"
                                                                            className="mt-1.5 inline-block font-bold text-flame-deep hover:underline"
                                                                        >
                                                                            Open location in Google Maps
                                                                        </a>
                                                                    )}
                                                            </div>
                                                            {order.notes && (
                                                                <div>
                                                                    <h3 className="font-bold">Customer notes</h3>
                                                                    <p className="mt-1">{order.notes}</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {(step || canCancel) && (
                                                        <div className="mt-5 flex flex-wrap items-center gap-3">
                                                            {step && (
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-primary"
                                                                    disabled={busyId === order.id}
                                                                    onClick={() => move(order, step.status)}
                                                                >
                                                                    {busyId === order.id ? "Saving…" : step.action}
                                                                </button>
                                                            )}

                                                            {canCancel &&
                                                                (cancelId === order.id ? (
                                                                    <>
                                                                        <button
                                                                            type="button"
                                                                            className="btn btn-danger"
                                                                            disabled={busyId === order.id}
                                                                            onClick={() => move(order, "cancelled")}
                                                                        >
                                                                            Yes, cancel order
                                                                        </button>
                                                                        <button type="button" className="btn btn-ghost" onClick={() => setCancelId(null)}>
                                                                            Keep order
                                                                        </button>
                                                                    </>
                                                                ) : (
                                                                    <button type="button" className="btn btn-ghost" onClick={() => setCancelId(order.id)}>
                                                                        Cancel order
                                                                    </button>
                                                                ))}
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {data && pages > 1 && (
                <div className="flex items-center justify-between text-sm">
                    <button
                        type="button"
                        className="btn btn-ghost"
                        disabled={page <= 1}
                        onClick={() => changePage(page - 1)}
                    >
                        Previous
                    </button>
                    <span className="text-muted">Page {page} of {pages}</span>
                    <button
                        type="button"
                        className="btn btn-ghost"
                        disabled={page >= pages}
                        onClick={() => changePage(page + 1)}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}
