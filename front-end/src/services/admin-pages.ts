import api from "@/lib/axios";

const auth = (token: string) => ({
    headers: { Authorization: `Bearer ${token}` },
});

export type Page<T> = { items: T[]; total: number; page: number; size: number };

/* ---------- Users ---------- */

export type Role = "customer" | "admin" | "super_admin";

export type AdminUser = {
    id: number;
    full_name: string;
    email: string;
    phone: string | null;
    role: Role;
    is_active: boolean;
    created_at: string;
};

export async function getUsers(
    token: string,
    params: { role?: Role; search?: string; page: number; size: number }
): Promise<Page<AdminUser>> {
    const { data } = await api.get<Page<AdminUser>>("/admin/users", {
        ...auth(token),
        params,
    });
    return data;
}

export async function createStaff(
    token: string,
    input: {
        full_name: string;
        email: string;
        phone: string | null;
        password: string;
        role: Role;
    }
): Promise<AdminUser> {
    const { data } = await api.post<AdminUser>("/admin/users", input, auth(token));
    return data;
}

export async function changeUserRole(
    token: string,
    userId: number,
    role: Role
): Promise<AdminUser> {
    const { data } = await api.patch<AdminUser>(
        `/admin/users/${userId}/role`,
        { role },
        auth(token)
    );
    return data;
}

export async function setUserActive(
    token: string,
    userId: number,
    isActive: boolean
): Promise<AdminUser> {
    const { data } = await api.patch<AdminUser>(
        `/admin/users/${userId}/active`,
        { is_active: isActive },
        auth(token)
    );
    return data;
}

/* ---------- Reviews ---------- */

export type AdminReview = {
    id: number;
    user_id: number;
    user_name: string;
    product_id: number | null;
    rating: number;
    comment: string | null;
    is_approved: boolean;
    created_at: string;
};

export async function getAdminReviews(
    token: string,
    params: { is_approved?: boolean; page: number; size: number }
): Promise<Page<AdminReview>> {
    const { data } = await api.get<Page<AdminReview>>("/reviews/admin/all", {
        ...auth(token),
        params,
    });
    return data;
}

export async function approveReview(
    token: string,
    reviewId: number,
    approved: boolean
): Promise<AdminReview> {
    const { data } = await api.patch<AdminReview>(
        `/reviews/${reviewId}/approve`,
        null,
        { ...auth(token), params: { approved } }
    );
    return data;
}

export async function deleteReview(token: string, reviewId: number) {
    await api.delete(`/reviews/${reviewId}`, auth(token));
}

/* ---------- Contact messages ---------- */

export type ContactMessage = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    subject: string;
    message: string;
    is_read: boolean;
    created_at: string;
};

export async function getMessages(
    token: string,
    params: { unread_only?: boolean; page: number; size: number }
): Promise<Page<ContactMessage>> {
    const { data } = await api.get<Page<ContactMessage>>("/contact", {
        ...auth(token),
        params,
    });
    return data;
}

export async function markMessageRead(
    token: string,
    messageId: number
): Promise<ContactMessage> {
    const { data } = await api.patch<ContactMessage>(
        `/contact/${messageId}/read`,
        null,
        auth(token)
    );
    return data;
}

export async function deleteMessage(token: string, messageId: number) {
    await api.delete(`/contact/${messageId}`, auth(token));
}
