"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { A11y, Autoplay } from "swiper/modules";

import "swiper/css";

import { Link } from "@/i18n/navigation";
import type { Product } from "@/types/home";
import MenuProductCard from "@/app/Components/Menu/MenuProductCard/MenuProductCard";
import styles from "./OfferSwipers.module.scss";

type SuggestedProductsSwiperProps = {
    products: Product[];
    locale: string;
    creamBg?: boolean;
    isLast?: boolean;
};

export default function SuggestedProductsSwiper({
    products,
    locale,
    creamBg = false,
    isLast = false,
}: SuggestedProductsSwiperProps) {
    const t = useTranslations("OfferDetails");
    const isArabic = locale === "ar";
    const swiperRef = useRef<SwiperType | null>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    if (!products.length) return null;

    const canLoop = products.length > 3;
    const showControls = products.length > 1;

    const ViewAllArrow = isArabic ? ArrowLeft : ArrowRight;
    const PrevIcon = isArabic ? ChevronRight : ChevronLeft;
    const NextIcon = isArabic ? ChevronLeft : ChevronRight;

    return (
        <section
            className={`${styles.section} ${creamBg ? styles.creamBg : ""} ${
                isLast ? styles.withFooterSpikes : ""
            }`}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.heading}>
                        <span className={styles.eyebrow}>
                            {t("suggestionsEyebrow")}
                        </span>
                        <h2 className={styles.title}>
                            {t("suggestionsTitle")}
                        </h2>
                        <p className={styles.description}>
                            {t("suggestionsDescription")}
                        </p>
                    </div>

                    <Link href="/menu" className={styles.viewAll}>
                        <span>{t("viewFullMenu")}</span>
                        <ViewAllArrow size={17} aria-hidden="true" />
                    </Link>
                </div>

                <Swiper
                    key={`${locale}-suggestions-${products.length}`}
                    dir={isArabic ? "rtl" : "ltr"}
                    modules={[Autoplay, A11y]}
                    onSwiper={(swiper) => {
                        swiperRef.current = swiper;
                    }}
                    onRealIndexChange={(swiper) =>
                        setActiveIndex(swiper.realIndex % products.length)
                    }
                    autoplay={
                        canLoop
                            ? {
                                  delay: 3200,
                                  disableOnInteraction: false,
                                  pauseOnMouseEnter: true,
                              }
                            : false
                    }
                    speed={800}
                    grabCursor
                    spaceBetween={22}
                    slidesPerView={1}
                    breakpoints={{
                        640: { slidesPerView: 2, spaceBetween: 20 },
                        1024: { slidesPerView: 3, spaceBetween: 24 },
                    }}
                    loop={canLoop}
                    className={styles.swiper}
                >
                    {products.map((product) => (
                        <SwiperSlide key={product.id} className={styles.slide}>
                            <MenuProductCard product={product} locale={locale} />
                        </SwiperSlide>
                    ))}
                </Swiper>

                {showControls && (
                    <div className={styles.controls}>
                        <button
                            type="button"
                            className={styles.navButton}
                            onClick={() => swiperRef.current?.slidePrev()}
                            aria-label={t("previous")}
                        >
                            <PrevIcon size={20} />
                        </button>

                        <div className={styles.dots}>
                            {products.map((product, index) => (
                                <button
                                    type="button"
                                    key={product.id}
                                    className={`${styles.bullet} ${
                                        index === activeIndex
                                            ? styles.bulletActive
                                            : ""
                                    }`}
                                    onClick={() =>
                                        canLoop
                                            ? swiperRef.current?.slideToLoop(index)
                                            : swiperRef.current?.slideTo(index)
                                    }
                                    aria-label={`${index + 1} / ${products.length}`}
                                    aria-current={
                                        index === activeIndex
                                            ? "true"
                                            : undefined
                                    }
                                />
                            ))}
                        </div>

                        <button
                            type="button"
                            className={styles.navButton}
                            onClick={() => swiperRef.current?.slideNext()}
                            aria-label={t("next")}
                        >
                            <NextIcon size={20} />
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
}
