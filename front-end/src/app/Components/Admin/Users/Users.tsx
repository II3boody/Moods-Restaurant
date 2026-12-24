"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale } from "next-intl";
import { Loader2, Plus, Search } from "lucide-react";
import useAuth from "@/context/Auth/useAuth";
import useAuthed from "@/hooks/useAuthed";
import { apiError } from "@/services/catalog";
import {
    changeUserRole,
    createStaff,
    getUsers,
    setUserActive,
    type AdminUser,
    type Page,
    type Role,
} from "@/services/admin-pages";
import { FilterTabs, ListState, PageHeader, Pagination, dateTime } from "../AdminUI";
import {
    fetchAdminCached,
    invalidateAdminCache,
    readAdminCache,
} from "@/lib/admin-cache";

const PAGE_SIZE = 15;
type RoleFilter = Role | "all";

export default function Users() {
    const ar = useLocale() === "ar";
    const { user: me } = useAuth();
    const authed = useAuthed();
    const isSuper = me?.role === "super_admin";

    const [filter, setFilter] = useState<RoleFilter>("all");
    const [search, setSearch] = useState("");
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const cacheKey = `users:${filter}:${query}:${page}`;
    const [data, setData] = useState<Page<AdminUser> | null>(() =>
        readAdminCache<Page<AdminUser>>("users:all::1")
    );
    const [failed, setFailed] = useState(false);
    const [reload, setReload] = useState(0);
    const forceRef = useRef(false);
    const firstSearchRef = useRef(true);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [actionError, setActionError] = useState("");

    const [showCreate, setShowCreate] = useState(false);
    const [form, setForm] = useState({
        full_name: "",
        email: "",
        phone: "",
        password: "",
        role: "admin" as Role,
    });
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState("");

    // Debounce the search box.
    useEffect(() => {
        if (firstSearchRef.current) {
            firstSearchRef.current = false;
            return;
        }
        const timer = setTimeout(() => {
            setQuery(search.trim());
            setPage(1);
        }, 450);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        let cancelled = false;
        const force = forceRef.current;
        forceRef.current = false;

        fetchAdminCached(
            cacheKey,
            () =>
                authed((token) =>
                    getUsers(token, {
                        role: filter === "all" ? undefined : filter,
                        search: query || undefined,
                        page,
                        size: PAGE_SIZE,
                    })
                ),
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
    }, [authed, cacheKey, filter, query, page, reload]);

    const triggerRefresh = () => {
        forceRef.current = true;
        setReload((n) => n + 1);
    };

    const roleLabel = (role: Role) =>
        ar
            ? { customer: "عميل", admin: "أدمن", super_admin: "سوبر أدمن" }[role]
            : { customer: "Customer", admin: "Admin", super_admin: "Super admin" }[role];

    const act = async (user: AdminUser, action: (token: string) => Promise<unknown>) => {
        setBusyId(user.id);
        setActionError("");
        try {
            await authed(action);
            invalidateAdminCache("users:", "overview:");
            triggerRefresh();
        } catch (error) {
            setActionError(apiError(error));
        } finally {
            setBusyId(null);
        }
    };

    const submitCreate = async (event: FormEvent) => {
        event.preventDefault();
        if (creating) return;
        setCreating(true);
        setCreateError("");
        try {
            await authed((token) =>
                createStaff(token, {
                    full_name: form.full_name.trim(),
                    email: form.email.trim(),
                    phone: form.phone.trim() || null,
                    password: form.password,
                    role: form.role,
                })
            );
            setForm({ full_name: "", email: "", phone: "", password: "", role: "admin" });
            setShowCreate(false);
            invalidateAdminCache("users:", "overview:");
            triggerRefresh();
        } catch (error) {
            setCreateError(apiError(error));
        } finally {
            setCreating(false);
        }
    };

    const pages = data ? Math.max(1, Math.ceil(data.total / data.size)) : 1;

    return (
        <div className="space-y-5 text-ink">
            <PageHeader
                title={ar ? "المستخدمين" : "Users"}
                subtitle={
                    data
                        ? ar
                            ? `${data.total} مستخدم`
                            : `${data.total} users`
                        : ar
                          ? "بنحمّل..."
                          : "Loading..."
                }
                onRefresh={triggerRefresh}
                ar={ar}
            >
                {isSuper && (
                    <button
                        type="button"
                        onClick={() => setShowCreate((value) => !value)}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-flame px-5 text-sm font-extrabold text-ink transition hover:bg-flame-deep hover:text-white"
                    >
                        <Plus size={17} />
                        {ar ? "ضيف أدمن" : "Add admin"}
                    </button>
                )}
            </PageHeader>

            {showCreate && isSuper && (
                <form
                    onSubmit={submitCreate}
                    className="rounded-[20px] border border-line bg-white p-6 shadow-sm"
                >
                    <h3 className="font-extrabold">
                        {ar ? "حساب أدمن جديد" : "New admin account"}
                    </h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <label className="block text-sm font-bold">
                            {ar ? "الاسم" : "Name"}
                            <input
                                className="input mt-1.5"
                                value={form.full_name}
                                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                                required
                                minLength={2}
                            />
                        </label>
                        <label className="block text-sm font-bold">
                            {ar ? "الإيميل" : "Email"}
                            <input
                                className="input mt-1.5"
                                type="email"
                                dir="ltr"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                required
                            />
                        </label>
                        <label className="block text-sm font-bold">
                            {ar ? "الموبايل" : "Phone"}
                            <input
                                className="input mt-1.5"
                                type="tel"
                                dir="ltr"
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            />
                        </label>
                        <label className="block text-sm font-bold">
                            {ar ? "كلمة السر" : "Password"}
                            <input
                                className="input mt-1.5"
                                type="password"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                required
                                minLength={8}
                                autoComplete="new-password"
                            />
                        </label>
                    </div>
                    {createError && (
                        <p role="alert" className="mt-4 text-sm font-bold text-red-600">
                            {createError}
                        </p>
                    )}
                    <button
                        type="submit"
                        disabled={creating}
                        className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-6 text-sm font-extrabold text-flame transition hover:opacity-90 disabled:opacity-60"
                    >
                        {creating && <Loader2 size={17} className="animate-spin" />}
                        {ar ? "اعمل الحساب" : "Create account"}
                    </button>
                </form>
            )}

            <div className="flex flex-wrap items-center gap-3">
                <FilterTabs
                    label={ar ? "فلتر بالصلاحية" : "Filter by role"}
                    value={filter}
                    onChange={(value) => {
                        setFilter(value);
                        setPage(1);
                        setData(readAdminCache<Page<AdminUser>>(`users:${value}:${query}:1`));
                    }}
                    options={[
                        { value: "all", label: ar ? "الكل" : "All" },
                        { value: "customer", label: roleLabel("customer") },
                        { value: "admin", label: roleLabel("admin") },
                        { value: "super_admin", label: roleLabel("super_admin") },
                    ]}
                />
                <label className="relative ms-auto w-full sm:w-72">
                    <Search
                        size={17}
                        className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                        className="input ps-11"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={ar ? "دوّر بالاسم أو الإيميل..." : "Search by name or email..."}
                        type="search"
                    />
                </label>
            </div>

            {actionError && (
                <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
                    {actionError}
                </p>
            )}

            <ListState
                loading={!data && !failed}
                failed={failed && !data}
                empty={Boolean(data && data.items.length === 0)}
                ar={ar}
                onRetry={triggerRefresh}
                emptyText={ar ? "مفيش مستخدمين مطابقين." : "No users match."}
            />

            {data && data.items.length > 0 && (
                <div className="overflow-x-auto rounded-[20px] border border-line bg-white shadow-sm">
                    <table className="w-full min-w-[720px] text-start text-sm">
                        <thead>
                            <tr className="border-b border-line text-muted">
                                <th className="px-5 py-4 text-start font-bold">{ar ? "المستخدم" : "User"}</th>
                                <th className="px-5 py-4 text-start font-bold">{ar ? "الموبايل" : "Phone"}</th>
                                <th className="px-5 py-4 text-start font-bold">{ar ? "الصلاحية" : "Role"}</th>
                                <th className="px-5 py-4 text-start font-bold">{ar ? "من" : "Joined"}</th>
                                <th className="px-5 py-4 text-start font-bold">{ar ? "الحالة" : "Status"}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-line">
                            {data.items.map((user) => {
                                const isMe = user.id === me?.id;
                                const canToggle =
                                    !isMe &&
                                    user.role !== "super_admin" &&
                                    (isSuper || user.role === "customer");
                                return (
                                    <tr key={user.id} className={user.is_active ? "" : "opacity-55"}>
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-flame-soft font-extrabold text-flame-deep">
                                                    {user.full_name.charAt(0).toUpperCase()}
                                                </span>
                                                <span className="min-w-0">
                                                    <strong className="block truncate">
                                                        {user.full_name}
                                                        {isMe && (
                                                            <span className="ms-2 rounded-full bg-ink px-2 py-0.5 text-[0.65rem] font-extrabold text-flame">
                                                                {ar ? "انت" : "You"}
                                                            </span>
                                                        )}
                                                    </strong>
                                                    <span className="block truncate text-muted" dir="ltr">
                                                        {user.email}
                                                    </span>
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 tabular-nums" dir="ltr">
                                            {user.phone || "—"}
                                        </td>
                                        <td className="px-5 py-4">
                                            {isSuper && !isMe && user.role !== "super_admin" ? (
                                                <select
                                                    className="input min-h-[38px] w-auto py-1"
                                                    value={user.role}
                                                    disabled={busyId === user.id}
                                                    aria-label={ar ? "صلاحية المستخدم" : "User role"}
                                                    onChange={(e) =>
                                                        act(user, (token) =>
                                                            changeUserRole(token, user.id, e.target.value as Role)
                                                        )
                                                    }
                                                >
                                                    <option value="customer">{roleLabel("customer")}</option>
                                                    <option value="admin">{roleLabel("admin")}</option>
                                                </select>
                                            ) : (
                                                <span className="rounded-full bg-flame-soft px-3 py-1 text-xs font-extrabold text-flame-deep">
                                                    {roleLabel(user.role)}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-4 text-muted">
                                            {dateTime(user.created_at, ar)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <button
                                                type="button"
                                                disabled={!canToggle || busyId === user.id}
                                                onClick={() =>
                                                    act(user, (token) =>
                                                        setUserActive(token, user.id, !user.is_active)
                                                    )
                                                }
                                                className={`min-h-[38px] rounded-full px-4 text-xs font-extrabold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                                    user.is_active
                                                        ? "bg-emerald-100 text-emerald-800 enabled:hover:bg-red-100 enabled:hover:text-red-700"
                                                        : "bg-red-100 text-red-700 enabled:hover:bg-emerald-100 enabled:hover:text-emerald-800"
                                                }`}
                                                title={
                                                    canToggle
                                                        ? user.is_active
                                                            ? ar
                                                                ? "دوس عشان توقف الحساب"
                                                                : "Click to disable"
                                                            : ar
                                                              ? "دوس عشان تفعّل الحساب"
                                                              : "Click to enable"
                                                        : undefined
                                                }
                                            >
                                                {busyId === user.id ? (
                                                    <Loader2 size={15} className="animate-spin" />
                                                ) : user.is_active ? (
                                                    ar ? "شغال" : "Active"
                                                ) : ar ? (
                                                    "موقوف"
                                                ) : (
                                                    "Disabled"
                                                )}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <Pagination page={page} pages={pages} onPage={setPage} ar={ar} />
        </div>
    );
}
