
import Image from "next/image";
import type { Product } from "@/types/home";
import styles from "./MenuProductCard.module.scss";
import { useState } from "react";
import { imageSrc } from "@/services/products";
import { useRouter } from "@/i18n/navigation";
import useAuth from "@/context/Auth/useAuth";
import useCart from "@/context/Cart/useCart";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import QuantityStepper from "@/app/Components/Cart/QuantityStepper";
import { formatMoney } from "@/lib/format";

type MenuProductCardProps = {
    product: Product;
    locale: string;
};

export default function MenuProductCard({
    product,
    locale,
}: MenuProductCardProps) {

    const { addToCart, updateQuantity, removeFromCart, cartItems } = useCart();
    const { isAuthenticated, isLoading } = useAuth();
    const router = useRouter();
    const [failed, setFailed] = useState(false);
    const item = cartItems.find((i) => i.product?.id === product.id);

    const run = async (action: () => Promise<void>) => {
        if (isLoading) return;
        if (!isAuthenticated) return router.push("/login");
        setFailed(false);
        try {
            await action();
        } catch {
            setFailed(true);
        }
    };
    const isArabic = locale === "ar";
    const t = useTranslations("MenuPage");
    const tCart = useTranslations("Cart");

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

    const imageUrl = getValidImageUrl(imageSrc(product.image));

    return (
        <article className={styles.card}>
            <div className={styles.imageWrapper}>
                {imageUrl ? (
                    <Image
                        src={imageUrl}
                        alt={name}
                        fill
                        unoptimized={product.image?.startsWith("/")}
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
                        {formatMoney(product.price, isArabic)}
                    </span>
                </div>

                {description && (
                    <p className={styles.description}>{description}</p>
                )}
                {failed && (
                    <p role="alert" className="text-sm text-bad">{isArabic ? "ماتضافش، جرّب تاني." : "That didn’t work. Try again."}</p>
                )}
                <div className={styles.cardActions}>
                    {item ? (
                        <QuantityStepper
                            value={item.quantity}
                            onDecrease={() =>
                                run(() =>
                                    item.quantity > 1
                                        ? updateQuantity(item.id, item.quantity - 1)
                                        : removeFromCart(item.id)
                                )
                            }
                            onIncrease={() => run(() => addToCart(product))}
                            decreaseLabel={tCart("decrease")}
                            increaseLabel={tCart("increase")}
                            removeLabel={tCart("removeItem", { name })}
                            isArabic={isArabic}
                            variant="flame"
                            size="md"
                            increaseDisabled={item.quantity >= 50}
                            className="w-full"
                        />
                    ) : (
                        <button type="button" onClick={() => run(() => addToCart(product))} className={`${styles.addToCartButton} gap-1.5`}>
                            <Plus size={17} />
                            {t("addToCart")}
                        </button>
                    )}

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
