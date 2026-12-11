import api from "@/lib/axios";
import type { Review } from "@/types/home";

type ReviewsResponse = {
    items: Review[];
    total: number;
    page: number;
    size: number;
};

export async function getReviews(): Promise<Review[]> {
    const response = await api.get<ReviewsResponse>("/reviews");

    return response.data.items;
}