
"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { ArrowUpLeft, ArrowUpRight } from "lucide-react";
import useScrollReveal from "@/hooks/useScrollReveal";
import styles from "./AboutPreview.module.scss";

export default function AboutPreview() {
    const t = useTranslations("AboutPreview");
    const locale = useLocale();
    const isArabic = locale === "ar";

    const { sectionRef, isVisible } = useScrollReveal();
    const revealClass = isVisible ? styles.visible : "";

    return (
        <section
            ref={sectionRef}
            className={styles.section}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <div
                    className={`${styles.imageSide} ${styles.reveal} ${revealClass}`}
                >
                    <div className={styles.imageFrame}>
                        <Image
                            src="/images/about-preview.png"
                            alt={("imageAlt")}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className={styles.image}
                        />

                        <div className={styles.imageOverlay} />

                        <span className={styles.imageTag}>
                            {t("imageTag")}
                        </span>
                    </div>

                    <div className={styles.imageAccent} />
                </div>

                <div
                    className={`${styles.content} ${styles.reveal} ${revealClass}`}
                >
                    <span className={styles.eyebrow}>
                        {t("eyebrow")}
                    </span>

                    <h2>
                        {t("titleStart")}
                        <span>{t("titleHighlight")}</span>
                    </h2>

                    <p>{t("description")}</p>

                    <Link href="/about" className={styles.button}>
                        <span>{t("button")}</span>

                        {isArabic ? (
                            <ArrowUpLeft size={19} />
                        ) : (
                            <ArrowUpRight size={19} />
                        )}
                    </Link>

                    <div className={styles.signature}>MOODS.</div>
                </div>
            </div>
        </section>
    );
}
