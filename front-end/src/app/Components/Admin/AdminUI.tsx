"use client";

import type { ReactNode } from "react";
import { Loader2, RefreshCw } from "lucide-react";

/** Small shared pieces so every admin page looks and behaves the same. */

export const dateTime = (value: string, ar: boolean) =>
    new Date(`${value}Z`).toLocaleString(ar ? "ar-EG" : "en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
    });

export function PageHeader({
    title,
    subtitle,
    onRefresh,
    ar,
    children,
}: {
    title: string;
    subtitle: string;
    onRefresh: () => void;
    ar: boolean;
    children?: ReactNode;
}) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 className="text-2xl font-extrabold">{title}</h2>
                <p className="mt-1 text-sm text-[#786C60]">{subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                {children}
                <button
                    type="button"
                    onClick={onRefresh}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#EADFCE] bg-white px-4 text-sm font-bold text-[#6B6258] transition hover:bg-[#FEECD0] hover:text-[#14110F]"
                >
                    <RefreshCw size={16} />
                    {ar ? "تحديث" : "Refresh"}
                </button>
            </div>
        </div>
    );
}

export function FilterTabs<T extends string>({
    options,
    value,
    onChange,
    label,
}: {
    options: { value: T; label: string }[];
    value: T;
    onChange: (value: T) => void;
    label: string;
}) {
    return (
        <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={value === option.value}
                    onClick={() => onChange(option.value)}
                    className={`min-h-[40px] rounded-full border px-4 text-sm font-bold transition ${
                        value === option.value
                            ? "border-[#14110F] bg-[#14110F] text-[#FFFAF2]"
                            : "border-[#EADFCE] bg-white text-[#6B6258] hover:border-[#FBB04D] hover:text-[#14110F]"
                    }`}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

export function Pagination({
    page,
    pages,
    onPage,
    ar,
}: {
    page: number;
    pages: number;
    onPage: (page: number) => void;
    ar: boolean;
}) {
    if (pages <= 1) return null;
    const button =
        "min-h-[40px] rounded-full border border-[#EADFCE] bg-white px-4 text-sm font-bold text-[#6B6258] transition enabled:hover:border-[#FBB04D] enabled:hover:text-[#14110F] disabled:opacity-40";
    return (
        <div className="flex items-center justify-center gap-3">
            <button
                type="button"
                className={button}
                disabled={page <= 1}
                onClick={() => onPage(page - 1)}
            >
                {ar ? "اللي قبلها" : "Previous"}
            </button>
            <span className="text-sm font-bold tabular-nums">
                {page} / {pages}
            </span>
            <button
                type="button"
                className={button}
                disabled={page >= pages}
                onClick={() => onPage(page + 1)}
            >
                {ar ? "اللي بعدها" : "Next"}
            </button>
        </div>
    );
}

export function ListState({
    loading,
    failed,
    empty,
    ar,
    onRetry,
    emptyText,
}: {
    loading: boolean;
    failed: boolean;
    empty: boolean;
    ar: boolean;
    onRetry: () => void;
    emptyText: string;
}) {
    if (loading) {
        return (
            <div className="grid place-items-center rounded-[20px] border border-[#EEE3D4] bg-white px-6 py-16 text-[#786C60]">
                <Loader2 size={26} className="animate-spin text-[#D97706]" />
                <p className="mt-3 text-sm font-bold">
                    {ar ? "بنحمّل..." : "Loading..."}
                </p>
            </div>
        );
    }
    if (failed) {
        return (
            <div className="rounded-[20px] border border-[#EEE3D4] bg-white px-6 py-14 text-center">
                <p className="font-bold text-[#14110F]">
                    {ar ? "ماقدرناش نحمّل البيانات." : "We couldn't load this."}
                </p>
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#FBB04D] px-5 text-sm font-extrabold text-[#14110F] transition hover:bg-[#D97706] hover:text-white"
                >
                    <RefreshCw size={16} />
                    {ar ? "جرّب تاني" : "Try again"}
                </button>
            </div>
        );
    }
    if (empty) {
        return (
            <div className="rounded-[20px] border border-dashed border-[#EADFCE] bg-white/60 px-6 py-14 text-center text-sm font-bold text-[#786C60]">
                {emptyText}
            </div>
        );
    }
    return null;
}
