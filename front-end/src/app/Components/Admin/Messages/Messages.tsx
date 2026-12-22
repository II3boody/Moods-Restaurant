"use client";

import { useTranslations } from "next-intl";

export default function Messages() {
    const t = useTranslations("Admin.Pages.messages");

    return (
        <section className="rounded-2xl border border-[#EEE3D4] bg-white p-6 text-[#14110F]">
            <h2 className="text-xl font-extrabold">{t("title")}</h2>
            <p className="mt-2 text-sm text-[#786C60]">{t("description")}</p>
        </section>
    );
}
