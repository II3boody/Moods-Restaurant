"use client";

import { Check, Loader2, Star, Trash2, X } from "lucide-react";
import type { AdminReview } from "@/services/admin-pages";
import { dateTime } from "../AdminUI";

type Props = {
    review: AdminReview;
    ar: boolean;
    busy: boolean;
    confirmDelete: boolean;
    onApprove: () => void;
    onUnpublish: () => void;
    onDelete: () => void;
};

/** One review with its approve / unpublish / delete actions. */
export default function ReviewCard({
    review,
    ar,
    busy,
    confirmDelete,
    onApprove,
    onUnpublish,
    onDelete,
}: Props) {
    return (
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
                        disabled={busy}
                        onClick={onUnpublish}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#EADFCE] px-4 text-sm font-bold text-[#6B6258] transition hover:border-amber-400 hover:text-amber-800 disabled:opacity-50"
                    >
                        <X size={16} />
                        {ar ? "اخفيه" : "Unpublish"}
                    </button>
                ) : (
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onApprove}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FBB04D] px-4 text-sm font-extrabold text-[#14110F] transition hover:bg-[#D97706] hover:text-white disabled:opacity-50"
                    >
                        {busy ? (
                            <Loader2 size={16} className="animate-spin" />
                        ) : (
                            <Check size={16} />
                        )}
                        {ar ? "وافق وانشر" : "Approve"}
                    </button>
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
                    <Trash2 size={16} />
                    {confirmDelete
                        ? ar
                            ? "متأكد؟ دوس تاني"
                            : "Sure? Tap again"
                        : ar
                          ? "امسح"
                          : "Delete"}
                </button>
            </div>
        </article>
    );
}
