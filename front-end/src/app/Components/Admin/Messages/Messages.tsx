"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { ChevronDown, Loader2, Mail, Phone, Trash2 } from "lucide-react";
import useAuthed from "@/hooks/useAuthed";
import { apiError } from "@/services/catalog";
import {
    deleteMessage,
    getMessages,
    markMessageRead,
    type ContactMessage,
    type Page,
} from "@/services/admin-pages";
import { FilterTabs, ListState, PageHeader, Pagination, dateTime } from "../AdminUI";

const PAGE_SIZE = 15;
type Filter = "all" | "unread";

export default function Messages() {
    const ar = useLocale() === "ar";
    const authed = useAuthed();

    const [filter, setFilter] = useState<Filter>("all");
    const [page, setPage] = useState(1);
    const [data, setData] = useState<Page<ContactMessage> | null>(null);
    const [failed, setFailed] = useState(false);
    const [reload, setReload] = useState(0);
    const [openId, setOpenId] = useState<number | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        let cancelled = false;
        setFailed(false);
        authed((token) =>
            getMessages(token, {
                unread_only: filter === "unread",
                page,
                size: PAGE_SIZE,
            })
        )
            .then((result) => !cancelled && setData(result))
            .catch(() => !cancelled && setFailed(true));
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filter, page, reload]);

    const toggleOpen = async (message: ContactMessage) => {
        const opening = openId !== message.id;
        setOpenId(opening ? message.id : null);
        if (opening && !message.is_read) {
            // Opening a message marks it read, like any inbox.
            setData((current) =>
                current
                    ? {
                          ...current,
                          items: current.items.map((item) =>
                              item.id === message.id
                                  ? { ...item, is_read: true }
                                  : item
                          ),
                      }
                    : current
            );
            try {
                await authed((token) => markMessageRead(token, message.id));
            } catch {
                // It will just show unread again next load.
            }
        }
    };

    const remove = async (message: ContactMessage) => {
        if (confirmDeleteId !== message.id) {
            setConfirmDeleteId(message.id);
            return;
        }
        setBusyId(message.id);
        setActionError("");
        try {
            await authed((token) => deleteMessage(token, message.id));
            setConfirmDeleteId(null);
            setReload((n) => n + 1);
        } catch (error) {
            setActionError(apiError(error));
        } finally {
            setBusyId(null);
        }
    };

    const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;
    const unreadCount = data?.items.filter((item) => !item.is_read).length ?? 0;

    return (
        <div className="space-y-5 text-[#14110F]">
            <PageHeader
                title={ar ? "الرسائل" : "Messages"}
                subtitle={
                    ar
                        ? "رسائل العملاء من صفحة التواصل."
                        : "Customer messages from the contact page."
                }
                onRefresh={() => setReload((n) => n + 1)}
                ar={ar}
            />

            <FilterTabs
                label={ar ? "فلتر الرسائل" : "Filter messages"}
                value={filter}
                onChange={(value) => {
                    setFilter(value);
                    setPage(1);
                    setData(null);
                    setOpenId(null);
                }}
                options={[
                    { value: "all", label: ar ? "الكل" : "All" },
                    {
                        value: "unread",
                        label: ar
                            ? `مش مقروءة${unreadCount ? ` (${unreadCount})` : ""}`
                            : `Unread${unreadCount ? ` (${unreadCount})` : ""}`,
                    },
                ]}
            />

            {actionError && (
                <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
                    {actionError}
                </p>
            )}

            <ListState
                loading={!data && !failed}
                failed={failed}
                empty={Boolean(data && data.items.length === 0)}
                ar={ar}
                onRetry={() => setReload((n) => n + 1)}
                emptyText={
                    filter === "unread"
                        ? ar
                            ? "مفيش رسائل مش مقروءة. الإنبوكس نضيف."
                            : "No unread messages. Inbox zero."
                        : ar
                          ? "لسه مفيش رسائل وصلت."
                          : "No messages yet."
                }
            />

            {data && data.items.length > 0 && (
                <div className="overflow-hidden rounded-[20px] border border-[#EEE3D4] bg-white shadow-sm">
                    <ul className="divide-y divide-[#F3E9D7]">
                        {data.items.map((message) => {
                            const open = openId === message.id;
                            return (
                                <li key={message.id}>
                                    <button
                                        type="button"
                                        onClick={() => toggleOpen(message)}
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
                                                    disabled={busyId === message.id}
                                                    onClick={() => remove(message)}
                                                    className={`ms-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-sm font-bold transition disabled:opacity-50 ${
                                                        confirmDeleteId === message.id
                                                            ? "bg-red-600 text-white"
                                                            : "text-[#786C60] hover:bg-red-50 hover:text-red-700"
                                                    }`}
                                                >
                                                    {busyId === message.id ? (
                                                        <Loader2 size={16} className="animate-spin" />
                                                    ) : (
                                                        <Trash2 size={16} />
                                                    )}
                                                    {confirmDeleteId === message.id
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
                        })}
                    </ul>
                </div>
            )}

            <Pagination page={page} pages={pages} onPage={setPage} ar={ar} />
        </div>
    );
}
