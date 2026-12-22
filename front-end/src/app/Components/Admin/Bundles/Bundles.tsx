"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import useCatalog from "@/hooks/useCatalog";
import { getAdminProducts, imageSrc, type AdminProduct } from "@/services/products";
import type { Bundle } from "@/types/home";

type Line = { product_id: number; name: string; price: number; quantity: number };

export default function Bundles() {
    const ar = useLocale() === "ar";
    const { items, error, busy, save, remove, upload } = useCatalog<Bundle>("/bundles");
    const [editing, setEditing] = useState<Bundle | "new" | null>(null);
    const [form, setForm] = useState({ name: "", name_ar: "", price: "", description: "", description_ar: "", start_date: "", end_date: "", is_active: true });
    const [file, setFile] = useState<File | null>(null);
    const [fileError, setFileError] = useState("");
    const [lines, setLines] = useState<Line[]>([]);
    const [search, setSearch] = useState("");
    const [found, setFound] = useState<AdminProduct[]>([]);
    const [deleting, setDeleting] = useState<number | null>(null);

    useEffect(() => {
        if (!editing) return;
        let stale = false;
        const timer = setTimeout(async () => {
            const page = await getAdminProducts({ page: 1, size: 100, search: search.trim() || undefined }).catch(() => null);
            if (!stale) setFound(page?.items ?? []);
        }, 250);
        return () => {
            stale = true;
            clearTimeout(timer);
        };
    }, [search, editing]);

    const open = (b: Bundle | "new") => {
        const x = b === "new" ? null : b;
        setEditing(b);
        setSearch("");
        setFile(null);
        setFileError("");
        setForm({
            name: x?.name ?? "", name_ar: x?.name_ar ?? "", price: x ? String(x.price) : "",
            description: x?.description ?? "", description_ar: x?.description_ar ?? "",
            start_date: x?.start_date?.slice(0, 10) ?? "", end_date: x?.end_date?.slice(0, 10) ?? "",
            is_active: x?.is_active ?? true,
        });
        setLines(x?.items.map((i) => ({ product_id: i.product.id, name: i.product.name, price: i.product.price, quantity: i.quantity })) ?? []);
    };

    const setQuantity = (p: { id: number; name: string; price: number }, quantity: number) =>
        setLines((all) => {
            if (quantity < 1) return all.filter((l) => l.product_id !== p.id);
            const line = { product_id: p.id, name: p.name, price: p.price, quantity: Math.min(20, quantity) };
            return all.some((l) => l.product_id === p.id) ? all.map((l) => (l.product_id === p.id ? line : l)) : [...all, line];
        });

    // Card price edits that haven't been saved yet
    const [prices, setPrices] = useState<Record<number, string>>({});
    const savePrice = async (id: number) => {
        if (!(Number(prices[id]) > 0)) return;
        if (await save(id, { price: Number(prices[id]) })) setPrices(({ [id]: _, ...rest }) => rest);
    };

    const pick = (picked: File | undefined, done: (f: File) => void) => {
        if (!picked) return;
        const ok = ["image/png", "image/jpeg", "image/webp"].includes(picked.type) && picked.size <= 2 * 1024 * 1024;
        setFileError(ok ? "" : ar ? "الصورة لازم PNG أو JPEG أو WebP وأقل من 2 ميجا." : "Use a PNG, JPEG or WebP image up to 2 MB.");
        if (ok) done(picked);
    };

    const original = lines.reduce((n, l) => n + l.price * l.quantity, 0);
    const badDates = !!form.start_date && !!form.end_date && form.end_date < form.start_date;
    const valid = form.name.trim().length >= 2 && Number(form.price) > 0 && lines.length > 0 && !badDates;

    const missing = [
        !lines.length && (ar ? "اختار منتج" : "pick a product"),
        !(Number(form.price) > 0) && (ar ? "حدد السعر" : "set a price"),
        form.name.trim().length < 2 && (ar ? "اكتب اسم العرض" : "name the offer"),
    ].filter(Boolean);

    const submit = async () => {
        const old = editing === "new" ? null : editing;
        const body: Record<string, unknown> = {
            name: form.name.trim(), name_ar: form.name_ar.trim() || null, price: Number(form.price), is_active: form.is_active,
            description: form.description.trim() || null, description_ar: form.description_ar.trim() || null,
            items: lines.map(({ product_id, quantity }) => ({ product_id, quantity })),
        };
        // Send a date only if it changed, so a saved time of day isn't lost
        for (const key of ["start_date", "end_date"] as const) {
            if (form[key] !== (old?.[key]?.slice(0, 10) ?? "")) body[key] = form[key] || null;
        }
        if (await save(old?.id ?? null, body, file)) setEditing(null);
    };

    const field = (key: "name" | "name_ar" | "price" | "start_date" | "end_date", label: string, type = "text") => (
        <label className="text-sm font-medium">{label}
            <input className="input mt-1" type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        </label>
    );

    const card = "space-y-3 rounded-2xl border border-[#EEE3D4] bg-white p-5";

    return (
        <div className="space-y-4 text-[#14110F]">
            {(error || fileError) && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{fileError || error}</p>}

            {editing ? (
                <div className="max-w-2xl space-y-4">
                    <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>{ar ? "رجوع للعروض" : "Back to offers"}</button>

                    <section className={card}>
                        <h3 className="font-extrabold">{ar ? "1. العرض فيه إيه؟" : "1. What’s in the offer?"}</h3>
                        {lines.length > 0 && (
                            <p className="rounded-xl bg-[#FFF3DF] p-3 text-sm font-bold">{lines.map((l) => `${l.quantity} × ${l.name}`).join(" + ")}</p>
                        )}
                        <input className="input" placeholder={ar ? "دوّر على منتج" : "Search products"} value={search} onChange={(e) => setSearch(e.target.value)} />
                        <ul className="max-h-72 divide-y divide-[#EEE3D4] overflow-y-auto">
                            {found.map((p) => {
                                const quantity = lines.find((l) => l.product_id === p.id)?.quantity ?? 0;
                                return (
                                    <li key={p.id} className="flex items-center gap-2 py-1 text-sm">
                                        <span className="me-auto">{(ar && p.name_ar) || p.name} <span className="text-[#786C60]">· {p.price} EGP</span></span>
                                        {quantity > 0 ? (
                                            <span className="flex items-center gap-1" dir="ltr">
                                                <button type="button" className="btn btn-ghost" aria-label={`Remove one ${p.name}`} onClick={() => setQuantity(p, quantity - 1)}>−</button>
                                                <strong className="w-6 text-center">{quantity}</strong>
                                                <button type="button" className="btn btn-ghost" aria-label={`Add one ${p.name}`} onClick={() => setQuantity(p, quantity + 1)}>+</button>
                                            </span>
                                        ) : (
                                            <button type="button" className="btn btn-ghost" onClick={() => setQuantity(p, 1)}>{ar ? "ضيف" : "Add"}</button>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </section>

                    <section className={card}>
                        <h3 className="font-extrabold">{ar ? "2. السعر" : "2. Price"}</h3>
                        <p className="text-sm text-[#786C60]">{ar ? "سعرهم منفصلين" : "Bought separately"}: {original} EGP</p>
                        <div className="flex flex-wrap items-center gap-2">
                            <input className="input !w-32" type="number" min="0" aria-label="Offer price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                            {[10, 15, 20].map((percent) => (
                                <button key={percent} type="button" className="btn btn-ghost" disabled={!original}
                                    onClick={() => setForm({ ...form, price: String(Math.round(original * (100 - percent) / 100)) })}>
                                    {ar ? `خصم ${percent}%` : `${percent}% off`}
                                </button>
                            ))}
                        </div>
                        {Number(form.price) > 0 && original > 0 && (
                            <p className={`text-sm font-bold ${Number(form.price) < original ? "text-green-700" : "text-red-700"}`}>
                                {Number(form.price) < original
                                    ? `${ar ? "العميل هيوفر" : "Customer saves"} ${Math.round((original - Number(form.price)) * 100) / 100} EGP`
                                    : ar ? "السعر ده مافيهوش توفير للعميل" : "This price gives no saving"}
                            </p>
                        )}
                    </section>

                    <section className={card}>
                        <h3 className="font-extrabold">{ar ? "3. اسم العرض" : "3. Name it"}</h3>
                        <div className="grid gap-3 sm:grid-cols-2">
                            {field("name_ar", ar ? "الاسم بالعربي" : "Arabic name")}
                            {field("name", ar ? "الاسم بالإنجليزي (مطلوب)" : "English name (required)")}
                        </div>
                    </section>

                    <details className={card}>
                        <summary className="cursor-pointer font-bold">{ar ? "تفاصيل اختيارية: صورة، وصف، مدة العرض" : "Optional: image, description, dates"}</summary>
                        <label className="mt-3 block text-sm font-medium">{ar ? "صورة العرض" : "Offer image"}
                            <input type="file" className="input mt-1" accept="image/png,image/jpeg,image/webp" onChange={(e) => pick(e.target.files?.[0], setFile)} />
                        </label>
                        {file && <p className="text-sm">{file.name}</p>}
                        <textarea className="input" dir="rtl" placeholder="الوصف بالعربي" value={form.description_ar} onChange={(e) => setForm({ ...form, description_ar: e.target.value })} />
                        <textarea className="input" placeholder={ar ? "الوصف بالإنجليزي" : "English description"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                        <div className="grid gap-3 sm:grid-cols-2">
                            {field("start_date", ar ? "يبدأ" : "Starts", "date")}
                            {field("end_date", ar ? "ينتهي" : "Ends", "date")}
                        </div>
                    </details>

                    {badDates && <p role="alert" className="text-sm text-red-700">{ar ? "تاريخ النهاية قبل البداية." : "The end date is before the start date."}</p>}

                    <div className="sticky bottom-3 flex flex-wrap items-center gap-3 rounded-2xl bg-[#14110F] p-3 text-sm text-white shadow-lg">
                        <span className="me-auto">{missing.length ? `${ar ? "ناقص" : "Still needed"}: ${missing.join(ar ? "، " : ", ")}` : ar ? "جاهز للحفظ" : "Ready to save"}</span>
                        <label><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> {ar ? "مفعّل" : "Active"}</label>
                        <button type="button" className="btn btn-primary" disabled={busy || !valid} onClick={submit}>{busy ? "…" : ar ? "حفظ العرض" : "Save offer"}</button>
                    </div>
                </div>
            ) : (
                <>
                    <button type="button" className="btn btn-primary" onClick={() => open("new")}>{ar ? "عرض جديد" : "New offer"}</button>
                    {!items ? <p>{error ? "" : "…"}</p> : items.length === 0 ? <p className="text-sm">{ar ? "لسه مفيش عروض." : "No offers yet."}</p> : (
                        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {items.map((b) => {
                                const src = imageSrc(b.image);
                                const expired = !!b.end_date && b.end_date < new Date().toLocaleDateString("en-CA");
                                const status = b.is_live ? (ar ? "شغال" : "Live") : !b.is_active ? (ar ? "متوقف" : "Off") : expired ? (ar ? "انتهى" : "Expired") : ar ? "مش متاح لسه" : "Not live";
                                return (
                                    <li key={b.id} className="flex flex-col overflow-hidden rounded-2xl border border-[#EEE3D4] bg-white text-sm">
                                        <div className="relative h-40 bg-[#F7EEE0]">
                                            {src && (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img src={src} alt="" className="h-full w-full object-cover" />
                                            )}
                                            <span className={`absolute start-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${b.is_live ? "bg-green-600 text-white" : "bg-white text-[#786C60]"}`}>{status}</span>
                                            <label className="btn btn-ghost absolute bottom-2 end-2 cursor-pointer bg-white">{src ? (ar ? "غيّر الصورة" : "Change image") : ar ? "ضيف صورة" : "Add image"}
                                                <input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" disabled={busy}
                                                    onChange={(e) => { pick(e.target.files?.[0], (f) => upload(b.id, f)); e.target.value = ""; }} />
                                            </label>
                                        </div>
                                        <div className="flex flex-1 flex-col gap-2 p-4">
                                            <h3 className="text-base font-extrabold">{(ar && b.name_ar) || b.name}</h3>
                                            <p className="text-[#786C60]">{b.items.map((i) => `${i.quantity} × ${(ar && i.product.name_ar) || i.product.name}`).join(" + ")}</p>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <label className="flex items-center gap-2 font-bold">{ar ? "السعر" : "Price"}
                                                    <input className="input !w-24" type="number" min="0" value={prices[b.id] ?? b.price}
                                                        onChange={(e) => setPrices({ ...prices, [b.id]: e.target.value })}
                                                        onKeyDown={(e) => e.key === "Enter" && savePrice(b.id)} />
                                                </label>
                                                {prices[b.id] !== undefined && Number(prices[b.id]) !== b.price ? (
                                                    <button type="button" className="btn btn-primary" disabled={busy || !(Number(prices[b.id]) > 0)} onClick={() => savePrice(b.id)}>{ar ? "حفظ" : "Save"}</button>
                                                ) : b.savings > 0 && (
                                                    <span className="font-bold text-green-700">{ar ? "وفّر" : "Saves"} {b.savings}</span>
                                                )}
                                            </div>
                                            {(b.start_date || b.end_date) && <p className="text-xs text-[#786C60]" dir="ltr">{b.start_date ?? "…"} → {b.end_date ?? "…"}</p>}
                                            <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#EEE3D4] pt-3">
                                                <label className="me-auto"><input type="checkbox" checked={b.is_active} disabled={busy} onChange={() => save(b.id, { is_active: !b.is_active })} /> {ar ? "مفعّل" : "Active"}</label>
                                                <button type="button" className="btn btn-ghost" onClick={() => open(b)}>{ar ? "تعديل المحتوى" : "Edit offer"}</button>
                                                <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => deleting === b.id ? remove(b.id) : setDeleting(b.id)}>
                                                    {deleting === b.id ? (ar ? "تأكيد المسح؟" : "Confirm delete?") : ar ? "مسح" : "Delete"}
                                                </button>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </>
            )}
        </div>
    );
}
