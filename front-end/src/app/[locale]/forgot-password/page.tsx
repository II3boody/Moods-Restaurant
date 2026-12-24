import ForgotPassword from "@/app/Components/Auth/ForgotPassword/ForgotPassword";
import GuestGuard from "@/app/Components/Auth/GuestGuard/GuestGuard";

export default function ForgotPasswordPage() {
    return (
        <GuestGuard>
            <ForgotPassword />
        </GuestGuard>
    );
}
