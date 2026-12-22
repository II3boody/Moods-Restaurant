"use client";

import { useTranslations } from "next-intl";
import type { AdminStats } from "@/services/admin";
import { OVERVIEW_CARD_CLASS, type OverviewFormatters } from "./formatters";

type StatsGridProps = {
    stats: AdminStats;
    adminsCount: number;
    formatters: Pick<OverviewFormatters, "money" | "formatNumber">;
};

export default function StatsGrid({
    stats,
    adminsCount,
    formatters,
}: StatsGridProps) {
    const t = useTranslations("Admin.Overview");
    const { money, formatNumber } = formatters;

    const totals = [
        { key: "deliveredRevenue", label: t("deliveredRevenue"), value: money(stats.revenue) },
        { key: "allOrders", label: t("allOrders"), value: formatNumber(stats.orders) },
        { key: "customers", label: t("customers"), value: formatNumber(stats.customers) },
        { key: "admins", label: t("admins"), value: formatNumber(adminsCount) },
    ];

    return (
        <dl className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {totals.map(({ key, label, value }) => (
                <div key={key} className={OVERVIEW_CARD_CLASS}>
                    <dt className="text-sm text-[#786C60]">{label}</dt>
                    <dd className="mt-2 text-2xl font-extrabold tabular-nums">
                        {value}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
