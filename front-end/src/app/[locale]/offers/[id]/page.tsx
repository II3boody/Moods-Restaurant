
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getBundleById } from "@/services/offers";
import styles from "./OfferDetails.module.scss";

type OfferPageProps = {
    params: Promise<{
        locale: string;
        id: string;
    }>;
};

export default async function OfferPage({ params }: OfferPageProps) {
    const { locale, id } = await params;

    const t = await getTranslations({
        locale,
        namespace: "OfferDetails",
    });

    const offerId = Number(id);

    if (!Number.isInteger(offerId) || offerId <= 0) {
        notFound();
    }

    let offer;

    try {
        offer = await getBundleById(offerId);
    } catch (error) {
        console.error("Failed to fetch bundle:", error);
        notFound();
    }

    console.log("Fetched offer:", offer);
    console.log("Offer active:", offer?.is_active);
    console.log("Offer live:", offer?.is_live);

    if (!offer || !offer.is_active || !offer.is_live) {
        notFound();
    }

    const isArabic = locale === "ar";

    const formatPrice = (price: number) =>
        new Intl.NumberFormat(isArabic ? "ar-EG" : "en-EG", {
            style: "currency",
            currency: "EGP",
            maximumFractionDigits: 0,
        }).format(price);

    const name = isArabic
        ? offer.name_ar || offer.name
        : offer.name;

    const description = isArabic
        ? offer.description_ar || offer.description
        : offer.description;

    return (
        <main
            className={styles.page}
            dir={isArabic ? "rtl" : "ltr"}
        >
            <div className={styles.container}>
                <Link href="/" className={styles.backLink}>
                    {t("backToOffers")}
                </Link>

                <div className={styles.content}>
                    <div className={styles.info}>
                        <span className={styles.eyebrow}>
                            {t("eyebrow")}
                        </span>

                        <h1>{name}</h1>

                        {description && (
                            <p className={styles.description}>
                                {description}
                            </p>
                        )}

                        <div className={styles.priceArea}>
                            <span className={styles.currentPrice}>
                                {formatPrice(offer.price)}
                            </span>

                            {offer.original_price > offer.price && (
                                <span className={styles.oldPrice}>
                                    {formatPrice(offer.original_price)}
                                </span>
                            )}
                        </div>

                        {offer.savings > 0 && (
                            <span className={styles.savings}>
                                {t("youSave")}{" "}
                                {formatPrice(offer.savings)}
                            </span>
                        )}
                    </div>

                    <section className={styles.itemsSection}>
                        <h2>{t("itemsTitle")}</h2>

                        <div className={styles.items}>
                            {offer.items.map((item) => {
                                const productName = isArabic
                                    ? item.product.name_ar ||
                                    item.product.name
                                    : item.product.name;

                                return (
                                    <Link
                                        key={item.product.id}
                                        href={`/menu/${item.product.id}`}
                                        className={styles.item}
                                    >
                                        <div>
                                            <h3>{productName}</h3>

                                            <span>
                                                {t("quantity")}:{" "}
                                                {item.quantity}
                                            </span>
                                        </div>

                                        <span className={styles.itemArrow}>
                                            {isArabic ? "←" : "→"}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                </div>
            </div>
        </main>
    );
}
