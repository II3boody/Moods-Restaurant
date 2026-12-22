"use client";

import { useTranslations } from "next-intl";
import type { AdminOverview } from "@/services/admin";
import {
    ORDER_STATUSES,
    OVERVIEW_CARD_CLASS,
    type OverviewFormatters,
} from "./formatters";

type StatusBreakdownProps = {
    statuses: AdminOverview["statuses"];
    formatNumber: OverviewFormatters["formatNumber"];
};

export default function StatusBreakdown({
    statuses,
    formatNumber,
}: StatusBreakdownProps) {
    const t = useTranslations("Admin.Overview");

    return (
        <section className={OVERVIEW_CARD_CLASS}>
            <h3 className="font-extrabold">{t("ordersByStatus")}</h3>
            <ul className="mt-4 space-y-3 text-sm">
                {ORDER_STATUSES.map((status) => (
                    <li
                        key={status}
                        className="flex items-center justify-between gap-3"
                    >
                        <span>{t(`statuses.${status}`)}</span>
                        <strong className="tabular-nums">
                            {formatNumber(statuses[status])}
                        </strong>
                    </li>
                ))}
            </ul>
        </section>
    );
}
