"use client";

import type { FormEvent, ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { AlertCircle, Loader2, UserPlus } from "lucide-react";
import InputField from "../../InputField/InputField";
import styles from "../../AuthShell/AuthForm.module.scss";

type RegisterFormProps = {
    formData: {
        full_name: string;
        email: string;
        phone: string;
        password: string;
        confirmPassword: string;
    };
    handleChange: (e: ChangeEvent<HTMLInputElement>) => void;
    handleSubmit: (e: FormEvent<HTMLFormElement>) => void;
    isSubmitting: boolean;
    errorMessage: string;
};

export default function RegisterForm({
    formData,
    handleChange,
    handleSubmit,
    isSubmitting,
    errorMessage,
}: RegisterFormProps) {
    const t = useTranslations("Auth.register");

    const fields = [
        {
            name: "full_name",
            type: "text",
            label: t("fullName"),
            placeholder: t("fullNamePlaceholder"),
            autoComplete: "name",
            fullWidth: true,
        },
        {
            name: "email",
            type: "email",
            label: t("email"),
            placeholder: t("emailPlaceholder"),
            autoComplete: "email",
            dir: "ltr",
        },
        {
            name: "phone",
            type: "tel",
            label: t("phone"),
            placeholder: t("phonePlaceholder"),
            autoComplete: "tel",
            dir: "ltr",
        },
        {
            name: "password",
            type: "password",
            label: t("password"),
            placeholder: t("passwordPlaceholder"),
            autoComplete: "new-password",
        },
        {
            name: "confirmPassword",
            type: "password",
            label: t("confirmPassword"),
            placeholder: t("confirmPasswordPlaceholder"),
            autoComplete: "new-password",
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
                    <UserPlus size={18} aria-hidden="true" />
                )}
            </button>
        </form>
    );
}
