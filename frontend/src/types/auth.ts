// Auth Types - Matching Backend DTOs exactly
export type UserRole = 'CANDIDATE' | 'RECRUITER' | 'ADMIN';

// Login Request
export interface LoginRequest {
    email: string;
    password: string;
}

// Register Request
export interface RegisterRequest {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role: 'CANDIDATE' | 'RECRUITER';
}

// Login Response (matches backend LoginResponse.java)
export interface LoginResponse {
    access_token: string;
    refresh_token: string;
    userId: string;
    email: string;
    fullName: string;
    avatarUrl?: string;
    role: UserRole;
    emailVerified: boolean;
}

// Token Response (for refresh)
export interface TokenResponse {
    access_token: string;
    refresh_token: string;
}

// Refresh Token Request
export interface RefreshTokenRequest {
    refreshToken: string;
}

// User from login response
export interface User {
    id: string;
    email: string;
    fullName: string;
    avatarUrl?: string;
    role: UserRole;
    emailVerified: boolean;
}

// API Response wrapper
export interface ApiResponse<T> {
    code: number;
    message: string;
    data: T;
}
