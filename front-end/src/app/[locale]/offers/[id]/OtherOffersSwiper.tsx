"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
    ArrowUpLeft,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { A11y, Autoplay } from "swiper/modules";

import "swiper/css";

import { Link } from "@/i18n/navigation";
import type { Bundle } from "@/types/home";
import styles from "./OfferSwipers.module.scss";

type OtherOffersSwiperProps = {
    offers: Bundle[];
    locale: string;
    isLast?: boolean;
};

export default function OtherOffersSwiper({
    offers,
    locale,
    isLast = false,
}: OtherOffersSwiperProps) {
    const t = useTranslations("OfferDetails");
    const isArabic = locale === "ar";
    const swiperRef = useRef<SwiperType | null>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    if (!offers.length) return null;

    const canLoop = offers.length > 2;
    const showControls = offers.length > 1;

    const PrevIcon = isArabic ? ChevronRight : ChevronLeft;
    const NextIcon = isArabic ? ChevronLeft : ChevronRight;
    const ActionArrow = isArabic ? ArrowUpLeft : ArrowUpRight;

    const formatPrice = (price: number) =>
        new Intl.NumberFormat(isArabic ? "ar-EG" : "en-EG", {
            style: "currency",
            currency: "EGP",
            maximumFractionDigits: 0,
        }).format(price);

    return (
        <section
            className={`${styles.section} ${
                isLast ? styles.withFooterSpikes : ""
            }`}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.heading}>
                        <span className={styles.eyebrow}>
                            {t("otherOffersEyebrow")}
                        </span>
                        <h2 className={styles.title}>{t("otherOffersTitle")}</h2>
                        <p className={styles.description}>
                            {t("otherOffersDescription")}
                        </p>
                    </div>
                </div>

                {offers.length === 1 ? (
                    <div className={styles.singleOffer}>
                        <OfferSlideCard
                            offer={offers[0]}
                            isArabic={isArabic}
                            discountLabel={t("discount")}
                            eyebrowLabel={t("eyebrow")}
                            youSaveLabel={t("youSave")}
                            viewOfferLabel={t("viewOffer")}
                            formatPrice={formatPrice}
                            ActionArrow={ActionArrow}
                        />
                    </div>
                ) : (
                    <>
                        <Swiper
                            key={`${locale}-offers-${offers.length}`}
                            dir={isArabic ? "rtl" : "ltr"}
                            modules={[Autoplay, A11y]}
                            onSwiper={(swiper) => {
                                swiperRef.current = swiper;
                            }}
                            onRealIndexChange={(swiper) =>
                                setActiveIndex(swiper.realIndex % offers.length)
                            }
                            autoplay={
                                canLoop
                                    ? {
                                          delay: 3600,
                                          disableOnInteraction: false,
                                          pauseOnMouseEnter: true,
                                      }
                                    : false
                            }
                            speed={750}
                            grabCursor
                            spaceBetween={20}
                            slidesPerView={1}
                            breakpoints={{
                                720: { slidesPerView: 2, spaceBetween: 24 },
                            }}
                            loop={canLoop}
                            className={styles.swiper}
                        >
                            {offers.map((offer) => (
                                <SwiperSlide
                                    key={offer.id}
                                    className={styles.slide}
                                >
                                    <OfferSlideCard
                                        offer={offer}
                                        isArabic={isArabic}
                                        discountLabel={t("discount")}
                                        eyebrowLabel={t("eyebrow")}
                                        youSaveLabel={t("youSave")}
                                        viewOfferLabel={t("viewOffer")}
                                        formatPrice={formatPrice}
                                        ActionArrow={ActionArrow}
                                    />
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
                                    {offers.map((offer, index) => (
                                        <button
                                            type="button"
                                            key={offer.id}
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
                                            aria-label={`${index + 1} / ${offers.length}`}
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
                    </>
                )}
            </div>
        </section>
    );
}

type OfferSlideCardProps = {
    offer: Bundle;
    isArabic: boolean;
    discountLabel: string;
    eyebrowLabel: string;
    youSaveLabel: string;
    viewOfferLabel: string;
    formatPrice: (price: number) => string;
    ActionArrow: typeof ArrowUpRight;
};

function OfferSlideCard({
    offer,
    isArabic,
    discountLabel,
    eyebrowLabel,
    youSaveLabel,
    viewOfferLabel,
    formatPrice,
    ActionArrow,
}: OfferSlideCardProps) {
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

    return (
        <Link href={`/offers/${offer.id}`} className={styles.offerCard}>
            <div className={styles.offerMedia}>
                {imageUrl ? (
                    <Image
                        src={imageUrl}
                        alt={name}
                        fill
                        sizes="(max-width: 720px) 100vw, 50vw"
                        className={styles.offerImage}
                    />
                ) : (
                    <div className={styles.offerFallback}>
                        <span>MOODS</span>
                    </div>
                )}

                <div className={styles.offerOverlay} aria-hidden="true" />

                {hasDiscount && (
                    <div className={styles.discountBadge}>
                        <span>{discountPercentage}%</span>
                        <small>{discountLabel}</small>
                    </div>
                )}
            </div>

            <div className={styles.offerBody}>
                <span className={styles.offerEyebrow}>{eyebrowLabel}</span>
                <h3 className={styles.offerTitle}>{name}</h3>
                {description && (
                    <p className={styles.offerDesc}>{description}</p>
                )}

                {hasDiscount && (
                    <span className={styles.offerSavePill}>
                        {youSaveLabel} {formatPrice(offer.savings)}
                    </span>
                )}

                <div className={styles.offerFooter}>
                    <div className={styles.offerPrices}>
                        <strong>{formatPrice(offer.price)}</strong>
                        {hasDiscount && (
                            <del>{formatPrice(offer.original_price)}</del>
                        )}
                    </div>

                    <span className={styles.offerAction}>
                        <span>{viewOfferLabel}</span>
                        <ActionArrow size={17} aria-hidden="true" />
                    </span>
                </div>
            </div>
        </Link>
    );
}
