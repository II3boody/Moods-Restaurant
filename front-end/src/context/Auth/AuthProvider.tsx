
"use client";

import { useState, type ReactNode, useEffect, useCallback, useMemo, useRef } from "react";
import { AuthContext } from "./AuthContext";
import type { AuthState } from "./AuthContext";
import type { AuthTokens, LoginPayload, RegisterPayload, User } from "@/types/auth";
import { loginUser, getCurrentUser, registerUser, refreshAuthToken } from "@/services/auth";
import { isAxiosError } from "axios";
import {
    saveTokens,
    getAccessToken,
    getRefreshToken,
    clearTokens,
} from "@/lib/auth-storage";
import { clearAdminCache } from "@/lib/admin-cache";

type AuthProviderProps = {
    children: ReactNode;
};

type ResolveAuthResult = {
    user: User | null;
    tokens: AuthTokens | null;
    shouldClearTokens: boolean;
};

async function resolveAuth(): Promise<ResolveAuthResult> {
    const accessToken = getAccessToken();
    const refreshToken = getRefreshToken();

    if (!accessToken && !refreshToken) {
        return {
            user: null,
            tokens: null,
            shouldClearTokens: false,
        };
    }

    if (accessToken) {
        try {
            const user = await getCurrentUser(accessToken);

            return {
                user,
                tokens: null,
                shouldClearTokens: false,
            };
        } catch (error) {
            if (!isAxiosError(error) || error.response?.status !== 401) {
                throw error;
            }
        }
    }

    if (!refreshToken) {
        return {
            user: null,
            tokens: null,
            shouldClearTokens: true,
        };
    }

    try {
        const tokens = await refreshAuthToken(refreshToken);
        const user = await getCurrentUser(tokens.access_token);

        return {
            user,
            tokens,
            shouldClearTokens: false,
        };
    } catch (error) {
        if (isAxiosError(error) && error.response?.status === 401) {
            return {
                user: null,
                tokens: null,
                shouldClearTokens: true,
            };
        }

        throw error;
    }
}

export default function AuthProvider({ children }: AuthProviderProps) {
    const initPromiseRef = useRef<Promise<ResolveAuthResult> | null>(null);
    const authVersionRef = useRef(0);

    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        isAuthenticated: false,
        isLoading: true,
    });

    const resolveAuthPromise = useCallback(() => {
        if (!initPromiseRef.current) {
            initPromiseRef.current = resolveAuth().finally(() => {
                initPromiseRef.current = null;
            });
        }

        return initPromiseRef.current;
    }, []);

    const updateAuthState = useCallback((user: User) => {
        setAuthState({
            user,
            isAuthenticated: true,
            isLoading: false,
        });
    }, []);

    const logout = useCallback(() => {
        authVersionRef.current++;

        clearTokens();
        clearAdminCache();

        setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
        });
    }, []);

    const authenticateWithTokens = useCallback(async (
        tokens: AuthTokens,
        authVersion: number
    ) => {
        if (authVersion !== authVersionRef.current) return;

        saveTokens(tokens);

        try {
            const user = await getCurrentUser(tokens.access_token);

            if (authVersion !== authVersionRef.current) return;

            updateAuthState(user);
        } catch (error) {
            if (authVersion !== authVersionRef.current) return;

            if (isAxiosError(error) && error.response?.status === 401) {
                logout();
            } else {
                setAuthState((prev) => ({
                    ...prev,
                    isLoading: false,
                }));
            }

            throw error;
        }
    }, [updateAuthState, logout]);

    const login = useCallback(async (payload: LoginPayload) => {
        const authVersion = ++authVersionRef.current;

        const tokens = await loginUser(payload);

        await authenticateWithTokens(tokens, authVersion);
    }, [authenticateWithTokens]);

    const register = useCallback(async (payload: RegisterPayload) => {
        const authVersion = ++authVersionRef.current;

        await registerUser(payload);

        if (authVersion !== authVersionRef.current) return;

        const tokens = await loginUser({
            username: payload.email,
            password: payload.password,
        });

        await authenticateWithTokens(tokens, authVersion);
    }, [authenticateWithTokens]);

    const refreshUser = useCallback(async () => {
        const authVersion = authVersionRef.current;

        try {
            const result = await resolveAuthPromise();

            if (authVersion !== authVersionRef.current) return;

            if (result.tokens) {
                saveTokens(result.tokens);
            }

            if (result.shouldClearTokens) {
                clearTokens();
            }

            if (result.user) {
                updateAuthState(result.user);
            } else {
                setAuthState({
                    user: null,
                    isAuthenticated: false,
                    isLoading: false,
                });
            }
        } catch {
            if (authVersion !== authVersionRef.current) return;

            setAuthState((prev) => ({
                ...prev,
                isLoading: false,
            }));
        }
    }, [resolveAuthPromise, updateAuthState]);

    useEffect(() => {
        let cancelled = false;
        const authVersion = authVersionRef.current;

        const init = async () => {
            try {
                const result = await resolveAuthPromise();

                if (authVersion !== authVersionRef.current) return;
                if (cancelled) return;

                if (result.tokens) {
                    saveTokens(result.tokens);
                }

                if (result.shouldClearTokens) {
                    clearTokens();
                }

                if (result.user) {
                    updateAuthState(result.user);
                } else {
                    setAuthState({
                        user: null,
                        isAuthenticated: false,
                        isLoading: false,
                    });
                }
            } catch {
                if (authVersion !== authVersionRef.current) return;

                if (!cancelled) {
                    setAuthState((prev) => ({
                        ...prev,
                        isLoading: false,
                    }));
                }
            }
        };

        void init();

        return () => {
            cancelled = true;
        };
    }, [resolveAuthPromise, updateAuthState]);

    const value = useMemo(() => ({
        ...authState,
        login,
        register,
        logout,
        refreshUser,
    }), [authState, login, register, logout, refreshUser]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
