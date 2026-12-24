"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
    Check,
    KeyRound,
    Loader2,
    MonitorSmartphone,
    Store,
    UserRound,
} from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import useAuth from "@/context/Auth/useAuth";
import useAuthed from "@/hooks/useAuthed";
import api from "@/lib/axios";
import { apiError } from "@/services/catalog";
import { getSiteSettings, updateSiteSettings, type SiteSettings } from "@/services/settings";
import ThemeToggle from "@/app/Components/ThemeToggle/ThemeToggle";
import {
    fetchAdminCached,
    readAdminCache,
    writeAdminCache,
} from "@/lib/admin-cache";

const PAGE_SIZE_KEY = "moods-admin-page-size";
const card = "rounded-[20px] border border-line bg-white p-6 shadow-sm";
const label = "block text-sm font-bold text-ink";
const saveButton =
    "inline-flex min-h-[44px] items-center gap-2 rounded-full bg-flame px-6 text-sm font-extrabold text-ink transition hover:bg-flame-deep hover:text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

/**
 * Everything an admin can actually change, in three simple cards:
 * account details, password, and dashboard display preferences.
 */
export default function Settings() {
    const t = useTranslations("Admin.Pages.settings");
    const locale = useLocale();
    const ar = locale === "ar";
    const router = useRouter();
    const pathname = usePathname();
    const { user, refreshUser } = useAuth();
    const authed = useAuthed();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileMessage, setProfileMessage] = useState("");
    const [profileError, setProfileError] = useState("");

    const [otp, setOtp] = useState("");
    const [otpSentTo, setOtpSentTo] = useState("");
    const [sendingOtp, setSendingOtp] = useState(false);
    const [resendIn, setResendIn] = useState(0);
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [savingPassword, setSavingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const [deliveryFee, setDeliveryFee] = useState(() => {
        const cached = readAdminCache<SiteSettings>("settings:site");
        return String(cached?.delivery_fee ?? 0);
    });
    const [ordersEmail, setOrdersEmail] = useState(() => {
        const cached = readAdminCache<SiteSettings>("settings:site");
        return cached?.orders_email ?? "";
    });
    const [savingRestaurant, setSavingRestaurant] = useState(false);
    const [restaurantMessage, setRestaurantMessage] = useState("");
    const [restaurantError, setRestaurantError] = useState("");

    const [size, setSize] = useState("50");
    const [displaySaved, setDisplaySaved] = useState(false);

    useEffect(() => {
        if (resendIn <= 0) return;
        const timer = setTimeout(() => setResendIn((value) => value - 1), 1000);
        return () => clearTimeout(timer);
    }, [resendIn]);

    useEffect(() => {
        if (user) {
            setFullName(user.full_name ?? "");
            setEmail(user.email ?? "");
            setPhone(user.phone ?? "");
        }
    }, [user]);

    useEffect(() => {
        try {
            setSize(localStorage.getItem(PAGE_SIZE_KEY) || "50");
        } catch {
            // Private mode: the default still works.
        }
    }, []);

    const saveProfile = async (event: FormEvent) => {
        event.preventDefault();
        if (savingProfile) return;
        setSavingProfile(true);
        setProfileMessage("");
        setProfileError("");
        try {
            await authed((token) =>
                api.patch(
                    "/auth/me",
                    {
                        full_name: fullName.trim(),
                        email: email.trim(),
                        phone: phone.trim() || null,
                    },
                    { headers: { Authorization: `Bearer ${token}` } }
                )
            );
            await refreshUser();
            setProfileMessage(ar ? "اتحفظت بياناتك." : "Your details are saved.");
        } catch (error) {
            setProfileError(apiError(error));
        } finally {
            setSavingProfile(false);
        }
    };

    const requestOtp = async () => {
        if (sendingOtp || resendIn > 0) return;
        setSendingOtp(true);
        setPasswordMessage("");
        setPasswordError("");
        try {
            const { data } = await authed((token) =>
                api.post<{ email_hint: string }>(
                    "/auth/change-password/request-otp",
                    null,
                    { headers: { Authorization: `Bearer ${token}` } }
                )
            );
            setOtpSentTo(data.email_hint);
            setResendIn(60);
            setPasswordMessage(
                ar
                    ? `بعتنا كود من 6 أرقام على ${data.email_hint}، صالح 10 دقايق.`
                    : `We sent a 6-digit code to ${data.email_hint}. It is valid for 10 minutes.`
            );
        } catch (error) {
            setPasswordError(apiError(error));
        } finally {
            setSendingOtp(false);
        }
    };

    const savePassword = async (event: FormEvent) => {
        event.preventDefault();
        if (savingPassword) return;
        setPasswordMessage("");
        setPasswordError("");
        if (!/^\d{6}$/.test(otp.trim())) {
            setPasswordError(
                ar
                    ? "اكتب الكود اللي وصلك على الإيميل (6 أرقام)."
                    : "Enter the 6-digit code we emailed you."
            );
            return;
        }
        if (newPassword.length < 8) {
            setPasswordError(
                ar
                    ? "كلمة السر الجديدة لازم تكون 8 حروف على الأقل."
                    : "The new password must be at least 8 characters."
            );
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError(
                ar
                    ? "كلمة السر الجديدة وتأكيدها مش زي بعض."
                    : "The new password and its confirmation don't match."
            );
            return;
        }
        setSavingPassword(true);
        try {
            await authed((token) =>
                api.post(
                    "/auth/change-password",
                    { otp: otp.trim(), new_password: newPassword },
                    { headers: { Authorization: `Bearer ${token}` } }
                )
            );
            setOtp("");
            setOtpSentTo("");
            setNewPassword("");
            setConfirmPassword("");
            setPasswordMessage(
                ar ? "كلمة السر اتغيرت." : "Your password has been changed."
            );
        } catch (error) {
            setPasswordError(apiError(error));
        } finally {
            setSavingPassword(false);
        }
    };

    useEffect(() => {
        fetchAdminCached("settings:site", () =>
            authed((token) => getSiteSettings(token))
        )
            .then((settings) => {
                setDeliveryFee(String(settings.delivery_fee ?? 0));
                setOrdersEmail(settings.orders_email ?? "");
            })
            .catch(() => {
                // Older back-end without settings: card still renders.
            });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const saveRestaurant = async (event: FormEvent) => {
        event.preventDefault();
        if (savingRestaurant) return;
        setSavingRestaurant(true);
        setRestaurantMessage("");
        setRestaurantError("");
        try {
            const saved = await authed((token) =>
                updateSiteSettings(token, {
                    delivery_fee: Number(deliveryFee) || 0,
                    orders_email: ordersEmail.trim() || null,
                })
            );
            writeAdminCache("settings:site", saved);
            setDeliveryFee(String(saved.delivery_fee));
            setOrdersEmail(saved.orders_email ?? "");
            setRestaurantMessage(
                ar ? "اتحفظت إعدادات المطعم." : "Restaurant settings saved."
            );
        } catch (error) {
            setRestaurantError(apiError(error));
        } finally {
            setSavingRestaurant(false);
        }
    };

    const changeSize = (value: string) => {
        setSize(value);
        try {
            localStorage.setItem(PAGE_SIZE_KEY, value);
            setDisplaySaved(true);
        } catch {
            setDisplaySaved(false);
        }
    };

    const sectionTitle = (icon: ReactNode, title: string, hint: string) => (
        <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-flame-soft text-flame-deep">
                {icon}
            </span>
            <div>
                <h3 className="font-extrabold">{title}</h3>
                <p className="mt-0.5 text-sm text-muted">{hint}</p>
            </div>
        </div>
    );

    const feedback = (message: string, error: string) => (
        <>
            {message && (
                <p role="status" className="flex items-center gap-2 text-sm font-bold text-emerald-700">
                    <Check size={16} /> {message}
                </p>
            )}
            {error && (
                <p role="alert" className="text-sm font-bold text-red-600">
                    {error}
                </p>
            )}
        </>
    );

    return (
        <div className="mx-auto w-full max-w-5xl space-y-5 text-ink">
            <div>
                <h2 className="text-2xl font-extrabold">{t("title")}</h2>
                <p className="mt-1 text-sm text-muted">
                    {ar
                        ? "كل اللي تقدر تعدّله في مكان واحد: حسابك، كلمة السر، وتفضيلات العرض."
                        : "Everything you can change, in one place: your account, password, and display preferences."}
                </p>
            </div>

            <div className="grid items-start gap-5 lg:grid-cols-2">
            {/* Account */}
            <section className={card}>
                {sectionTitle(
                    <UserRound size={19} />,
                    ar ? "حسابك" : "Your account",
                    ar ? "الاسم والموبايل اللي بيظهروا في الداشبورد." : "The name and phone shown across the dashboard."
                )}
                <form onSubmit={saveProfile} className="mt-5 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className={label}>
                            {ar ? "الاسم" : "Name"}
                            <input
                                className="input mt-1.5"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                required
                                minLength={2}
                                maxLength={120}
                                autoComplete="name"
                            />
                        </label>
                        <label className={label}>
                            {ar ? "الموبايل" : "Phone"}
                            <input
                                className="input mt-1.5"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                type="tel"
                                inputMode="tel"
                                dir="ltr"
                                maxLength={30}
                                autoComplete="tel"
                                placeholder="+20 100 000 0000"
                            />
                        </label>
                    </div>
                    <label className={label}>
                        {ar ? "الإيميل" : "Email"}
                        <input
                            className="input mt-1.5"
                            type="email"
                            dir="ltr"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                        <span className="mt-1 block text-xs font-semibold text-muted">
                            {ar
                                ? "ده الإيميل اللي بيوصله كود تغيير كلمة السر، خليه إيميل حقيقي بتفتحه."
                                : "Password change codes are sent here, so keep it a real inbox you open."}
                        </span>
                    </label>
                    <dl className="grid gap-4 text-sm sm:grid-cols-2">
                        <div>
                            <dt className="font-bold">{ar ? "الصلاحية" : "Role"}</dt>
                            <dd className="mt-1 text-muted">{user?.role || "—"}</dd>
                        </div>
                    </dl>
                    {feedback(profileMessage, profileError)}
                    <button type="submit" className={saveButton} disabled={savingProfile}>
                        {savingProfile && <Loader2 size={17} className="animate-spin" />}
                        {ar ? "احفظ البيانات" : "Save details"}
                    </button>
                </form>
            </section>

            {/* Password */}
            <section className={card}>
                {sectionTitle(
                    <KeyRound size={19} />,
                    ar ? "كلمة السر" : "Password",
                    ar ? "بنبعتلك كود تأكيد على إيميلك الأول، وبعدين تغيّرها." : "We email you a confirmation code first, then you set the new password."
                )}
                <form onSubmit={savePassword} className="mt-5 space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={requestOtp}
                            disabled={sendingOtp || resendIn > 0}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 text-sm font-extrabold text-flame transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {sendingOtp && <Loader2 size={17} className="animate-spin" />}
                            {otpSentTo
                                ? resendIn > 0
                                    ? ar
                                        ? `ابعت كود جديد بعد ${resendIn} ثانية`
                                        : `Resend code in ${resendIn}s`
                                    : ar
                                      ? "ابعت كود جديد"
                                      : "Send a new code"
                                : ar
                                  ? "ابعتلي كود التأكيد"
                                  : "Email me a code"}
                        </button>
                        <span className="text-sm text-muted">
                            {ar
                                ? `الكود بيتبعت على إيميل حسابك (${user?.email ?? ""}).`
                                : `The code goes to your account email (${user?.email ?? ""}).`}
                        </span>
                    </div>

                    <label className={label}>
                        {ar ? "كود التأكيد (OTP)" : "Confirmation code (OTP)"}
                        <input
                            className="input mt-1.5 text-center text-lg font-extrabold tracking-[0.4em]"
                            value={otp}
                            onChange={(e) =>
                                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                            }
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            placeholder="------"
                            dir="ltr"
                            required
                        />
                    </label>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className={label}>
                            {ar ? "كلمة السر الجديدة" : "New password"}
                            <input
                                className="input mt-1.5"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                minLength={8}
                                autoComplete="new-password"
                            />
                        </label>
                        <label className={label}>
                            {ar ? "تأكيد كلمة السر" : "Confirm new password"}
                            <input
                                className="input mt-1.5"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                minLength={8}
                                autoComplete="new-password"
                            />
                        </label>
                    </div>
                    {feedback(passwordMessage, passwordError)}
                    <button type="submit" className={saveButton} disabled={savingPassword}>
                        {savingPassword && <Loader2 size={17} className="animate-spin" />}
                        {ar ? "غيّر كلمة السر" : "Change password"}
                    </button>
                </form>
            </section>

            {/* Restaurant: delivery fee + where order emails go (super admin) */}
            {user?.role === "super_admin" && (
            <section className={`${card} lg:col-span-2`}>
                {sectionTitle(
                    <Store size={19} />,
                    ar ? "المطعم والتوصيل" : "Restaurant & delivery",
                    ar
                        ? "سعر التوصيل بيتحسب على كل طلب، وكل طلب جديد بيتبعت بكل تفاصيله على الإيميل ده."
                        : "The delivery fee is added to every order, and each new order is emailed in full to this address."
                )}
                <form onSubmit={saveRestaurant} className="mt-5 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className={label}>
                            {ar ? "سعر التوصيل (جنيه)" : "Delivery fee (EGP)"}
                            <input
                                className="input mt-1.5"
                                type="number"
                                min={0}
                                max={10000}
                                step="0.5"
                                inputMode="decimal"
                                value={deliveryFee}
                                onChange={(e) => setDeliveryFee(e.target.value)}
                                required
                            />
                            <span className="mt-1 block text-xs font-semibold text-muted">
                                {ar ? "اكتب 0 لو التوصيل مجاني." : "Use 0 for free delivery."}
                            </span>
                        </label>
                        <label className={label}>
                            {ar ? "إيميل استقبال الطلبات" : "Orders email"}
                            <input
                                className="input mt-1.5"
                                type="email"
                                dir="ltr"
                                value={ordersEmail}
                                onChange={(e) => setOrdersEmail(e.target.value)}
                                placeholder="orders@moods.com"
                                autoComplete="email"
                            />
                            <span className="mt-1 block text-xs font-semibold text-muted">
                                {ar
                                    ? "العميل بيوصله تأكيد على إيميله هو كمان."
                                    : "Customers also get a confirmation at their own email."}
                            </span>
                        </label>
                    </div>
                    {feedback(restaurantMessage, restaurantError)}
                    <button type="submit" className={saveButton} disabled={savingRestaurant}>
                        {savingRestaurant && <Loader2 size={17} className="animate-spin" />}
                        {ar ? "احفظ إعدادات المطعم" : "Save restaurant settings"}
                    </button>
                </form>
            </section>
            )}

            {/* Display */}
            <section className={`${card} lg:col-span-2`}>
                {sectionTitle(
                    <MonitorSmartphone size={19} />,
                    ar ? "تفضيلات العرض" : "Display",
                    ar ? "بتتحفظ على المتصفح ده بس." : "Saved in this browser only."
                )}
                <div className="mt-5 border-b border-line pb-5">
                    <ThemeToggle ar={ar} />
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <label className={label}>
                        {ar ? "لغة الداشبورد" : "Dashboard language"}
                        <select
                            className="input mt-1.5"
                            value={locale}
                            onChange={(e) =>
                                router.replace(pathname, { locale: e.target.value })
                            }
                        >
                            <option value="ar">العربية</option>
                            <option value="en">English</option>
                        </select>
                    </label>
                    <label className={label}>
                        {ar ? "عدد المنتجات في الصفحة" : "Products per page"}
                        <select
                            className="input mt-1.5"
                            value={size}
                            onChange={(e) => changeSize(e.target.value)}
                        >
                            <option>20</option>
                            <option>50</option>
                            <option>100</option>
                        </select>
                    </label>
                </div>
                {displaySaved && (
                    <p role="status" className="mt-4 flex items-center gap-2 text-sm font-bold text-emerald-700">
                        <Check size={16} />
                        {ar ? "اتحفظ على المتصفح ده." : "Saved in this browser."}
                    </p>
                )}
            </section>
            </div>
        </div>
    );
}
