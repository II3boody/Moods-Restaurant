import { notFound } from "next/navigation";
import { getHomeData } from "@/services/home";
import type { Product } from "@/types/home";
import OfferDetails from "./OfferDetails";
import OtherOffersSwiper from "./OtherOffersSwiper";
import SuggestedProductsSwiper from "./SuggestedProductsSwiper";

type OfferPageProps = {
    params: Promise<{
        locale: string;
        id: string;
    }>;
};

export default async function OfferPage({ params }: OfferPageProps) {
    const { locale, id } = await params;

    const offerId = Number(id);

    if (!Number.isInteger(offerId) || offerId <= 0) {
        notFound();
    }

    let homeData;

    try {
        homeData = await getHomeData();
    } catch (error) {
        console.error("Failed to fetch home data for offer page:", error);
        notFound();
    }

    const offer = homeData.offers.find((item) => item.id === offerId);

    if (!offer || !offer.is_active || !offer.is_live) {
        notFound();
    }

    const otherOffers = homeData.offers.filter(
        (item) => item.id !== offerId && item.is_active && item.is_live
    );

    const includedProductIds = new Set(
        offer.items.map((item) => item.product.id)
    );
    const seenIds = new Set<number>();
    const suggestedProducts: Product[] = [];

    for (const product of [
        ...homeData.recommended_products,
        ...homeData.popular_products,
        ...homeData.best_sellers,
    ]) {
        if (
            product.is_available === false ||
            includedProductIds.has(product.id) ||
            seenIds.has(product.id)
        ) {
            continue;
        }

        seenIds.add(product.id);
        suggestedProducts.push(product);

        if (suggestedProducts.length >= 10) break;
    }

    const hasOtherOffers = otherOffers.length > 0;
    const hasSuggestions = suggestedProducts.length > 0;

    return (
        <main>
            <OfferDetails
                offer={offer}
                locale={locale}
                isLast={!hasOtherOffers && !hasSuggestions}
            />

            <OtherOffersSwiper
                offers={otherOffers}
                locale={locale}
                isLast={!hasSuggestions}
            />

            <SuggestedProductsSwiper
                products={suggestedProducts}
                locale={locale}
                creamBg={hasOtherOffers}
                isLast
            />
        </main>
    );
}
