"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, MapPin, Plus, Star, Trash2 } from "lucide-react";
import useAuthed from "@/hooks/useAuthed";
import { apiError } from "@/services/catalog";
import {
    createSavedAddress,
    deleteSavedAddress,
    getSavedAddresses,
    updateSavedAddress,
    type SavedAddress,
} from "@/services/addresses";
import LocationPicker, {
    type PickedLocation,
} from "../../Cart/LocationPicker";
import styles from "./CustomerDashboard.module.scss";

const input =
    "mt-1.5 w-full rounded-2xl border border-line bg-cream px-4 py-3 text-sm outline-none transition focus:border-flame focus:bg-white";
const label = "block text-sm font-bold";

/** Saved delivery places: add, set default, delete. */
export default function AddressesSection({ ar }: { ar: boolean }) {
    const authed = useAuthed();
    const [places, setPlaces] = useState<SavedAddress[] | null>(null);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState<number | null>(null);
    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ label: "", address: "", phone: "", notes: "" });
    const [coords, setCoords] = useState<PickedLocation | null>(null);

    const load = () =>
        authed((token) => getSavedAddresses(token))
            .then(setPlaces)
            .catch((e) => setError(apiError(e)));

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const act = async (id: number, action: (token: string) => Promise<unknown>) => {
        setBusyId(id);
        setError("");
        try {
            await authed(action);
            setConfirmDeleteId(null);
            await load();
        } catch (e) {
            setError(apiError(e));
        } finally {
            setBusyId(null);
        }
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (saving) return;
        setSaving(true);
        setError("");
        try {
            await authed((token) =>
                createSavedAddress(token, {
                    label: form.label.trim() || null,
                    address: form.address.trim(),
                    phone: form.phone.trim(),
                    notes: form.notes.trim() || null,
                    latitude: coords?.lat ?? null,
                    longitude: coords?.lng ?? null,
                    is_default: !places?.length,
                })
            );
            setForm({ label: "", address: "", phone: "", notes: "" });
            setCoords(null);
            setShowForm(false);
            await load();
        } catch (e) {
            setError(apiError(e));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted">
                    {ar
                        ? "الأماكن دي بتظهرلك جاهزة وانت بتطلب."
                        : "These places are ready to pick at checkout."}
                </p>
                <button
                    type="button"
                    onClick={() => setShowForm((v) => !v)}
                    className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-extrabold text-flame transition hover:opacity-90"
                >
                    <Plus size={16} />
                    {ar ? "مكان جديد" : "New place"}
                </button>
            </div>

            {error && (
                <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
                    {error}
                </p>
            )}

            {showForm && (
                <form onSubmit={submit} className={`${styles.card} ${styles.expand} grid gap-4 sm:grid-cols-2`}>
                    <label className={label}>
                        {ar ? "اسم المكان (البيت، الشغل...)" : "Place name (home, work...)"}
                        <input className={input} value={form.label} maxLength={40}
                            onChange={(e) => setForm({ ...form, label: e.target.value })} />
                    </label>
                    <label className={label}>
                        {ar ? "رقم الموبايل" : "Phone"}
                        <input className={input} value={form.phone} required dir="ltr" inputMode="tel"
                            onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    </label>
                    <label className={`${label} sm:col-span-2`}>
                        {ar ? "العنوان بالتفصيل" : "Full address"}
                        <input className={input} value={form.address} required minLength={5}
                            onChange={(e) => setForm({ ...form, address: e.target.value })} />
                    </label>
                    <div className="sm:col-span-2">
                        <span className={label}>
                            {ar ? "حدد مكانك على الخريطة" : "Pin your location on the map"}
                        </span>
                        <p className="mb-2 mt-1 text-xs font-semibold text-muted">
                            {ar
                                ? "اللوكيشن بيتحفظ مع المكان وبيروح مع كل طلب على طول."
                                : "The pin is saved with this place and goes with every order."}
                        </p>
                        <LocationPicker
                            isArabic={ar}
                            value={coords}
                            onPick={(location, suggested) => {
                                setCoords(location);
                                if (suggested && !form.address.trim()) {
                                    setForm((current) => ({
                                        ...current,
                                        address: suggested,
                                    }));
                                }
                            }}
                            onClear={() => setCoords(null)}
                            disabled={saving}
                        />
                    </div>
                    <label className={`${label} sm:col-span-2`}>
                        {ar ? "ملاحظات (اختياري)" : "Notes (optional)"}
                        <input className={input} value={form.notes}
                            onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                    </label>
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-flame px-6 text-sm font-extrabold text-ink transition hover:bg-flame-deep hover:text-white disabled:opacity-60 sm:col-span-2 sm:justify-self-start"
                    >
                        {saving && <Loader2 size={16} className="animate-spin" />}
                        {ar ? "احفظ المكان" : "Save place"}
                    </button>
                </form>
            )}

            {places === null ? (
                <div className="h-28 animate-pulse rounded-[20px] border border-line bg-white" />
            ) : !places.length ? (
                <div className={`${styles.card} text-center`}>
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-flame-soft text-flame-deep">
                        <MapPin size={26} />
                    </span>
                    <p className="mt-4 font-bold">
                        {ar ? "لسه ماحفظتش أي أماكن." : "No saved places yet."}
                    </p>
                </div>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                    {places.map((place, index) => (
                        <article
                            key={place.id}
                            className={`${styles.card} ${styles.rise}`}
                            style={{ animationDelay: `${index * 70}ms` }}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <strong className="flex items-center gap-2">
                                    <MapPin size={17} className="text-flame-deep" />
                                    {place.label || (ar ? "مكان محفوظ" : "Saved place")}
                                </strong>
                                {place.is_default && (
                                    <span className="rounded-full bg-flame-soft px-2.5 py-1 text-[0.68rem] font-extrabold text-flame-deep">
                                        {ar ? "الأساسي" : "Default"}
                                    </span>
                                )}
                            </div>
                            <p className="mt-2 text-sm leading-6 text-ink-3">{place.address}</p>
                            <p className="mt-1 text-sm text-muted" dir="ltr">
                                {place.phone}
                            </p>
                            {place.latitude != null && place.longitude != null && (
                                <a
                                    href={`https://www.google.com/maps?q=${place.latitude},${place.longitude}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-flame-deep hover:underline"
                                >
                                    <MapPin size={14} />
                                    {ar ? "اللوكيشن محفوظ على الخريطة" : "Location pinned on the map"}
                                </a>
                            )}
                            {place.notes && (
                                <p className="mt-1 text-sm text-muted">{place.notes}</p>
                            )}
                            <div className="mt-4 flex gap-2 border-t border-line pt-3">
                                {!place.is_default && (
                                    <button
                                        type="button"
                                        disabled={busyId === place.id}
                                        onClick={() =>
                                            act(place.id, (token) =>
                                                updateSavedAddress(token, place.id, { is_default: true })
                                            )
                                        }
                                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-line px-3.5 text-sm font-bold text-muted transition hover:border-flame hover:text-ink disabled:opacity-50"
                                    >
                                        <Star size={15} />
                                        {ar ? "خليه الأساسي" : "Make default"}
                                    </button>
                                )}
                                <button
                                    type="button"
                                    disabled={busyId === place.id}
                                    onClick={() =>
                                        confirmDeleteId === place.id
                                            ? act(place.id, (token) => deleteSavedAddress(token, place.id))
                                            : setConfirmDeleteId(place.id)
                                    }
                                    className={`ms-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-sm font-bold transition disabled:opacity-50 ${
                                        confirmDeleteId === place.id
                                            ? "bg-red-600 text-white"
                                            : "text-muted hover:bg-red-50 hover:text-red-700"
                                    }`}
                                >
                                    <Trash2 size={15} />
                                    {confirmDeleteId === place.id
                                        ? ar ? "متأكد؟ دوس تاني" : "Sure? Tap again"
                                        : ar ? "امسح" : "Delete"}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
