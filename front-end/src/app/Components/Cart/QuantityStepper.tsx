"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { formatNumber } from "@/lib/format";
import styles from "./QuantityStepper.module.scss";

type QuantityStepperProps = {
    value: number;
    onDecrease: () => void;
    onIncrease: () => void;
    /** Accessible names, already localized by the caller. */
    decreaseLabel: string;
    increaseLabel: string;
    /** When set (and value is 1) the minus button becomes a friendly
        trash button, so removing the last piece is one obvious tap. */
    removeLabel?: string;
    isArabic?: boolean;
    /** light = on cream/white, dark = on the ink checkout bar,
        flame = highlighted "already in your cart" state. */
    variant?: "light" | "dark" | "flame";
    size?: "sm" | "md" | "lg";
    disabled?: boolean;
    decreaseDisabled?: boolean;
    increaseDisabled?: boolean;
    className?: string;
};

/**
 * The one quantity control used everywhere: product page, menu cards,
 * the floating checkout bar and the cart page. Big touch targets,
 * a little pop when the number changes, and it mirrors itself in RTL
 * (minus on the start side, plus on the end side).
 */
export default function QuantityStepper({
    value,
    onDecrease,
    onIncrease,
    decreaseLabel,
    increaseLabel,
    removeLabel,
    isArabic = false,
    variant = "light",
    size = "md",
    disabled = false,
    decreaseDisabled = false,
    increaseDisabled = false,
    className = "",
}: QuantityStepperProps) {
    const showRemove = Boolean(removeLabel) && value <= 1;
    const iconSize = size === "lg" ? 20 : size === "sm" ? 15 : 17;

    return (
        <div
            className={`${styles.stepper} ${styles[variant]} ${styles[size]} ${className}`}
            role="group"
            aria-label={`${decreaseLabel} / ${increaseLabel}`}
        >
            <button
                type="button"
                className={`${styles.button} ${showRemove ? styles.removeButton : ""}`}
                onClick={onDecrease}
                disabled={disabled || decreaseDisabled}
                aria-label={showRemove ? removeLabel : decreaseLabel}
                title={showRemove ? removeLabel : decreaseLabel}
            >
                {showRemove ? <Trash2 size={iconSize} /> : <Minus size={iconSize} />}
            </button>

            <span className={styles.value} aria-live="polite" aria-atomic="true">
                <span key={value} className={styles.valueInner}>
                    {formatNumber(value, isArabic)}
                </span>
            </span>

            <button
                type="button"
                className={`${styles.button} ${styles.plusButton}`}
                onClick={onIncrease}
                disabled={disabled || increaseDisabled}
                aria-label={increaseLabel}
                title={increaseLabel}
            >
                <Plus size={iconSize} />
            </button>
        </div>
    );
}
