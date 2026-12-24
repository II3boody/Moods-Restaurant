"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Plus, Search } from "lucide-react";
import useAuthed from "@/hooks/useAuthed";
import {
    fetchAdminCached,
    invalidateAdminCache,
    readAdminCache,
} from "@/lib/admin-cache";
import {
    getAdminCategories,
    getAdminProducts,
    imageSrc,
    updateProduct,
    type AdminCategory,
    type AdminProduct,
    type ProductInput,
    type ProductsPage,
} from "@/services/products";
import ProductForm from "./ProductForm";


export function categoryLabels(categories: AdminCategory[]) {
    const byId = new Map(categories.map((c) => [c.id, c]));
    return categories
        .map((c) => ({
            id: c.id,
            label: c.parent_id && byId.get(c.parent_id) ? `${byId.get(c.parent_id)!.name} › ${c.name}` : c.name,
        }))
        .sort((a, b) => a.label.localeCompare(b.label));
}

export default function Products() {
    const authed = useAuthed();
    const [pageSize] = useState(() => {
        try {
            return Number(localStorage.getItem("moods-admin-page-size")) || 50;
        } catch {
            return 50;
        }
    });
    const [categories, setCategories] = useState<AdminCategory[]>(() =>
        readAdminCache<AdminCategory[]>("categories:admin") ?? []
    );
    const [page, setPage] = useState(1);
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [categoryId, setCategoryId] = useState<number | undefined>();
    const cacheKey = `products:${pageSize}:${categoryId ?? "all"}:${search}:${page}`;
    const [data, setData] = useState<ProductsPage | null>(() =>
        readAdminCache<ProductsPage>(`products:${pageSize}:all::1`)
    );
    const [failed, setFailed] = useState(false);
    const [reload, setReload] = useState(0);
    const forceRef = useRef(false);
    const [editing, setEditing] = useState<AdminProduct | "new" | null>(null);
    const [error, setError] = useState("");

    const labels = useMemo(() => categoryLabels(categories), [categories]);
    const labelOf = (id: number) => labels.find((l) => l.id === id)?.label ?? "—";

    useEffect(() => {
        fetchAdminCached("categories:admin", () => getAdminCategories())
            .then(setCategories)
            .catch(() => undefined);
    }, []);

    useEffect(() => {
        let cancelled = false;
        const force = forceRef.current;
        forceRef.current = false;

        fetchAdminCached(
            cacheKey,
            () =>
                getAdminProducts({
                    page,
                    size: pageSize,
                    search: search || undefined,
                    category_id: categoryId,
                }),
            force
        )
            .then((result) => {
                if (!cancelled) {
                    setData(result);
                    setFailed(false);
                }
            })
            .catch(() => !cancelled && setFailed(true));

        return () => {
            cancelled = true;
        };
    }, [cacheKey, page, pageSize, search, categoryId, reload]);

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    // Unsaved edits by product id. They survive paging, searching and filtering.
    const [drafts, setDrafts] = useState<Record<number, Partial<ProductInput>>>({});
    const [selected, setSelected] = useState<AdminProduct[]>([]);
    const [amount, setAmount] = useState("");
    const [saving, setSaving] = useState(false);
    const count = Object.keys(drafts).length;

    useEffect(() => {
        if (!count) return;
        const warn = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [count]);

    const view = (p: AdminProduct): AdminProduct => ({ ...p, ...drafts[p.id] });

    const edit = (p: AdminProduct, patch: Partial<ProductInput>) =>
        setDrafts((all) => {
            const next: Record<string, unknown> = { ...all[p.id], ...patch };
            for (const key of Object.keys(next)) {
                if (next[key] === p[key as keyof AdminProduct]) delete next[key];
            }
            const result = { ...all, [p.id]: next as Partial<ProductInput> };
            if (!Object.keys(next).length) delete result[p.id];
            return result;
        });

    const bulkPrice = (sign: 1 | -1) =>
        selected.forEach((p) =>
            edit(p, { price: Math.max(0, Math.round((view(p).price + sign * Number(amount)) * 100) / 100) })
        );

    const save = async () => {
        const entries = Object.entries(drafts);
        if (entries.some(([, d]) => d.name?.trim() === "" || (d.price !== undefined && !(d.price > 0)))) {
            setError("Every product needs a name and a price above 0.");
            return;
        }
        setError("");
        setSaving(true);
        let failures = 0;
        // 5 at a time so the API isn't flooded; failed rows stay unsaved for a retry
        for (let i = 0; i < entries.length; i += 5) {
            await Promise.all(
                entries.slice(i, i + 5).map(async ([id, patch]) => {
                    try {
                        const saved = await authed((token) => updateProduct(token, Number(id), patch));
                        setData((d) => d && { ...d, items: d.items.map((p) => (p.id === saved?.id ? saved : p)) });
                        setDrafts(({ [Number(id)]: _, ...rest }) => rest);
                    } catch {
                        failures++;
                    }
                })
            );
        }
        setSaving(false);
        setSelected([]);
        invalidateAdminCache("products:", "overview:", "catalog:/bundles");
        forceRef.current = true;
        setReload((n) => n + 1);
        if (failures) setError(`${failures} product(s) weren’t saved. They’re still highlighted, so you can try again.`);
    };

    // Enter or the arrow keys move to the same field in the next or previous row
    const move = (e: KeyboardEvent<HTMLInputElement>) => {
        const step = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" || e.key === "Enter" ? 1 : 0;
        if (!step) return;
        e.preventDefault();
        const all = [...document.querySelectorAll<HTMLInputElement>(`input[data-col="${e.currentTarget.dataset.col}"]`)];
        const next = all[all.indexOf(e.currentTarget) + step];
        next?.focus();
        next?.select();
    };

    if (editing) {
        return (
            <ProductForm
                product={editing === "new" ? null : editing}
                categories={labels}
                onCancel={() => setEditing(null)}
                onDone={() => {
                    if (editing !== "new") {
                        setDrafts(({ [editing.id]: _, ...rest }) => rest);
                    }
                    setEditing(null);
                    invalidateAdminCache("products:", "overview:", "catalog:/bundles");
                    forceRef.current = true;
                    setReload((n) => n + 1);
                }}
            />
        );
    }

    const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;

    return (
        <div className="flex flex-col gap-5 text-ink">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-extrabold">Products</h2>
                    <p className="text-sm text-muted">{data ? `${data.total} products` : "Loading…"}</p>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
                    <Plus size={18} aria-hidden="true" /> Add product
                </button>
            </div>

            <form onSubmit={submitSearch} className="flex flex-wrap gap-3">
                <div className="relative min-w-[220px] flex-1">
                    <Search
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                        className="input ps-9"
                        type="search"
                        aria-label="Search products"
                        placeholder="Search by name"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                    />
                </div>
                <select
                    className="input w-auto"
                    aria-label="Filter by category"
                    value={categoryId ?? ""}
                    onChange={(e) => {
                        setCategoryId(e.target.value ? Number(e.target.value) : undefined);
                        setPage(1);
                    }}
                >
                    <option value="">All categories</option>
                    {labels.map((l) => (
                        <option key={l.id} value={l.id}>{l.label}</option>
                    ))}
                </select>
                <button type="submit" className="btn btn-ghost">Search</button>
            </form>

            {error && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800">
                    {error}
                </p>
            )}

            {selected.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-cream p-3 text-sm">
                    <strong>{selected.length} selected</strong>
                    <button type="button" className="btn btn-ghost" onClick={() => selected.forEach((p) => edit(p, { is_available: true }))}>Show</button>
                    <button type="button" className="btn btn-ghost" onClick={() => selected.forEach((p) => edit(p, { is_available: false }))}>Hide</button>
                    <input className="input !w-28" type="number" min="0" aria-label="Amount in EGP" placeholder="EGP" value={amount} onChange={(e) => setAmount(e.target.value)} />
                    <button type="button" className="btn btn-ghost" disabled={!amount} onClick={() => bulkPrice(1)}>Raise price</button>
                    <button type="button" className="btn btn-ghost" disabled={!amount} onClick={() => bulkPrice(-1)}>Lower price</button>
                    <button type="button" className="btn btn-ghost ms-auto" onClick={() => setSelected([])}>Clear selection</button>
                </div>
            )}

            {count > 0 && (
                <div className="sticky bottom-3 z-20 order-last flex items-center gap-3 rounded-2xl bg-ink p-3 text-white shadow-lg">
                    <strong className="me-auto">{count} unsaved</strong>
                    <button type="button" className="btn text-white" disabled={saving} onClick={() => setDrafts({})}>Discard</button>
                    <button type="button" className="btn btn-primary" disabled={saving} onClick={save}>{saving ? "Saving…" : "Save all"}</button>
                </div>
            )}

            {failed && !data ? (
                <div role="alert" className="rounded-2xl border border-line bg-white p-6">
                    <p className="font-bold">Couldn’t load products.</p>
                    <p className="mt-1 text-sm text-muted">Check that the API is running, then try again.</p>
                    <button
                        type="button"
                        className="btn btn-primary mt-4"
                        onClick={() => {
                            forceRef.current = true;
                            setReload((n) => n + 1);
                        }}
                    >
                        Try again
                    </button>
                </div>
            ) : !data ? (
                <p role="status" className="text-sm text-muted">Loading products…</p>
            ) : data.items.length === 0 ? (
                <p className="rounded-2xl border border-line bg-white p-6 text-sm text-muted">
                    No products found.
                </p>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-line bg-white">
                    <table className="w-full whitespace-nowrap text-left text-sm">
                        <thead className="bg-cream text-muted">
                            <tr>
                                {["", "Name", "Category", "Price (EGP)", "Available", "Popular", ""].map((h, i) => (
                                    <th key={i} className="px-4 py-3 font-medium">
                                        {i === 0 ? (
                                            <input
                                                type="checkbox"
                                                aria-label="Select all on this page"
                                                checked={data.items.every((p) => selected.some((s) => s.id === p.id))}
                                                onChange={(e) => setSelected(e.target.checked ? data.items : [])}
                                            />
                                        ) : h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {data.items.map((product) => {
                                const src = imageSrc(product.image);
                                const row = view(product);
                                const checked = selected.some((s) => s.id === product.id);

                                return (
                                    <tr key={product.id} className={`border-t border-line ${drafts[product.id] ? "bg-amber-50" : ""}`}>
                                        <td className="px-4 py-2">
                                            <input
                                                type="checkbox"
                                                aria-label={`Select ${product.name}`}
                                                checked={checked}
                                                onChange={() => setSelected((s) => checked ? s.filter((x) => x.id !== product.id) : [...s, product])}
                                            />
                                        </td>
                                        <td className="px-2 py-2">
                                            <div className="flex items-center gap-2">
                                                {src ? (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img src={src} alt="" className="h-10 w-10 rounded-lg object-cover" />
                                                ) : (
                                                    <span className="h-10 w-10 shrink-0 rounded-lg bg-cream-2" />
                                                )}
                                                <input className="input min-w-[150px]" aria-label="English name" data-col="name" onKeyDown={move}
                                                    value={row.name} onChange={(e) => edit(product, { name: e.target.value })} />
                                                <input className="input min-w-[150px]" dir="rtl" aria-label="Arabic name" data-col="name_ar" onKeyDown={move}
                                                    value={row.name_ar ?? ""} onChange={(e) => edit(product, { name_ar: e.target.value || null })} />
                                            </div>
                                        </td>
                                        <td className="px-2">
                                            <select className="input w-auto" aria-label="Category" value={row.category_id}
                                                onChange={(e) => edit(product, { category_id: Number(e.target.value) })}>
                                                {labels.map((l) => (
                                                    <option key={l.id} value={l.id}>{l.label}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-2">
                                            <input className="input !w-24" type="number" min="0" step="any" aria-label="Price" data-col="price"
                                                onKeyDown={move} onFocus={(e) => e.target.select()} value={row.price || ""}
                                                onChange={(e) => edit(product, { price: Number(e.target.value) })} />
                                        </td>
                                        {(["is_available", "is_popular"] as const).map((key) => (
                                            <td key={key} className="px-4">
                                                <input type="checkbox" className="h-5 w-5" aria-label={key === "is_available" ? "Available" : "Popular"}
                                                    checked={row[key]} onChange={(e) => edit(product, { [key]: e.target.checked })} />
                                            </td>
                                        ))}
                                        <td className="px-4 text-right">
                                            <button type="button" className="btn btn-ghost" disabled={saving} onClick={() => setEditing(product)}>
                                                More
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {data && pages > 1 && (
                <div className="flex items-center justify-between text-sm">
                    <button type="button" className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                        Previous
                    </button>
                    <span className="text-muted">Page {page} of {pages}</span>
                    <button type="button" className="btn btn-ghost" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}
