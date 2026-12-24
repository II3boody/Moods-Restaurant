"use client";

import { CheckCheck, ChevronDown, Loader2, Mail, Phone, Trash2 } from "lucide-react";
import type { ContactMessage } from "@/services/admin-pages";
import { dateTime } from "../AdminUI";

type Props = {
    message: ContactMessage;
    ar: boolean;
    open: boolean;
    busy: boolean;
    confirmDelete: boolean;
    onToggle: () => void;
    onDelete: () => void;
};

/** One inbox row; opening it marks it read (handled by the page). */
export default function MessageRow({
    message,
    ar,
    open,
    busy,
    confirmDelete,
    onToggle,
    onDelete,
}: Props) {
    return (
        <li>
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={open}
                className={`flex w-full items-center gap-3 px-5 py-4 text-start transition hover:bg-cream ${
                    message.is_read ? "" : "bg-flame-soft/40"
                }`}
            >
                <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        message.is_read
                            ? "bg-line"
                            : "bg-flame-deep"
                    }`}
                    aria-hidden="true"
                />
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-flame-soft font-extrabold text-flame-deep">
                    {message.name.charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                    <span
                        className={`block truncate ${
                            message.is_read
                                ? "font-semibold"
                                : "font-extrabold"
                        }`}
                    >
                        {message.subject}
                    </span>
                    <span className="block truncate text-sm text-muted">
                        {message.name} · {message.email}
                    </span>
                </span>
                <span className="hidden shrink-0 text-xs text-muted sm:block">
                    {dateTime(message.created_at, ar)}
                </span>
                <ChevronDown
                    size={18}
                    className={`shrink-0 text-muted transition-transform ${
                        open ? "rotate-180" : ""
                    }`}
                />
            </button>

            {open && (
                <div className="border-t border-line bg-cream/60 px-5 py-5 sm:ps-[4.5rem]">
                    <p className="whitespace-pre-wrap leading-8 text-ink-3">
                        {message.message}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                        <a
                            href={`mailto:${message.email}?subject=${encodeURIComponent(
                                `Re: ${message.subject}`
                            )}`}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-flame px-4 text-sm font-extrabold text-ink transition hover:bg-flame-deep hover:text-white"
                        >
                            <Mail size={16} />
                            {ar ? "رد بالإيميل" : "Reply by email"}
                        </a>
                        {!message.is_read && (
                            <button
                                type="button"
                                onClick={onToggle}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-bold text-muted transition hover:border-flame hover:text-ink"
                            >
                                <CheckCheck size={16} />
                                {ar ? "علّمها مقروءة" : "Mark as read"}
                            </button>
                        )}
                        {message.phone && (
                            <a
                                href={`tel:${message.phone}`}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-bold text-muted transition hover:border-flame hover:text-ink"
                            >
                                <Phone size={16} />
                                <span dir="ltr">{message.phone}</span>
                            </a>
                        )}
                        <button
                            type="button"
                            disabled={busy}
                            onClick={onDelete}
                            className={`ms-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-sm font-bold transition disabled:opacity-50 ${
                                confirmDelete
                                    ? "bg-red-600 text-white"
                                    : "text-muted hover:bg-red-50 hover:text-red-700"
                            }`}
                        >
                            {busy ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <Trash2 size={16} />
                            )}
                            {confirmDelete
                                ? ar
                                    ? "متأكد؟ دوس تاني"
                                    : "Sure? Tap again"
                                : ar
                                  ? "امسح"
                                  : "Delete"}
                        </button>
                    </div>
                </div>
            )}
        </li>
    );
}
