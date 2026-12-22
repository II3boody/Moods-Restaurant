import api from "@/lib/axios";

/** A delivery place the customer saved (home, work, ...) so checkout
    can suggest it next time instead of asking them to type it again. */
export type SavedAddress = {
    id: number;
    label: string | null;
    address: string;
    phone: string;
    notes: string | null;
    latitude: number | null;
    longitude: number | null;
    is_default: boolean;
    created_at: string;
    updated_at: string;
};

export type SavedAddressInput = {
    label: string | null;
    address: string;
    phone: string;
    notes: string | null;
    latitude: number | null;
    longitude: number | null;
    is_default: boolean;
};

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });

export async function getSavedAddresses(token: string): Promise<SavedAddress[]> {
    const { data } = await api.get<SavedAddress[]>("/addresses", auth(token));
    return data;
}

export async function createSavedAddress(
    token: string,
    input: SavedAddressInput
): Promise<SavedAddress> {
    const { data } = await api.post<SavedAddress>("/addresses", input, auth(token));
    return data;
}

export async function updateSavedAddress(
    token: string,
    id: number,
    input: Partial<SavedAddressInput>
): Promise<SavedAddress> {
    const { data } = await api.patch<SavedAddress>(`/addresses/${id}`, input, auth(token));
    return data;
}

export async function deleteSavedAddress(token: string, id: number): Promise<void> {
    await api.delete(`/addresses/${id}`, auth(token));
}

/** A delivery address from a previous order, suggested to returning
    customers who haven't saved a place yet. */
export type PastPlace = {
    address: string;
    phone: string;
    notes: string | null;
    latitude: number | null;
    longitude: number | null;
};

export async function getPastPlaces(token: string): Promise<PastPlace[]> {
    const { data } = await api.get<
        {
            delivery_address: string;
            delivery_latitude: number | null;
            delivery_longitude: number | null;
            phone: string;
            notes: string | null;
        }[]
    >("/orders/me", auth(token));

    const seen = new Set<string>();
    const places: PastPlace[] = [];
    for (const order of data) {
        const key = `${order.delivery_address.trim()}|${order.phone.trim()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        places.push({
            address: order.delivery_address,
            phone: order.phone,
            notes: order.notes,
            latitude: order.delivery_latitude ?? null,
            longitude: order.delivery_longitude ?? null,
        });
        if (places.length >= 3) break;
    }
    return places;
}
