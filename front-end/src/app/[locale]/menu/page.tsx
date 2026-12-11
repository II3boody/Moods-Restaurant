
import { Suspense } from "react";
import { getMenuCategories, getMenuProducts } from "@/services/menu";
import MenuHero from "@/app/Components/Menu/MenuHero/MenuHero";
import MenuContent from "@/app/Components/Menu/MenuContent/MenuContent";

type MenuPageProps = {
    params: Promise<{
        locale: string;
    }>;
    searchParams: Promise<{
        category?: string;
    }>;
};

export default async function MenuPage({
    params,
    searchParams,
}: MenuPageProps) {
    const [{ locale }, { category }] = await Promise.all([
        params,
        searchParams,
    ]);

    const categories = await getMenuCategories();

    const requestedCategoryId = Number(category);

    const initialCategoryId =
        category &&
            Number.isInteger(requestedCategoryId) &&
            requestedCategoryId > 0 &&
            categories.some((item) => item.id === requestedCategoryId)
            ? requestedCategoryId
            : null;

    console.log("Requested category:", category);
    console.log("Initial category ID:", initialCategoryId);
    console.log("Available categories:", categories.map((item) => item.id));

    const productsResponse = await getMenuProducts({
        category_id: initialCategoryId ?? undefined,
        page: 1,
        size: 12,
    });

    return (
        <main>
            <MenuHero />

            <Suspense fallback={null}>
                <MenuContent
                    categories={categories}
                    initialProducts={productsResponse.items}
                    initialTotal={productsResponse.total}
                    initialCategoryId={initialCategoryId}
                    locale={locale}
                />
            </Suspense>
        </main>
    );
}
