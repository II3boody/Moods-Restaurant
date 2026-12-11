
"use client";

import { useTranslations } from "next-intl";
import { ArrowDown } from "lucide-react";
import styles from "./MenuHero.module.scss";

export default function MenuHero() {
    const t = useTranslations("MenuPage");

    return (
        <section className={styles.hero}>
            <div className={styles.backgroundShape} />

            <div className={styles.container}>
                <span className={styles.eyebrow}>
                    {t("eyebrow")}
                </span>

                <h1 className={styles.title}>
                    {t("title")}
                    <span>{t("highlight")}</span>
                </h1>

                <p className={styles.description}>
                    {t("description")}
                </p>

                <a href="#menu-content" className={styles.scrollLink}>
                    <span>{t("explore")}</span>
                    <ArrowDown size={17} />
                </a>
            </div>

            <div className={styles.bottomCut} />
        </section>
    );
}
