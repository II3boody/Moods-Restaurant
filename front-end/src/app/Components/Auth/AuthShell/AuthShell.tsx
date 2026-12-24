"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import type { LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import AuthHeader from "../Register/AuthHeader/AuthHeader";
import styles from "./AuthShell.module.scss";

type AuthShellProps = {
    type: "login" | "register" | "forgot" | "reset";
    benefits: { icon: LucideIcon; title: string; description: string }[];
    children: ReactNode;
};

export default function AuthShell({ type, benefits, children }: AuthShellProps) {
    const locale = useLocale();
    // صفحتين كلمة السر بيستخدموا نفس اللوحة الجانبية بتاعة تسجيل الدخول
    const t = useTranslations(type === "register" ? "Auth.register" : "Auth.login");
    const login = useTranslations("Auth.login");
    const register = useTranslations("Auth.register");

    const tabs = [
        { key: "login", href: "/login", label: register("signIn") },
        { key: "register", href: "/register", label: login("createAccount") },
    ];

    return (
        <main className={styles.page} dir={locale === "ar" ? "rtl" : "ltr"}>
            <div className={styles.card}>
                <section className={styles.formSide}>
                    <nav className={styles.tabs}>
                        {tabs.map((tab) => (
                            <Link
                                key={tab.key}
                                href={tab.href}
                                aria-current={tab.key === type ? "page" : undefined}
                            >
                                {tab.label}
                            </Link>
                        ))}
                    </nav>

                    <AuthHeader type={type} />
                    {children}
                </section>

                <aside className={styles.brandSide}>
                    <Image
                        src="/logo-white.png"
                        alt="MOODS"
                        width={128}
                        height={128}
                        className={styles.brand}
                    />
                    <h2>
                        {t("panelTitle")} <span>{t("panelHighlight")}</span>
                    </h2>
                    <p>{t("panelDescription")}</p>

                    <ul>
                        {benefits.map(({ icon: Icon, title, description }) => (
                            <li key={title}>
                                <Icon size={22} aria-hidden="true" />
                                <div>
                                    <strong>{title}</strong>
                                    <span>{description}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </aside>
            </div>
        </main>
    );
}
