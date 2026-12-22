"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
    ArrowLeft,
    ArrowRight,
    Banknote,
    Check,
    Flame,
    Loader2,
    ShoppingBag,
    SlidersHorizontal,
    Trash2,
    Sparkles,
    UserRound,
    UtensilsCrossed,
} from "lucide-react";
import type { Product } from "@/types/home";
import useAuth from "@/context/Auth/useAuth";
import useCart from "@/context/Cart/useCart";
import { Link, useRouter } from "@/i18n/navigation";
import { imageSrc } from "@/services/products";
import { currencyLabel, formatMoney, formatNumber } from "@/lib/format";
import QuantityStepper from "@/app/Components/Cart/QuantityStepper";
import styles from "./ProductDetails.module.scss";

type ProductDetailsProps = {
    product: Product;
    locale: string;
};

/** The backend caps a cart line at 50 pieces. */
const MAX_QUANTITY = 50;

export default function ProductDetails({ product, locale }: ProductDetailsProps) {
    const t = useTranslations("ProductDetails");
    const isArabic = locale === "ar";
    const router = useRouter();
    const { isAuthenticated, isLoading: authLoading } = useAuth();
    const { addToCart, cartItems, updateQuantity, removeFromCart } = useCart();

    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    const [added, setAdded] = useState(false);
    const [failed, setFailed] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);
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

    // Uploaded images come back as "/api/..." paths, not full URLs —
    // resolve them the same way the menu card does.
    const resolvedImage = imageSrc(product.image);
    let imageUrl: string | null = null;
    if (resolvedImage) {
        try {
            const url = new URL(resolvedImage);
            if (url.protocol === "https:" || url.protocol === "http:") {
                imageUrl = url.toString();
            }
        } catch {
            imageUrl = null;
        }
    }

    const cartItem = cartItems.find((item) => item.product?.id === product.id);
    const inCartQuantity = cartItem?.quantity ?? 0;
    const inCart = inCartQuantity > 0;
    const remaining = Math.max(0, MAX_QUANTITY - inCartQuantity);
    const maxReached = isAuthenticated && remaining === 0;
    const total = product.price * quantity;

    // Keep the chosen quantity inside what can still be added.
    useEffect(() => {
        if (remaining > 0 && quantity > remaining) setQuantity(remaining);
    }, [quantity, remaining]);

    const handleGoBack = () => {
        if (window.history.length > 1) {
            router.back();
        } else {
            router.push("/menu");
        }
    };

    // Already in the cart: the stepper edits the cart itself, so going
    // down to zero removes the item right here — no trip to the cart page.
    const changeCartQuantity = (next: number) => {
        if (!cartItem) return;
        setAdded(false);
        setFailed(false);
        const action =
            next < 1
                ? removeFromCart(cartItem.id)
                : updateQuantity(cartItem.id, Math.min(next, MAX_QUANTITY));
        action.catch(() => setFailed(true));
    };

    const removeFromCartHere = () => {
        if (!cartItem) return;
        setAdded(false);
        setFailed(false);
        removeFromCart(cartItem.id).catch(() => setFailed(true));
    };

    const changeQuantity = (next: number) => {
        setAdded(false);
        setFailed(false);
        setQuantity(Math.min(Math.max(1, next), Math.max(1, remaining)));
    };

    const handleAddToCart = async () => {
        if (authLoading || adding || maxReached) return;
        if (!isAuthenticated) {
            router.push("/login");
            return;
        }

        setAdding(true);
        setFailed(false);
        try {
            await addToCart(product, quantity);
            setAdded(true);
            setQuantity(1);
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => setAdded(false), 6000);
        } catch {
            setFailed(true);
        } finally {
            setAdding(false);
        }
    };

    const BackArrow = isArabic ? ArrowRight : ArrowLeft;
    const ForwardArrow = isArabic ? ArrowLeft : ArrowRight;

    return (
        <section className={styles.section}>
            <div className={styles.shell}>
                <button type="button" onClick={handleGoBack} className={styles.backButton}>
                    <BackArrow size={18} />
                    {t("backToMenu")}
                </button>

                <div className={styles.container}>
                    <div className={styles.imageWrapper}>
                        {imageUrl && !imageFailed ? (
                            <Image
                                src={imageUrl}
                                alt={name}
                                fill
                                priority
                                unoptimized={Boolean(product.image?.startsWith("/"))}
                                sizes="(max-width: 860px) 100vw, 52vw"
                                className={styles.image}
                                onError={() => setImageFailed(true)}
                            />
                        ) : (
                            <div className={styles.imagePlaceholder}>
                                <UtensilsCrossed size={44} />
                                <span>MOODS</span>
                            </div>
                        )}

                        <div className={styles.badges}>
                            {product.is_popular && (
                                <span className={`${styles.badge} ${styles.badgeFlame}`}>
                                    <Flame size={14} />
                                    {t("popular")}
                                </span>
                            )}
                            {product.is_recommended && (
                                <span className={`${styles.badge} ${styles.badgeInk}`}>
                                    <Sparkles size={14} />
                                    {t("recommended")}
                                </span>
                            )}
                        </div>

                        <span className={styles.availability}>
                            <span className={styles.availabilityDot} aria-hidden="true" />
                            {t("available")}
                        </span>
                    </div>

                    <div className={styles.info}>
                        <span className={styles.eyebrow}>{t("eyebrow")}</span>

                        <h1 className={styles.title}>{name}</h1>

                        {description && <p className={styles.description}>{description}</p>}

                        {details && (
                            <div className={styles.details}>
                                <h2>{t("detailsTitle")}</h2>
                                <p>{details}</p>
                            </div>
                        )}

                        <div className={styles.priceRow}>
                            <div className={styles.price}>
                                {formatNumber(product.price, isArabic)}
                                <span>{currencyLabel(isArabic)}</span>
                            </div>
                            {quantity > 1 && (
                                <p className={styles.totalPreview} aria-live="polite">
                                    {t("total")}:{" "}
                                    <strong>{formatMoney(total, isArabic)}</strong>
                                </p>
                            )}
                        </div>

                        {inCartQuantity > 0 && (
                            <div className={styles.inCartBanner} role="status">
                                <ShoppingBag size={18} />
                                <span>
                                    {t("inCart", {
                                        count: formatNumber(inCartQuantity, isArabic),
                                    })}
                                </span>
                                <button
                                    type="button"
                                    onClick={removeFromCartHere}
                                    className={styles.inCartRemove}
                                >
                                    <Trash2 size={15} />
                                    {t("removeFromCart")}
                                </button>
                                <Link href="/cart" className={styles.inCartLink}>
                                    {t("viewCart")}
                                    <ForwardArrow size={15} />
                                </Link>
                            </div>
                        )}

                        <div className={styles.actions}>
                            <div className={styles.quantityField}>
                                <span className={styles.quantityLabel}>
                                    {inCart ? t("inYourCart") : t("quantity")}
                                </span>
                                {inCart ? (
                                    <QuantityStepper
                                        value={inCartQuantity}
                                        onDecrease={() =>
                                            changeCartQuantity(inCartQuantity - 1)
                                        }
                                        onIncrease={() =>
                                            changeCartQuantity(inCartQuantity + 1)
                                        }
                                        decreaseLabel={t("decreaseQuantity")}
                                        increaseLabel={t("increaseQuantity")}
                                        removeLabel={t("removeFromCart")}
                                        isArabic={isArabic}
                                        variant="flame"
                                        size="lg"
                                        increaseDisabled={maxReached}
                                    />
                                ) : (
                                    <QuantityStepper
                                        value={quantity}
                                        onDecrease={() => changeQuantity(quantity - 1)}
                                        onIncrease={() => changeQuantity(quantity + 1)}
                                        decreaseLabel={t("decreaseQuantity")}
                                        increaseLabel={t("increaseQuantity")}
                                        isArabic={isArabic}
                                        variant="flame"
                                        size="lg"
                                        decreaseDisabled={quantity <= 1 || adding}
                                        increaseDisabled={
                                            adding || maxReached || quantity >= remaining
                                        }
                                    />
                                )}
                            </div>

                            {inCart && !added ? (
                                <Link
                                    href="/cart"
                                    className={`${styles.addToCartButton} ${styles.viewCartButton}`}
                                >
                                    <span className={styles.addToCartLabel}>
                                        <ShoppingBag size={20} />
                                        {t("viewCart")}
                                    </span>
                                    <em className={styles.addToCartTotal}>
                                        {formatMoney(
                                            product.price * inCartQuantity,
                                            isArabic
                                        )}
                                    </em>
                                </Link>
                            ) : (
                            <button
                                type="button"
                                className={`${styles.addToCartButton} ${added ? styles.added : ""}`}
                                onClick={handleAddToCart}
                                disabled={authLoading || adding || maxReached}
                            >
                                <span className={styles.addToCartLabel}>
                                    {adding ? (
                                        <Loader2 size={20} className={styles.spinner} />
                                    ) : added ? (
                                        <Check size={20} />
                                    ) : !isAuthenticated && !authLoading ? (
                                        <UserRound size={20} />
                                    ) : (
                                        <ShoppingBag size={20} />
                                    )}
                                    {adding
                                        ? t("adding")
                                        : added
                                          ? t("added")
                                          : !isAuthenticated && !authLoading
                                            ? t("loginToAdd")
                                            : t("addToCart")}
                                </span>
                                {!adding && !added && isAuthenticated && (
                                    <em className={styles.addToCartTotal}>
                                        {formatMoney(total, isArabic)}
                                    </em>
                                )}
                            </button>
                            )}
                        </div>

                        {maxReached && (
                            <p className={styles.notice} role="status">
                                {t("maxReached", {
                                    count: formatNumber(MAX_QUANTITY, isArabic),
                                })}
                            </p>
                        )}

                        {failed && (
                            <p className={styles.error} role="alert">
                                {t("addFailed")}
                            </p>
                        )}

                        {added && (
                            <div className={styles.successPanel} role="status">
                                <span className={styles.successIcon}>
                                    <Check size={18} />
                                </span>
                                <div className={styles.successText}>
                                    <strong>{t("added")}</strong>
                                    <span>{t("addedHint")}</span>
                                </div>
                                <div className={styles.successActions}>
                                    <Link href="/cart" className={styles.successPrimary}>
                                        {t("viewCart")}
                                    </Link>
                                    <Link href="/menu" className={styles.successGhost}>
                                        {t("continueBrowsing")}
                                    </Link>
                                </div>
                            </div>
                        )}

                        <ul className={styles.perks}>
                            <li>
                                <span className={styles.perkIcon}>
                                    <Banknote size={17} />
                                </span>
                                {t("cashOnDelivery")}
                            </li>
                            <li>
                                <span className={styles.perkIcon}>
                                    <SlidersHorizontal size={17} />
                                </span>
                                {t("editAnytime")}
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    );
}
