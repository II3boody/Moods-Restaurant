import { createContext } from "react";

import type {
    User,
    LoginPayload,
    RegisterPayload,
} from "@/types/auth";

export type AuthState = {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
};

export type AuthContextType = AuthState & {
    login: (payload: LoginPayload) => Promise<void>;
    register: (payload: RegisterPayload) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;

}

export const AuthContext = createContext<AuthContextType | null>(null);