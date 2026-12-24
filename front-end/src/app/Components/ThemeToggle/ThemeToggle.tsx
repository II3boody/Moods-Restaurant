"use client";

import { Moon, Sun } from "lucide-react";
import useTheme from "@/hooks/useTheme";
import styles from "./ThemeToggle.module.scss";

/**
 * Light/dark switch for dashboard settings (admin + customer).
 * The knob slides and the icons cross-fade/rotate on toggle.
 */
export default function ThemeToggle({ ar }: { ar: boolean }) {
    const { theme, toggleTheme } = useTheme();
    const dark = theme === "dark";

    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
                <strong className="block">
                    {ar ? "المظهر" : "Appearance"}
                </strong>
                <span className="text-sm text-muted">
                    {dark
                        ? ar
                            ? "الوضع الليلي شغال دلوقتي."
                            : "Dark mode is on."
                        : ar
                          ? "الوضع النهاري شغال دلوقتي."
                          : "Light mode is on."}
                </span>
            </div>

            <button
                type="button"
                role="switch"
                aria-checked={dark}
                aria-label={ar ? "الوضع الليلي" : "Dark mode"}
                onClick={toggleTheme}
                className={`${styles.switch} ${dark ? styles.dark : ""}`}
            >
                <span className={styles.trackIcon}>
                    <Sun size={15} />
                </span>
                <span className={styles.trackIcon}>
                    <Moon size={15} />
                </span>
                <span className={styles.knob}>
                    <Sun size={16} className={styles.sun} />
                    <Moon size={16} className={styles.moon} />
                </span>
            </button>
        </div>
    );
}
