"use client";

import { useLocale, useTranslations } from "next-intl";
import {
    MapPin,
    Phone,
    Mail,
    Clock,
    ArrowUpLeft,
    ArrowUpRight,
    ExternalLink,
} from "lucide-react";
import { FaFacebookF, FaInstagram } from "react-icons/fa6";

import type { AboutData } from "@/types/home";
import useScrollReveal from "@/hooks/useScrollReveal";
import styles from "./VisitMOODS.module.scss";

type VisitMOODSProps = {
    about: AboutData | null;
    hasReviews: boolean;
};

const MAP_QUERY =
    "MOODS Restaurant & Cafe, 23 July Street, Police Club, Qena, Egypt";

export default function VisitMOODS({ about, hasReviews }: VisitMOODSProps) {
    const t = useTranslations("VisitMOODS");
    const locale = useLocale();
    const isArabic = locale === "ar";

    const { sectionRef, isVisible } = useScrollReveal();
    const revealClass = isVisible ? styles.visible : "";

    if (!about) return null;

    const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        MAP_QUERY
    )}`;

    const mapEmbedUrl = about.map_embed_url?.trim()
        ? about.map_embed_url
        : `https://www.google.com/maps?q=${encodeURIComponent(
            MAP_QUERY
        )}&output=embed`;

    const contactItems = [
        {
            icon: MapPin,
            label: t("address"),
            value: about.address,
            href: directionsUrl,
        },
        {
            icon: Phone,
            label: t("phone"),
            value: about.phone,
            href: about.phone ? `tel:${about.phone}` : "",
        },
        {
            icon: Mail,
            label: t("email"),
            value: about.email,
            href: about.email ? `mailto:${about.email}` : "",
        },
        {
            icon: Clock,
            label: t("workingHours"),
            value: about.working_hours,
            href: "",
        },
    ].filter((item) => item.value?.trim());

    const socialLinks = [
        {
            icon: FaFacebookF,
            label: "Facebook",
            href: about.facebook,
        },
        {
            icon: FaInstagram,
            label: "Instagram",
            href: about.instagram,
        },
    ].filter((item) => item.href?.trim());

    return (
        <section
            ref={sectionRef}
            className={`${styles.section} ${hasReviews ? styles.previousSectionCream : ""}`}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <div className={`${styles.header} ${styles.reveal} ${revealClass}`}>
                    <span className={styles.eyebrow}>{t("eyebrow")}</span>

                    <h2>
                        {t("titleStart")}
                        <span>{t("titleHighlight")}</span>
                    </h2>

                    <p>{t("description")}</p>
                </div>

                <div className={styles.content}>
                    <div
                        className={`${styles.infoCard} ${styles.reveal} ${revealClass}`}
                    >
                        <div className={styles.cardTop}>
                            <span className={styles.cardLabel}>{t("cardLabel")}</span>
                            <span className={styles.brand}>MOODS.</span>
                        </div>

                        <div className={styles.contactList}>
                            {contactItems.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <div className={styles.contactItem} key={item.label}>
                                        <span className={styles.iconBox}>
                                            <Icon size={20} />
                                        </span>

                                        <div className={styles.contactText}>
                                            <span>{item.label}</span>

                                            {item.href ? (
                                                <a
                                                    href={item.href}
                                                    target={
                                                        item.href.startsWith("https://")
                                                            ? "_blank"
                                                            : undefined
                                                    }
                                                    rel={
                                                        item.href.startsWith("https://")
                                                            ? "noreferrer"
                                                            : undefined
                                                    }
                                                >
                                                    {item.value}
                                                </a>
                                            ) : (
                                                <strong>{item.value}</strong>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {socialLinks.length > 0 && (
                            <div className={styles.socials}>
                                <span>{t("followUs")}</span>

                                <div>
                                    {socialLinks.map((social) => {
                                        const Icon = social.icon;

                                        return (
                                            <a
                                                key={social.label}
                                                href={social.href}
                                                target="_blank"
                                                rel="noreferrer"
                                                aria-label={social.label}
                                            >
                                                <Icon size={19} />
                                            </a>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    <div
                        className={`${styles.mapCard} ${styles.reveal} ${revealClass}`}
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
                                <span>{t("locationLabel")}</span>
                                <strong>{about.address || t("locationFallback")}</strong>
                            </div>

                            <a
                                href={directionsUrl}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={t("directions")}
                            >
                                <ExternalLink size={18} />
                            </a>
                        </div>
                    </div>
                </div>

                <div
                    className={`${styles.bottomCTA} ${styles.reveal} ${revealClass}`}
                >
                    <span>{t("ctaEyebrow")}</span>
                    <h3>{t("ctaTitle")}</h3>
                    <p>{t("ctaDescription")}</p>

                    <a href={directionsUrl} target="_blank" rel="noreferrer">
                        {t("ctaButton")}
                        {isArabic ? (
                            <ArrowUpLeft size={19} />
                        ) : (
                            <ArrowUpRight size={19} />
                        )}
                    </a>
                </div>
            </div>
        </section>
    );
}