"use client";

import { useTranslations } from "next-intl";
import { Flame } from "lucide-react";
import type { About as AboutData } from "@/types/about";
import useScrollReveal from "@/hooks/useScrollReveal";
import styles from "./OurMission.module.scss";

type OurMissionProps = {
    about: AboutData | null;
    locale: string;
};

export default function OurMission({ about, locale }: OurMissionProps) {
    const t = useTranslations("About.OurMission");
    const isArabic = locale === "ar";

    const { sectionRef, isVisible } = useScrollReveal({
        once: false,
        threshold: 0.14,
    });
    const revealClass = isVisible ? styles.visible : "";

    const rawMission = isArabic
        ? about?.mission_ar?.trim() || about?.mission?.trim()
        : about?.mission?.trim() || about?.mission_ar?.trim();

    const paragraphs = (rawMission || t("fallback"))
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean);

    return (
        <section
            ref={sectionRef}
            className={styles.section}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <div className={`${styles.heading} ${styles.reveal} ${revealClass}`}>
                    <div>
                        <span className={styles.eyebrow}>{t("eyebrow")}</span>
                        <h2>{t("title")}</h2>
                    </div>

                    <div className={styles.headingDecoration} aria-hidden="true">
                        <span />
                        <span />
                        <span />
                    </div>
                </div>

                <div className={`${styles.card} ${styles.reveal} ${revealClass}`}>
                    <div className={styles.cardTop}>
                        <span className={styles.badge}>
                            <Flame size={16} />
                            <span>{t("statementLabel")}</span>
                        </span>

                        <span className={styles.quoteMark} aria-hidden="true">
                            &ldquo;
                        </span>
                    </div>

                    <div className={styles.missionText}>
                        {paragraphs.map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                        ))}
                    </div>

                    <span className={styles.cardGlow} aria-hidden="true" />
                </div>
            </div>
        </section>
    );
}
