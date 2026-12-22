"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { ArrowLeft } from "lucide-react";
import useAuthed from "@/hooks/useAuthed";
import {
    createProduct,
    deleteProduct,
    imageSrc,
    removeProductImage,
    updateProduct,
    uploadProductImage,
    type AdminProduct,
} from "@/services/products";

type Props = {
    product: AdminProduct | null;
    categories: { id: number; label: string }[];
    onCancel: () => void;
    onDone: () => void;
};

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const text = (value: string) => value.trim() || null;

const field = "w-full rounded-xl border border-[#E6DCCD] bg-white px-3 py-2.5 text-sm placeholder:text-[#786C60]";

export default function ProductForm({ product, categories, onCancel, onDone }: Props) {
    const authed = useAuthed();
    const [form, setForm] = useState({
        name: product?.name ?? "",
        name_ar: product?.name_ar ?? "",
        category_id: String(product?.category_id ?? ""),
        price: product ? String(product.price) : "",
        description: product?.description ?? "",
        description_ar: product?.description_ar ?? "",
        details: product?.details ?? "",
        details_ar: product?.details_ar ?? "",
        is_available: product?.is_available ?? true,
        is_popular: product?.is_popular ?? false,
        is_recommended: product?.is_recommended ?? false,
    });
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [removeImage, setRemoveImage] = useState(false);
    const [saving, setSaving] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!file) return setPreview(null);
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    const set = (name: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setForm((prev) => ({
            ...prev,
            [name]: e.target instanceof HTMLInputElement && e.target.type === "checkbox" ? e.target.checked : e.target.value,
        }));

    const pickFile = (e: ChangeEvent<HTMLInputElement>) => {
        const picked = e.target.files?.[0];
        if (!picked) return;

        if (!["image/png", "image/jpeg", "image/webp"].includes(picked.type)) {
            setError("Use a PNG, JPEG or WebP image.");
        } else if (picked.size > MAX_IMAGE_BYTES) {
            setError("The image is larger than 2 MB.");
        } else {
            setError("");
            setFile(picked);
            setRemoveImage(false);
        }
        e.target.value = "";
    };

    const apiError = (err: unknown, fallback: string) => {
        const detail = isAxiosError(err) ? err.response?.data?.detail : null;
        if (typeof detail === "string") return detail;
        if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg);
        return fallback;
    };

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");

        const price = Number(form.price);
        if (!form.name.trim()) return setError("Enter the product name.");
        if (!form.category_id) return setError("Choose a category.");
        if (!(price > 0)) return setError("Enter a price greater than 0.");

        const input = {
            category_id: Number(form.category_id),
            name: form.name.trim(),
            name_ar: text(form.name_ar),
            description: text(form.description),
            description_ar: text(form.description_ar),
            details: text(form.details),
            details_ar: text(form.details_ar),
            price,
            is_available: form.is_available,
            is_popular: form.is_popular,
            is_recommended: form.is_recommended,
        };

        setSaving(true);
        try {
            const saved = await authed((token) =>
                product ? updateProduct(token, product.id, input) : createProduct(token, input)
            );

            try {
                if (file) await authed((token) => uploadProductImage(token, saved.id, file));
                else if (removeImage && product?.image) await authed((token) => removeProductImage(token, saved.id));
            } catch (err) {
                setError(`Saved, but the image failed: ${apiError(err, "try uploading it again")}`);
                setSaving(false);
                return;
            }

            onDone();
        } catch (err) {
            setError(apiError(err, "Couldn’t save the product. Try again."));
            setSaving(false);
        }
    };

    const remove = async () => {
        if (!product) return;
        setSaving(true);
        setError("");
        try {
            await authed((token) => deleteProduct(token, product.id));
            onDone();
        } catch (err) {
            setError(apiError(err, "Couldn’t delete the product."));
            setConfirmDelete(false);
            setSaving(false);
        }
    };

    const currentImage = removeImage ? null : (preview ?? imageSrc(product?.image ?? null));

    return (
        <form onSubmit={submit} className="space-y-6 text-[#14110F]">
            <div>
                <button type="button" onClick={onCancel} className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-[#786C60] hover:text-[#14110F]">
                    <ArrowLeft size={16} aria-hidden="true" /> All products
                </button>
                <h2 className="text-2xl font-extrabold">{product ? `Edit ${product.name}` : "New product"}</h2>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-5 rounded-2xl border border-[#EEE3D4] bg-white p-6 lg:col-span-2">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block text-sm font-semibold">
                            Name
                            <input className={`${field} mt-1`} value={form.name} onChange={set("name")} maxLength={150} />
                        </label>
                        <label className="block text-sm font-semibold">
                            Name in Arabic
                            <input dir="rtl" className={`${field} mt-1`} value={form.name_ar} onChange={set("name_ar")} maxLength={150} />
                        </label>
                        <label className="block text-sm font-semibold">
                            Category
                            <select className={`${field} mt-1`} value={form.category_id} onChange={set("category_id")}>
                                <option value="">Choose…</option>
                                {categories.map((c) => (
                                    <option key={c.id} value={c.id}>{c.label}</option>
                                ))}
                            </select>
                        </label>
                        <label className="block text-sm font-semibold">
                            Price (EGP)
                            <input className={`${field} mt-1`} type="number" inputMode="decimal" min="0" step="0.5" value={form.price} onChange={set("price")} />
                        </label>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block text-sm font-semibold">
                            Short description
                            <textarea className={`${field} mt-1`} rows={3} value={form.description} onChange={set("description")} />
                        </label>
                        <label className="block text-sm font-semibold">
                            Short description in Arabic
                            <textarea dir="rtl" className={`${field} mt-1`} rows={3} value={form.description_ar} onChange={set("description_ar")} />
                        </label>
                        <label className="block text-sm font-semibold">
                            Details (ingredients, size…)
                            <textarea className={`${field} mt-1`} rows={4} value={form.details} onChange={set("details")} />
                        </label>
                        <label className="block text-sm font-semibold">
                            Details in Arabic
                            <textarea dir="rtl" className={`${field} mt-1`} rows={4} value={form.details_ar} onChange={set("details_ar")} />
                        </label>
                    </div>
                </div>

                <div className="space-y-6">
                    <section className="rounded-2xl border border-[#EEE3D4] bg-white p-6">
                        <h3 className="font-extrabold">Image</h3>
                        <div className="mt-3 grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-[#F7EEE0] text-sm text-[#786C60]">
                            {currentImage ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={currentImage} alt="" className="h-full w-full object-cover" />
                            ) : (
                                "No image"
                            )}
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                            <label className="btn btn-ghost cursor-pointer">
                                {currentImage ? "Change image" : "Upload image"}
                                <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={pickFile} />
                            </label>
                            {(file || (product?.image && !removeImage)) && (
                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    onClick={() => {
                                        setFile(null);
                                        setRemoveImage(Boolean(product?.image));
                                    }}
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                        <p className="mt-2 text-xs text-[#786C60]">PNG, JPEG or WebP, up to 2 MB.</p>
                    </section>

                    <section className="space-y-3 rounded-2xl border border-[#EEE3D4] bg-white p-6">
                        <h3 className="font-extrabold">Menu</h3>
                        {(
                            [
                                ["is_available", "Available to order"],
                                ["is_popular", "Show as popular"],
                                ["is_recommended", "Show as recommended"],
                            ] as const
                        ).map(([name, label]) => (
                            <label key={name} className="flex items-center gap-3 text-sm font-semibold">
                                <input type="checkbox" className="h-5 w-5 accent-[#D97706]" checked={form[name]} onChange={set(name)} />
                                {label}
                            </label>
                        ))}
                    </section>
                </div>
            </div>

            {error && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
                    {error}
                </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? "Saving…" : product ? "Save changes" : "Add product"}
                </button>
                <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={saving}>
                    Cancel
                </button>

                {product &&
                    (confirmDelete ? (
                        <span className="ms-auto flex gap-3">
                            <button type="button" className="btn btn-danger" onClick={remove} disabled={saving}>
                                Yes, delete product
                            </button>
                            <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>
                                Keep it
                            </button>
                        </span>
                    ) : (
                        <button type="button" className="btn btn-ghost ms-auto text-red-700" onClick={() => setConfirmDelete(true)} disabled={saving}>
                            Delete product
                        </button>
                    ))}
            </div>
        </form>
    );
}
