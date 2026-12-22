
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
    const clearPromiseRef = useRef<Promise<void> | null>(null);

    const serverRef = useRef<CartData | null>(null);
    const pendingRef = useRef(0);

    useEffect(() => {
        const currentUserId = user?.id ?? null;

        if (previousUserIdRef.current !== currentUserId) {
            authSessionRef.current++;
            requestIdRef.current++;
            previousUserIdRef.current = currentUserId;
            serverRef.current = null;
            pendingRef.current = 0;
            setCartData(null);
        }
    }, [user?.id]);

    const updateCartState = useCallback((
        data: CartData,
        sessionId: number
    ) => {
        if (sessionId !== authSessionRef.current) return;

        serverRef.current = data;
        // While taps are still being sent, the screen is ahead of the server
        if (!pendingRef.current) setCartData(data);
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

    // Show the change right away, then send it in order in the background
    const runCartMutation = useCallback((
        mutation: (accessToken: string) => Promise<CartData>,
        optimistic?: (items: CartItem[]) => CartItem[]
    ) => {
        requestIdRef.current++;

        const accessToken = getRequiredAccessToken();
        const sessionId = authSessionRef.current;
        pendingRef.current++;

        if (optimistic) {
            setCartData((current) => {
                const base = current ?? { items: [], subtotal: 0, discount: 0, total: 0, items_count: 0 };
                const items = optimistic(base.items);
                const sum = (list: CartItem[]) => list.reduce((n, i) => n + i.line_total, 0);
                const count = (list: CartItem[]) => list.reduce((n, i) => n + i.quantity, 0);
                const delta = sum(items) - sum(base.items);

                return {
                    ...base,
                    items,
                    subtotal: base.subtotal + delta,
                    total: base.total + delta,
                    items_count: base.items_count + count(items) - count(base.items),
                };
            });
        }

        const task = mutationQueueRef.current.then(async () => {
            if (sessionId !== authSessionRef.current) return;

            try {
                const data = await mutation(accessToken);
                if (sessionId !== authSessionRef.current) return;
                requestIdRef.current++;
                pendingRef.current--;
                updateCartState(data, sessionId);
            } catch (error) {
                if (sessionId === authSessionRef.current) {
                    pendingRef.current--;
                    // Put the screen back to what the server really has
                    const data = await getCart(accessToken).catch(() => serverRef.current);
                    if (data) updateCartState(data, sessionId);
                }
                throw error;
            }
        });

        mutationQueueRef.current = task.then(
            () => undefined,
            () => undefined
        );

        return task;
    }, [updateCartState]);

    // A just-added item has a temporary (negative) id until the server answers
    const realId = (itemId: number) => {
        if (itemId > 0) return itemId;
        const found = serverRef.current?.items.find((i) => i.product?.id === -itemId);
        if (!found) throw new Error("Cart item was not saved");
        return found.id;
    };

    const addToCart = useCallback((
        product: Product,
        quantity: number = 1
    ) => {
        return runCartMutation(
            (accessToken) => addCartItem(accessToken, { product_id: product.id, quantity }),
            (items) => items.some((i) => i.product?.id === product.id)
                ? items.map((i) => i.product?.id === product.id
                    ? { ...i, quantity: i.quantity + quantity, line_total: i.line_total + product.price * quantity }
                    : i)
                : [...items, { id: -product.id, product, bundle: null, quantity, line_total: product.price * quantity }]
        );
    }, [runCartMutation]);

    // Resolves once every queued cart change has reached the server
    const flushCart = useCallback(() => mutationQueueRef.current, []);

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
        return runCartMutation(
            (accessToken) => removeCartItem(accessToken, realId(itemId)),
            (items) => items.filter((i) => i.id !== itemId)
        );
    }, [runCartMutation]);

    const updateQuantity = useCallback((
        itemId: number,
        quantity: number
    ) => {
        if (quantity < 1) return Promise.resolve();

        return runCartMutation(
            (accessToken) => updateCartItem(accessToken, realId(itemId), quantity),
            (items) => items.map((i) => i.id === itemId
                ? { ...i, quantity, line_total: (i.line_total / i.quantity) * quantity }
                : i)
        );
    }, [runCartMutation]);

    const clearCart = useCallback(() => {
        // One clear at a time: extra taps while it is in flight are ignored,
        // and the screen empties right away instead of waiting on the server.
        if (clearPromiseRef.current) return clearPromiseRef.current;
        const task = runCartMutation(
            (accessToken) => clearCartItems(accessToken),
            () => []
        ).finally(() => {
            clearPromiseRef.current = null;
        });
        clearPromiseRef.current = task;
        return task;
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
        flushCart,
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
