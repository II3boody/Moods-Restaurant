"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { Check, Loader2, Star, Trash2, X } from "lucide-react";
import useAuthed from "@/hooks/useAuthed";
import { apiError } from "@/services/catalog";
import {
    approveReview,
    deleteReview,
    getAdminReviews,
    type AdminReview,
    type Page,
} from "@/services/admin-pages";
import { FilterTabs, ListState, PageHeader, Pagination, dateTime } from "../AdminUI";

const PAGE_SIZE = 15;
type Filter = "all" | "pending" | "approved";

export default function Reviews() {
    const ar = useLocale() === "ar";
    const authed = useAuthed();

    const [filter, setFilter] = useState<Filter>("pending");
    const [page, setPage] = useState(1);
    const [data, setData] = useState<Page<AdminReview> | null>(null);
    const [failed, setFailed] = useState(false);
    const [reload, setReload] = useState(0);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
    const [actionError, setActionError] = useState("");

    useEffect(() => {
        let cancelled = false;
        setFailed(false);
        authed((token) =>
            getAdminReviews(token, {
                is_approved:
                    filter === "all" ? undefined : filter === "approved",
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

    const act = async (
        review: AdminReview,
        action: (token: string) => Promise<unknown>
    ) => {
        setBusyId(review.id);
        setActionError("");
        try {
            await authed(action);
            setConfirmDeleteId(null);
            setReload((n) => n + 1);
        } catch (error) {
            setActionError(apiError(error));
        } finally {
            setBusyId(null);
        }
    };

    const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;

    return (
        <div className="space-y-5 text-[#14110F]">
            <PageHeader
                title={ar ? "الريفيوهات" : "Reviews"}
                subtitle={
                    ar
                        ? "راجع ريفيوهات العملاء ووافق عليها عشان تظهر في الموقع."
                        : "Approve customer reviews so they show on the site."
                }
                onRefresh={() => setReload((n) => n + 1)}
                ar={ar}
            />

            <FilterTabs
                label={ar ? "فلتر الريفيوهات" : "Filter reviews"}
                value={filter}
                onChange={(value) => {
                    setFilter(value);
                    setPage(1);
                    setData(null);
                }}
                options={[
                    { value: "pending", label: ar ? "مستنية موافقة" : "Pending" },
                    { value: "approved", label: ar ? "منشورة" : "Published" },
                    { value: "all", label: ar ? "الكل" : "All" },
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
                    filter === "pending"
                        ? ar
                            ? "مفيش ريفيوهات مستنية موافقة. كله تمام."
                            : "No reviews waiting for approval. All clear."
                        : ar
                          ? "مفيش ريفيوهات هنا لسه."
                          : "No reviews here yet."
                }
            />

            {data && data.items.length > 0 && (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {data.items.map((review) => (
                        <article
                            key={review.id}
                            className="flex flex-col rounded-[20px] border border-[#EEE3D4] bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FEECD0] font-extrabold text-[#D97706]">
                                        {review.user_name.charAt(0).toUpperCase()}
                                    </span>
                                    <span>
                                        <strong className="block">{review.user_name}</strong>
                                        <span className="text-xs text-[#786C60]">
                                            {dateTime(review.created_at, ar)}
                                        </span>
                                    </span>
                                </div>
                                <span
                                    className={`rounded-full px-2.5 py-1 text-[0.68rem] font-extrabold ${
                                        review.is_approved
                                            ? "bg-emerald-100 text-emerald-800"
                                            : "bg-amber-100 text-amber-900"
                                    }`}
                                >
                                    {review.is_approved
                                        ? ar
                                            ? "منشور"
                                            : "Published"
                                        : ar
                                          ? "مستني"
                                          : "Pending"}
                                </span>
                            </div>

                            <div
                                className="mt-4 flex gap-1"
                                aria-label={`${review.rating} / 5`}
                            >
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        size={18}
                                        className={
                                            star <= review.rating
                                                ? "fill-[#FBB04D] text-[#D97706]"
                                                : "text-[#EADFCE]"
                                        }
                                    />
                                ))}
                            </div>

                            <p className="mt-3 flex-1 leading-7 text-[#4A4038]">
                                {review.comment || (
                                    <span className="text-[#786C60]">
                                        {ar ? "من غير تعليق." : "No comment."}
                                    </span>
                                )}
                            </p>

                            <div className="mt-5 flex flex-wrap gap-2 border-t border-[#F3E9D7] pt-4">
                                {review.is_approved ? (
                                    <button
                                        type="button"
                                        disabled={busyId === review.id}
                                        onClick={() =>
                                            act(review, (token) =>
                                                approveReview(token, review.id, false)
                                            )
                                        }
                                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#EADFCE] px-4 text-sm font-bold text-[#6B6258] transition hover:border-amber-400 hover:text-amber-800 disabled:opacity-50"
                                    >
                                        <X size={16} />
                                        {ar ? "اخفيه" : "Unpublish"}
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={busyId === review.id}
                                        onClick={() =>
                                            act(review, (token) =>
                                                approveReview(token, review.id, true)
                                            )
                                        }
                                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FBB04D] px-4 text-sm font-extrabold text-[#14110F] transition hover:bg-[#D97706] hover:text-white disabled:opacity-50"
                                    >
                                        {busyId === review.id ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : (
                                            <Check size={16} />
                                        )}
                                        {ar ? "وافق وانشر" : "Approve"}
                                    </button>
                                )}

                                <button
                                    type="button"
                                    disabled={busyId === review.id}
                                    onClick={() =>
                                        confirmDeleteId === review.id
                                            ? act(review, (token) =>
                                                  deleteReview(token, review.id)
                                              )
                                            : setConfirmDeleteId(review.id)
                                    }
                                    className={`ms-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 text-sm font-bold transition disabled:opacity-50 ${
                                        confirmDeleteId === review.id
                                            ? "bg-red-600 text-white"
                                            : "text-[#786C60] hover:bg-red-50 hover:text-red-700"
                                    }`}
                                >
                                    <Trash2 size={16} />
                                    {confirmDeleteId === review.id
                                        ? ar
                                            ? "متأكد؟ دوس تاني"
                                            : "Sure? Tap again"
                                        : ar
                                          ? "امسح"
                                          : "Delete"}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            <Pagination page={page} pages={pages} onPage={setPage} ar={ar} />
        </div>
    );
}
