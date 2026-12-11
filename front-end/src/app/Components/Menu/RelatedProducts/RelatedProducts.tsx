"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { A11y, Autoplay, Navigation } from "swiper/modules";

import "swiper/css";

import type { Product } from "@/types/home";
import { Link } from "@/i18n/navigation";
import MenuProductCard from "../MenuProductCard/MenuProductCard";
import styles from "./RelatedProducts.module.scss";

type RelatedProductsProps = {
    products: Product[];
    locale: string;
};

export default function RelatedProducts({
    products,
    locale,
}: RelatedProductsProps) {
    const t = useTranslations("ProductDetails");
    const isArabic = locale === "ar";

    const swiperRef = useRef<SwiperType | null>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    if (!products.length) return null;

    // Swiper's loop needs more slides than visible (3 on desktop),
    // so with few products we repeat them to keep the motion going.
    const needsClone = products.length < 6;
    const slides = needsClone ? [...products, ...products] : products;

    const ViewAllArrow = isArabic ? ArrowLeft : ArrowRight;
    const PrevIcon = isArabic ? ChevronRight : ChevronLeft;
    const NextIcon = isArabic ? ChevronLeft : ChevronRight;

    return (
        <section className={styles.section}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.heading}>
                        <span className={styles.eyebrow}>{t("relatedEyebrow")}</span>
                        <h2 className={styles.title}>{t("relatedTitle")}</h2>
                        <p className={styles.description}>
                            {t("relatedDescription")}
                        </p>
                    </div>

                    <Link href="/menu" className={styles.viewAll}>
                        {isArabic ? "شوف المنيو كامل" : "View full menu"}
                        <ViewAllArrow size={17} />
                    </Link>
                </div>

                <Swiper
                    key={locale}
                    dir={isArabic ? "rtl" : "ltr"}
                    modules={[Navigation, Autoplay, A11y]}
                    onSwiper={(swiper) => {
                        swiperRef.current = swiper;
                    }}
                    onRealIndexChange={(swiper) =>
                        setActiveIndex(swiper.realIndex % products.length)
                    }
                    navigation={{
                        prevEl: `.${styles.prev}`,
                        nextEl: `.${styles.next}`,
                        disabledClass: styles.navDisabled,
                        lockClass: styles.hidden,
                    }}
                    autoplay={{
                        delay: 2800,
                        disableOnInteraction: false,
                        pauseOnMouseEnter: true,
                    }}
                    speed={900}
                    grabCursor
                    spaceBetween={24}
                    slidesPerView={1}
                    breakpoints={{
                        640: { slidesPerView: 2, spaceBetween: 20 },
                        1024: { slidesPerView: 3, spaceBetween: 24 },
                    }}
                    loop
                    className={styles.swiper}
                >
                    {slides.map((product, index) => (
                        <SwiperSlide
                            key={`${product.id}-${index}`}
                            className={styles.slide}
                        >
                            <MenuProductCard product={product} locale={locale} />
                        </SwiperSlide>
                    ))}
                </Swiper>

                <div className={styles.controls}>
                    <button
                        type="button"
                        className={`${styles.navButton} ${styles.prev}`}
                        aria-label={isArabic ? "السابق" : "Previous"}
                    >
                        <PrevIcon size={20} />
                    </button>

                    {products.length > 1 && (
                        <div className={styles.dots}>
                            {products.map((product, index) => (
                                <button
                                    type="button"
                                    key={product.id}
                                    className={`${styles.bullet} ${index === activeIndex
                                            ? styles.bulletActive
                                            : ""
                                        }`}
                                    onClick={() =>
                                        swiperRef.current?.slideToLoop(index)
                                    }
                                    aria-label={`${index + 1} / ${products.length}`}
                                    aria-current={
                                        index === activeIndex ? "true" : undefined
                                    }
                                />
                            ))}
                        </div>
                    )}

                    <button
                        type="button"
                        className={`${styles.navButton} ${styles.next}`}
                        aria-label={isArabic ? "التالي" : "Next"}
                    >
                        <NextIcon size={20} />
                    </button>
                </div>
            </div>
        </section>
    );
}