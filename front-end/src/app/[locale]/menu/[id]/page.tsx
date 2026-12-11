
import { notFound } from "next/navigation";
import {
    getProductById,
    getRelatedProducts,
} from "@/services/menu";

import ProductDetails from "@/app/Components/Menu/ProductDetails/ProductDetails";
import RelatedProducts from "@/app/Components/Menu/RelatedProducts/RelatedProducts";

type ProductPageProps = {
    params: Promise<{
        locale: string;
        id: string;
    }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
    const { locale, id } = await params;

    const productId = Number(id);

    if (!Number.isInteger(productId) || productId < 1) {
        notFound();
    }

    let product;

    try {
        product = await getProductById(productId);
    } catch {
        notFound();
    }

    if (!product.is_available) {
        notFound();
    }

    const relatedProducts = await getRelatedProducts(
        product.category_id,
        product.id
    );

    return (
        <main>
            <ProductDetails product={product} locale={locale} />

            <RelatedProducts
                products={relatedProducts}
                locale={locale}
            />
        </main>
    );
}
