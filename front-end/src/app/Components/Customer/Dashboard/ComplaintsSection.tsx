"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, MessageSquareWarning } from "lucide-react";
import useAuthed from "@/hooks/useAuthed";
import { apiError } from "@/services/catalog";
import {
    getMyComplaints,
    submitComplaint,
    type Complaint,
} from "@/services/complaints";
import type { CustomerOrder } from "@/services/orders";
import { dateTime } from "../../Admin/AdminUI";
import styles from "./CustomerDashboard.module.scss";

const input =
    "mt-1.5 w-full rounded-2xl border border-line bg-cream px-4 py-3 text-sm outline-none transition focus:border-flame focus:bg-white";
const label = "block text-sm font-bold";

const statusLabel: Record<Complaint["status"], { ar: string; en: string; cls: string }> = {
    open: { ar: "مفتوحة", en: "Open", cls: "bg-flame-soft text-flame-deep" },
    in_progress: { ar: "بنشتغل عليها", en: "In progress", cls: "bg-blue-100 text-blue-800" },
    resolved: { ar: "اتحلت", en: "Resolved", cls: "bg-emerald-100 text-emerald-800" },
    rejected: { ar: "اترفضت", en: "Rejected", cls: "bg-red-100 text-red-700" },
};

type Props = { ar: boolean; orders: CustomerOrder[] };

/** Send a complaint (optionally about an order) and follow its status. */
export default function ComplaintsSection({ ar, orders }: Props) {
    const authed = useAuthed();
    const [items, setItems] = useState<Complaint[] | null>(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);
    const [form, setForm] = useState({ orderId: "", subject: "", message: "" });

    const load = () =>
        authed((token) => getMyComplaints(token))
            .then(setItems)
            .catch((e) => setError(apiError(e)));

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (sending) return;
        setSending(true);
        setError("");
        setMessage("");
        try {
            await authed((token) =>
                submitComplaint(token, {
                    order_id: form.orderId ? Number(form.orderId) : null,
                    subject: form.subject.trim(),
                    message: form.message.trim(),
                })
            );
            setForm({ orderId: "", subject: "", message: "" });
            setMessage(
                ar ? "وصلتنا شكواك وهنرد عليك هنا." : "We got your complaint and will reply here."
            );
            await load();
        } catch (e) {
            setError(apiError(e));
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
            <section className={`${styles.card} ${styles.rise} h-fit`}>
                <h2 className="flex items-center gap-2.5 font-extrabold">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-flame-soft text-flame-deep">
                        <MessageSquareWarning size={19} />
                    </span>
                    {ar ? "ابعت شكوى" : "Send a complaint"}
                </h2>
                <form onSubmit={submit} className="mt-5 space-y-4">
                    {orders.length > 0 && (
                        <label className={label}>
                            {ar ? "عن طلب معين؟ (اختياري)" : "About a specific order? (optional)"}
                            <select
                                className={input}
                                value={form.orderId}
                                onChange={(e) => setForm({ ...form, orderId: e.target.value })}
                            >
                                <option value="">{ar ? "مش عن طلب معين" : "Not about an order"}</option>
                                {orders.map((order) => (
                                    <option key={order.id} value={order.id}>
                                        {ar ? `طلب رقم ${order.id}` : `Order #${order.id}`}
                                    </option>
                                ))}
                            </select>
                        </label>
                    )}
                    <label className={label}>
                        {ar ? "الموضوع" : "Subject"}
                        <input className={input} value={form.subject} required minLength={3} maxLength={200}
                            onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                    </label>
                    <label className={label}>
                        {ar ? "احكيلنا حصل ايه" : "Tell us what happened"}
                        <textarea className={input} rows={4} value={form.message} required minLength={10}
                            onChange={(e) => setForm({ ...form, message: e.target.value })} />
                    </label>
                    {error && (
                        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
                            {error}
                        </p>
                    )}
                    {message && (
                        <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
                            {message}
                        </p>
                    )}
                    <button
                        type="submit"
                        disabled={sending}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-flame px-6 text-sm font-extrabold text-ink transition hover:bg-flame-deep hover:text-white disabled:opacity-60"
                    >
                        {sending && <Loader2 size={16} className="animate-spin" />}
                        {ar ? "ابعت الشكوى" : "Send complaint"}
                    </button>
                </form>
            </section>

            <section className="space-y-3">
                {items === null ? (
                    <div className="h-28 animate-pulse rounded-[20px] border border-line bg-white" />
                ) : !items.length ? (
                    <div className={`${styles.card} text-center`}>
                        <p className="font-bold">
                            {ar ? "مفيش شكاوى قبل كده، وده خبر حلو." : "No complaints so far, and that's good news."}
                        </p>
                    </div>
                ) : (
                    items.map((item, index) => (
                        <article
                            key={item.id}
                            className={`${styles.card} ${styles.rise}`}
                            style={{ animationDelay: `${index * 70}ms` }}
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <strong>{item.subject}</strong>
                                <span className={`rounded-full px-2.5 py-1 text-[0.68rem] font-extrabold ${statusLabel[item.status].cls}`}>
                                    {statusLabel[item.status][ar ? "ar" : "en"]}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-muted">
                                {dateTime(item.created_at, ar)}
                                {item.order_id
                                    ? ar ? ` · عن طلب رقم ${item.order_id}` : ` · about order #${item.order_id}`
                                    : ""}
                            </p>
                            <p className="mt-3 text-sm leading-7 text-ink-3">{item.message}</p>
                            {item.admin_response && (
                                <div className="mt-3 rounded-2xl bg-flame-soft/60 px-4 py-3 text-sm leading-7">
                                    <strong className="block text-flame-deep">
                                        {ar ? "رد MOODS" : "MOODS reply"}
                                    </strong>
                                    {item.admin_response}
                                </div>
                            )}
                        </article>
                    ))
                )}
            </section>
        </div>
    );
}
