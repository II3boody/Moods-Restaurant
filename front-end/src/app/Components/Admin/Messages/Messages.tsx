"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import useAuthed from "@/hooks/useAuthed";
import { apiError } from "@/services/catalog";
import {
    deleteMessage,
    getMessages,
    markMessageRead,
    type ContactMessage,
    type Page,
} from "@/services/admin-pages";
import { FilterTabs, ListState, PageHeader, Pagination } from "../AdminUI";
import MessageRow from "./MessageRow";
import {
    fetchAdminCached,
    invalidateAdminCache,
    readAdminCache,
    writeAdminCache,
} from "@/lib/admin-cache";

const PAGE_SIZE = 15;
type Filter = "all" | "unread";

export default function Messages() {
    const ar = useLocale() === "ar";
    const authed = useAuthed();

    const [filter, setFilter] = useState<Filter>("all");
    const [page, setPage] = useState(1);
    const cacheKey = `messages:${filter}:${page}`;
    const [data, setData] = useState<Page<ContactMessage> | null>(() =>
        readAdminCache<Page<ContactMessage>>("messages:all:1")
    );
    const [failed, setFailed] = useState(false);
    const [reload, setReload] = useState(0);
    const forceRef = useRef(false);
    const [openId, setOpenId] = useState<number | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        let cancelled = false;
        const force = forceRef.current;
        forceRef.current = false;

        fetchAdminCached(
            cacheKey,
            () =>
                authed((token) =>
                    getMessages(token, {
                        unread_only: filter === "unread",
                        page,
                        size: PAGE_SIZE,
                    })
                ),
            force
        )
            .then((result) => {
                if (!cancelled) {
                    setData(result);
                    setFailed(false);
                }
            })
            .catch(() => !cancelled && setFailed(true));
        return () => {
            cancelled = true;
        };
    }, [authed, cacheKey, filter, page, reload]);

    const triggerRefresh = () => {
        forceRef.current = true;
        setReload((n) => n + 1);
    };

    const toggleOpen = async (message: ContactMessage) => {
        const opening = openId !== message.id;
        setOpenId(opening ? message.id : null);
        if (opening && !message.is_read) {
            // Opening a message marks it read, like any inbox.
            setData((current) => {
                if (!current) return current;
                const updated = {
                    ...current,
                    items: current.items.map((item) =>
                        item.id === message.id
                            ? { ...item, is_read: true }
                            : item
                    ),
                };
                writeAdminCache(cacheKey, updated);
                return updated;
            });
            invalidateAdminCache("overview:");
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
            invalidateAdminCache("messages:", "overview:");
            triggerRefresh();
        } catch (error) {
            setActionError(apiError(error));
        } finally {
            setBusyId(null);
        }
    };

    const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;
    const unreadCount = data?.items.filter((item) => !item.is_read).length ?? 0;

    return (
        <div className="space-y-5 text-ink">
            <PageHeader
                title={ar ? "الرسائل" : "Messages"}
                subtitle={
                    ar
                        ? "رسائل العملاء من صفحة التواصل."
                        : "Customer messages from the contact page."
                }
                onRefresh={triggerRefresh}
                ar={ar}
            />

            <FilterTabs
                label={ar ? "فلتر الرسائل" : "Filter messages"}
                value={filter}
                onChange={(value) => {
                    setFilter(value);
                    setPage(1);
                    setData(readAdminCache<Page<ContactMessage>>(`messages:${value}:1`));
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
                failed={failed && !data}
                empty={Boolean(data && data.items.length === 0)}
                ar={ar}
                onRetry={triggerRefresh}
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
                <div className="overflow-hidden rounded-[20px] border border-line bg-white shadow-sm">
                    <ul className="divide-y divide-line">
                        {data.items.map((message) => {
                            return (
                                <MessageRow
                                    key={message.id}
                                    message={message}
                                    ar={ar}
                                    open={openId === message.id}
                                    busy={busyId === message.id}
                                    confirmDelete={confirmDeleteId === message.id}
                                    onToggle={() => toggleOpen(message)}
                                    onDelete={() => remove(message)}
                                />
                            );
                        })}
                    </ul>
                </div>
            )}

            <Pagination page={page} pages={pages} onPage={setPage} ar={ar} />
        </div>
    );
}
