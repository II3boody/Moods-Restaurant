import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Clock } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("OpeningHours");
    return {
        title: t("title"),
        description: t("description"),
    };
}

export default function OpeningHoursPage() {
    const t = useTranslations("OpeningHours");
    const days = [
        t("days.saturday"),
        t("days.sunday"),
        t("days.monday"),
        t("days.tuesday"),
        t("days.wednesday"),
        t("days.thursday"),
        t("days.friday"),
    ];

    return (
        <main className="min-h-[60vh] bg-cream px-4 py-16 text-ink sm:py-20">
            <div className="mx-auto max-w-4xl">
                <header className="mb-10 max-w-2xl">
                    <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-flame">
                        {t("eyebrow")}
                    </p>
                    <h1 className="text-4xl font-black sm:text-5xl">{t("title")}</h1>
                    <p className="mt-5 text-base leading-8 text-ink/70">{t("intro")}</p>
                </header>

                <div className="overflow-hidden rounded-3xl border border-ink/10 bg-surface shadow-sm">
                    <ul className="divide-y divide-ink/10">
                        {days.map((day) => (
                            <li key={day} className="flex items-center justify-between gap-4 px-5 py-5 sm:px-8">
                                <span className="font-semibold">{day}</span>
                                <span className="flex items-center gap-2 text-right text-sm font-medium text-ink/70 sm:text-base">
                                    <Clock size={17} className="shrink-0 text-flame" />
                                    {t("dailyHours")}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-ink px-6 py-5 text-white sm:flex-row sm:items-center">
                    <p className="text-sm leading-7 text-white/75">{t("closingNote")}</p>
                    <Link href="/contact" className="font-bold text-flame transition hover:text-white">
                        {t("contactLink")}
                    </Link>
                </div>
            </div>
        </main>
    );
}
