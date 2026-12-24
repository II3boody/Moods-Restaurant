
export type Category = {
    id: number;
    name: string;
    name_ar: string | null;
    description: string | null;
    description_ar: string | null;
    image: string | null;
    sort_order: number;
    is_active: boolean;
    show_on_home: boolean;
    parent_id: number | null;
};

export type Product = {
    id: number;
    category_id: number;
    name: string;
    name_ar: string | null;
    description: string | null;
    description_ar: string | null;
    details: string | null;
    details_ar: string | null;
    price: number;
    image: string | null;
    is_popular: boolean;
    is_recommended: boolean;
    is_available: boolean;
};

export type BundleItem = {
    product: Product;
    quantity: number;
};

export type Bundle = {
    id: number;
    name: string;
    name_ar: string | null;
    description: string | null;
    description_ar: string | null;
    image: string | null;
    price: number;
    original_price: number;
    savings: number;
    is_active: boolean;
    is_live: boolean;
    start_date: string | null;
    end_date: string | null;
    items: BundleItem[];
};

export type Review = {
    id: number;
    user_id: number;
    user_name: string;
    product_id: number | null;
    rating: number;
    comment: string | null;
    is_approved: boolean;
    created_at: string;
};

export type AboutData = {
    story: string;
    story_ar: string | null;
    mission: string;
    mission_ar: string | null;
    address: string;
    phone: string;
    email: string;
    working_hours: string;
    facebook: string;
    instagram: string;
    map_embed_url: string;
};

export type HomeData = {
    hero_image: string;
    categories: Category[];
    popular_products: Product[];
    recommended_products: Product[];
    best_sellers: Product[];
    offers: Bundle[];
    festivals: unknown[];
    latest_reviews: Review[];
    about: AboutData;
};
