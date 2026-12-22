import api from "@/lib/axios";
import type { Page } from "@/services/admin-pages";

const auth = (token: string) => ({
    headers: { Authorization: `Bearer ${token}` },
});

export type AdminNotification = {
    id: number;
    type: "order" | "review" | "message" | "complaint" | string;
    title: string;
    body: string | null;
    link: string;
    entity_id: number | null;
    is_read: boolean;
    created_at: string;
};

export type NotificationCounts = {
    total: number;
    orders: number;
    reviews: number;
    messages: number;
    complaints: number;
    pending_orders: number;
    pending_reviews: number;
    unread_messages: number;
};

export async function getNotifications(
    token: string,
    params: { unread_only?: boolean; page: number; size: number }
): Promise<Page<AdminNotification>> {
    const { data } = await api.get<Page<AdminNotification>>(
        "/admin/notifications",
        { ...auth(token), params }
    );
    return data;
}

export async function getNotificationCounts(
    token: string
): Promise<NotificationCounts> {
    const { data } = await api.get<NotificationCounts>(
        "/admin/notifications/counts",
        auth(token)
    );
    return data;
}

export async function markNotificationRead(token: string, id: number) {
    await api.patch(`/admin/notifications/${id}/read`, null, auth(token));
}

export async function markAllNotificationsRead(token: string, type?: string) {
    await api.post("/admin/notifications/read-all", null, {
        ...auth(token),
        params: type ? { type } : undefined,
    });
}
