"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
    ArrowLeft,
    ArrowRight,
    Banknote,
    Check,
    Loader2,
    Home,
    MapPin,
    Phone,
    Plus,
    Star,
    ShoppingBag,
    StickyNote,
    Trash2,
    UserRound,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import useAuth from "@/context/Auth/useAuth";
import useCart from "@/context/Cart/useCart";
import type { CartItem } from "@/context/Cart/CartContext";
import useAuthed from "@/hooks/useAuthed";
import api from "@/lib/axios";
import { apiError } from "@/services/catalog";
import { formatMoney, formatNumber } from "@/lib/format";
import { getDeliveryFee } from "@/services/settings";
import QuantityStepper from "./QuantityStepper";
import CartThumb from "./CartThumb";
import LocationPicker, { type PickedLocation } from "./LocationPicker";
import {
    createSavedAddress,
    deleteSavedAddress,
    getPastPlaces,
    getSavedAddresses,
    updateSavedAddress,
    type PastPlace,
    type SavedAddress,
} from "@/services/addresses";

const MAX_QUANTITY = 50;
const DRAFT_KEY = "moods-checkout-draft";
const FORM_ID = "cart-checkout-form";

const inputClass =
    "w-full rounded-2xl border border-line bg-cream/70 px-4 py-3 text-[0.95rem] text-ink placeholder:text-muted/80 transition focus:border-flame-deep focus:bg-white focus:outline-none focus:ring-4 focus:ring-flame/25 disabled:opacity-60";

/**
 * Cart + checkout in one calm page, in the MOODS brand:
 * cream canvas, white cards, an ink summary card and flame actions.
 * Quantities use the shared stepper, delivery details are remembered
 * for the session, and mobile gets a sticky total + confirm bar.
 */
