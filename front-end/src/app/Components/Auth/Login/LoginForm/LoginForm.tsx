"use client";

import type { FormEvent, ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { AlertCircle, Loader2, LogIn } from "lucide-react";
import { Link } from "@/i18n/navigation";
import InputField from "../../InputField/InputField";
import styles from "../../AuthShell/AuthForm.module.scss";

type LoginFormProps = {
    formData: {
        email: string;
        password: string;
    };
    handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
    handleSubmit: (e: FormEvent<HTMLFormElement>) => void;
    isSubmitting: boolean;
    errorMessage: string;
};

export default function LoginForm({
    formData,
    handleChange,
    handleSubmit,
    isSubmitting,
    errorMessage,
}: LoginFormProps) {
    const t = useTranslations("Auth.login");

    const fields = [
        {
            name: "email",
            type: "email",
            label: t("email"),
            placeholder: t("emailPlaceholder"),
            autoComplete: "email",
            fullWidth: true,
            dir: "ltr",
        },
        {
            name: "password",
            type: "password",
            label: t("password"),
            placeholder: t("passwordPlaceholder"),
            autoComplete: "current-password",
            fullWidth: true,
        },
    ] as const;

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
                {fields.map((field) => (
                    <InputField
                        key={field.name}
                        {...field}
                        value={formData[field.name]}
                        onChange={handleChange}
                        showPasswordLabel={t("showPassword")}
                        hidePasswordLabel={t("hidePassword")}
                    />
                ))}
            </div>

            <Link href="/forgot-password" className={styles.forgotLink}>
                {t("forgotPassword")}
            </Link>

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
                <span>{isSubmitting ? t("submitting") : t("submit")}</span>
                {isSubmitting ? (
                    <Loader2
                        size={18}
                        className={styles.spinner}
                        aria-hidden="true"
                    />
                ) : (
                    <LogIn size={18} aria-hidden="true" />
                )}
            </button>
        </form>
    );
}
