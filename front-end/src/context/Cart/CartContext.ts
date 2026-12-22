
import { createContext } from "react";
import type { Product, Bundle } from "@/types/home";

export type CartItem = {
        id: number;
        product: Product | null;
        bundle: Bundle | null;
        quantity: number;
        line_total: number;
};

export type CartData = {
        items: CartItem[];
        subtotal: number;
        discount: number;
        total: number;
        items_count: number;
};

export type CartContextType = {
        cartItems: CartItem[];
        cartData: CartData | null;
        addToCart: (product: Product, quantity?: number) => Promise<void>;
        addBundleToCart: (bundleId: number, quantity?: number) => Promise<void>;
        removeFromCart: (itemId: number) => Promise<void>;
        updateQuantity: (itemId: number, quantity: number) => Promise<void>;
        clearCart: () => Promise<void>;
        flushCart: () => Promise<void>;
    refreshCart: () => Promise<void>;
};

export const CartContext = createContext<CartContextType | null>(null);
