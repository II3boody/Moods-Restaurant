
import Image from "next/image";
import type { Product } from "@/types/home";
import styles from "./MenuProductCard.module.scss";
import useCart from "@/context/Cart/useCart";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

type MenuProductCardProps = {
    product: Product;
    locale: string;
};

export default function MenuProductCard({
    product,
    locale,
}: MenuProductCardProps) {

    const { addToCart } = useCart();
    const isArabic = locale === "ar";
    const t = useTranslations("MenuPage");

    const name = isArabic
        ? product.name_ar || product.name
        : product.name;

    const description = isArabic
        ? product.description_ar || product.description
        : product.description;

    const getValidImageUrl = (image: string | null) => {
        if (!image || !image.trim()) return null;

        try {
            const url = new URL(image);

            if (url.protocol !== "https:" && url.protocol !== "http:") {
                return null;
            }

            return url.toString();
        } catch {
            return null;
        }
    };

    const imageUrl = getValidImageUrl(product.image);

    return (
        <article className={styles.card}>
            <div className={styles.imageWrapper}>
                {imageUrl ? (
                    <Image
                        src={imageUrl}
                        alt={name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className={styles.image}
                    />
                ) : (
                    <div className={styles.imagePlaceholder}>
                        MOODS
                    </div>
                )}

                {product.is_popular && (
                    <span className={styles.popularBadge}>
                        {isArabic ? "الأكثر طلبًا" : "Popular"}
                    </span>
                )}
            </div>

            <div className={styles.info}>
                <div className={styles.productHeading}>
                    <h3>{name}</h3>

                    <span className={styles.price}>
                        {product.price} <small>{isArabic ? "جنيه" : "EGP"}</small>
                    </span>
                </div>

                {description && (
                    <p className={styles.description}>{description}</p>
                )}
                <div className={styles.cardActions}>
                    <button
                        type="button"
                        onClick={() => addToCart(product)}
                        className={styles.addToCartButton}
                    >
                        {t("addToCart")}
                    </button>

                    <Link
                        href={`/menu/${product.id}`}
                        className={styles.viewDetailsButton}
                    >
                        {t("viewDetails")}
                    </Link>
                </div>
            </div>
        </article>
    );
}
