import { Suspense } from "react";
import ResetPassword from "@/app/Components/Auth/ResetPassword/ResetPassword";

// من غير GuestGuard: اللينك لازم يفتح حتى لو المستخدم مسجل دخول
export default function ResetPasswordPage() {
    return (
        <Suspense>
            <ResetPassword />
        </Suspense>
    );
}
