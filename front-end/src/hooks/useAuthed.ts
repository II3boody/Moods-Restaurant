"use client";

import { useCallback } from "react";
import { isAxiosError } from "axios";
import useAuth from "@/context/Auth/useAuth";
import { getAccessToken } from "@/lib/auth-storage";

// Runs an API call with the access token; retries once with a fresh token on 401.
export default function useAuthed() {
    const { refreshUser } = useAuth();

    return useCallback(
        async <T,>(request: (token: string) => Promise<T>) => {
            try {
                return await request(getAccessToken() ?? "");
            } catch (error) {
                if (!isAxiosError(error) || error.response?.status !== 401) throw error;
                await refreshUser();
                return request(getAccessToken() ?? "");
            }
        },
        [refreshUser]
    );
}
