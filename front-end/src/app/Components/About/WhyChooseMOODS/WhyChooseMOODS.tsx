"use client";

import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Flame, Leaf, Sparkles } from "lucide-react";
import useScrollReveal from "@/hooks/useScrollReveal";
import styles from "./WhyChooseMOODS.module.scss";

type WhyChooseMOODSProps = {
    locale: string;
};

const ITEMS = [
    { key: "fresh", icon: Leaf },
    { key: "passion", icon: Flame },
    { key: "moments", icon: Sparkles },
] as const;

export default function WhyChooseMOODS({ locale }: WhyChooseMOODSProps) {
    const t = useTranslations("About.WhyChooseMOODS");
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
                <div className={`${styles.header} ${styles.reveal} ${revealClass}`}>
                    <div className={styles.heading}>
                        <span className={styles.eyebrow}>{t("eyebrow")}</span>
                        <h2>{t("title")}</h2>
                        <p>{t("description")}</p>
                    </div>

                    <span className={styles.headerNote}>{t("headerNote")}</span>
                </div>

                <div className={styles.grid}>
                    {ITEMS.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <article
                                key={item.key}
                                className={`${styles.card} ${styles.reveal} ${revealClass}`}
                                style={
                                    {
                                        transitionDelay: isVisible
                                            ? `${index * 110}ms`
                                            : "0ms",
                                    } as CSSProperties
                                }
                            >
                                <span className={styles.number} aria-hidden="true">
                                    {String(index + 1).padStart(2, "0")}
                                </span>

                                <span className={styles.cardLabel}>{t("cardLabel")}</span>

                                <div className={styles.cardContent}>
                                    <div>
                                        <h3>{t(`${item.key}.title`)}</h3>
                                        <p>{t(`${item.key}.description`)}</p>
                                    </div>

                                    <span className={styles.iconBadge} aria-hidden="true">
                                        <Icon size={19} />
                                    </span>
                                </div>

                                <span className={styles.cardDecoration} aria-hidden="true" />
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
