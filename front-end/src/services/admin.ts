import api from "@/lib/axios";

export type OrderStatus =
    | "pending" | "confirmed" | "preparing"
    | "out_for_delivery" | "delivered" | "cancelled";

export type AdminStats = {
    customers: number;
    orders: number;
    pending_orders: number;
    revenue: number;
    open_complaints: number;
    unread_messages: number;
    pending_reviews: number;
};

export type AdminOverview = {
    days: { date: string; orders: number; revenue: number }[];
    statuses: Record<OrderStatus, number>;
    top_items: { name: string; quantity: number }[];
    admins: number;
};

export type RecentOrder = {
    id: number;
    status: OrderStatus;
    total: number;
    phone: string;
    created_at: string;
};

export async function getOverviewData(accessToken: string, isSuperAdmin = true) {
    const config = { headers: { Authorization: `Bearer ${accessToken}` } };

    // Charts are super-admin only; a regular admin gets stats + recent orders.
    const [stats, overview, orders] = await Promise.all([
        api.get<AdminStats>("/admin/stats", config),
        isSuperAdmin
            ? api.get<AdminOverview>("/admin/overview", config)
            : Promise.resolve(null),
        api.get<{ items: RecentOrder[] }>("/orders?size=6", config),
    ]);

    return {
        stats: stats.data,
        overview: overview?.data ?? null,
        orders: orders.data.items,
    };
}
