import GuestGuard from "@/app/Components/Auth/GuestGuard/GuestGuard";
import Login from "@/app/Components/Auth/Login/login";

export default function LoginPage() {
    return (
        <GuestGuard>
            <Login />
        </GuestGuard>
    );
}
