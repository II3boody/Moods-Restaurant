"use client";

import { useEffect, useRef, useState } from "react";

type UseScrollRevealOptions = {
    once?: boolean;
    threshold?: number;
    rootMargin?: string;
};

export default function useScrollReveal<T extends HTMLElement = HTMLElement>(
    options: UseScrollRevealOptions = {}
) {
    const {
        once = false,
        threshold = 0.12,
        rootMargin = "0px 0px -40px 0px",
    } = options;

    const sectionRef = useRef<T | null>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const section = sectionRef.current;

        if (!section) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    if (once) observer.unobserve(section);
                } else if (!once) {
                    setIsVisible(false);
                }
            },
            {
                threshold,
                rootMargin,
            }
        );

        observer.observe(section);

        return () => observer.disconnect();
    }, [once, threshold, rootMargin]);

    return { sectionRef, isVisible };
}
