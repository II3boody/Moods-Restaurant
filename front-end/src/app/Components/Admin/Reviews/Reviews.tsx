"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import useAuthed from "@/hooks/useAuthed";
import { apiError } from "@/services/catalog";
import {
    approveReview,
    deleteReview,
    getAdminReviews,
    type AdminReview,
    type Page,
} from "@/services/admin-pages";
import { FilterTabs, ListState, PageHeader, Pagination } from "../AdminUI";
import ReviewCard from "./ReviewCard";
import {
    fetchAdminCached,
    invalidateAdminCache,
    readAdminCache,
} from "@/lib/admin-cache";

const PAGE_SIZE = 15;
type Filter = "all" | "pending" | "approved";

export default function Reviews() {
    const ar = useLocale() === "ar";
    const authed = useAuthed();

    const [filter, setFilter] = useState<Filter>("pending");
    const [page, setPage] = useState(1);
    const cacheKey = `reviews:${filter}:${page}`;
    const [data, setData] = useState<Page<AdminReview> | null>(() =>
        readAdminCache<Page<AdminReview>>("reviews:pending:1")
    );
    const [failed, setFailed] = useState(false);
    const [reload, setReload] = useState(0);
    const forceRef = useRef(false);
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
                    getAdminReviews(token, {
                        is_approved:
                            filter === "all" ? undefined : filter === "approved",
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

    const act = async (
        review: AdminReview,
        action: (token: string) => Promise<unknown>
    ) => {
        setBusyId(review.id);
        setActionError("");
        try {
            await authed(action);
            setConfirmDeleteId(null);
            invalidateAdminCache("reviews:", "overview:");
            triggerRefresh();
        } catch (error) {
            setActionError(apiError(error));
        } finally {
            setBusyId(null);
        }
    };

    const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;

    return (
        <div className="space-y-5 text-ink">
            <PageHeader
                title={ar ? "الريفيوهات" : "Reviews"}
                subtitle={
                    ar
                        ? "راجع ريفيوهات العملاء ووافق عليها عشان تظهر في الموقع."
                        : "Approve customer reviews so they show on the site."
                }
                onRefresh={triggerRefresh}
                ar={ar}
            />

            <FilterTabs
                label={ar ? "فلتر الريفيوهات" : "Filter reviews"}
                value={filter}
                onChange={(value) => {
                    setFilter(value);
                    setPage(1);
                    setData(readAdminCache<Page<AdminReview>>(`reviews:${value}:1`));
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
                failed={failed && !data}
                empty={Boolean(data && data.items.length === 0)}
                ar={ar}
                onRetry={triggerRefresh}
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
                        <ReviewCard
                            key={review.id}
                            review={review}
                            ar={ar}
                            busy={busyId === review.id}
                            confirmDelete={confirmDeleteId === review.id}
                            onApprove={() =>
                                act(review, (token) => approveReview(token, review.id, true))
                            }
                            onUnpublish={() =>
                                act(review, (token) => approveReview(token, review.id, false))
                            }
                            onDelete={() =>
                                confirmDeleteId === review.id
                                    ? act(review, (token) => deleteReview(token, review.id))
                                    : setConfirmDeleteId(review.id)
                            }
                        />
                    ))}
                </div>
            )}

            <Pagination page={page} pages={pages} onPage={setPage} ar={ar} />
        </div>
    );
}
