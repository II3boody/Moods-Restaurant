"use client";

import { useEffect, useState, type FormEvent } from "react";
import { KeyRound, Loader2, MoonStar, Pencil, UserRound, X } from "lucide-react";
import useAuth from "@/context/Auth/useAuth";
import useAuthed from "@/hooks/useAuthed";
import api from "@/lib/axios";
import { apiError } from "@/services/catalog";
import ThemeToggle from "@/app/Components/ThemeToggle/ThemeToggle";
import styles from "./CustomerDashboard.module.scss";

const input =
    "mt-1.5 w-full rounded-2xl border border-line bg-cream px-4 py-3 text-sm outline-none transition focus:border-flame focus:bg-white disabled:cursor-default disabled:opacity-80";
const label = "block text-sm font-bold";
const saveButton =
    "inline-flex min-h-[44px] items-center gap-2 rounded-full bg-flame px-6 text-sm font-extrabold text-ink transition hover:bg-flame-deep hover:text-white disabled:cursor-not-allowed disabled:opacity-60";

function Feedback({ message, error }: { message: string; error: string }) {
    if (error)
        return (
            <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
                {error}
            </p>
        );
    if (message)
        return (
            <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
                {message}
            </p>
        );
    return null;
}

/** Profile details + OTP password change, same rules as the admin side. */
export default function AccountSection({ ar }: { ar: boolean }) {
    const { user, refreshUser } = useAuth();
    const authed = useAuthed();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [editing, setEditing] = useState(false);
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileMessage, setProfileMessage] = useState("");
    const [profileError, setProfileError] = useState("");

    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [resendIn, setResendIn] = useState(0);
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [savingPassword, setSavingPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    useEffect(() => {
        if (user) {
            setFullName(user.full_name ?? "");
            setEmail(user.email ?? "");
            setPhone(user.phone ?? "");
        }
    }, [user]);

    useEffect(() => {
        if (resendIn <= 0) return;
        const timer = setTimeout(() => setResendIn((v) => v - 1), 1000);
        return () => clearTimeout(timer);
    }, [resendIn]);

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
            setEditing(false);
            setProfileMessage(ar ? "اتحفظت بياناتك." : "Your details are saved.");
        } catch (e) {
            setProfileError(apiError(e));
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
            setOtpSent(true);
            setResendIn(60);
            setPasswordMessage(
                ar
                    ? `بعتنا كود من 6 أرقام على ${data.email_hint}، صالح 10 دقايق.`
                    : `We sent a 6-digit code to ${data.email_hint}. It is valid for 10 minutes.`
            );
        } catch (e) {
            setPasswordError(apiError(e));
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
                ar ? "اكتب الكود اللي وصلك على الإيميل (6 أرقام)." : "Enter the 6-digit code we emailed you."
            );
            return;
        }
        if (newPassword.length < 8) {
            setPasswordError(
                ar ? "كلمة السر الجديدة لازم تكون 8 حروف على الأقل." : "The new password must be at least 8 characters."
            );
            return;
        }
        if (newPassword !== confirmPassword) {
            setPasswordError(
                ar ? "كلمة السر الجديدة وتأكيدها مش زي بعض." : "The new password and its confirmation don't match."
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
            setOtpSent(false);
            setNewPassword("");
            setConfirmPassword("");
            setPasswordMessage(ar ? "كلمة السر اتغيرت." : "Your password has been changed.");
        } catch (e) {
            setPasswordError(apiError(e));
        } finally {
            setSavingPassword(false);
        }
    };

    const cancelEditing = () => {
        if (user) {
            setFullName(user.full_name ?? "");
            setEmail(user.email ?? "");
            setPhone(user.phone ?? "");
        }
        setEditing(false);
        setProfileError("");
    };

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            <section className={`${styles.card} ${styles.rise} lg:col-span-2`}>
                <h2 className="mb-4 flex items-center gap-2.5 font-extrabold">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-flame-soft text-flame-deep">
                        <MoonStar size={19} />
                    </span>
                    {ar ? "إعدادات المظهر" : "Appearance settings"}
                </h2>
                <ThemeToggle ar={ar} />
            </section>
            <section className={`${styles.card} ${styles.rise}`}>
                <div className="flex items-center justify-between gap-3">
                    <h2 className="flex items-center gap-2.5 font-extrabold">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-flame-soft text-flame-deep">
                            <UserRound size={19} />
                        </span>
                        {ar ? "بياناتك" : "Your details"}
                    </h2>
                    {!editing && (
                        <button
                            type="button"
                            onClick={() => setEditing(true)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-line px-4 text-sm font-extrabold text-muted transition hover:border-flame hover:text-ink"
                        >
                            <Pencil size={15} />
                            {ar ? "عدّل" : "Edit"}
                        </button>
                    )}
                </div>
                <form onSubmit={saveProfile} className="mt-5 space-y-4">
                    <label className={label}>
                        {ar ? "الاسم" : "Name"}
                        <input className={input} value={fullName} required minLength={2}
                            onChange={(e) => setFullName(e.target.value)} autoComplete="name" disabled={!editing} />
                    </label>
                    <label className={label}>
                        {ar ? "الإيميل" : "Email"}
                        <input className={input} type="email" dir="ltr" value={email} required
                            onChange={(e) => setEmail(e.target.value)} autoComplete="email" disabled={!editing} />
                        <span className="mt-1 block text-xs font-semibold text-muted">
                            {ar
                                ? "ده الإيميل اللي بيوصله تأكيد الطلب وكود تغيير كلمة السر."
                                : "Order confirmations and password codes are sent here."}
                        </span>
                    </label>
                    <label className={label}>
                        {ar ? "رقم الموبايل" : "Phone"}
                        <input className={input} dir="ltr" inputMode="tel" value={phone}
                            onChange={(e) => setPhone(e.target.value)} autoComplete="tel" disabled={!editing} />
                    </label>
                    <Feedback message={profileMessage} error={profileError} />
                    {editing && (
                        <div className="flex flex-wrap gap-2">
                            <button type="submit" className={saveButton} disabled={savingProfile}>
                                {savingProfile && <Loader2 size={16} className="animate-spin" />}
                                {ar ? "احفظ التعديلات" : "Save changes"}
                            </button>
                            <button
                                type="button"
                                onClick={cancelEditing}
                                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-line px-5 text-sm font-extrabold text-muted transition hover:border-flame hover:text-ink"
                            >
                                <X size={15} />
                                {ar ? "إلغاء" : "Cancel"}
                            </button>
                        </div>
                    )}
                </form>
            </section>

            <section className={`${styles.card} ${styles.rise}`} style={{ animationDelay: "80ms" }}>
                <h2 className="flex items-center gap-2.5 font-extrabold">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-flame-soft text-flame-deep">
                        <KeyRound size={19} />
                    </span>
                    {ar ? "كلمة السر" : "Password"}
                </h2>
                <p className="mt-2 text-sm text-muted">
                    {ar
                        ? "بنبعتلك كود تأكيد على إيميلك الأول، وبعدين تغيّرها."
                        : "We email you a confirmation code first, then you set the new password."}
                </p>
                <form onSubmit={savePassword} className="mt-5 space-y-4">
                    <button
                        type="button"
                        onClick={requestOtp}
                        disabled={sendingOtp || resendIn > 0}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 text-sm font-extrabold text-flame transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {sendingOtp && <Loader2 size={16} className="animate-spin" />}
                        {otpSent
                            ? resendIn > 0
                                ? ar ? `ابعت كود جديد بعد ${resendIn} ثانية` : `Resend code in ${resendIn}s`
                                : ar ? "ابعت كود جديد" : "Send a new code"
                            : ar ? "ابعتلي كود التأكيد" : "Email me a code"}
                    </button>
                    <label className={label}>
                        {ar ? "كود التأكيد (OTP)" : "Confirmation code (OTP)"}
                        <input
                            className={`${input} text-center text-lg font-extrabold tracking-[0.4em]`}
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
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
                            <input className={input} type="password" value={newPassword} required minLength={8}
                                onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" />
                        </label>
                        <label className={label}>
                            {ar ? "تأكيد كلمة السر" : "Confirm new password"}
                            <input className={input} type="password" value={confirmPassword} required minLength={8}
                                onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" />
                        </label>
                    </div>
                    <Feedback message={passwordMessage} error={passwordError} />
                    <button type="submit" className={saveButton} disabled={savingPassword}>
                        {savingPassword && <Loader2 size={16} className="animate-spin" />}
                        {ar ? "غيّر كلمة السر" : "Change password"}
                    </button>
                </form>
            </section>
        </div>
    );
}
