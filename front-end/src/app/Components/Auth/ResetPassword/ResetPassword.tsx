"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { AlertCircle, CheckCircle2, KeyRound, Loader2, ShoppingBag, Sparkles, Zap } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { resetPassword } from "@/services/auth";

import AuthShell from "../AuthShell/AuthShell";
import InputField from "../InputField/InputField";
import styles from "../AuthShell/AuthForm.module.scss";

export default function ResetPassword() {
    const t = useTranslations("Auth.reset");
    const login = useTranslations("Auth.login");
    const token = useSearchParams().get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDone, setIsDone] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const benefits = [
        { icon: ShoppingBag, title: login("benefit1Title"), description: login("benefit1Desc") },
        { icon: Zap, title: login("benefit2Title"), description: login("benefit2Desc") },
        { icon: Sparkles, title: login("benefit3Title"), description: login("benefit3Desc") },
    ];

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!token) return;
        setErrorMessage("");

        if (password.length < 8) {
            setErrorMessage(t("tooShort"));
            return;
        }
        // bcrypt في الباك اند بيقبل 72 بايت بس، والحرف العربي بايتين
        if (new TextEncoder().encode(password).length > 72) {
            setErrorMessage(t("tooLong"));
            return;
        }
        if (password !== confirmPassword) {
            setErrorMessage(t("mismatch"));
            return;
        }

        setIsSubmitting(true);
        try {
            await resetPassword(token, password);
            setIsDone(true);
        } catch (error) {
            console.error("Reset password failed:", error);
            const status = (error as { response?: { status?: number } }).response?.status;
            setErrorMessage(t(status === 400 ? "invalidLink" : "errorMessage"));
        } finally {
            setIsSubmitting(false);
        }
    };

    const passwordProps = {
        type: "password",
        autoComplete: "new-password",
        showPasswordLabel: login("showPassword"),
        hidePasswordLabel: login("hidePassword"),
    } as const;

    return (
        <AuthShell type="reset" benefits={benefits}>
            <div className={styles.form}>
                {isDone ? (
                    <>
                        <p className={styles.successMessage} role="status">
                            <CheckCircle2 size={20} aria-hidden="true" />
                            <span>{t("done")}</span>
                        </p>
                        <Link href="/login" className={styles.submitButton}>
                            {login("submit")}
                        </Link>
                    </>
                ) : !token ? (
                    <p className={styles.errorMessage} role="alert">
                        <AlertCircle size={18} aria-hidden="true" />
                        <span>{t("invalidLink")}</span>
                    </p>
                ) : (
                    <form className={styles.form} onSubmit={handleSubmit}>
                        <InputField
                            {...passwordProps}
                            name="password"
                            label={t("password")}
                            placeholder={t("passwordPlaceholder")}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <InputField
                            {...passwordProps}
                            name="confirmPassword"
                            label={t("confirmPassword")}
                            placeholder={t("confirmPasswordPlaceholder")}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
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
                                <KeyRound size={18} aria-hidden="true" />
                            )}
                        </button>
                    </form>
                )}

                {!isDone && (
                    <Link href="/forgot-password" className={styles.backLink}>
                        {t("newLink")}
                    </Link>
                )}
            </div>
        </AuthShell>
    );
}
