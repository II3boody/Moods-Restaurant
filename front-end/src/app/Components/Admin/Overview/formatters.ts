import type { OrderStatus } from "@/services/admin";

export const OVERVIEW_CARD_CLASS =
    "rounded-2xl border border-[#EEE3D4] bg-white p-6";

export const ORDER_STATUSES: OrderStatus[] = [
    "pending",
    "confirmed",
    "preparing",
    "out_for_delivery",
    "delivered",
    "cancelled",
];

export type OverviewFormatters = {
    formatNumber: (value: number) => string;
    money: (value: number) => string;
    dateTime: (value: string) => string;
    weekday: (value: string) => string;
};

export function createOverviewFormatters(
    isArabic: boolean
): OverviewFormatters {
    const numberLocale = isArabic ? "ar-EG" : "en-EG";
    const dateLocale = isArabic ? "ar-EG" : "en-GB";

    const currencyFormatter = new Intl.NumberFormat(numberLocale, {
        style: "currency",
        currency: "EGP",
        maximumFractionDigits: 0,
    });

    return {
        formatNumber: (value) => value.toLocaleString(numberLocale),
        money: (value) => currencyFormatter.format(value),
        dateTime: (value) =>
            new Date(`${value}Z`).toLocaleString(dateLocale, {
                dateStyle: "medium",
                timeStyle: "short",
            }),
        weekday: (value) =>
            new Date(value).toLocaleDateString(dateLocale, {
                weekday: "short",
                timeZone: "UTC",
            }),
    };
}
