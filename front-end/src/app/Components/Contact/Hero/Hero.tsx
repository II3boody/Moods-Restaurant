"use client";

import { useLocale, useTranslations } from "next-intl";
import { ArrowDown } from "lucide-react";
import styles from "./Hero.module.scss";

export default function Hero() {
    const locale = useLocale();
    const isArabic = locale === "ar";
    const t = useTranslations("Contact.Hero");

    return (
        <section
            className={styles.hero}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.backgroundShape} aria-hidden="true" />

            <div className={styles.container}>
                <span className={styles.eyebrow}>{t("eyebrow")}</span>

                <h1 className={styles.title}>
                    {t("title")}
                    <span>{t("titleHighlight")}</span>
                </h1>

                <p className={styles.description}>{t("description")}</p>

                <a href="#contact-section" className={styles.scrollLink}>
                    <span>{t("scrollLink")}</span>
                    <ArrowDown size={17} aria-hidden="true" />
                </a>
            </div>
        </section>
    );
}
