"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
    ArrowLeft,
    ArrowRight,
    Check,
    Minus,
    Plus,
    ShoppingCart,
} from "lucide-react";
import type { Product } from "@/types/home";
import useCart from "@/context/Cart/useCart";
import { useRouter } from "@/i18n/navigation";
import styles from "./ProductDetails.module.scss";

type ProductDetailsProps = {
    product: Product;
    locale: string;
};

const MAX_QUANTITY = 99;

export default function ProductDetails({
    product,
    locale,
}: ProductDetailsProps) {
    const t = useTranslations("ProductDetails");
    const isArabic = locale === "ar";
    const router = useRouter();
    const { addToCart } = useCart();

    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const name = isArabic ? product.name_ar || product.name : product.name;
    const description = isArabic
        ? product.description_ar || product.description
        : product.description;
    const details = isArabic
        ? product.details_ar || product.details
        : product.details;

    const imageUrl = product.image?.startsWith("https://")
        ? product.image
        : null;

    const currency = isArabic ? "جنيه" : "EGP";
    const formatNumber = (value: number) =>
        value.toLocaleString(isArabic ? "ar-EG" : "en-US");

    const total = product.price * quantity;

    const handleGoBack = () => {
        if (window.history.length > 1) {
            router.back();
        } else {
            router.push("/menu");
        }
    };

    const decreaseQuantity = () =>
        setQuantity((prev) => Math.max(1, prev - 1));

    const increaseQuantity = () =>
        setQuantity((prev) => Math.min(MAX_QUANTITY, prev + 1));

    const handleAddToCart = () => {
        addToCart(product, quantity);
        setAdded(true);
        setQuantity(1);

        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setAdded(false), 1800);
    };

    return (
        <section className={styles.section}>
            <button
                type="button"
                onClick={handleGoBack}
                className={styles.backButton}
            >
                {isArabic ? <ArrowRight size={19} /> : <ArrowLeft size={19} />}
                {t("backToMenu")}
            </button>

            <div className={styles.container}>
                <div className={styles.imageWrapper}>
                    {imageUrl ? (
                        <Image
                            src={imageUrl}
                            alt={name}
                            fill
                            priority
                            sizes="(max-width: 700px) 100vw, 50vw"
                            className={styles.image}
                        />
                    ) : (
                        <div className={styles.imagePlaceholder}>MOODS</div>
                    )}
                </div>

                <div className={styles.info}>
                    <span className={styles.eyebrow}>{t("eyebrow")}</span>

                    <h1 className={styles.title}>{name}</h1>

                    {description && (
                        <p className={styles.description}>{description}</p>
                    )}

                    {details && <p className={styles.details}>{details}</p>}

                    <div className={styles.price}>
                        {formatNumber(product.price)}
                        <span>{currency}</span>
                    </div>

                    <div className={styles.actions}>
                        <div className={styles.quantityControl}>
                            <button
                                type="button"
                                onClick={decreaseQuantity}
                                disabled={quantity <= 1}
                                aria-label={t("decreaseQuantity")}
                            >
                                <Minus size={17} />
                            </button>

                            <span aria-live="polite">{quantity}</span>

                            <button
                                type="button"
                                onClick={increaseQuantity}
                                disabled={quantity >= MAX_QUANTITY}
                                aria-label={t("increaseQuantity")}
                            >
                                <Plus size={17} />
                            </button>
                        </div>

                        <button
                            type="button"
                            className={`${styles.addToCartButton} ${added ? styles.added : ""
                                }`}
                            onClick={handleAddToCart}
                        >
                            {added ? (
                                <Check size={19} />
                            ) : (
                                <ShoppingCart size={19} />
                            )}
                            <span>
                                {added
                                    ? isArabic
                                        ? "تمت الإضافة"
                                        : "Added"
                                    : t("addToCart")}
                            </span>
                            {!added && quantity > 1 && (
                                <em className={styles.total}>
                                    {formatNumber(total)} {currency}
                                </em>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}