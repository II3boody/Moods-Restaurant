
"use client";

import { useState, type ReactNode, useEffect, useCallback, useMemo, useRef } from "react";
import { CartContext } from "./CartContext";
import type { CartData, CartItem } from "./CartContext";
import type { Product } from "@/types/home";
import useAuth from "@/context/Auth/useAuth";
import { getAccessToken } from "@/lib/auth-storage";
import {
    getCart,
    addCartItem,
    updateCartItem,
    removeCartItem,
    clearCartItems,
} from "@/services/cart";

type CartProviderProps = {
    children: ReactNode;
};

const EMPTY_ITEMS: CartItem[] = [];

function getRequiredAccessToken() {
    const accessToken = getAccessToken();

    if (!accessToken) {
        throw new Error("Authentication required");
    }

    return accessToken;
}

export default function CartProvider({ children }: CartProviderProps) {
    const [cartData, setCartData] = useState<CartData | null>(null);

    const { user, isAuthenticated, isLoading } = useAuth();

    const requestIdRef = useRef(0);
    const authSessionRef = useRef(0);
    const previousUserIdRef = useRef(user?.id ?? null);
    const mutationQueueRef = useRef<Promise<void>>(Promise.resolve());

    useEffect(() => {
        const currentUserId = user?.id ?? null;

        if (previousUserIdRef.current !== currentUserId) {
            authSessionRef.current++;
            requestIdRef.current++;
            previousUserIdRef.current = currentUserId;
            setCartData(null);
        }
    }, [user?.id]);

    const updateCartState = useCallback((
        data: CartData,
        sessionId: number
    ) => {
        if (sessionId !== authSessionRef.current) return;

        setCartData(data);
    }, []);

    const effectiveCartData = isAuthenticated ? cartData : null;
    const cartItems = effectiveCartData?.items ?? EMPTY_ITEMS;

    const refreshCart = useCallback(async () => {
        if (isLoading || !isAuthenticated) return;

        const requestId = ++requestIdRef.current;
        const sessionId = authSessionRef.current;

        const accessToken = getRequiredAccessToken();
        const data = await getCart(accessToken);

        if (requestId !== requestIdRef.current) return;

        updateCartState(data, sessionId);
    }, [isAuthenticated, isLoading, updateCartState]);

    const runCartMutation = useCallback((mutation: (accessToken: string) => Promise<CartData>) => {
        requestIdRef.current++;

        const accessToken = getRequiredAccessToken();
        const sessionId = authSessionRef.current;

        const task = mutationQueueRef.current.then(async () => {
            if (sessionId !== authSessionRef.current)
                return;
            requestIdRef.current++;

            const data = await mutation(accessToken);

            requestIdRef.current++;

            updateCartState(data, sessionId);
        });

        mutationQueueRef.current = task.then(
            () => undefined,
            () => undefined
        );

        return task;
    }, [updateCartState]);

    const addToCart = useCallback((
        product: Product,
        quantity: number = 1
    ) => {
        return runCartMutation((accessToken) =>
            addCartItem(accessToken, {
                product_id: product.id,
                quantity,
            })
        );
    }, [runCartMutation]);

    const addBundleToCart = useCallback((
        bundleId: number,
        quantity: number = 1
    ) => {
        return runCartMutation((accessToken) =>
            addCartItem(accessToken, {
                bundle_id: bundleId,
                quantity,
            })
        );
    }, [runCartMutation]);

    const removeFromCart = useCallback((itemId: number) => {
        return runCartMutation((accessToken) =>
            removeCartItem(accessToken, itemId)
        );
    }, [runCartMutation]);

    const updateQuantity = useCallback((
        itemId: number,
        quantity: number
    ) => {
        if (quantity < 1) return Promise.resolve();

        return runCartMutation((accessToken) =>
            updateCartItem(accessToken, itemId, quantity)
        );
    }, [runCartMutation]);

    const clearCart = useCallback(() => {
        return runCartMutation((accessToken) =>
            clearCartItems(accessToken)
        );
    }, [runCartMutation]);

    useEffect(() => {
        if (isLoading) return;

        if (!isAuthenticated) {
            requestIdRef.current++;
            return;
        }

        refreshCart().catch((error) => {
            console.error("Failed to load cart:", error);
        });
    }, [isAuthenticated, isLoading, refreshCart]);

    const value = useMemo(() => ({
        cartItems,
        cartData: effectiveCartData,
        addToCart,
        addBundleToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        refreshCart,
    }), [
        cartItems,
        effectiveCartData,
        addToCart,
        addBundleToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        refreshCart,
    ]);

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}
