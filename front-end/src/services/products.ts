import api from "@/lib/axios";

export type AdminCategory = {
    id: number;
    name: string;
    parent_id: number | null;
};

export type AdminProduct = {
    id: number;
    category_id: number;
    name: string;
    name_ar: string | null;
    description: string | null;
    description_ar: string | null;
    details: string | null;
    details_ar: string | null;
    price: number;
    image: string | null;
    is_popular: boolean;
    is_recommended: boolean;
    is_available: boolean;
};

export type ProductInput = Omit<AdminProduct, "id" | "image">;

export type ProductsPage = {
    items: AdminProduct[];
    total: number;
    page: number;
    size: number;
};

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });

// Uploaded images come back as a path on the API server ("/api/v1/products/7/image?v=1")
export function imageSrc(image: string | null) {
    if (!image) return null;
    if (!image.startsWith("/")) return image;

    try {
        return new URL(process.env.NEXT_PUBLIC_API_URL ?? "").origin + image;
    } catch {
        return image;
    }
}

export async function getAdminCategories() {
    const response = await api.get<AdminCategory[]>("/categories", {
        params: { include_inactive: true },
    });
    return response.data;
}

export async function getAdminProducts(params: {
    page: number;
    size: number;
    search?: string;
    category_id?: number;
}) {
    const response = await api.get<ProductsPage>("/products", {
        params: { ...params, include_unavailable: true },
    });
    return response.data;
}

export async function createProduct(token: string, input: ProductInput) {
    const response = await api.post<AdminProduct>("/products", input, auth(token));
    return response.data;
}

export async function updateProduct(token: string, id: number, input: Partial<ProductInput>) {
    const response = await api.patch<AdminProduct>(`/products/${id}`, input, auth(token));
    return response.data;
}

export async function deleteProduct(token: string, id: number) {
    await api.delete(`/products/${id}`, auth(token));
}

export async function uploadProductImage(token: string, id: number, file: File) {
    const body = new FormData();
    body.append("file", file);

    // axios drops the JSON Content-Type for FormData, so the browser adds the multipart boundary
    const response = await api.post<AdminProduct>(`/products/${id}/image`, body, auth(token));
    return response.data;
}

export async function removeProductImage(token: string, id: number) {
    const response = await api.delete<AdminProduct>(`/products/${id}/image`, auth(token));
    return response.data;
}
