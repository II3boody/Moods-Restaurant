import api from "@/lib/axios";

export type SiteSettings = {
    delivery_fee: number;
    orders_email: string | null;
};

/** Delivery fee shown at checkout (public, no login needed). */
export async function getDeliveryFee(): Promise<number> {
    const { data } = await api.get<{ delivery_fee: number }>("/settings");
    return data.delivery_fee ?? 0;
}

export async function getSiteSettings(token: string): Promise<SiteSettings> {
    const { data } = await api.get<SiteSettings>("/admin/settings", {
        headers: { Authorization: `Bearer ${token}` },
    });
    return data;
}

export async function updateSiteSettings(
    token: string,
    input: { delivery_fee: number; orders_email: string | null }
): Promise<SiteSettings> {
    const { data } = await api.patch<SiteSettings>("/admin/settings", input, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return data;
}
