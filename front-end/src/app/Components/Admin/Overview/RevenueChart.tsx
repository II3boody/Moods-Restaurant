"use client";

import { useTranslations } from "next-intl";
import type { AdminOverview } from "@/services/admin";
import { OVERVIEW_CARD_CLASS, type OverviewFormatters } from "./formatters";

type RevenueChartProps = {
    days: AdminOverview["days"];
    formatters: Pick<OverviewFormatters, "money" | "formatNumber" | "weekday">;
};

export default function RevenueChart({ days, formatters }: RevenueChartProps) {
    const t = useTranslations("Admin.Overview");
    const { money, formatNumber, weekday } = formatters;
    const peak = Math.max(...days.map((d) => d.revenue), 1);

    return (
        <section className={`${OVERVIEW_CARD_CLASS} xl:col-span-2`}>
            <h3 className="font-extrabold">{t("last7DaysTitle")}</h3>
            <p className="text-sm text-[#786C60]">{t("last7DaysSubtitle")}</p>

            <ul className="mt-5 flex h-52 items-end gap-2">
                {days.map((day) => (
                    <li
                        key={day.date}
                        className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1 text-xs"
                        title={t("dayTooltip", {
                            revenue: money(day.revenue),
                            orders: formatNumber(day.orders),
                        })}
                    >
                        <span className="font-bold tabular-nums">
                            {formatNumber(Math.round(day.revenue))}
                        </span>
                        <span
                            className="w-full rounded-t-md bg-[#FBB04D]"
                            style={{
                                height: `${(day.revenue / peak) * 70}%`,
                            }}
                        />
                        <span className="text-[#786C60]">
                            {weekday(day.date)}
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
