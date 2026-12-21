"use client";

import { useTranslations } from "next-intl";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { FaFacebookF, FaInstagram } from "react-icons/fa6";
import type { About as AboutData } from "@/types/about";
import styles from "./ContactInfo.module.scss";

interface ContactInfoProps {
    about: AboutData | null;
    isArabic: boolean;
    isVisible: boolean;
    directionsUrl: string;
}

export default function ContactInfo({
    about,
    isArabic,
    isVisible,
    directionsUrl,
}: ContactInfoProps) {
    const t = useTranslations("Contact.Form");

    const contactInfo = [
        {
            id: "address",
            label: t("address"),
            value: about?.address || t("locationFallback"),
            href: directionsUrl,
            icon: MapPin,
            ltr: false,
        },
        {
            id: "phone",
            label: t("phone"),
            value: about?.phone || "",
            href: about?.phone ? `tel:${about.phone}` : "",
            icon: Phone,
            ltr: true,
        },
        {
            id: "email",
            label: t("email"),
            value: about?.email || "",
            href: about?.email ? `mailto:${about.email}` : "",
            icon: Mail,
            ltr: true,
        },
        {
            id: "hours",
            label: t("hours"),
            value: about?.working_hours || "",
            href: "",
            icon: Clock,
            ltr: false,
        },
    ].filter((item) => item.value?.trim());

    const socialLinks = [
        {
            label: "Facebook",
            href: about?.facebook || "",
            icon: FaFacebookF,
        },
        {
            label: "Instagram",
            href: about?.instagram || "",
            icon: FaInstagram,
        },
    ].filter((item) => item.href?.trim());

    return (
        <aside
            className={`${styles.infoCard} ${isVisible ? styles.visible : ""}`}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.cardTop}>
                <span className={styles.cardLabel}>{t("cardLabel")}</span>
                <span className={styles.brand}>MOODS.</span>
            </div>

            <div className={styles.infoHeading}>
                <span className={styles.eyebrow}>{t("infoEyebrow")}</span>
                <h2>{t("infoTitle")}</h2>
                <p>{t("infoDescription")}</p>
            </div>

            <div className={styles.infoList}>
                {contactInfo.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div key={item.id} className={styles.infoItem}>
                            <span className={styles.iconBox} aria-hidden="true">
                                <Icon size={20} />
                            </span>

                            <div className={styles.infoText}>
                                <span>{item.label}</span>

                                {item.href ? (
                                    <a
                                        href={item.href}
                                        dir={item.ltr ? "ltr" : undefined}
                                        target={
                                            item.href.startsWith("https://")
                                                ? "_blank"
                                                : undefined
                                        }
                                        rel={
                                            item.href.startsWith("https://")
                                                ? "noopener noreferrer"
                                                : undefined
                                        }
                                    >
                                        {item.value}
                                    </a>
                                ) : (
                                    <strong dir={item.ltr ? "ltr" : undefined}>
                                        {item.value}
                                    </strong>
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
                                    rel="noopener noreferrer"
                                    aria-label={social.label}
                                >
                                    <Icon size={18} />
                                </a>
                            );
                        })}
                    </div>
                </div>
            )}
        </aside>
    );
}
