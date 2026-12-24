import api from "@/lib/axios";
import type { OrderStatus } from "@/services/admin";

export type AdminOrder = {
    id: number;
    user_id: number;
    status: OrderStatus;
    payment_method: "cash" | "card";
    delivery_address: string;
    delivery_latitude: number | null;
    delivery_longitude: number | null;
    phone: string;
    notes: string | null;
    subtotal: number;
    discount: number;
    delivery_fee: number;
    total: number;
    created_at: string;
    items: { product_name: string; unit_price: number; quantity: number }[];
};

export type CustomerOrder = Pick<
    AdminOrder,
    "id" | "status" | "total" | "created_at" | "items"
>;

export type OrdersPage = {
    items: AdminOrder[];
    total: number;
    page: number;
    size: number;
};

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });

export async function getOrders(
    token: string,
    params: { status?: OrderStatus; page: number; size: number }
) {
    const response = await api.get<OrdersPage>("/orders", { ...auth(token), params });
    return response.data;
}

export async function getMyOrders(token: string): Promise<CustomerOrder[]> {
    const response = await api.get<CustomerOrder[]>("/orders/me", auth(token));
    return response.data;
}

export async function updateOrderStatus(token: string, id: number, status: OrderStatus) {
    const response = await api.patch<AdminOrder>(`/orders/${id}/status`, { status }, auth(token));
    return response.data;
}
