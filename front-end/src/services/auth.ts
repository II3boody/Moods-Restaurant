
import api from "@/lib/axios";
import type {
    RegisterPayload,
    LoginPayload,
    User,
    AuthTokens,
} from "@/types/auth";

// Register
export async function registerUser(
    payload: RegisterPayload
): Promise<User> {
    const response = await api.post<User>(
        "/auth/register",
        payload
    );

    return response.data;
}

// Login
export async function loginUser(
    payload: LoginPayload
): Promise<AuthTokens> {
    const formData = new URLSearchParams();

    formData.append("username", payload.username);
    formData.append("password", payload.password);

    const response = await api.post<AuthTokens>(
        "/auth/login",
        formData,
        {
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
        }
    );

    return response.data;
}

// Refresh Token
export async function refreshAuthToken(
    refreshToken: string
): Promise<AuthTokens> {
    const response = await api.post<AuthTokens>(
        "/auth/refresh",
        {
            refresh_token: refreshToken,
        }
    );

    return response.data;
}

// Get User
export async function getCurrentUser(
    accessToken: string
): Promise<User> {
    const response = await api.get<User>(
        "/auth/me",
        {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        }
    );

    return response.data;
}

// Forgot password
export async function requestPasswordReset(email: string): Promise<void> {
    await api.post("/auth/forgot-password", { email });
}

// Reset password
export async function resetPassword(token: string, newPassword: string): Promise<void> {
    await api.post("/auth/reset-password", { token, new_password: newPassword });
}
