
"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import type { Product } from "@/types/home";
import styles from "@/app/Components/Home/PopularProducts/PopularProducts.module.scss";
import useScrollReveal from "@/hooks/useScrollReveal";

type PopularProductsProps = {
    products: Product[];
    locale: string;
    menuHref?: string;
};

const API_ORIGIN = (() => {
    try {
        return new URL(process.env.NEXT_PUBLIC_API_URL ?? "").origin;
    } catch {
        return "";
    }
})();

function resolveImage(image: string | null) {
    if (!image) return null;

    if (/^https?:\/\//i.test(image)) return image;

    return image.startsWith("/") && API_ORIGIN
        ? API_ORIGIN + image
        : null;
}

function formatPrice(price: number | string) {
    const value = Number(price);

    if (!Number.isFinite(value)) return String(price);

    return Number.isInteger(value)
        ? String(value)
        : value.toFixed(2);
}

export default function PopularProducts({
    products,
    locale,
    menuHref,
}: PopularProductsProps) {
    const t = useTranslations("PopularProducts");
    const isArabic = locale === "ar";

    const { sectionRef, isVisible } = useScrollReveal();
    const revealClass = isVisible ? styles.visible : "";

    if (!products.length) return null;

    const hasFeatured = products.length >= 5;

    const visible = hasFeatured
        ? products.slice(0, products.length >= 9 ? 9 : 5)
        : products;

    return (
        <section
            ref={sectionRef}
            className={styles.section}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <header className={styles.header}>
                    <div className={styles.headingContent}>
                        <span
                            className={`${styles.eyebrow} ${styles.reveal} ${revealClass}`}
                            style={{ transitionDelay: "0ms" }}
                        >
                            {t("eyebrow")}
                        </span>

                        <h2
                            className={`${styles.title} ${styles.reveal} ${revealClass}`}
                            style={{ transitionDelay: "120ms" }}
                        >
                            {t("titleStart")}{" "}
                            <span>{t("titleHighlight")}</span>
                        </h2>

                        <p
                            className={`${styles.subtitle} ${styles.reveal} ${revealClass}`}
                            style={{ transitionDelay: "240ms" }}
                        >
                            {t("subtitle")}
                        </p>
                    </div>

                    {menuHref && (
                        <Link
                            href={menuHref}
                            className={`${styles.cta} ${styles.reveal} ${revealClass}`}
                            style={{ transitionDelay: "350ms" }}
                        >
                            <span>{t("menuLink")}</span>

                            <span
                                className={styles.ctaArrow}
                                aria-hidden="true"
                            >
                                {isArabic ? "←" : "→"}
                            </span>
                        </Link>
                    )}
                </header>

                <ul
                    className={`${styles.grid} ${hasFeatured ? styles.hasFeatured : ""
                        }`}
                >
                    {visible.map((product, index) => {
                        const name =
                            (isArabic && product.name_ar) || product.name;

                        const description =
                            (isArabic && product.description_ar) ||
                            product.description;

                        const imageUrl = resolveImage(product.image);
                        const isFeatured = hasFeatured && index === 0;

                        const cardStyle = {
                            transitionDelay: `${index * 110}ms`,
                        } as CSSProperties;

                        return (
                            <li
                                key={product.id}
                                style={cardStyle}
                                className={`
                                    ${styles.reveal}
                                    ${isFeatured ? styles.featuredItem : ""}
                                    ${revealClass}
                                `}
                            >
                                <Link
                                    href={`/menu/${product.id}`}
                                    className={styles.cardLink}
                                    aria-label={
                                        isArabic
                                            ? `عرض تفاصيل ${name}`
                                            : `View ${name} details`
                                    }
                                >
                                    <div
                                        className={`
                                            ${styles.card}
                                            ${isFeatured ? styles.featured : ""}
                                        `}
                                    >
                                        <div className={styles.media}>
                                            {imageUrl ? (
                                                <Image
                                                    src={imageUrl}
                                                    alt={name}
                                                    fill
                                                    priority={isFeatured}
                                                    sizes={
                                                        isFeatured
                                                            ? "(max-width: 900px) 100vw, 50vw"
                                                            : "(max-width: 900px) 50vw, 25vw"
                                                    }
                                                    className={styles.image}
                                                />
                                            ) : (
                                                <div
                                                    className={styles.placeholder}
                                                    aria-hidden="true"
                                                >
                                                    {name.charAt(0)}
                                                </div>
                                            )}

                                            {isFeatured && (
                                                <span className={styles.badge}>
                                                    {t("topPick")}
                                                </span>
                                            )}
                                        </div>

                                        <div className={styles.body}>
                                            <div className={styles.productInfo}>
                                                <span className={styles.cardIndex}>
                                                    {String(index + 1).padStart(
                                                        2,
                                                        "0"
                                                    )}
                                                </span>

                                                <h3 className={styles.name}>
                                                    {name}
                                                </h3>

                                                {description && (
                                                    <p className={styles.desc}>
                                                        {description}
                                                    </p>
                                                )}
                                            </div>

                                            <div className={styles.priceRow}>
                                                <span className={styles.priceLabel}>
                                                    {t("priceLabel")}
                                                </span>

                                                <span className={styles.price}>
                                                    {formatPrice(product.price)}
                                                    <small>{t("currency")}</small>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
