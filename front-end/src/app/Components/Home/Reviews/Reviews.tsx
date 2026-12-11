
"use client";

import { useLocale, useTranslations } from "next-intl";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import type { Review } from "@/types/home";
import useScrollReveal from "@/hooks/useScrollReveal";
import styles from "./Reviews.module.scss";

type ReviewsProps = {
    reviews: Review[];
    locale: string;
};

export default function Reviews({ reviews, locale }: ReviewsProps) {
    const t = useTranslations("Reviews");
    const currentLocale = useLocale();
    const isArabic = locale === "ar" || currentLocale === "ar";

    const [activeIndex, setActiveIndex] = useState(0);
    const { sectionRef, isVisible } = useScrollReveal();

    const revealClass = isVisible ? styles.visible : "";

    const visibleReviews = reviews.filter(
        (review) => review.is_approved
    );

    const nextReview = () => {
        setActiveIndex((current) =>
            current >= visibleReviews.length - 1 ? 0 : current + 1
        );
    };

    const previousReview = () => {
        setActiveIndex((current) =>
            current <= 0 ? visibleReviews.length - 1 : current - 1
        );
    };

    if (visibleReviews.length === 0) return null;

    const activeReview = visibleReviews[activeIndex];

    return (
        <section
            ref={sectionRef}
            className={styles.section}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <div className={`${styles.header} ${styles.reveal} ${revealClass}`}>
                    <div className={styles.headingContent}>
                        <span className={styles.eyebrow}>{t("eyebrow")}</span>

                        <h2>
                            {t("titleStart")} <span>{t("titleHighlight")}</span>
                        </h2>

                        <p>{t("description")}</p>
                    </div>

                    <div className={styles.navigation}>
                        <button
                            type="button"
                            onClick={previousReview}
                            aria-label={t("previous")}
                        >
                            {isArabic ? (
                                <ChevronRight size={20} />
                            ) : (
                                <ChevronLeft size={20} />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={nextReview}
                            aria-label={t("next")}
                        >
                            {isArabic ? (
                                <ChevronLeft size={20} />
                            ) : (
                                <ChevronRight size={20} />
                            )}
                        </button>
                    </div>
                </div>

                <div className={`${styles.reviewArea} ${styles.reveal} ${revealClass}`}>
                    <div className={styles.reviewCard}>
                        <div className={styles.cardTop}>
                            <div className={styles.quoteIcon}>
                                <Quote size={25} />
                            </div>

                            <div className={styles.stars} aria-label={`${activeReview.rating} / 5`}>
                                {Array.from({ length: 5 }, (_, index) => (
                                    <Star
                                        key={index}
                                        size={17}
                                        fill={index < activeReview.rating ? "currentColor" : "none"}
                                    />
                                ))}
                            </div>
                        </div>

                        <p className={styles.comment}>
                            {activeReview.comment || t("noComment")}
                        </p>

                        <div className={styles.cardFooter}>
                            <div className={styles.userInfo}>
                                <div className={styles.avatar}>
                                    {activeReview.user_name?.charAt(0).toUpperCase() || "M"}
                                </div>

                                <div>
                                    <h3>{activeReview.user_name}</h3>
                                    <span>
                                        {activeReview.product_id
                                            ? t("productReview")
                                            : t("restaurantReview")}
                                    </span>
                                </div>
                            </div>

                            <span className={styles.reviewNumber}>
                                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                                {String(visibleReviews.length).padStart(2, "0")}
                            </span>
                        </div>
                    </div>

                    <div className={styles.pagination}>
                        {visibleReviews.map((review, index) => (
                            <button
                                key={review.id}
                                type="button"
                                aria-label={t("goToReview", { number: index + 1 })}
                                aria-current={index === activeIndex ? "true" : undefined}
                                className={index === activeIndex ? styles.activeDot : ""}
                                onClick={() => setActiveIndex(index)}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
