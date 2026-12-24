"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import type { About as AboutData } from "@/types/about";
import useScrollReveal from "@/hooks/useScrollReveal";
import styles from "./OurStory.module.scss";

type OurStoryProps = {
    about: AboutData | null;
    locale: string;
};

export default function OurStory({ about, locale }: OurStoryProps) {
    const t = useTranslations("About.OurStory");
    const isArabic = locale === "ar";

    const { sectionRef, isVisible } = useScrollReveal({
        once: false,
        threshold: 0.14,
    });
    const revealClass = isVisible ? styles.visible : "";

    const rawStory = isArabic
        ? about?.story_ar?.trim() || about?.story?.trim()
        : about?.story?.trim() || about?.story_ar?.trim();

    const paragraphs = (rawStory || t("fallback"))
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
                <div
                    className={`${styles.imageSide} ${styles.reveal} ${revealClass}`}
                >
                    <div className={styles.imageFrame}>
                        <Image
                            src="/images/about-preview.png"
                            alt={t("imageTag")}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className={styles.image}
                        />
                        <div className={styles.imageOverlay} />
                        <span className={styles.imageTag}>{t("imageTag")}</span>
                    </div>

                    <div className={styles.imageAccent} aria-hidden="true" />
                </div>

                <div
                    className={`${styles.content} ${styles.reveal} ${revealClass}`}
                >
                    <span className={styles.eyebrow}>{t("eyebrow")}</span>

                    <h2>
                        {t("titleStart")}
                        <span>{t("titleHighlight")}</span>
                    </h2>

                    <div className={styles.storyBody}>
                        {paragraphs.map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                        ))}
                    </div>

                    <div className={styles.signature} aria-hidden="true">
                        MOODS.
                    </div>
                </div>
            </div>
        </section>
    );
}
