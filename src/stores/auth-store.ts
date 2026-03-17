import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import Cookies from 'js-cookie';
import { tokenStorage } from '@/lib/api/client';
import type { User, UserRole } from '@/types';

// Custom cookie storage for Zustand persist
const cookieStorage = {
    getItem: (name: string) => {
        if (typeof window === 'undefined') return null;
        const value = Cookies.get(name);
        return value || null;
    },
    setItem: (name: string, value: string) => {
        if (typeof window === 'undefined') return;
        Cookies.set(name, value, {
            expires: 30,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
        });
    },
    removeItem: (name: string) => {
        if (typeof window === 'undefined') return;
        Cookies.remove(name, { path: '/' });
    },
};

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    isHydrated: boolean;
}

interface AuthActions {
    setAuth: (user: User, accessToken: string, refreshToken: string) => void;
    setUser: (user: User | null) => void;
    setLoading: (isLoading: boolean) => void;
    setHydrated: (isHydrated: boolean) => void;
    logout: () => void;
    hasRole: (role: UserRole) => boolean;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
    persist(
        (set, get) => ({
            // Initial state
            user: null,
            isAuthenticated: false,
            isLoading: true,
            isHydrated: false,

            // Actions

            //Đoạn này đang bị lưu hết vào cookies, cải tiến lưu toke và role vào cookies thôi, data lưu localStorage
            setAuth: (user, accessToken, refreshToken) => {
                tokenStorage.setTokens(accessToken, refreshToken);
                set({
                    user,
                    isAuthenticated: true,
                    isLoading: false,
                });
            },

            setUser: (user) => set({
                user,
                isAuthenticated: !!user,
                isLoading: false,
            }),

            setLoading: (isLoading) => set({ isLoading }),

            setHydrated: (isHydrated) => set({ isHydrated }),

            logout: () => {
                tokenStorage.clearTokens();
                set({
                    user: null,
                    isAuthenticated: false,
                    isLoading: false,
                });
            },

            hasRole: (role) => {
                const { user } = get();
                return user?.role === role;
            },
        }),
        {
            name: 'jobify-auth',
            storage: createJSONStorage(() => cookieStorage),
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
            }),
            onRehydrateStorage: () => (state) => {
                state?.setHydrated(true);
                state?.setLoading(false);
            },
        }
    )
);
