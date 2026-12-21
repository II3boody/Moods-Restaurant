"use client";

import { useLocale, useTranslations } from "next-intl";
import { ExternalLink } from "lucide-react";
import type { About as AboutData } from "@/types/about";
import useScrollReveal from "@/hooks/useScrollReveal";
import ContactInfo from "./ContactInfo/ContactInfo";
import MessageForm from "./MessageForm/MessageForm";
import styles from "./ContactSection.module.scss";

interface ContactSectionProps {
    about: AboutData | null;
}

const MAP_QUERY =
    "MOODS Restaurant & Cafe, 23 July Street, Police Club, Qena, Egypt";

export default function ContactSection({ about }: ContactSectionProps) {
    const locale = useLocale();
    const isArabic = locale === "ar";
    const tForm = useTranslations("Contact.Form");
    const tMap = useTranslations("Contact.Map");

    const { sectionRef, isVisible } = useScrollReveal({
        once: true,
        threshold: 0.08,
    });
    const { sectionRef: mapRef, isVisible: isMapVisible } =
        useScrollReveal<HTMLDivElement>({
            once: true,
            threshold: 0.12,
        });

    const revealClass = isVisible ? styles.visible : "";
    const mapRevealClass = isMapVisible ? styles.visible : "";

    const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        MAP_QUERY
    )}`;

    const mapEmbedUrl = about?.map_embed_url?.trim()
        ? about.map_embed_url
        : `https://www.google.com/maps?q=${encodeURIComponent(
              MAP_QUERY
          )}&output=embed`;

    return (
        <section
            id="contact-section"
            ref={sectionRef}
            className={styles.section}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <div className={styles.grid}>
                    <div className={`${styles.infoSlot} ${styles.reveal} ${revealClass}`}>
                        <ContactInfo
                            about={about}
                            isArabic={isArabic}
                            isVisible={isVisible}
                            directionsUrl={directionsUrl}
                        />
                    </div>

                    <div className={`${styles.formSlot} ${styles.reveal} ${revealClass}`}>
                        <MessageForm isArabic={isArabic} isVisible={isVisible} />
                    </div>
                </div>

                <div
                    ref={mapRef}
                    className={`${styles.mapCard} ${styles.reveal} ${mapRevealClass}`}
                >
                    <div className={styles.mapVisual}>
                        <iframe
                            src={mapEmbedUrl}
                            title="MOODS Restaurant & Cafe location on Google Maps"
                            loading="lazy"
                            allowFullScreen
                            referrerPolicy="no-referrer-when-downgrade"
                        />
                    </div>

                    <div className={styles.mapFooter}>
                        <div>
                            <span>{tMap("locationLabel")}</span>
                            <strong>{about?.address || tForm("locationFallback")}</strong>
                        </div>

                        <a
                            href={directionsUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={tMap("directions")}
                        >
                            <span>{tMap("directions")}</span>
                            <ExternalLink size={17} aria-hidden="true" />
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
