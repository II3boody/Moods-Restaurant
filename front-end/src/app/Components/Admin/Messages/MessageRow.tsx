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
                className={`flex w-full items-center gap-3 px-5 py-4 text-start transition hover:bg-[#FFFAF2] ${
                    message.is_read ? "" : "bg-[#FEECD0]/40"
                }`}
            >
                <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        message.is_read
                            ? "bg-[#EADFCE]"
                            : "bg-[#D97706]"
                    }`}
                    aria-hidden="true"
                />
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FEECD0] font-extrabold text-[#D97706]">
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
                    <span className="block truncate text-sm text-[#786C60]">
                        {message.name} · {message.email}
                    </span>
                </span>
                <span className="hidden shrink-0 text-xs text-[#786C60] sm:block">
                    {dateTime(message.created_at, ar)}
                </span>
                <ChevronDown
                    size={18}
                    className={`shrink-0 text-[#786C60] transition-transform ${
                        open ? "rotate-180" : ""
                    }`}
                />
            </button>

            {open && (
                <div className="border-t border-[#F3E9D7] bg-[#FFFAF2]/60 px-5 py-5 sm:ps-[4.5rem]">
                    <p className="whitespace-pre-wrap leading-8 text-[#4A4038]">
                        {message.message}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                        <a
                            href={`mailto:${message.email}?subject=${encodeURIComponent(
                                `Re: ${message.subject}`
                            )}`}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FBB04D] px-4 text-sm font-extrabold text-[#14110F] transition hover:bg-[#D97706] hover:text-white"
                        >
                            <Mail size={16} />
                            {ar ? "رد بالإيميل" : "Reply by email"}
                        </a>
                        {!message.is_read && (
                            <button
                                type="button"
                                onClick={onToggle}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#EADFCE] bg-white px-4 text-sm font-bold text-[#6B6258] transition hover:border-[#FBB04D] hover:text-[#14110F]"
                            >
                                <CheckCheck size={16} />
                                {ar ? "علّمها مقروءة" : "Mark as read"}
                            </button>
                        )}
                        {message.phone && (
                            <a
                                href={`tel:${message.phone}`}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#EADFCE] bg-white px-4 text-sm font-bold text-[#6B6258] transition hover:border-[#FBB04D] hover:text-[#14110F]"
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
                                    : "text-[#786C60] hover:bg-red-50 hover:text-red-700"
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