export default function CartCheckout() {
    const ar = useLocale() === "ar";
    const t = useTranslations("Cart");
    const { user, isAuthenticated, isLoading } = useAuth();
    const {
        cartData,
        updateQuantity,
        removeFromCart,
        clearCart,
        flushCart,
        refreshCart,
    } = useCart();
    const authed = useAuthed();

    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState<string | null>(null);
    const [notes, setNotes] = useState("");
    const [draftLoaded, setDraftLoaded] = useState(false);
    const [sending, setSending] = useState(false);
    const [orderId, setOrderId] = useState<number | null>(null);
    const [error, setError] = useState("");
    const [cartError, setCartError] = useState("");
    const [confirmClear, setConfirmClear] = useState(false);
    const [clearing, setClearing] = useState(false);
    const [cartTimedOut, setCartTimedOut] = useState(false);

    /* Saved delivery places: suggested on every visit so returning
       customers never type their address twice. */
    const [savedPlaces, setSavedPlaces] = useState<SavedAddress[]>([]);
    const [pastPlaces, setPastPlaces] = useState<PastPlace[]>([]);
    const [selectedPlaceId, setSelectedPlaceId] = useState<number | null>(null);
    const [placeLabel, setPlaceLabel] = useState("");
    const [coords, setCoords] = useState<PickedLocation | null>(null);
    const [saveForNext, setSaveForNext] = useState(true);
    const [makeDefault, setMakeDefault] = useState(false);
    const [savingPlace, setSavingPlace] = useState(false);
    const [placeMessage, setPlaceMessage] = useState("");
    const [placeError, setPlaceError] = useState("");
    const [saveWarning, setSaveWarning] = useState(false);
    const [deliveryFee, setDeliveryFee] = useState(0);
    const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const phoneValue = phone ?? user?.phone ?? "";
    const BackArrow = ar ? ArrowRight : ArrowLeft;
    const ForwardArrow = ar ? ArrowLeft : ArrowRight;

    /* Restore a half-written delivery form if the user wandered off. */
    useEffect(() => {
        try {
            const raw = sessionStorage.getItem(DRAFT_KEY);
            if (raw) {
                const draft = JSON.parse(raw) as {
                    address?: string;
                    phone?: string;
                    notes?: string;
                    placeLabel?: string;
                    coords?: PickedLocation | null;
                    selectedPlaceId?: number | null;
                };
                if (draft.address) setAddress(draft.address);
                if (draft.phone) setPhone(draft.phone);
                if (draft.notes) setNotes(draft.notes);
                if (draft.placeLabel) setPlaceLabel(draft.placeLabel);
                if (draft.coords) setCoords(draft.coords);
                if (draft.selectedPlaceId) setSelectedPlaceId(draft.selectedPlaceId);
            }
        } catch {
            // A broken draft should never block checkout.
        }
        setDraftLoaded(true);
    }, []);

    useEffect(() => {
        if (!draftLoaded || orderId) return;
        try {
            sessionStorage.setItem(
                DRAFT_KEY,
                JSON.stringify({
                    address,
                    phone: phoneValue,
                    notes,
                    placeLabel,
                    coords,
                    selectedPlaceId,
                })
            );
        } catch {
            // Private mode etc. — the form still works without the draft.
        }
    }, [draftLoaded, orderId, address, phoneValue, notes, placeLabel, coords, selectedPlaceId]);

    /* The cart arrives async; show a skeleton, but never forever. */
    useEffect(() => {
        if (!isAuthenticated || cartData) return;
        const timer = setTimeout(() => setCartTimedOut(true), 5000);
        return () => clearTimeout(timer);
    }, [isAuthenticated, cartData]);

    useEffect(() => {
        if (orderId) window.scrollTo({ top: 0, behavior: "smooth" });
    }, [orderId]);

    // Delivery fee set by the admin in the dashboard.
    useEffect(() => {
        getDeliveryFee()
            .then(setDeliveryFee)
            .catch(() => setDeliveryFee(0));
    }, []);

    useEffect(() => {
        return () => {
            if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
        };
    }, []);

    const runCartAction = (action: () => Promise<void>) => {
        setCartError("");
        action().catch(() => setCartError(t("updateFailed")));
    };

    const changeQuantity = (item: CartItem, next: number) => {
        if (sending) return;
        if (next < 1) {
            runCartAction(() => removeFromCart(item.id));
        } else if (next <= MAX_QUANTITY) {
            runCartAction(() => updateQuantity(item.id, next));
        }
    };

    const handleClear = () => {
        if (clearing) return;
        if (!confirmClear) {
            setConfirmClear(true);
            if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
            clearTimerRef.current = setTimeout(() => setConfirmClear(false), 3500);
            return;
        }
        setConfirmClear(false);
        setClearing(true);
        setCartError("");
        clearCart()
            .catch(() => setCartError(t("updateFailed")))
            .finally(() => setClearing(false));
    };


    /* ---- Saved places ---- */

    const selectedPlace =
        savedPlaces.find((place) => place.id === selectedPlaceId) ?? null;

    const placeIsDirty = Boolean(
        selectedPlace &&
            (address.trim() !== selectedPlace.address ||
                phoneValue.trim() !== selectedPlace.phone ||
                (notes.trim() || null) !== (selectedPlace.notes ?? null) ||
                (placeLabel.trim() || null) !== (selectedPlace.label ?? null) ||
                (coords?.lat ?? null) !== (selectedPlace.latitude ?? null) ||
                (coords?.lng ?? null) !== (selectedPlace.longitude ?? null))
    );

    const fillFromPlace = (place: {
        address: string;
        phone: string;
        notes: string | null;
        latitude: number | null;
        longitude: number | null;
    }) => {
        setAddress(place.address);
        setPhone(place.phone);
        setNotes(place.notes ?? "");
        setCoords(
            place.latitude != null && place.longitude != null
                ? { lat: place.latitude, lng: place.longitude }
                : null
        );
        setPlaceMessage("");
        setPlaceError("");
    };

    const selectSavedPlace = (place: SavedAddress) => {
        fillFromPlace(place);
        setSelectedPlaceId(place.id);
        setPlaceLabel(place.label ?? "");
        setMakeDefault(false);
        setSaveForNext(true);
    };

    const selectPastPlace = (place: PastPlace) => {
        fillFromPlace(place);
        setSelectedPlaceId(null);
        setPlaceLabel("");
        setSaveForNext(true);
    };

    const startNewPlace = () => {
        setSelectedPlaceId(null);
        setPlaceLabel("");
        setAddress("");
        setNotes("");
        setCoords(null);
        setPhone(user?.phone ?? "");
        setMakeDefault(false);
        setSaveForNext(true);
        setPlaceMessage("");
        setPlaceError("");
    };

    /* Load saved places (or, for returning customers who never saved
       one, the addresses from their past orders) and pre-fill the
       default place when the form is still empty. */
    useEffect(() => {
        if (!isAuthenticated) return;
        let cancelled = false;
        (async () => {
            try {
                const places = await authed((token) => getSavedAddresses(token));
                if (cancelled) return;
                setSavedPlaces(places);

                let draftAddress = "";
                try {
                    draftAddress =
                        JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "{}")
                            .address ?? "";
                } catch {
                    draftAddress = "";
                }
                if (places.length && !draftAddress) {
                    const preferred =
                        places.find((place) => place.is_default) ?? places[0];
                    selectSavedPlace(preferred);
                } else if (!places.length) {
                    const past = await authed((token) => getPastPlaces(token));
                    if (!cancelled) setPastPlaces(past);
                }
            } catch {
                // Suggestions are a bonus; manual entry always works.
            }
        })();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthenticated]);

    const placeInput = () => ({
        label: placeLabel.trim() || null,
        address: address.trim(),
        phone: phoneValue.trim(),
        notes: notes.trim() || null,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        is_default: makeDefault || Boolean(selectedPlace?.is_default),
    });

    /** Save (or update) the current place. Returns false on failure. */
    const persistPlace = async (): Promise<boolean> => {
        if (address.trim().length < 5 || phoneValue.trim().length < 7) {
            setPlaceError(t("savePlaceInvalid"));
            return false;
        }
        setSavingPlace(true);
        setPlaceError("");
        try {
            const saved = selectedPlaceId
                ? await authed((token) =>
                      updateSavedAddress(token, selectedPlaceId, placeInput())
                  )
                : await authed((token) => createSavedAddress(token, placeInput()));
            setSavedPlaces((current) => {
                const others = current
                    .filter((place) => place.id !== saved.id)
                    .map((place) =>
                        saved.is_default ? { ...place, is_default: false } : place
                    );
                return [saved, ...others].sort(
                    (a, b) => Number(b.is_default) - Number(a.is_default)
                );
            });
            setSelectedPlaceId(saved.id);
            setPastPlaces([]);
            setPlaceMessage(t("placeSaved"));
            return true;
        } catch {
            setPlaceError(t("savePlaceFailed"));
            return false;
        } finally {
            setSavingPlace(false);
        }
    };

    const removeSavedPlace = async (place: SavedAddress) => {
        try {
            await authed((token) => deleteSavedAddress(token, place.id));
            setSavedPlaces((current) => current.filter((p) => p.id !== place.id));
            if (selectedPlaceId === place.id) setSelectedPlaceId(null);
        } catch {
            setPlaceError(t("savePlaceFailed"));
        }
    };

    const markDefault = async (place: SavedAddress) => {
        try {
            const saved = await authed((token) =>
                updateSavedAddress(token, place.id, { is_default: true })
            );
            setSavedPlaces((current) =>
                current
                    .map((p) =>
                        p.id === saved.id ? saved : { ...p, is_default: false }
                    )
                    .sort((a, b) => Number(b.is_default) - Number(a.is_default))
            );
        } catch {
            setPlaceError(t("savePlaceFailed"));
        }
    };

    const handlePickLocation = (
        location: PickedLocation,
        suggestedAddress: string | null
    ) => {
        setCoords(location);
        if (suggestedAddress) setAddress(suggestedAddress);
    };

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        if (sending) return;
        // A map-picked address can be as short as just the city name, and
        // the browser does not enforce minLength on values set from code,
        // so check here and explain instead of showing a raw API error.
        if (address.trim().length < 5) {
            setError(t("addressTooShort"));
            document.getElementById("checkout-address")?.focus();
            return;
        }
        if (phoneValue.trim().length < 7) {
            setError(t("phoneTooShort"));
            document.getElementById("checkout-phone")?.focus();
            return;
        }
        setSending(true);
        setError("");
        try {
            await flushCart();
            const order = await authed(async (token) => {
                const { data } = await api.post<{ id: number }>(
                    "/orders",
                    {
                        delivery_address: address.trim(),
                        delivery_latitude: coords?.lat ?? null,
                        delivery_longitude: coords?.lng ?? null,
                        phone: phoneValue.trim(),
                        payment_method: "cash",
                        notes: notes.trim() || null,
                    },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                return data;
            });
            if (order) {
                /* Remember this place for next time, if asked. A failed
                   save never blocks a confirmed order — we just say so. */
                if (saveForNext && (!selectedPlaceId || placeIsDirty || makeDefault)) {
                    const saved = await persistPlace();
                    if (!saved) setSaveWarning(true);
                }
                setOrderId(order.id);
                try {
                    sessionStorage.removeItem(DRAFT_KEY);
                } catch {
                    // Nothing to clean up.
                }
            }
            await refreshCart();
        } catch (err) {
            setError(apiError(err));
        } finally {
            setSending(false);
        }
    };

    const shell = (children: ReactNode, step: 1 | 2 | 3 = 1) => (
        <main
            className="min-h-full px-4 py-10 sm:px-6 sm:py-14"
            style={{
                backgroundImage:
                    "radial-gradient(circle at 8% 0%, rgb(var(--flame) / 0.16), transparent 32%), radial-gradient(circle at 96% 100%, rgb(var(--flame-deep) / 0.1), transparent 34%)",
            }}
        >
            <div className="mx-auto w-full max-w-6xl">
                <header className="mb-8 text-center sm:mb-10">
                    <span className="inline-flex items-center gap-2 rounded-full bg-flame-soft px-4 py-1.5 text-xs font-extrabold tracking-wide text-flame-deep">
                        <ShoppingBag size={14} />
                        {t("eyebrow")}
                    </span>
                    <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
                        {t("title")}
                    </h1>
                    <p className="mx-auto mt-3 max-w-xl leading-8 text-muted">
                        {t("subtitle")}
                    </p>

                    <ol className="mx-auto mt-7 flex max-w-md items-center justify-center gap-0" aria-label={t("title")}>
                        {[t("stepCart"), t("stepDelivery"), t("stepConfirm")].map(
                            (label, index) => {
                                const stepNumber = index + 1;
                                const done = stepNumber < step;
                                const active = stepNumber === step;
                                return (
                                    <li key={label} className="flex items-center">
                                        {index > 0 && (
                                            <span
                                                aria-hidden="true"
                                                className={`mx-2 h-0.5 w-8 rounded-full sm:w-14 ${
                                                    done || active ? "bg-flame" : "bg-line"
                                                }`}
                                            />
                                        )}
                                        <span className="flex items-center gap-2">
                                            <span
                                                className={`grid h-8 w-8 place-items-center rounded-full text-xs font-extrabold ${
                                                    done
                                                        ? "bg-ok text-white"
                                                        : active
                                                          ? "bg-ink text-flame"
                                                          : "border border-line bg-white text-muted"
                                                }`}
                                            >
                                                {done ? (
                                                    <Check size={15} />
                                                ) : (
                                                    formatNumber(stepNumber, ar)
                                                )}
                                            </span>
                                            <span
                                                className={`text-sm font-bold ${
                                                    active ? "text-ink" : "text-muted"
                                                }`}
                                            >
                                                {label}
                                            </span>
                                        </span>
                                    </li>
                                );
                            }
                        )}
                    </ol>
                </header>

                {children}
            </div>
        </main>
    );

    const stateCard = (
        icon: ReactNode,
        title: string,
        text: string,
        actions: ReactNode
    ) =>
        shell(
            <section className="mx-auto max-w-lg rounded-[28px] border border-line bg-white p-8 text-center shadow-card sm:p-10">
                <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-flame-soft text-flame-deep">
                    {icon}
                </span>
                <h2 className="mt-6 text-2xl font-extrabold text-ink">{title}</h2>
                <p className="mx-auto mt-3 max-w-sm leading-8 text-muted">{text}</p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">{actions}</div>
            </section>
        );

    const primaryLinkClass =
        "inline-flex min-h-[50px] items-center gap-2 rounded-full bg-flame px-7 font-extrabold text-ink transition hover:bg-flame-deep hover:text-white active:scale-[0.98]";
    const ghostLinkClass =
        "inline-flex min-h-[50px] items-center gap-2 rounded-full border border-line bg-white px-7 font-bold text-ink-2 transition hover:bg-cream-2";

    if (isLoading || (isAuthenticated && !cartData && !cartTimedOut && !orderId)) {
        return shell(
            <div aria-busy="true" aria-label={t("loading")} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
                <div className="space-y-4">
                    {[0, 1, 2].map((row) => (
                        <div
                            key={row}
                            className="flex animate-pulse items-center gap-4 rounded-[24px] border border-line bg-white p-5"
                        >
                            <span className="h-16 w-16 shrink-0 rounded-2xl bg-cream-2" />
                            <span className="flex-1 space-y-3">
                                <span className="block h-4 w-2/5 rounded-full bg-cream-2" />
                                <span className="block h-3 w-1/4 rounded-full bg-cream-2" />
                            </span>
                            <span className="h-10 w-28 rounded-full bg-cream-2" />
                        </div>
                    ))}
                </div>
                <div className="h-72 animate-pulse rounded-[24px] bg-ink/90" />
                <p role="status" className="sr-only">
                    {t("loading")}
                </p>
            </div>
        );
    }

    if (orderId) {
        return shell(
            <section className="mx-auto max-w-lg rounded-[28px] border border-line bg-white p-8 text-center shadow-card sm:p-10">
                <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-ok/10 text-ok">
                    <Check size={38} />
                </span>
                <h2 className="mt-6 text-3xl font-extrabold text-ink">
                    {t("successTitle")}
                </h2>
                <p className="mx-auto mt-3 max-w-sm leading-8 text-muted" role="status">
                    {t("successText", { id: formatNumber(orderId, ar) })}
                </p>
                <p className="mx-auto mt-3 max-w-sm text-sm font-semibold leading-7 text-muted">
                    {t("successEmail")}
                </p>
                {saveWarning && (
                    <p className="mx-auto mt-4 max-w-sm rounded-2xl bg-flame-soft/70 px-4 py-3 text-sm font-semibold leading-7 text-ink-2">
                        {t("saveWarning")}
                    </p>
                )}
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <Link href="/menu" className={primaryLinkClass}>
                        {t("successAction")}
                        <ForwardArrow size={18} />
                    </Link>
                    <Link href="/" className={ghostLinkClass}>
                        {ar ? "الرئيسية" : "Home"}
                    </Link>
                </div>
            </section>,
            3
        );
    }

    if (!isAuthenticated) {
        return stateCard(
            <UserRound size={36} />,
            t("loginTitle"),
            t("loginText"),
            <>
                <Link href="/login" className={primaryLinkClass}>
                    {t("loginAction")}
                    <ForwardArrow size={18} />
                </Link>
                <Link href="/menu" className={ghostLinkClass}>
                    {t("emptyAction")}
                </Link>
            </>
        );
    }

    if (!cartData?.items.length) {
        return stateCard(
            <ShoppingBag size={36} />,
            t("emptyTitle"),
            t("emptyText"),
            <Link href="/menu" className={primaryLinkClass}>
                {t("emptyAction")}
                <ForwardArrow size={18} />
            </Link>
        );
    }

    const submitButton = (className: string) => (
        <button
            type="submit"
            form={FORM_ID}
            disabled={sending}
            className={`inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-flame px-7 text-base font-extrabold text-ink transition hover:bg-flame-deep hover:text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
        >
            {sending ? (
                <>
                    <Loader2 size={20} className="animate-spin" />
                    {t("placingOrder")}
                </>
            ) : (
                <>
                    {t("placeOrder")}
                    <span aria-hidden="true" className="opacity-60">
                        •
                    </span>
                    <span className="tabular-nums">{formatMoney(cartData.total + deliveryFee, ar)}</span>
                </>
            )}
        </button>
    );

    return shell(
        <>
            <form
                id={FORM_ID}
                onSubmit={submit}
                className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]"
            >
                {/* ---- Items ---- */}
                <section className="rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-7">
                    <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-xl font-extrabold text-ink">{t("yourOrder")}</h2>
                        <span className="rounded-full bg-flame-soft px-3 py-1 text-xs font-extrabold text-flame-deep">
                            {t("itemsCount", {
                                count: formatNumber(cartData.items_count, ar),
                            })}
                        </span>
                        <button
                            type="button"
                            onClick={handleClear}
                            disabled={sending || clearing}
                            aria-busy={clearing}
                            className={`ms-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-sm font-bold transition disabled:opacity-50 ${
                                confirmClear
                                    ? "bg-bad text-white"
                                    : "text-muted hover:bg-bad/10 hover:text-bad"
                            }`}
                        >
                            {clearing ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <Trash2 size={16} />
                            )}
                            {clearing
                                ? t("clearing")
                                : confirmClear
                                  ? t("clearConfirm")
                                  : t("clearCart")}
                        </button>
                    </div>

                    {cartError && (
                        <p
                            role="alert"
                            className="mt-4 rounded-2xl bg-bad/10 px-4 py-3 text-sm font-semibold text-bad"
                        >
                            {cartError}
                        </p>
                    )}

                    <ul className="mt-2 divide-y divide-line">
                        {cartData.items.map((item) => {
                            const source = item.product ?? item.bundle;
                            const name =
                                (ar && source?.name_ar) || source?.name || "";
                            return (
                                <li key={item.id} className="flex items-center gap-4 py-5">
                                    <CartThumb
                                        image={source?.image}
                                        name={name}
                                        className="h-16 w-16 rounded-2xl sm:h-20 sm:w-20"
                                    />

                                    <div className="min-w-0 flex-1">
                                        {item.product ? (
                                            <Link
                                                href={`/menu/${item.product.id}`}
                                                className="line-clamp-2 font-extrabold leading-7 text-ink transition hover:text-flame-deep"
                                            >
                                                {name}
                                            </Link>
                                        ) : (
                                            <p className="line-clamp-2 font-extrabold leading-7 text-ink">
                                                {name}
                                                <span className="ms-2 rounded-full bg-flame px-2 py-0.5 align-middle text-[0.65rem] font-extrabold text-ink">
                                                    {t("offerBadge")}
                                                </span>
                                            </p>
                                        )}
                                        <p className="mt-1 text-sm text-muted">
                                            {formatMoney(source?.price ?? 0, ar)}{" "}
                                            {t("perPiece")}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                runCartAction(() =>
                                                    removeFromCart(item.id)
                                                )
                                            }
                                            disabled={sending}
                                            aria-label={t("removeItem", { name })}
                                            className="mt-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-2 text-sm font-bold text-muted transition hover:bg-bad/10 hover:text-bad disabled:opacity-50"
                                        >
                                            <Trash2 size={15} />
                                            {t("remove")}
                                        </button>
                                    </div>

                                    <div className="flex shrink-0 flex-col items-end gap-3">
                                        <span className="text-base font-extrabold tabular-nums text-flame-deep sm:text-lg">
                                            {formatMoney(item.line_total, ar)}
                                        </span>
                                        <QuantityStepper
                                            value={item.quantity}
                                            onDecrease={() =>
                                                changeQuantity(item, item.quantity - 1)
                                            }
                                            onIncrease={() =>
                                                changeQuantity(item, item.quantity + 1)
                                            }
                                            decreaseLabel={t("decrease")}
                                            increaseLabel={t("increase")}
                                            removeLabel={t("removeItem", { name })}
                                            isArabic={ar}
                                            variant="flame"
                                            size="md"
                                            disabled={sending}
                                            increaseDisabled={
                                                item.quantity >= MAX_QUANTITY
                                            }
                                        />
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    <Link
                        href="/menu"
                        className="mt-2 inline-flex min-h-[44px] items-center gap-2 rounded-full px-3 font-bold text-flame-deep transition hover:bg-flame-soft/60"
                    >
                        <BackArrow size={18} />
                        {t("continueShopping")}
                    </Link>
                </section>

                {/* ---- Summary (sticky on desktop) ---- */}
                <aside className="rounded-[28px] bg-ink p-6 text-white shadow-pop sm:p-7 lg:sticky lg:top-24 lg:row-span-2">
                    <h2 className="text-lg font-extrabold">{t("total")}</h2>

                    <dl className="mt-5 space-y-3 text-[0.95rem]">
                        <div className="flex items-center justify-between gap-4">
                            <dt className="text-white/65">{t("subtotal")}</dt>
                            <dd className="font-bold tabular-nums">
                                {formatMoney(cartData.subtotal, ar)}
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                            <dt className="text-white/65">{t("deliveryFee")}</dt>
                            <dd className="font-bold tabular-nums">
                                {deliveryFee > 0
                                    ? formatMoney(deliveryFee, ar)
                                    : t("freeDelivery")}
                            </dd>
                        </div>
                        {cartData.discount > 0 && (
                            <div className="flex items-center justify-between gap-4">
                                <dt className="text-white/65">{t("discount")}</dt>
                                <dd className="font-bold tabular-nums text-emerald-300">
                                    −{formatMoney(cartData.discount, ar)}
                                </dd>
                            </div>
                        )}
                        <div className="flex items-end justify-between gap-4 border-t border-dashed border-white/20 pt-4">
                            <dt className="font-bold">{t("total")}</dt>
                            <dd className="text-3xl font-extrabold tabular-nums text-flame">
                                {formatMoney(cartData.total + deliveryFee, ar)}
                            </dd>
                        </div>
                    </dl>

                    <div className="mt-6 flex gap-3 rounded-2xl bg-white/10 p-4">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-flame text-ink">
                            <Banknote size={19} />
                        </span>
                        <p className="text-sm leading-7">
                            <strong className="block">{t("cashOnDelivery")}</strong>
                            <span className="text-white/65">{t("cashHint")}</span>
                        </p>
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="mt-4 rounded-2xl bg-bad/20 px-4 py-3 text-sm font-semibold leading-7 text-red-200"
                        >
                            {error}
                        </p>
                    )}

                    <div className="mt-6 hidden lg:block">{submitButton("w-full")}</div>
                </aside>

                {/* ---- Delivery details ---- */}
                <section className="rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-7">
                    <h2 className="flex items-center gap-2.5 text-xl font-extrabold text-ink">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-flame-soft text-flame-deep">
                            <MapPin size={19} />
                        </span>
                        {t("deliveryTitle")}
                    </h2>

                    <div className="mt-6 space-y-5">
                        {/* Saved places: one tap fills the whole form */}
                        {savedPlaces.length > 0 && (
                            <div>
                                <p className="flex items-center gap-2 text-sm font-extrabold text-ink-2">
                                    <Home size={16} className="text-flame-deep" />
                                    {t("savedPlaces")}
                                </p>
                                <p className="mt-1.5 text-xs leading-6 text-muted">
                                    {t("savedPlacesHint")}
                                </p>
                                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                                    {savedPlaces.map((place) => {
                                        const selected = place.id === selectedPlaceId;
                                        return (
                                            <div
                                                key={place.id}
                                                className={`flex items-stretch gap-1 rounded-2xl border p-3 transition ${
                                                    selected
                                                        ? "border-flame bg-flame-soft/50 ring-2 ring-flame/40"
                                                        : "border-line bg-cream/60 hover:border-flame/70"
                                                }`}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => selectSavedPlace(place)}
                                                    disabled={sending}
                                                    aria-pressed={selected}
                                                    className="min-w-0 flex-1 text-start disabled:opacity-60"
                                                >
                                                    <span className="flex flex-wrap items-center gap-2 font-extrabold text-ink">
                                                        {place.label || t("savedPlaces")}
                                                        {place.is_default && (
                                                            <span className="rounded-full bg-ink px-2 py-0.5 text-[0.65rem] font-extrabold text-flame">
                                                                {t("defaultPlace")}
                                                            </span>
                                                        )}
                                                        {selected && (
                                                            <Check size={16} className="text-flame-deep" />
                                                        )}
                                                    </span>
                                                    <span className="mt-1 line-clamp-2 block text-sm leading-6 text-muted">
                                                        {place.address}
                                                    </span>
                                                    <span dir="ltr" className="mt-0.5 block text-start text-xs font-semibold tabular-nums text-muted">
                                                        {place.phone}
                                                    </span>
                                                </button>
                                                <span className="flex shrink-0 flex-col gap-1">
                                                    {!place.is_default && (
                                                        <button
                                                            type="button"
                                                            onClick={() => markDefault(place)}
                                                            disabled={sending}
                                                            title={t("makeDefault")}
                                                            aria-label={`${t("makeDefault")}: ${place.label ?? place.address}`}
                                                            className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-white hover:text-flame-deep disabled:opacity-50"
                                                        >
                                                            <Star size={16} />
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => removeSavedPlace(place)}
                                                        disabled={sending}
                                                        title={t("remove")}
                                                        aria-label={t("deletePlace", {
                                                            label: place.label ?? place.address,
                                                        })}
                                                        className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-white hover:text-bad disabled:opacity-50"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </span>
                                            </div>
                                        );
                                    })}

                                    <button
                                        type="button"
                                        onClick={startNewPlace}
                                        disabled={sending}
                                        aria-pressed={!selectedPlaceId}
                                        className={`flex min-h-[76px] items-center justify-center gap-2 rounded-2xl border border-dashed p-3 font-extrabold transition disabled:opacity-60 ${
                                            !selectedPlaceId
                                                ? "border-flame bg-flame-soft/50 text-flame-deep ring-2 ring-flame/40"
                                                : "border-line text-ink-2 hover:border-flame hover:text-flame-deep"
                                        }`}
                                    >
                                        <Plus size={18} />
                                        {t("newPlace")}
                                    </button>
                                </div>
                                {selectedPlace && placeIsDirty && (
                                    <p className="mt-2.5 text-xs font-semibold leading-6 text-flame-deep">
                                        {t("placeModified")}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Returning customer, nothing saved yet: suggest past orders */}
                        {savedPlaces.length === 0 && pastPlaces.length > 0 && (
                            <div>
                                <p className="flex items-center gap-2 text-sm font-extrabold text-ink-2">
                                    <Home size={16} className="text-flame-deep" />
                                    {t("fromPastOrders")}
                                </p>
                                <p className="mt-1.5 text-xs leading-6 text-muted">
                                    {t("pastOrdersHint")}
                                </p>
                                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                                    {pastPlaces.map((place) => (
                                        <button
                                            key={`${place.address}|${place.phone}`}
                                            type="button"
                                            onClick={() => selectPastPlace(place)}
                                            disabled={sending}
                                            className={`rounded-2xl border p-3 text-start transition disabled:opacity-60 ${
                                                address === place.address && !selectedPlaceId
                                                    ? "border-flame bg-flame-soft/50 ring-2 ring-flame/40"
                                                    : "border-line bg-cream/60 hover:border-flame/70"
                                            }`}
                                        >
                                            <span className="line-clamp-2 block text-sm font-bold leading-6 text-ink">
                                                {place.address}
                                            </span>
                                            <span dir="ltr" className="mt-0.5 block text-start text-xs font-semibold tabular-nums text-muted">
                                                {place.phone}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Pick the spot on a map / use current location */}
                        <LocationPicker
                            isArabic={ar}
                            value={coords}
                            onPick={handlePickLocation}
                            onClear={() => setCoords(null)}
                            disabled={sending}
                        />
                        <div>
                            <label
                                htmlFor="checkout-address"
                                className="mb-2 flex items-center gap-2 text-sm font-extrabold text-ink-2"
                            >
                                <MapPin size={16} className="text-flame-deep" />
                                {t("address")}
                            </label>
                            <textarea
                                id="checkout-address"
                                className={`${inputClass} min-h-[76px] resize-y leading-7`}
                                required
                                minLength={5}
                                maxLength={300}
                                autoComplete="street-address"
                                placeholder={t("addressPlaceholder")}
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                disabled={sending}
                            />
                            <p className="mt-2 text-xs leading-6 text-muted">
                                {t("addressHint")}
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="checkout-phone"
                                className="mb-2 flex items-center gap-2 text-sm font-extrabold text-ink-2"
                            >
                                <Phone size={16} className="text-flame-deep" />
                                {t("phone")}
                            </label>
                            <input
                                id="checkout-phone"
                                className={`${inputClass} min-h-[52px]`}
                                required
                                minLength={7}
                                maxLength={30}
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                dir="ltr"
                                style={{ textAlign: ar ? "right" : "left" }}
                                placeholder={t("phonePlaceholder")}
                                value={phoneValue}
                                onChange={(e) => setPhone(e.target.value)}
                                disabled={sending}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="checkout-notes"
                                className="mb-2 flex items-center gap-2 text-sm font-extrabold text-ink-2"
                            >
                                <StickyNote size={16} className="text-flame-deep" />
                                {t("notes")}
                                <span className="font-semibold text-muted">
                                    ({t("notesOptional")})
                                </span>
                            </label>
                            <textarea
                                id="checkout-notes"
                                className={`${inputClass} min-h-[64px] resize-y leading-7`}
                                maxLength={500}
                                placeholder={t("notesPlaceholder")}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                disabled={sending}
                            />
                        </div>

                        {/* Remember this place for next time */}
                        <div className="rounded-2xl border border-line bg-cream/60 p-4">
                            <div className="flex flex-wrap items-end gap-3">
                                <div className="min-w-[180px] flex-1">
                                    <label
                                        htmlFor="checkout-place-label"
                                        className="mb-2 flex items-center gap-2 text-sm font-extrabold text-ink-2"
                                    >
                                        <Home size={16} className="text-flame-deep" />
                                        {t("placeLabel")}
                                        <span className="font-semibold text-muted">
                                            ({t("notesOptional")})
                                        </span>
                                    </label>
                                    <input
                                        id="checkout-place-label"
                                        className={`${inputClass} min-h-[50px] bg-white`}
                                        maxLength={60}
                                        placeholder={t("placeLabelPlaceholder")}
                                        value={placeLabel}
                                        onChange={(e) => setPlaceLabel(e.target.value)}
                                        disabled={sending}
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => void persistPlace()}
                                    disabled={sending || savingPlace}
                                    className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-ink px-6 font-extrabold text-white transition hover:bg-ink-3 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {savingPlace ? (
                                        <Loader2 size={18} className="animate-spin" />
                                    ) : (
                                        <Home size={18} className="text-flame" />
                                    )}
                                    {selectedPlaceId ? t("updatePlace") : t("savePlace")}
                                </button>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2.5">
                                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-bold text-ink-2">
                                    <input
                                        type="checkbox"
                                        checked={saveForNext}
                                        onChange={(e) => setSaveForNext(e.target.checked)}
                                        disabled={sending}
                                        className="h-5 w-5 shrink-0 cursor-pointer accent-[#d97706]"
                                    />
                                    {t("saveForNext")}
                                </label>
                                {saveForNext && !selectedPlace?.is_default && (
                                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-bold text-ink-2">
                                        <input
                                            type="checkbox"
                                            checked={makeDefault}
                                            onChange={(e) => setMakeDefault(e.target.checked)}
                                            disabled={sending}
                                            className="h-5 w-5 shrink-0 cursor-pointer accent-[#d97706]"
                                        />
                                        {t("makeDefault")}
                                    </label>
                                )}
                            </div>

                            {placeMessage && (
                                <p role="status" className="mt-3 flex items-center gap-2 text-sm font-bold text-ok">
                                    <Check size={16} />
                                    {placeMessage}
                                </p>
                            )}
                            {placeError && (
                                <p role="alert" className="mt-3 text-sm font-bold text-bad">
                                    {placeError}
                                </p>
                            )}
                        </div>
                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="mt-5 rounded-2xl bg-bad/10 px-4 py-3 text-sm font-semibold leading-7 text-bad lg:hidden"
                        >
                            {error}
                        </p>
                    )}

                    <div className="mt-7 lg:hidden">{submitButton("w-full")}</div>
                </section>
            </form>

            {/* Sticky confirm bar on mobile, so the total is always in reach */}
            <div
                className="fixed inset-x-3 z-40 rounded-[24px] bg-ink p-3 text-white shadow-pop lg:hidden"
                style={{ bottom: "max(0.85rem, env(safe-area-inset-bottom))" }}
            >
                <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1 ps-2">
                        <p className="text-xs font-semibold text-white/60">{t("total")}</p>
                        <p className="truncate text-lg font-extrabold tabular-nums text-flame">
                            {formatMoney(cartData.total + deliveryFee, ar)}
                        </p>
                    </div>
                    {submitButton("shrink-0 px-6")}
                </div>
            </div>
            <div className="h-24 lg:hidden" aria-hidden="true" />
        </>,
        2
    );
}
