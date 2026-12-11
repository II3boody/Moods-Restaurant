"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import styles from "./NotFound.module.scss";

export default function NotFound() {
    const locale = useLocale();
    const t = useTranslations("NotFound");

    return (
        <main
            className={styles.notFound}
            dir={locale === "ar" ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <div className={styles.illustration}>
                    <Image
                        src="/images/404-illustration.png"
                        alt="MOODS restaurant 404 illustration"
                        width={600}
                        height={500}
                        priority
                    />
                </div>

                <div className={styles.content}>
                    <span>404</span>
                    <h1>{t("title")}</h1>
                    <p>{t("description")}</p>

                    <Link href={`/${locale}`}>
                        {t("button")}
                    </Link>
                </div>
            </div>
        </main>
    );
}