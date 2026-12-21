"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { ShoppingBag, Sparkles, Zap } from "lucide-react";
import useAuth from "@/context/Auth/useAuth";

import AuthShell from "../AuthShell/AuthShell";
import RegisterForm from "./RegisterForm/RegisterForm";

export default function Register() {
    const t = useTranslations("Auth.register");
    const { register } = useAuth();

    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const benefits = [
        {
            icon: Zap,
            title: t("benefit1Title"),
            description: t("benefit1Desc"),
        },
        {
            icon: Sparkles,
            title: t("benefit2Title"),
            description: t("benefit2Desc"),
        },
        {
            icon: ShoppingBag,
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

        if (formData.password !== formData.confirmPassword) {
            setErrorMessage(t("passwordMismatch"));
            return;
        }

        setIsSubmitting(true);

        try {
            await register({
                full_name: formData.full_name,
                email: formData.email,
                phone: formData.phone,
                password: formData.password,
            });
        } catch (error) {
            console.error("Registration failed:", error);
            setErrorMessage(t("errorMessage"));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AuthShell type="register" benefits={benefits}>
            <RegisterForm
                formData={formData}
                handleChange={handleChange}
                handleSubmit={handleSubmit}
                isSubmitting={isSubmitting}
                errorMessage={errorMessage}
            />
        </AuthShell>
    );
}
