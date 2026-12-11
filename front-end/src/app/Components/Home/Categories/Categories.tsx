
"use client";

import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Category } from "@/types/home";
import useScrollReveal from "@/hooks/useScrollReveal";
import styles from "./Categories.module.scss";

type CategoriesProps = {
    categories: Category[];
    locale: string;
};

export default function Categories({
    categories,
    locale,
}: CategoriesProps) {
    const t = useTranslations("Categories");
    const isArabic = locale === "ar";

    const { sectionRef, isVisible } = useScrollReveal();
    const revealClass = isVisible ? styles.visible : "";

    if (!categories.length) return null;

    return (
        <section
            ref={sectionRef}
            className={styles.section}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <div className={`${styles.header} ${styles.reveal} ${revealClass}`}>
                    <div className={styles.heading}>
                        <span className={styles.eyebrow}>{t("eyebrow")}</span>
                        <h2>
                            {t("titleStart")} <span>{t("titleHighlight")}</span>
                        </h2>
                        <p>{t("description")}</p>
                    </div>

                    <span className={styles.headerNote}>{t("headerNote")}</span>
                </div>

                <div className={styles.grid}>
                    {categories.map((category, index) => {
                        const name = isArabic
                            ? category.name_ar || category.name
                            : category.name;

                        const description = isArabic
                            ? category.description_ar || category.description
                            : category.description;

                        return (
                            <Link
                                key={category.id}
                                href={`/menu?category=${category.id}#menu-content`}
                                className={`${styles.card} ${index === 0 ? styles.featured : ""
                                    } ${styles.reveal} ${revealClass}`}
                                style={
                                    {
                                        animationDelay: `${index * 100}ms`,
                                        transitionDelay: isVisible
                                            ? `${index * 100}ms`
                                            : "0ms",
                                    } as CSSProperties
                                }
                            >
                                <span className={styles.number}>
                                    {String(index + 1).padStart(2, "0")}
                                </span>

                                <span className={styles.cardLabel}>{t("cardLabel")}</span>

                                <div className={styles.cardContent}>
                                    <div>
                                        <h3>{name}</h3>
                                        {description && <p>{description}</p>}
                                    </div>

                                    <span className={styles.arrow} aria-hidden="true">
                                        {isArabic ? "←" : "↗"}
                                    </span>
                                </div>

                                <span className={styles.cardDecoration} />
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
