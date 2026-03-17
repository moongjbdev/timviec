'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { authApi, usersApi } from '@/lib/api';
import { tokenStorage } from '@/lib/api/client';
import { useAuthStore } from '@/stores';
import type { LoginRequest, RegisterRequest } from '@/types';
import { ROUTES } from '@/constants';

export function useAuth() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { user, isAuthenticated, isLoading, setAuth, setUser, logout: storeLogout } = useAuthStore();

    // Login mutation
    const loginMutation = useMutation({
        mutationFn: authApi.login,
        onSuccess: (response) => {
            const { access_token, refresh_token, userId, email, fullName, avatarUrl, role, emailVerified } = response.data;
            setAuth(
                { id: userId, email, fullName, avatarUrl, role, emailVerified },
                access_token,
                refresh_token
            );
            queryClient.invalidateQueries({ queryKey: ['auth'] });

            // Redirect based on role
            if (role === 'ADMIN') {
                router.push(ROUTES.ADMIN.DASHBOARD);
            } else if (role === 'RECRUITER') {
                router.push(ROUTES.EMPLOYER.DASHBOARD);
            } else {
                // Candidate goes to homepage
                router.push(ROUTES.HOME);
            }
        },
    });

    // Register mutation
    const registerMutation = useMutation({
        mutationFn: authApi.register,
        onSuccess: (response) => {
            const { access_token, refresh_token, userId, email, fullName, avatarUrl, role, emailVerified } = response.data;
            setAuth(
                { id: userId, email, fullName, avatarUrl, role, emailVerified },
                access_token,
                refresh_token
            );
            queryClient.invalidateQueries({ queryKey: ['auth'] });

            // Redirect based on role
            if (role === 'ADMIN') {
                router.push(ROUTES.ADMIN.DASHBOARD);
            } else if (role === 'RECRUITER') {
                router.push(ROUTES.EMPLOYER.DASHBOARD);
            } else {
                // Candidate goes to homepage
                router.push(ROUTES.HOME);
            }
        },
    });

    // Logout mutation
    const logoutMutation = useMutation({
        mutationFn: async () => {
            const refreshToken = tokenStorage.getRefreshToken();
            if (refreshToken) {
                await authApi.logout({ refreshToken });
            }
        },
        onSuccess: () => {
            storeLogout();
            queryClient.clear();
            router.push(ROUTES.HOME);
        },
        onError: () => {
            // Even if API fails, clear local state
            storeLogout();
            queryClient.clear();
            router.push(ROUTES.LOGIN);
        },
    });

    const login = (data: LoginRequest) => loginMutation.mutate(data);
    const register = (data: RegisterRequest) => registerMutation.mutate(data);
    const logout = () => logoutMutation.mutate();

    // Refresh user info from API
    const refreshUser = async () => {
        try {
            const response = await usersApi.getMyInfo();
            const userData = response.data.data;
            if (userData) {
                setUser({
                    id: userData.id,
                    email: userData.email,
                    fullName: userData.fullName,
                    avatarUrl: userData.avatarUrl,
                    role: userData.role,
                    emailVerified: userData.emailVerified,
                });
            }
        } catch (error) {
            console.error('Failed to refresh user:', error);
        }
    };

    return {
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        loginError: loginMutation.error,
        registerError: registerMutation.error,
        isLoggingIn: loginMutation.isPending,
        isRegistering: registerMutation.isPending,
        isLoggingOut: logoutMutation.isPending,
    };
}

