import api from "@/lib/axios";
import type { CartData } from "@/context/Cart/CartContext";

type AddCartItemPayload =
    | {
        product_id: number;
        quantity: number;
    }
    | {
        bundle_id: number;
        quantity: number;
    };

function getAuthConfig(accessToken: string) {
    return {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    };
}

export async function getCart(accessToken: string): Promise<CartData> {
    const response = await api.get<CartData>(
        "/cart",
        getAuthConfig(accessToken)
    );

    return response.data;
}

export async function addCartItem(
    accessToken: string,
    payload: AddCartItemPayload
): Promise<CartData> {
    const response = await api.post<CartData>(
        "/cart/items",
        payload,
        getAuthConfig(accessToken)
    );

    return response.data;
}

export async function updateCartItem(
    accessToken: string,
    itemId: number,
    quantity: number
): Promise<CartData> {
    const response = await api.patch<CartData>(
        `/cart/items/${itemId}`,
        { quantity },
        getAuthConfig(accessToken)
    );

    return response.data;
}

export async function removeCartItem(
    accessToken: string,
    itemId: number
): Promise<CartData> {
    const response = await api.delete<CartData>(
        `/cart/items/${itemId}`,
        getAuthConfig(accessToken)
    );

    return response.data;
}

export async function clearCartItems(
    accessToken: string
): Promise<CartData> {
    const response = await api.delete<CartData>(
        "/cart",
        getAuthConfig(accessToken)
    );

    return response.data;
}