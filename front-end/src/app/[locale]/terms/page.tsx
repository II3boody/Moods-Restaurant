import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("TermsAndConditions");
    return {
        title: t("title"),
        description: t("description"),
    };
}

export default function TermsAndConditionsPage() {
    const t = useTranslations("TermsAndConditions");
    const sections = [
        { title: t("sectionWebsiteTitle"), body: t("sectionWebsiteBody") },
        { title: t("sectionOrdersTitle"), body: t("sectionOrdersBody") },
        { title: t("sectionPaymentsTitle"), body: t("sectionPaymentsBody") },
        { title: t("sectionAccountsTitle"), body: t("sectionAccountsBody") },
        { title: t("sectionContentTitle"), body: t("sectionContentBody") },
        { title: t("sectionLiabilityTitle"), body: t("sectionLiabilityBody") },
        { title: t("sectionContactTitle"), body: t("sectionContactBody") },
    ];

    return (
        <main className="min-h-[60vh] bg-cream px-4 py-16 text-ink sm:py-20">
            <article className="mx-auto max-w-4xl">
                <header className="mb-10">
                    <h1 className="text-4xl font-black sm:text-5xl">{t("title")}</h1>
                    <p className="mt-5 max-w-3xl text-base leading-8 text-ink/70">{t("intro")}</p>
                </header>

                <div className="space-y-5">
                    {sections.map(({ title, body }) => (
                        <section key={title} className="rounded-2xl border border-ink/10 bg-surface p-6 sm:p-8">
                            <h2 className="text-xl font-bold">{title}</h2>
                            <p className="mt-3 leading-8 text-ink/70">{body}</p>
                        </section>
                    ))}
                </div>
            </article>
        </main>
    );
}
