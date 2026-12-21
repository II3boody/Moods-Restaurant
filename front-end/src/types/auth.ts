
export type RegisterPayload = {
    full_name: string;
    email: string;
    phone: string;
    password: string;
};

export type LoginPayload = {
    username: string;
    password: string;
};

export type UserRole = "customer" | "admin" | "super_admin";

export type User = {
    id: number;
    full_name: string;
    email: string;
    phone: string | null;
    role: UserRole;
    is_active: boolean;
    created_at: string;
};

export type AuthTokens = {
    access_token: string;
    refresh_token: string;
    token_type: string;
};
