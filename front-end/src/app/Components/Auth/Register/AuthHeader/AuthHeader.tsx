"use client";

import { useTranslations } from "next-intl";
import styles from "./AuthHeader.module.scss";

type AuthHeaderProps = {
    type: "login" | "register" | "forgot" | "reset";
};

export default function AuthHeader({ type }: AuthHeaderProps) {
    const t = useTranslations(`Auth.${type}`);

    return (
        <div className={styles.header}>
            <h1>{t("title")}</h1>
            <p>{t("description")}</p>
        </div>
    );
}
