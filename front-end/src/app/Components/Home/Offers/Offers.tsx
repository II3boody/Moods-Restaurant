
"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import type { Bundle } from "@/types/home";
import useScrollReveal from "@/hooks/useScrollReveal";
import styles from "./Offers.module.scss";

type OffersProps = {
    offers: Bundle[];
    locale: string;
};

export default function Offers({ offers, locale }: OffersProps) {
    const t = useTranslations("Offers");
    const isArabic = locale === "ar";

    const { sectionRef, isVisible } = useScrollReveal();
    const revealClass = isVisible ? styles.visible : "";

    const formatPrice = (price: number) =>
        new Intl.NumberFormat(isArabic ? "ar-EG" : "en-EG", {
            style: "currency",
            currency: "EGP",
            maximumFractionDigits: 0,
        }).format(price);

    if (!offers.length) return null;

    return (
        <section
            ref={sectionRef}
            className={styles.section}
            dir={isArabic ? "rtl" : "ltr"}
            id="offers"
        >
            <div className={styles.container}>
                <div
                    className={`${styles.heading} ${styles.reveal} ${revealClass}`}
                >
                    <div className={styles.headingText}>
                        <span className={styles.eyebrow}>
                            {t("eyebrow")}
                        </span>

                        <h2>
                            {t("titleStart")}{" "}
                            <span>{t("titleHighlight")}</span>
                        </h2>

                        <p>{t("description")}</p>
                    </div>

                    <div className={styles.headingDecoration}>
                        <span />
                        <span />
                        <span />
                    </div>
                </div>

                <div className={styles.offersGrid}>
                    {offers.map((offer, index) => {
                        const name = isArabic
                            ? offer.name_ar || offer.name
                            : offer.name;

                        const description = isArabic
                            ? offer.description_ar || offer.description
                            : offer.description;

                        const hasDiscount =
                            offer.original_price > offer.price &&
                            offer.savings > 0;

                        const discountPercentage = hasDiscount
                            ? Math.round(
                                (offer.savings / offer.original_price) * 100
                            )
                            : 0;

                        return (
                            <article
                                key={offer.id}
                                className={`${styles.card} ${index === 0 ? styles.featured : ""
                                    } ${styles.reveal} ${revealClass}`}
                                style={
                                    {
                                        transitionDelay: isVisible
                                            ? `${(index + 1) * 120}ms`
                                            : "0ms",
                                    } as CSSProperties
                                }
                            >
                                <div className={styles.imageWrapper}>
                                    {offer.image ? (
                                        <Image
                                            src={offer.image}
                                            alt={name}
                                            fill
                                            sizes={
                                                index === 0
                                                    ? "(max-width: 768px) 100vw, 60vw"
                                                    : "(max-width: 768px) 100vw, 40vw"
                                            }
                                            className={styles.image}
                                        />
                                    ) : (
                                        <div className={styles.imageFallback}>
                                            <span>MOODS</span>
                                        </div>
                                    )}

                                    {hasDiscount && (
                                        <div className={styles.discountBadge}>
                                            <span>
                                                {discountPercentage}%
                                            </span>
                                            <small>{t("discount")}</small>
                                        </div>
                                    )}

                                    <div className={styles.imageOverlay} />

                                    <span className={styles.imageLabel}>
                                        {t("imageLabel")}
                                    </span>
                                </div>

                                <div className={styles.content}>
                                    <div className={styles.cardTop}>
                                        <div>
                                            <span className={styles.cardEyebrow}>
                                                {t("cardEyebrow")}
                                            </span>

                                            <h3>
                                                <Link
                                                    href={`/offers/${offer.id}`}
                                                    className={styles.cardLink}
                                                >
                                                    {name}
                                                </Link>
                                            </h3>
                                        </div>

                                        <span className={styles.cardNumber}>
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                    </div>

                                    {description && (
                                        <p className={styles.description}>
                                            {description}
                                        </p>
                                    )}

                                    {offer.items.length > 0 && (
                                        <div className={styles.items}>
                                            <span className={styles.itemsTitle}>
                                                {t("itemsTitle")}
                                            </span>

                                            <ul>
                                                {offer.items
                                                    .slice(0, 3)
                                                    .map((item) => {
                                                        const productName =
                                                            isArabic
                                                                ? item.product.name_ar ||
                                                                item.product.name
                                                                : item.product.name;

                                                        return (
                                                            <li key={item.product.id}>
                                                                <span
                                                                    className={
                                                                        styles.itemDot
                                                                    }
                                                                />

                                                                <Link
                                                                    href={`/menu/${item.product.id}`}
                                                                    className={
                                                                        styles.productLink
                                                                    }
                                                                >
                                                                    {productName}
                                                                </Link>

                                                                {item.quantity > 1 && (
                                                                    <span
                                                                        className={
                                                                            styles.quantity
                                                                        }
                                                                    >
                                                                        ×{item.quantity}
                                                                    </span>
                                                                )}
                                                            </li>
                                                        );
                                                    })}
                                            </ul>

                                            {offer.items.length > 3 && (
                                                <span className={styles.moreItems}>
                                                    {t("moreItems", {
                                                        count:
                                                            offer.items.length - 3,
                                                    })}
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    <div className={styles.priceArea}>
                                        <div className={styles.prices}>
                                            <strong>
                                                {formatPrice(offer.price)}
                                            </strong>

                                            {hasDiscount && (
                                                <del>
                                                    {formatPrice(
                                                        offer.original_price
                                                    )}
                                                </del>
                                            )}
                                        </div>

                                        {hasDiscount && (
                                            <span className={styles.saving}>
                                                {t("saving", {
                                                    amount: formatPrice(
                                                        offer.savings
                                                    ),
                                                })}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
