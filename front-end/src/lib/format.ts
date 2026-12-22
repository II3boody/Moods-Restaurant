/**
 * Shared number / money formatting so the product page, the menu
 * checkout bar and the cart page all speak the same language.
 */

export function formatNumber(value: number, isArabic: boolean): string {
    return new Intl.NumberFormat(isArabic ? "ar-EG" : "en-EG", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(value);
}

export function currencyLabel(isArabic: boolean): string {
    return isArabic ? "جنيه" : "EGP";
}

export function formatMoney(value: number, isArabic: boolean): string {
    return `${formatNumber(value, isArabic)} ${currencyLabel(isArabic)}`;
}
