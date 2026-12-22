"use client";

import { useTranslations } from "next-intl";
import type { AdminStats } from "@/services/admin";
import type { OverviewFormatters } from "./formatters";

type AttentionCardProps = {
    stats: AdminStats;
    formatNumber: OverviewFormatters["formatNumber"];
};

export default function AttentionCard({
    stats,
    formatNumber,
}: AttentionCardProps) {
    const t = useTranslations("Admin.Overview");

    const items = [
        { key: "pendingOrders", label: t("pendingOrders"), value: stats.pending_orders },
        { key: "openComplaints", label: t("openComplaints"), value: stats.open_complaints },
        { key: "unreadMessages", label: t("unreadMessages"), value: stats.unread_messages },
        { key: "pendingReviews", label: t("pendingReviews"), value: stats.pending_reviews },
    ];

    return (
        <section className="rounded-2xl bg-[#14110F] p-6 text-[#FFFAF2]">
            <h3 className="font-bold">{t("waitingTitle")}</h3>
            <dl className="mt-4 grid grid-cols-2 gap-5 lg:grid-cols-4">
                {items.map(({ key, label, value }) => (
                    <div key={key} className="flex flex-col-reverse">
                        <dt className="text-sm text-[#D8CCBD]">{label}</dt>
                        <dd
                            className={`text-4xl font-extrabold tabular-nums ${
                                value ? "text-[#FBB04D]" : ""
                            }`}
                        >
                            {formatNumber(value)}
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
