"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import useAuth from "@/context/Auth/useAuth";

const KEY = "moods-admin-page-size";
const card = "rounded-2xl border border-[#EEE3D4] bg-white p-6";

export default function Settings() {
    const t = useTranslations("Admin.Pages.settings");
    const locale = useLocale();
    const ar = locale === "ar";
    const router = useRouter();
    const pathname = usePathname();
    const { user } = useAuth();
    const [size, setSize] = useState("50");
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        try {
            setSize(localStorage.getItem(KEY) || "50");
        } catch {}
    }, []);

    const changeSize = (value: string) => {
        setSize(value);
        try {
            localStorage.setItem(KEY, value);
            setSaved(true);
        } catch {
            setSaved(false);
        }
    };

    const account = [
        [ar ? "الاسم" : "Name", user?.full_name],
        [ar ? "الإيميل" : "Email", user?.email],
        [ar ? "الموبايل" : "Phone", user?.phone],
        [ar ? "الصلاحية" : "Role", user?.role],
    ];

    return (
        <div className="max-w-2xl space-y-5 text-[#14110F]">
            <div>
                <h2 className="text-2xl font-extrabold">{t("title")}</h2>
                <p className="text-sm text-[#786C60]">{t("description")}</p>
            </div>

            <section className={card}>
                <h3 className="font-bold">{ar ? "حسابك" : "Your account"}</h3>
                <dl className="mt-3 divide-y divide-[#EEE3D4] text-sm">
                    {account.map(([label, value]) => (
                        <div key={label} className="flex flex-wrap justify-between gap-2 py-3">
                            <dt className="text-[#786C60]">{label}</dt>
                            <dd className="font-semibold" dir="auto">{value || "—"}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <section className={`${card} space-y-4`}>
                <h3 className="font-bold">{ar ? "تفضيلات العرض" : "Display"}</h3>
                <label className="block text-sm font-medium">
                    {ar ? "لغة الداشبورد" : "Dashboard language"}
                    <select className="input mt-1" value={locale} onChange={(e) => router.replace(pathname, { locale: e.target.value })}>
                        <option value="ar">العربية</option>
                        <option value="en">English</option>
                    </select>
                </label>
                <label className="block text-sm font-medium">
                    {ar ? "عدد المنتجات في الصفحة" : "Products per page"}
                    <select className="input mt-1" value={size} onChange={(e) => changeSize(e.target.value)}>
                        <option>20</option>
                        <option>50</option>
                        <option>100</option>
                    </select>
                </label>
                <p role="status" className="text-sm text-[#786C60]">
                    {saved ? (ar ? "اتحفظ على المتصفح ده." : "Saved in this browser.") : ""}
                </p>
            </section>
        </div>
    );
}
