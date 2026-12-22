"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import useCatalog from "@/hooks/useCatalog";
import type { Category } from "@/types/home";

export default function Categories() {
    const ar = useLocale() === "ar";
    const { items, error, busy, save, remove } = useCatalog<Category>("/categories");
    const [drafts, setDrafts] = useState<Record<number, Partial<Category>>>({});
    const [name, setName] = useState("");
    const [nameAr, setNameAr] = useState("");
    const [deleting, setDeleting] = useState<number | null>(null);

    const edit = (id: number, patch: Partial<Category>) => setDrafts((d) => ({ ...d, [id]: { ...d[id], ...patch } }));
    const drop = (id: number) => setDrafts(({ [id]: _, ...rest }) => rest);

    const add = async () => {
        if (!name.trim()) return;
        if (await save(null, { name: name.trim(), name_ar: nameAr.trim() || null })) {
            setName("");
            setNameAr("");
        }
    };

    return (
        <div className="space-y-4 text-[#14110F]">
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

            <div className="flex flex-wrap gap-2 rounded-2xl border border-[#EEE3D4] bg-white p-4">
                <input className="input !w-56" placeholder={ar ? "الاسم بالإنجليزي" : "English name"} value={name} onChange={(e) => setName(e.target.value)} />
                <input className="input !w-56" dir="rtl" placeholder="الاسم بالعربي" value={nameAr} onChange={(e) => setNameAr(e.target.value)} />
                <button type="button" className="btn btn-primary" disabled={busy || !name.trim()} onClick={add}>{ar ? "إضافة قسم" : "Add category"}</button>
            </div>

            {!items ? <p>{error ? "" : "…"}</p> : (
                <ul className="divide-y divide-[#EEE3D4] rounded-2xl border border-[#EEE3D4] bg-white">
                    {[...items].sort((a, b) => a.sort_order - b.sort_order).map((c) => {
                        const row = { ...c, ...drafts[c.id] };
                        return (
                            <li key={c.id} className={`flex flex-wrap items-center gap-3 p-3 text-sm ${drafts[c.id] ? "bg-amber-50" : ""}`}>
                                <input className="input !w-48" aria-label="English name" value={row.name} onChange={(e) => edit(c.id, { name: e.target.value })} />
                                <input className="input !w-48" dir="rtl" aria-label="Arabic name" value={row.name_ar ?? ""} onChange={(e) => edit(c.id, { name_ar: e.target.value || null })} />
                                <label>{ar ? "الترتيب" : "Order"} <input className="input !w-20" type="number" value={row.sort_order} onChange={(e) => edit(c.id, { sort_order: Number(e.target.value) })} /></label>
                                <label><input type="checkbox" checked={row.is_active} onChange={(e) => edit(c.id, { is_active: e.target.checked })} /> {ar ? "ظاهر" : "Active"}</label>
                                <label><input type="checkbox" checked={row.show_on_home} onChange={(e) => edit(c.id, { show_on_home: e.target.checked })} /> {ar ? "في الرئيسية" : "On home"}</label>
                                <span className="ms-auto flex gap-2">
                                    {drafts[c.id] && (
                                        <button type="button" className="btn btn-primary" disabled={busy || !row.name.trim()}
                                            onClick={async () => (await save(c.id, drafts[c.id])) && drop(c.id)}>{ar ? "حفظ" : "Save"}</button>
                                    )}
                                    <button type="button" className="btn btn-ghost" disabled={busy}
                                        onClick={() => deleting === c.id ? remove(c.id) : setDeleting(c.id)}>
                                        {deleting === c.id ? (ar ? "تأكيد المسح؟" : "Confirm delete?") : ar ? "مسح" : "Delete"}
                                    </button>
                                </span>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
