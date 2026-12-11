import { getHomeData } from "@/services/home";
import type { Bundle } from "@/types/home";

export async function getBundleById(id: number): Promise<Bundle> {
    const homeData = await getHomeData();

    console.log("Home offers:", homeData.offers);
    console.log(
        "Available offer IDs:",
        homeData.offers.map((offer) => offer.id)
    );

    const offer = homeData.offers.find(
        (item) => item.id === id
    );

    if (!offer) {
        throw new Error(`Offer ${id} not found in home data`);
    }

    return offer;
}