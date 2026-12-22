"use client";

import { useEffect, useRef, useState } from "react";
import {
    Bell,
    CheckCheck,
    Loader2,
    MessageSquare,
    ShoppingBag,
    Star,
    TriangleAlert,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import useAuthed from "@/hooks/useAuthed";
import {
    getNotifications,
    markAllNotificationsRead,
    markNotificationRead,
    type AdminNotification,
} from "@/services/notifications";
import { dateTime } from "../../AdminUI";
import styles from "./NotificationsBell.module.scss";

const typeIcon = (type: string) => {
    switch (type) {
        case "order":
            return <ShoppingBag size={17} />;
        case "review":
            return <Star size={17} />;
        case "message":
            return <MessageSquare size={17} />;
        default:
            return <TriangleAlert size={17} />;
    }
};

type Props = {
    ar: boolean;
    unread: number;
    onCountsChanged: () => void;
};

/** Bell with the unread count; opens the latest notifications. */
export default function NotificationsBell({ ar, unread, onCountsChanged }: Props) {
    const authed = useAuthed();
    const [open, setOpen] = useState(false);
    const [items, setItems] = useState<AdminNotification[] | null>(null);
    const [loading, setLoading] = useState(false);
    const wrapRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!open) return;
        const onClick = (event: MouseEvent) => {
            if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onClick);
        window.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClick);
            window.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const toggle = async () => {
        const next = !open;
        setOpen(next);
        if (next) {
            setLoading(true);
            try {
                const data = await authed((token) =>
                    getNotifications(token, { page: 1, size: 15 })
                );
                setItems(data.items);
            } catch {
                setItems([]);
            } finally {
                setLoading(false);
            }
        }
    };

    const openNotification = async (notification: AdminNotification) => {
        setOpen(false);
        if (!notification.is_read) {
            setItems((current) =>
                current?.map((item) =>
                    item.id === notification.id ? { ...item, is_read: true } : item
                ) ?? current
            );
            try {
                await authed((token) => markNotificationRead(token, notification.id));
                onCountsChanged();
            } catch {
                // Badge refresh will sort it out.
            }
        }
    };

    const markAll = async () => {
        setItems((current) =>
            current?.map((item) => ({ ...item, is_read: true })) ?? current
        );
        try {
            await authed((token) => markAllNotificationsRead(token));
            onCountsChanged();
        } catch {
            // Leave the list as-is; next poll refreshes counts.
        }
    };

    return (
        <div className={styles.wrap} ref={wrapRef}>
            <button
                type="button"
                className={styles.bell}
                onClick={toggle}
                aria-expanded={open}
                aria-label={ar ? "التنبيهات" : "Notifications"}
                title={ar ? "التنبيهات" : "Notifications"}
            >
                <Bell size={20} />
                {unread > 0 && (
                    <span className={styles.badge}>
                        {unread > 99 ? "99+" : unread}
                    </span>
                )}
            </button>

            {open && (
                <div className={styles.panel} role="menu">
                    <div className={styles.panelHeader}>
                        <strong>{ar ? "التنبيهات" : "Notifications"}</strong>
                        {unread > 0 && (
                            <button type="button" onClick={markAll}>
                                <CheckCheck size={15} />
                                {ar ? "علّم الكل مقروء" : "Mark all read"}
                            </button>
                        )}
                    </div>

                    {loading ? (
                        <p className={styles.state}>
                            <Loader2 size={20} className="animate-spin" />
                        </p>
                    ) : !items?.length ? (
                        <p className={styles.state}>
                            {ar ? "مفيش تنبيهات لسه." : "No notifications yet."}
                        </p>
                    ) : (
                        <ul className={styles.list}>
                            {items.map((notification) => (
                                <li key={notification.id}>
                                    <Link
                                        href={notification.link}
                                        onClick={() => openNotification(notification)}
                                        className={`${styles.item} ${
                                            notification.is_read ? "" : styles.unread
                                        }`}
                                    >
                                        <span className={styles.icon}>
                                            {typeIcon(notification.type)}
                                        </span>
                                        <span className={styles.text}>
                                            <strong>{notification.title}</strong>
                                            {notification.body && (
                                                <span>{notification.body}</span>
                                            )}
                                            <small>
                                                {dateTime(notification.created_at, ar)}
                                            </small>
                                        </span>
                                        {!notification.is_read && (
                                            <span className={styles.dot} aria-hidden="true" />
                                        )}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}
