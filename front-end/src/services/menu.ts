
import api from "@/lib/axios";
import type { Category, Product } from "@/types/home";

export type ProductsResponse = {
    items: Product[];
    total: number;
    page: number;
    size: number;
};

export type MenuFilters = {
    category_id?: number;
    search?: string;
    min_price?: number;
    max_price?: number;
    page?: number;
    size?: number;
};

export async function getMenuCategories(): Promise<Category[]> {
    const response = await api.get<Category[]>("/categories");
    return response.data
        .filter((category) => category.is_active)
        .sort((a, b) => a.sort_order - b.sort_order);
}

export async function getMenuProducts(
    filters: MenuFilters = {}
): Promise<ProductsResponse> {
    const response = await api.get<ProductsResponse>("/products", {
        params: {
            ...filters,
            include_unavailable: false,
        },
    });

    return response.data;
}

export async function getProductById(id: number): Promise<Product> {
    const response = await api.get<Product>(`/products/${id}`);
    return response.data;
}

export async function getRelatedProducts(
    categoryId: number,
    currentProductId: number
): Promise<Product[]> {
    const response = await getMenuProducts({
        category_id: categoryId,
        page: 1,
        size: 9,
    });

    return response.items
        .filter((product) => product.id !== currentProductId)
        .slice(0, 8);
}