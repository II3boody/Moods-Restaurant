
import { getHomeData } from "@/services/home";
import type {
  AboutData,
  Bundle,
  Category,
  Product,
  Review,
} from "@/types/home";

import Hero from "../Components/Home/Hero/Hero";
import Categories from "../Components/Home/Categories/Categories";
import PopularProducts from "../Components/Home/PopularProducts/PopularProducts";
import Offers from "../Components/Home/Offers/Offers";
import AboutPreview from "../Components/Home/AboutPreview/AboutPreview";
import Reviews from "../Components/Home/Reviews/Reviews";
import VisitMOODS from "../Components/Home/VisitMOODS/VisitMOODS";
import { getReviews } from "@/services/reviews";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  let categories: Category[] = [];
  let popularProducts: Product[] = [];
  let offers: Bundle[] = [];
  let latestReviews: Review[] = [];
  let heroImage: string | null = null;
  let about: AboutData | null = null;

  try {
    const homeData = await getHomeData();

    heroImage = homeData.hero_image;
    categories = homeData.categories
      .filter((category) => category.is_active && category.show_on_home)
      .sort((a, b) => a.sort_order - b.sort_order);

    popularProducts = homeData.popular_products.filter(
      (product) => product.is_available
    );

    offers = homeData.offers.filter(
      (offer) => offer.is_active && offer.is_live
    );
    latestReviews = (await getReviews()).filter(
      (review) => review.is_approved
    );
    about = homeData.about;
  } catch (error) {
    console.error("Failed to fetch homepage data:", error);
  }

  return (
    <main>
      <Hero image={heroImage} />
      <Categories categories={categories} locale={locale} />
      <PopularProducts products={popularProducts} locale={locale} />
      <Offers offers={offers} locale={locale} />
      <AboutPreview />
      <Reviews reviews={latestReviews} locale={locale} />
      <VisitMOODS about={about} hasReviews={latestReviews.length > 0} />
    </main>
  );
}
