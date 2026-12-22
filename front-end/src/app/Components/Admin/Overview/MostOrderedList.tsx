"use client";

import { useTranslations } from "next-intl";
import type { AdminOverview } from "@/services/admin";
import { OVERVIEW_CARD_CLASS, type OverviewFormatters } from "./formatters";

type MostOrderedListProps = {
    items: AdminOverview["top_items"];
    formatNumber: OverviewFormatters["formatNumber"];
};

export default function MostOrderedList({
    items,
    formatNumber,
}: MostOrderedListProps) {
    const t = useTranslations("Admin.Overview");

    return (
        <section className={OVERVIEW_CARD_CLASS}>
            <h3 className="font-extrabold">{t("mostOrdered")}</h3>

            {items.length === 0 ? (
                <p className="mt-3 text-sm text-[#786C60]">{t("noOrders")}</p>
            ) : (
                <ol className="mt-4 space-y-3 text-sm">
                    {items.map((item, index) => (
                        <li
                            key={item.name}
                            className="flex items-center justify-between gap-3"
                        >
                            <span className="min-w-0 truncate">
                                <span className="me-2 font-bold text-[#D97706] tabular-nums">
                                    {formatNumber(index + 1)}.
                                </span>
                                {item.name}
                            </span>
                            <strong
                                className="shrink-0 tabular-nums"
                                dir="ltr"
                            >
                                ×{formatNumber(item.quantity)}
                            </strong>
                        </li>
                    ))}
                </ol>
            )}
        </section>
    );
}
