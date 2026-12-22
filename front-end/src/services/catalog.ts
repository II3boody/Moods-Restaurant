import { isAxiosError } from "axios";
import api from "@/lib/axios";
import type { Bundle, Category } from "@/types/home";

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });

export async function getCatalog<T extends Category | Bundle>(path: "/categories" | "/bundles", token: string) {
    // Public GET /bundles returns live offers only; admins need the full list
    const url = path === "/bundles" ? "/bundles/admin/all" : path;
    const { data } = await api.get<T[] | { items: T[] }>(url, { ...auth(token), params: { include_inactive: true } });
    return Array.isArray(data) ? data : data.items;
}

export async function saveItem(path: "/categories" | "/bundles", token: string, id: number | null, body: object) {
    const response = id
        ? await api.patch<{ id: number }>(`${path}/${id}`, body, auth(token))
        : await api.post<{ id: number }>(path, body, auth(token));
    return response.data.id;
}

export async function deleteItem(path: "/categories" | "/bundles", token: string, id: number) {
    await api.delete(`${path}/${id}`, auth(token));
}

export function apiError(error: unknown) {
    const detail = isAxiosError(error) ? error.response?.data?.detail : null;
    // 422 responses carry a list of { loc, msg }
    if (Array.isArray(detail)) return detail.map((d) => `${d.loc?.at(-1)}: ${d.msg}`).join(" · ");
    return typeof detail === "string" ? detail : error instanceof Error ? error.message : "Request failed";
}

export async function uploadBundleImage(token: string, id: number, file: File) {
    const body = new FormData();
    body.append("file", file);
    await api.post(`/bundles/${id}/image`, body, auth(token));
}
