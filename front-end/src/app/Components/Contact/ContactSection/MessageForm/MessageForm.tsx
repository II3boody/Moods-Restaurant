"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Send, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

import { contactService } from "@/services/contact";
import type { ContactPayload } from "@/types/contact";

import styles from "./MessageForm.module.scss";

interface MessageFormProps {
    isArabic: boolean;
    isVisible: boolean;
}

export default function MessageForm({ isArabic, isVisible }: MessageFormProps) {
    const t = useTranslations("Contact.Form");

    const [formData, setFormData] = useState<ContactPayload>({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setIsSubmitting(true);
        setSuccessMessage("");
        setErrorMessage("");

        try {
            const response = await contactService.sendMessage(formData);

            setSuccessMessage(response.message || t("successMessage"));

            setFormData({
                name: "",
                email: "",
                phone: "",
                subject: "",
                message: "",
            });
        } catch (error) {
            console.error("Failed to send contact message:", error);
            setErrorMessage(t("errorMessage"));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            className={`${styles.formWrapper} ${isVisible ? styles.visible : ""}`}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.formHeading}>
                <span className={styles.eyebrow}>{t("formEyebrow")}</span>
                <h2>{t("formTitle")}</h2>
                <p>{t("formDescription")}</p>
            </div>

            <form onSubmit={handleSubmit}>
                <div className={styles.formGrid}>
                    <div className={styles.field}>
                        <label htmlFor="name">{t("name")}</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder={t("namePlaceholder")}
                            required
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="email">{t("email")}</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            dir="ltr"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder={t("emailPlaceholder")}
                            required
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="phone">{t("phone")}</label>
                        <input
                            type="tel"
                            id="phone"
                            name="phone"
                            dir="ltr"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder={t("phonePlaceholder")}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="subject">{t("subject")}</label>
                        <input
                            type="text"
                            id="subject"
                            name="subject"
                            value={formData.subject}
                            onChange={handleChange}
                            placeholder={t("subjectPlaceholder")}
                            required
                        />
                    </div>

                    <div className={`${styles.field} ${styles.fullWidth}`}>
                        <label htmlFor="message">{t("message")}</label>
                        <textarea
                            id="message"
                            name="message"
                            value={formData.message}
                            onChange={handleChange}
                            placeholder={t("messagePlaceholder")}
                            rows={5}
                            required
                        />
                    </div>
                </div>

                {successMessage && (
                    <p className={styles.successMessage} role="status">
                        <CheckCircle2 size={18} aria-hidden="true" />
                        <span>{successMessage}</span>
                    </p>
                )}

                {errorMessage && (
                    <p className={styles.errorMessage} role="alert">
                        <AlertCircle size={18} aria-hidden="true" />
                        <span>{errorMessage}</span>
                    </p>
                )}

                <button
                    type="submit"
                    className={styles.submitButton}
                    disabled={isSubmitting}
                >
                    <span>{isSubmitting ? t("sending") : t("submit")}</span>
                    {isSubmitting ? (
                        <Loader2
                            size={18}
                            className={styles.spinner}
                            aria-hidden="true"
                        />
                    ) : (
                        <Send size={17} aria-hidden="true" />
                    )}
                </button>
            </form>
        </div>
    );
}
