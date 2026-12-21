"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    ArrowUpLeft,
    ArrowUpRight,
    Check,
    Loader2,
    Minus,
    Plus,
    ShoppingCart,
    Sparkles,
    UtensilsCrossed,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Bundle } from "@/types/home";
import useCart from "@/context/Cart/useCart";
import useAuth from "@/context/Auth/useAuth";
import styles from "./OfferDetails.module.scss";

type OfferDetailsProps = {
    offer: Bundle;
    locale: string;
    isLast?: boolean;
};

const MAX_QUANTITY = 99;

export default function OfferDetails({
    offer,
    locale,
    isLast = false,
}: OfferDetailsProps) {
    const t = useTranslations("OfferDetails");
    const isArabic = locale === "ar";
    const { addBundleToCart } = useCart();
    const { isAuthenticated } = useAuth();

    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);
    const [added, setAdded] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const name = isArabic ? offer.name_ar || offer.name : offer.name;
    const description = isArabic
        ? offer.description_ar || offer.description
        : offer.description;

    const imageUrl = offer.image?.startsWith("https://") ? offer.image : null;

    const hasDiscount =
        offer.original_price > offer.price && offer.savings > 0;
    const discountPercentage = hasDiscount
        ? Math.round((offer.savings / offer.original_price) * 100)
        : 0;

    const formatPrice = (price: number) =>
        new Intl.NumberFormat(isArabic ? "ar-EG" : "en-EG", {
            style: "currency",
            currency: "EGP",
            maximumFractionDigits: 0,
        }).format(price);

    const total = offer.price * quantity;
    const totalItemsCount = offer.items.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    const decreaseQuantity = () =>
        setQuantity((prev) => Math.max(1, prev - 1));

    const increaseQuantity = () =>
        setQuantity((prev) => Math.min(MAX_QUANTITY, prev + 1));

    const handleAddToCart = async () => {
        setErrorMessage("");

        if (!isAuthenticated) {
            setErrorMessage(t("loginRequired"));
            return;
        }

        setIsAdding(true);

        try {
            await addBundleToCart(offer.id, quantity);
            setAdded(true);
            setQuantity(1);

            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => setAdded(false), 2000);
        } catch (error) {
            console.error("Failed to add offer to cart:", error);
            setErrorMessage(t("addError"));
        } finally {
            setIsAdding(false);
        }
    };

    return (
        <section
            className={`${styles.page} ${isLast ? styles.withFooterSpikes : ""}`}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <Link href="/#offers" className={styles.backButton}>
                    {isArabic ? (
                        <ArrowRight size={18} aria-hidden="true" />
                    ) : (
                        <ArrowLeft size={18} aria-hidden="true" />
                    )}
                    <span>{t("backToOffers")}</span>
                </Link>

                <div className={styles.heroGrid}>
                    <div className={styles.imageWrapper}>
                        {imageUrl ? (
                            <Image
                                src={imageUrl}
                                alt={name}
                                fill
                                priority
                                sizes="(max-width: 900px) 100vw, 50vw"
                                className={styles.image}
                            />
                        ) : (
                            <div className={styles.imageFallback}>
                                <span>MOODS</span>
                            </div>
                        )}

                        <div className={styles.imageOverlay} aria-hidden="true" />

                        {hasDiscount && (
                            <div className={styles.discountBadge}>
                                <span>{discountPercentage}%</span>
                                <small>{t("discount")}</small>
                            </div>
                        )}

                        <span className={styles.imageLabel}>
                            <Sparkles size={13} aria-hidden="true" />
                            <span>{t("specialDeal")}</span>
                        </span>
                    </div>

                    <div className={styles.info}>
                        <span className={styles.eyebrow}>{t("eyebrow")}</span>

                        <h1 className={styles.title}>{name}</h1>

                        {description && (
                            <p className={styles.description}>{description}</p>
                        )}

                        <div className={styles.priceBox}>
                            <div className={styles.priceRow}>
                                <strong className={styles.currentPrice}>
                                    {formatPrice(offer.price)}
                                </strong>

                                {hasDiscount && (
                                    <del className={styles.oldPrice}>
                                        {formatPrice(offer.original_price)}
                                    </del>
                                )}
                            </div>

                            {hasDiscount && (
                                <span className={styles.savings}>
                                    {t("youSave")} {formatPrice(offer.savings)}
                                </span>
                            )}
                        </div>

                        <div className={styles.actions}>
                            <div className={styles.quantityControl}>
                                <button
                                    type="button"
                                    onClick={decreaseQuantity}
                                    disabled={quantity <= 1 || isAdding}
                                    aria-label={t("decreaseQuantity")}
                                >
                                    <Minus size={17} />
                                </button>

                                <span aria-live="polite">{quantity}</span>

                                <button
                                    type="button"
                                    onClick={increaseQuantity}
                                    disabled={quantity >= MAX_QUANTITY || isAdding}
                                    aria-label={t("increaseQuantity")}
                                >
                                    <Plus size={17} />
                                </button>
                            </div>

                            <button
                                type="button"
                                className={`${styles.addToCartButton} ${
                                    added ? styles.added : ""
                                }`}
                                onClick={handleAddToCart}
                                disabled={isAdding}
                            >
                                {isAdding ? (
                                    <Loader2
                                        size={19}
                                        className={styles.spinner}
                                        aria-hidden="true"
                                    />
                                ) : added ? (
                                    <Check size={19} aria-hidden="true" />
                                ) : (
                                    <ShoppingCart size={19} aria-hidden="true" />
                                )}

                                <span>
                                    {added ? t("added") : t("addToCart")}
                                </span>

                                {!added && !isAdding && quantity > 1 && (
                                    <em className={styles.total}>
                                        {formatPrice(total)}
                                    </em>
                                )}
                            </button>
                        </div>

                        {errorMessage && (
                            <p className={styles.errorMessage} role="alert">
                                <AlertCircle size={17} aria-hidden="true" />
                                <span>{errorMessage}</span>
                            </p>
                        )}
                    </div>
                </div>

                {offer.items.length > 0 && (
                    <section className={styles.itemsSection}>
                        <div className={styles.itemsHeader}>
                            <div>
                                <span className={styles.itemsEyebrow}>
                                    {t("itemsEyebrow")}
                                </span>
                                <h2>{t("itemsTitle")}</h2>
                            </div>

                            <span className={styles.itemsBadge}>
                                {t("itemsCount", { count: totalItemsCount })}
                            </span>
                        </div>

                        <div className={styles.itemsGrid}>
                            {offer.items.map((item) => {
                                const productName = isArabic
                                    ? item.product.name_ar || item.product.name
                                    : item.product.name;

                                const productImage =
                                    item.product.image?.startsWith("https://")
                                        ? item.product.image
                                        : null;

                                return (
                                    <Link
                                        key={item.product.id}
                                        href={`/menu/${item.product.id}`}
                                        className={styles.itemCard}
                                    >
                                        <div className={styles.itemThumb}>
                                            {productImage ? (
                                                <Image
                                                    src={productImage}
                                                    alt={productName}
                                                    fill
                                                    sizes="76px"
                                                    className={styles.thumbImage}
                                                />
                                            ) : (
                                                <UtensilsCrossed
                                                    size={20}
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </div>

                                        <div className={styles.itemMeta}>
                                            <h3>{productName}</h3>
                                            <div className={styles.itemDetails}>
                                                <span className={styles.qtyPill}>
                                                    ×{item.quantity}
                                                </span>
                                                <span className={styles.itemPrice}>
                                                    {formatPrice(item.product.price)}
                                                </span>
                                            </div>
                                        </div>

                                        <span
                                            className={styles.itemArrow}
                                            aria-hidden="true"
                                        >
                                            {isArabic ? (
                                                <ArrowUpLeft size={18} />
                                            ) : (
                                                <ArrowUpRight size={18} />
                                            )}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                )}
            </div>
        </section>
    );
}
