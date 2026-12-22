"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, ChevronDown, Loader2, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import useCart from "@/context/Cart/useCart";
import type { CartItem } from "@/context/Cart/CartContext";
import QuantityStepper from "@/app/Components/Cart/QuantityStepper";
import CartThumb from "@/app/Components/Cart/CartThumb";
import { formatMoney, formatNumber } from "@/lib/format";
import styles from "./OrderBar.module.scss";

const MAX_QUANTITY = 50;

/**
 * Floating checkout bar on the menu page. One friendly row —
 * your order, the total, and the checkout button — that expands
 * into the full list where every quantity can be tweaked in place
 * with the same stepper used on the product and cart pages.
 */
export default function OrderBar({ isArabic }: { isArabic: boolean }) {
    const t = useTranslations("Cart");
    const { cartData, updateQuantity, removeFromCart, clearCart } = useCart();
    const [open, setOpen] = useState(false);
    const [failed, setFailed] = useState(false);
    const [confirmClear, setConfirmClear] = useState(false);
    const [clearing, setClearing] = useState(false);
    const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
        };
    }, []);

    if (!cartData?.items.length) return null;

    const ForwardArrow = isArabic ? ArrowLeft : ArrowRight;

    const run = (action: () => Promise<void>) => {
        setFailed(false);
        action().catch(() => setFailed(true));
    };

    const changeQuantity = (item: CartItem, next: number) => {
        if (next < 1) {
            run(() => removeFromCart(item.id));
        } else if (next <= MAX_QUANTITY) {
            run(() => updateQuantity(item.id, next));
        }
    };

    const handleClear = () => {
        if (clearing) return;
        if (!confirmClear) {
            setConfirmClear(true);
            if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
            clearTimerRef.current = setTimeout(() => setConfirmClear(false), 3500);
            return;
        }
        setConfirmClear(false);
        setClearing(true);
        setFailed(false);
        clearCart()
            .catch(() => setFailed(true))
            .finally(() => setClearing(false));
    };

    return (
        <>
            {/* Keeps the last menu row clear of the floating bar */}
            <div className="h-28" aria-hidden="true" />

            <div
                className={`${styles.bar} fixed inset-x-3 z-40 mx-auto max-w-[600px] rounded-[24px] bg-ink text-white shadow-pop sm:inset-x-4`}
                style={{ bottom: "max(0.85rem, env(safe-area-inset-bottom))" }}
            >
                {/* Expanded order list */}
                <div
                    id="order-bar-details"
                    className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out ${
                        open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
                    }`}
                    aria-hidden={!open}
                >
                    <div className="overflow-hidden">
                        <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-5">
                            <h2 className="text-sm font-extrabold">
                                {t("yourOrder")}
                                <span className="ms-2 font-semibold text-white/55">
                                    {t("itemsCount", {
                                        count: formatNumber(cartData.items_count, isArabic),
                                    })}
                                </span>
                            </h2>
                            <button
                                type="button"
                                onClick={handleClear}
                                disabled={clearing}
                                aria-busy={clearing}
                                tabIndex={open ? 0 : -1}
                                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-bold transition ${
                                    confirmClear
                                        ? "bg-bad text-white"
                                        : "text-white/60 hover:bg-white/10 hover:text-white"
                                }`}
                            >
                                {clearing ? (
                                    <Loader2 size={14} className="animate-spin" />
                                ) : (
                                    <Trash2 size={14} />
                                )}
                                {clearing
                                    ? t("clearing")
                                    : confirmClear
                                      ? t("clearConfirm")
                                      : t("clearCart")}
                            </button>
                        </div>

                        <ul className={`${styles.list} mt-2 max-h-[42vh] overflow-y-auto px-4 sm:px-5`}>
                            {cartData.items.map((item) => {
                                const source = item.product ?? item.bundle;
                                const name =
                                    (isArabic && source?.name_ar) || source?.name || "";
                                return (
                                    <li
                                        key={item.id}
                                        className="flex items-center gap-3 border-b border-white/10 py-3 last:border-b-0"
                                    >
                                        <CartThumb
                                            image={source?.image}
                                            name={name}
                                            className="h-12 w-12 rounded-xl"
                                        />

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-bold">
                                                {name}
                                                {item.bundle && (
                                                    <span className="ms-2 rounded-full bg-flame px-2 py-0.5 align-middle text-[0.65rem] font-extrabold text-ink">
                                                        {t("offerBadge")}
                                                    </span>
                                                )}
                                            </p>
                                            <p className="mt-0.5 text-xs text-white/55">
                                                {formatMoney(source?.price ?? 0, isArabic)}{" "}
                                                {t("perPiece")}
                                            </p>
                                        </div>

                                        <QuantityStepper
                                            value={item.quantity}
                                            onDecrease={() =>
                                                changeQuantity(item, item.quantity - 1)
                                            }
                                            onIncrease={() =>
                                                changeQuantity(item, item.quantity + 1)
                                            }
                                            decreaseLabel={t("decrease")}
                                            increaseLabel={t("increase")}
                                            removeLabel={t("removeItem", { name })}
                                            isArabic={isArabic}
                                            variant="dark"
                                            size="sm"
                                            disabled={clearing}
                                    increaseDisabled={item.quantity >= MAX_QUANTITY}
                                        />

                                        <span className="w-[74px] shrink-0 text-end text-sm font-extrabold tabular-nums text-flame">
                                            {formatMoney(item.line_total, isArabic)}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>

                        {cartData.discount > 0 && (
                            <p className="flex items-center justify-between px-4 pt-1 text-sm font-semibold text-white/70 sm:px-5">
                                <span>{t("discount")}</span>
                                <span className="tabular-nums text-emerald-300">
                                    −{formatMoney(cartData.discount, isArabic)}
                                </span>
                            </p>
                        )}
                    </div>
                </div>

                {failed && (
                    <p
                        role="alert"
                        className="mx-4 mt-3 rounded-xl bg-bad/20 px-3 py-2 text-center text-xs font-bold text-red-200 sm:mx-5"
                    >
                        {t("updateFailed")}
                    </p>
                )}

                {/* Always-visible summary row */}
                <div className="flex items-center gap-2 p-3 sm:gap-3 sm:p-3.5">
                    <button
                        type="button"
                        onClick={() => setOpen((value) => !value)}
                        aria-expanded={open}
                        aria-controls="order-bar-details"
                        aria-label={open ? t("hide") : t("view")}
                        className="flex min-h-[52px] min-w-0 flex-1 items-center gap-3 rounded-2xl px-2 text-start transition hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-flame"
                    >
                        <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-flame-soft text-flame-deep">
                            <ShoppingBag size={20} />
                            <span
                                key={cartData.items_count}
                                className={`${styles.countBadge} absolute -end-1 -top-1 grid min-h-[20px] min-w-[20px] place-items-center rounded-full bg-flame px-1 text-[0.68rem] font-extrabold text-ink ring-2 ring-ink`}
                            >
                                {formatNumber(cartData.items_count, isArabic)}
                            </span>
                        </span>

                        <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-extrabold">
                                {t("yourOrder")}
                            </span>
                            <span className="block text-xs font-semibold text-white/55">
                                {open ? t("hide") : t("view")}
                            </span>
                        </span>

                        <span className="shrink-0 text-base font-extrabold tabular-nums text-flame sm:text-lg">
                            {formatMoney(cartData.total, isArabic)}
                        </span>

                        <ChevronDown
                            size={19}
                            className={`shrink-0 text-white/60 transition-transform duration-300 ${
                                open ? "rotate-180" : ""
                            }`}
                        />
                    </button>

                    <Link
                        href="/cart"
                        className="inline-flex min-h-[52px] shrink-0 items-center gap-2 rounded-full bg-flame px-5 text-sm font-extrabold text-ink transition hover:bg-flame-deep hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-flame sm:px-7 sm:text-base"
                    >
                        {t("checkout")}
                        <ForwardArrow size={18} />
                    </Link>
                </div>
            </div>
        </>
    );
}
