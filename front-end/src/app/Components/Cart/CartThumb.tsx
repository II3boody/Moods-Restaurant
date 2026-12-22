"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { imageSrc } from "@/services/products";

type CartThumbProps = {
    image: string | null | undefined;
    name: string;
    /** Tailwind sizing classes for the wrapper, e.g. "h-16 w-16 rounded-2xl". */
    className?: string;
};

/**
 * Small product/offer thumbnail for the checkout bar and cart page.
 * Handles uploaded images ("/api/...") the same way the menu card does,
 * and falls back to a quiet MOODS placeholder instead of a broken image.
 */
export default function CartThumb({ image, name, className = "h-14 w-14 rounded-xl" }: CartThumbProps) {
    const [failed, setFailed] = useState(false);

    useEffect(() => setFailed(false), [image]);

    const resolved = imageSrc(image ?? null);
    let imageUrl: string | null = null;
    if (resolved) {
        try {
            const url = new URL(resolved);
            if (url.protocol === "https:" || url.protocol === "http:") {
                imageUrl = url.toString();
            }
        } catch {
            imageUrl = null;
        }
    }

    return (
        <span
            className={`relative block shrink-0 overflow-hidden bg-cream-2 ${className}`}
            aria-hidden="true"
        >
            {imageUrl && !failed ? (
                <Image
                    src={imageUrl}
                    alt=""
                    fill
                    unoptimized={Boolean(image?.startsWith("/"))}
                    sizes="96px"
                    className="object-cover"
                    onError={() => setFailed(true)}
                />
            ) : (
                <span className="grid h-full w-full place-items-center text-flame-deep/60">
                    <UtensilsCrossed size={20} />
                </span>
            )}
            <span className="sr-only">{name}</span>
        </span>
    );
}
