"use client";

import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

const KEY = "moods-theme";
const EVENT = "moods-theme-change";

function currentTheme(): Theme {
    if (typeof document === "undefined") return "light";
    return document.documentElement.dataset.theme === "dark"
        ? "dark"
        : "light";
}

/**
 * Site theme, stored per device. Toggling animates every color on the
 * page (see .theme-switching in globals.css) and syncs all toggles.
 * The initial value is set before paint by the inline script in the
 * root layout, so there is no flash of the wrong mode.
 */
export default function useTheme() {
    const [theme, setThemeState] = useState<Theme>("light");

    useEffect(() => {
        setThemeState(currentTheme());
        const onChange = () => setThemeState(currentTheme());
        window.addEventListener(EVENT, onChange);
        return () => window.removeEventListener(EVENT, onChange);
    }, []);

    const setTheme = useCallback((next: Theme) => {
        const root = document.documentElement;
        root.classList.add("theme-switching");
        root.dataset.theme = next;
        try {
            localStorage.setItem(KEY, next);
        } catch {
            // Private mode: theme still applies for this visit.
        }
        window.dispatchEvent(new Event(EVENT));
        window.setTimeout(() => root.classList.remove("theme-switching"), 600);
    }, []);

    const toggleTheme = useCallback(() => {
        setTheme(currentTheme() === "dark" ? "light" : "dark");
    }, [setTheme]);

    return { theme, setTheme, toggleTheme };
}
