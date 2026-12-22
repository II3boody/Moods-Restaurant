"use client";

import { useTranslations } from "next-intl";
import type { RecentOrder } from "@/services/admin";
import { OVERVIEW_CARD_CLASS, type OverviewFormatters } from "./formatters";

type RecentOrdersTableProps = {
    orders: RecentOrder[];
    formatters: Pick<OverviewFormatters, "money" | "dateTime">;
};

export default function RecentOrdersTable({
    orders,
    formatters,
}: RecentOrdersTableProps) {
    const t = useTranslations("Admin.Overview");
    const { money, dateTime } = formatters;

    const tableHeaders = [
        t("tableOrder"),
        t("tableDate"),
        t("tablePhone"),
        t("tableStatus"),
        t("tableTotal"),
    ];

    return (
        <section className={`${OVERVIEW_CARD_CLASS} xl:col-span-2`}>
            <h3 className="font-extrabold">{t("recentOrders")}</h3>

            {orders.length === 0 ? (
                <p className="mt-3 text-sm text-[#786C60]">{t("noOrders")}</p>
            ) : (
                <div className="mt-3 overflow-x-auto">
                    <table className="w-full whitespace-nowrap text-start text-sm">
                        <thead className="text-[#786C60]">
                            <tr>
                                {tableHeaders.map((header) => (
                                    <th
                                        key={header}
                                        className="py-2 pe-4 font-medium"
                                    >
                                        {header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <tr
                                    key={order.id}
                                    className="border-t border-[#EEE3D4]"
                                >
                                    <td className="py-3 pe-4 font-bold tabular-nums">
                                        <span dir="ltr">#{order.id}</span>
                                    </td>
                                    <td className="pe-4">
                                        {dateTime(order.created_at)}
                                    </td>
                                    <td className="pe-4">
                                        <span dir="ltr">{order.phone}</span>
                                    </td>
                                    <td className="pe-4">
                                        {t(`statuses.${order.status}`)}
                                    </td>
                                    <td className="font-bold tabular-nums">
                                        {money(order.total)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
