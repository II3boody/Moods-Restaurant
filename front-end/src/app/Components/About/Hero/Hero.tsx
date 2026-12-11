"use client";

import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { ArrowUpLeft, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import styles from "./Hero.module.scss";

export default function Hero() {
    const locale = useLocale();
    const isArabic = locale === "ar";
    const t = useTranslations("About.Hero");

    return (
        <section
            className={styles.hero}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <div className={styles.content}>
                    <span className={styles.eyebrow}>{t("label")}</span>

                    <h1>
                        {t("title")}
                        <span>{t("titleHighlight")}</span>
                    </h1>

                    <p>{t("description")}</p>

                    <Link href="/menu" className={styles.button}>
                        <span>{t("button")}</span>
                        {isArabic ? (
                            <ArrowUpLeft size={19} />
                        ) : (
                            <ArrowUpRight size={19} />
                        )}
                    </Link>
                </div>

                <div className={styles.imageSide}>
                    <div className={styles.imageFrame}>
                        <Image
                            src="/images/about-hero.jpg"
                            alt="MOODS delicious food"
                            width={2048}
                            height={801}
                            sizes="(max-width: 960px) 100vw, 1100px"
                            priority
                            className={styles.image}
                        />
                        <div className={styles.imageOverlay} />
                        <span className={styles.imageTag}>{t("imageTag")}</span>
                    </div>

                    <div className={styles.imageAccent} aria-hidden="true" />
                </div>
            </div>
        </section>
    );
}
