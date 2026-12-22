
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import type { Category, Product } from "@/types/home";
import { getMenuProducts, type MenuFilters } from "@/services/menu";
import useScrollReveal from "@/hooks/useScrollReveal";
import MenuProductCard from "../MenuProductCard/MenuProductCard";
import OrderBar from "./OrderBar";
import styles from "./MenuContent.module.scss";

type MenuContentProps = {
    categories: Category[];
    initialProducts: Product[];
    initialTotal: number;
    initialCategoryId: number | null;
    locale: string;
};

type SortOrder = "default" | "price-asc" | "price-desc";

const PAGE_SIZE = 12;

function getPageItems(current: number, total: number): (number | "dots")[] {
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages = new Set<number>([
        1,
        total,
        current - 1,
        current,
        current + 1,
    ]);

    const sorted = [...pages]
        .filter((page) => page >= 1 && page <= total)
        .sort((a, b) => a - b);

    const items: (number | "dots")[] = [];

    sorted.forEach((page, index) => {
        if (index > 0 && page - sorted[index - 1] > 1) {
            items.push("dots");
        }

        items.push(page);
    });

    return items;
}

export default function MenuContent({
    categories,
    initialProducts,
    initialTotal,
    initialCategoryId,
    locale,
}: MenuContentProps) {
    const t = useTranslations("MenuPage");
    const isArabic = locale === "ar";
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const categoryParam = searchParams.get("category");
    const requestedId = categoryParam ? Number(categoryParam) : null;
    const activeCategory =
        requestedId &&
        Number.isInteger(requestedId) &&
        requestedId > 0 &&
        categories.some((item) => item.id === requestedId)
            ? requestedId
            : null;

    const isInitialMatch = initialCategoryId === activeCategory;

    const [products, setProducts] = useState(
        isInitialMatch ? initialProducts : []
    );
    const [total, setTotal] = useState(
        isInitialMatch ? initialTotal : 0
    );
    const [loading, setLoading] = useState(!isInitialMatch);
    const [error, setError] = useState(false);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [sortOrder, setSortOrder] = useState<SortOrder>("default");

    const shouldScroll = useRef(false);
    const isFirstMount = useRef(true);

    const { sectionRef, isVisible } = useScrollReveal();
    const revealClass = isVisible ? styles.visible : "";

    const totalPages = Math.ceil(total / PAGE_SIZE);

    const sortedProducts = useMemo(() => {
        const result = [...products];

        if (sortOrder === "price-asc") {
            result.sort((a, b) => a.price - b.price);
        }

        if (sortOrder === "price-desc") {
            result.sort((a, b) => b.price - a.price);
        }

        return result;
    }, [products, sortOrder]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
        }, 350);
        return () => clearTimeout(timer);
    }, [search]);

    const prevCategoryRef = useRef(activeCategory);
    useEffect(() => {
        if (prevCategoryRef.current !== activeCategory) {
            prevCategoryRef.current = activeCategory;
            setCurrentPage(1);
        }
    }, [activeCategory]);

    useEffect(() => {
        if (typeof window !== "undefined" && window.location.hash === "#menu-content") {
            const timer = setTimeout(() => {
                const element = document.getElementById("menu-content");
                if (element) {
                    element.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            }, 100);
            return () => clearTimeout(timer);
        }
    }, []);

    useEffect(() => {
        if (
            isFirstMount.current &&
            initialCategoryId === activeCategory &&
            debouncedSearch === "" &&
            currentPage === 1
        ) {
            isFirstMount.current = false;
            return;
        }

        isFirstMount.current = false;

        let isActive = true;
        setLoading(true);
        setError(false);

        const filters: MenuFilters = {
            page: currentPage,
            size: PAGE_SIZE,
        };

        if (activeCategory !== null) {
            filters.category_id = activeCategory;
        }

        if (debouncedSearch.trim()) {
            filters.search = debouncedSearch.trim();
        }

        getMenuProducts(filters)
            .then((response) => {
                if (isActive) {
                    setProducts(response.items);
                    setTotal(response.total);

                    if (shouldScroll.current) {
                        shouldScroll.current = false;

                        document
                            .getElementById("menu-content")
                            ?.scrollIntoView({
                                behavior: "smooth",
                                block: "start",
                            });
                    }
                }
            })
            .catch((err) => {
                console.error("Failed to fetch menu products:", err);

                if (isActive) {
                    setError(true);
                }
            })
            .finally(() => {
                if (isActive) {
                    setLoading(false);
                }
            });

        return () => {
            isActive = false;
        };
    }, [activeCategory, debouncedSearch, currentPage, initialCategoryId]);

    const handleCategoryChange = (categoryId: number | null) => {
        if (categoryId === activeCategory) return;
        setCurrentPage(1);

        const newUrl =
            categoryId !== null
                ? `${pathname}?category=${categoryId}#menu-content`
                : `${pathname}#menu-content`;

        router.replace(newUrl, { scroll: false });
    };

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setCurrentPage(1);
    };

    const handlePageChange = (page: number) => {
        if (
            page < 1 ||
            page > totalPages ||
            page === currentPage
        ) {
            return;
        }

        shouldScroll.current = true;
        setCurrentPage(page);
    };

    const PrevIcon = isArabic ? ChevronRight : ChevronLeft;
    const NextIcon = isArabic ? ChevronLeft : ChevronRight;

    const loadingText = isArabic
        ? "جاري تحميل المنتجات..."
        : "Loading products...";

    return (
        <section
            ref={sectionRef}
            id="menu-content"
            className={styles.section}
        >
            <div className={styles.container}>
                <div
                    className={`${styles.heading} ${styles.reveal} ${revealClass}`}
                >
                    <span className={styles.eyebrow}>
                        {t("menuEyebrow")}
                    </span>

                    <h2>{t("menuTitle")}</h2>
                    <p>{t("menuDescription")}</p>
                </div>

                <div
                    className={`${styles.toolbar} ${styles.reveal} ${styles.revealDelay1} ${revealClass}`}
                >
                    <div className={styles.categories}>
                        <button
                            type="button"
                            className={
                                activeCategory === null ? styles.active : ""
                            }
                            aria-pressed={activeCategory === null}
                            onClick={() => handleCategoryChange(null)}
                        >
                            {t("allCategories")}
                        </button>

                        {categories.map((category) => (
                            <button
                                type="button"
                                key={category.id}
                                className={
                                    activeCategory === category.id
                                        ? styles.active
                                        : ""
                                }
                                aria-pressed={
                                    activeCategory === category.id
                                }
                                onClick={() =>
                                    handleCategoryChange(category.id)
                                }
                            >
                                {isArabic
                                    ? category.name_ar || category.name
                                    : category.name}
                            </button>
                        ))}
                    </div>

                    <div className={styles.searchBox}>
                        <Search
                            size={16}
                            className={styles.searchIcon}
                            aria-hidden
                        />

                        <input
                            type="search"
                            value={search}
                            onChange={(e) =>
                                handleSearchChange(e.target.value)
                            }
                            placeholder={t("searchPlaceholder")}
                            aria-label={t("searchPlaceholder")}
                        />

                        {search && (
                            <button
                                type="button"
                                className={styles.clearSearch}
                                onClick={() => handleSearchChange("")}
                                aria-label={
                                    isArabic ? "مسح البحث" : "Clear search"
                                }
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <select
                        value={sortOrder}
                        onChange={(e) =>
                            setSortOrder(e.target.value as SortOrder)
                        }
                        className={styles.sortSelect}
                        aria-label={
                            isArabic ? "ترتيب المنتجات" : "Sort products"
                        }
                    >
                        <option value="default">
                            {t("sortDefault")}
                        </option>

                        <option value="price-asc">
                            {t("sortPriceAsc")}
                        </option>

                        <option value="price-desc">
                            {t("sortPriceDesc")}
                        </option>
                    </select>
                </div>

                <p
                    className={styles.srOnly}
                    role="status"
                    aria-live="polite"
                >
                    {loading ? loadingText : ""}
                </p>

                {error && (
                    <div className={styles.errorBox} role="alert">
                        {isArabic
                            ? "حصل خطأ أثناء تحميل المنتجات، جرّب تاني."
                            : "Something went wrong while loading products. Please try again."}
                    </div>
                )}

                {products.length > 0 ? (
                    <>
                        <div
                            className={`${styles.productsGrid} ${loading ? styles.gridLoading : ""
                                }`}
                            aria-busy={loading}
                        >
                            {sortedProducts.map((product, index) => (
                                <div
                                    key={`${product.id}-${activeCategory}-${currentPage}-${search}`}
                                    className={styles.productReveal}
                                    style={{
                                        animationDelay: `${Math.min(index, 8) * 80
                                            }ms`,
                                    }}
                                >
                                    <MenuProductCard
                                        product={product}
                                        locale={locale}
                                    />
                                </div>
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <>
                                <nav
                                    className={`${styles.pagination} ${styles.reveal} ${revealClass}`}
                                    aria-label={
                                        isArabic
                                            ? "صفحات المنتجات"
                                            : "Product pages"
                                    }
                                >
                                    <button
                                        type="button"
                                        className={`${styles.pageButton} ${styles.paginationArrow}`}
                                        onClick={() =>
                                            handlePageChange(currentPage - 1)
                                        }
                                        disabled={
                                            currentPage === 1 || loading
                                        }
                                        aria-label={
                                            isArabic ? "السابق" : "Previous"
                                        }
                                    >
                                        <PrevIcon size={18} />
                                    </button>

                                    {getPageItems(
                                        currentPage,
                                        totalPages
                                    ).map((item, index) =>
                                        item === "dots" ? (
                                            <span
                                                key={`dots-${index}`}
                                                className={styles.dots}
                                                aria-hidden
                                            >
                                                …
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                key={item}
                                                className={`${styles.pageButton} ${currentPage === item
                                                        ? styles.activePage
                                                        : ""
                                                    }`}
                                                onClick={() =>
                                                    handlePageChange(item)
                                                }
                                                disabled={loading}
                                                aria-current={
                                                    currentPage === item
                                                        ? "page"
                                                        : undefined
                                                }
                                            >
                                                {item}
                                            </button>
                                        )
                                    )}

                                    <button
                                        type="button"
                                        className={`${styles.pageButton} ${styles.paginationArrow}`}
                                        onClick={() =>
                                            handlePageChange(currentPage + 1)
                                        }
                                        disabled={
                                            currentPage === totalPages ||
                                            loading
                                        }
                                        aria-label={
                                            isArabic ? "التالي" : "Next"
                                        }
                                    >
                                        <NextIcon size={18} />
                                    </button>
                                </nav>

                                <p className={styles.paginationInfo}>
                                    {isArabic
                                        ? `صفحة ${currentPage} من ${totalPages}`
                                        : `Page ${currentPage} of ${totalPages}`}
                                </p>
                            </>
                        )}
                    </>
                ) : (
                    !loading && (
                        <div
                            className={`${styles.emptyState} ${styles.reveal} ${revealClass}`}
                        >
                            <h3>{t("noProducts")}</h3>
                            <p>{t("tryAnotherSearch")}</p>
                        </div>
                    )
                )}
            </div>
            <OrderBar isArabic={isArabic} />
        </section>
    );
}
