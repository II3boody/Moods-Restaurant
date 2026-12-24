"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { AlertCircle, Loader2, MailCheck, Send, ShoppingBag, Sparkles, Zap } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { requestPasswordReset } from "@/services/auth";

import AuthShell from "../AuthShell/AuthShell";
import InputField from "../InputField/InputField";
import styles from "../AuthShell/AuthForm.module.scss";

export default function ForgotPassword() {
    const t = useTranslations("Auth.forgot");
    const login = useTranslations("Auth.login");

    const [email, setEmail] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSent, setIsSent] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const benefits = [
        { icon: ShoppingBag, title: login("benefit1Title"), description: login("benefit1Desc") },
        { icon: Zap, title: login("benefit2Title"), description: login("benefit2Desc") },
        { icon: Sparkles, title: login("benefit3Title"), description: login("benefit3Desc") },
    ];

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setErrorMessage("");
        setIsSubmitting(true);

        try {
            await requestPasswordReset(email.trim());
            setIsSent(true);
        } catch (error) {
            console.error("Forgot password failed:", error);
            setErrorMessage(t("errorMessage"));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AuthShell type="forgot" benefits={benefits}>
            <div className={styles.form}>
                {isSent ? (
                    <p className={styles.successMessage} role="status">
                        <MailCheck size={20} aria-hidden="true" />
                        <span>{t("sent")}</span>
                    </p>
                ) : (
                    <form className={styles.form} onSubmit={handleSubmit}>
                        <InputField
                            name="email"
                            type="email"
                            label={login("email")}
                            placeholder={login("emailPlaceholder")}
                            autoComplete="email"
                            dir="ltr"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />

                        {errorMessage && (
                            <p className={styles.errorMessage} role="alert">
                                <AlertCircle size={18} aria-hidden="true" />
                                <span>{errorMessage}</span>
                            </p>
                        )}

                        <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
                            <span>{isSubmitting ? t("submitting") : t("submit")}</span>
                            {isSubmitting ? (
                                <Loader2 size={18} className={styles.spinner} aria-hidden="true" />
                            ) : (
                                <Send size={18} aria-hidden="true" />
                            )}
                        </button>
                    </form>
                )}

                <Link href="/login" className={styles.backLink}>
                    {t("backToLogin")}
                </Link>
            </div>
        </AuthShell>
    );
}
