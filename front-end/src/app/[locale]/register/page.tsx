import GuestGuard from "@/app/Components/Auth/GuestGuard/GuestGuard";
import Register from "@/app/Components/Auth/Register/Register";

export default function RegisterPage() {
    return (
        <GuestGuard>
            <Register />
        </GuestGuard>
    );
}
