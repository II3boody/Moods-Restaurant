"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { ShoppingBag, Sparkles, Zap } from "lucide-react";
import useAuth from "@/context/Auth/useAuth";

import AuthShell from "../AuthShell/AuthShell";
import LoginForm from "./LoginForm/LoginForm";

export default function Login() {
    const t = useTranslations("Auth.login");
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const benefits = [
        {
            icon: ShoppingBag,
            title: t("benefit1Title"),
            description: t("benefit1Desc"),
        },
        {
            icon: Zap,
            title: t("benefit2Title"),
            description: t("benefit2Desc"),
        },
        {
            icon: Sparkles,
            title: t("benefit3Title"),
            description: t("benefit3Desc"),
        },
    ];

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setErrorMessage("");
        setIsSubmitting(true);

        try {
            await login({
                username: formData.email.trim(),
                password: formData.password,
            });
        } catch (error) {
            console.error("Login failed:", error);
            setErrorMessage(t("errorMessage"));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AuthShell type="login" benefits={benefits}>
            <LoginForm
                formData={formData}
                handleChange={handleChange}
                handleSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                errorMessage={errorMessage}
            />
        </AuthShell>
    );
}
