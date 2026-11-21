
import { apiRequest } from "./api";

// Login request data
export interface LoginData {
    email: string;
    password: string;
}

// Registration request data
export interface RegisterData {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    role: "DONOR" | "RECIPIENT";
}

// User information
export interface AuthUser {
    id: string;
    fullName: string;
    email: string;
    phone?: string;
    role: "DONOR" | "RECIPIENT" | "ADMIN";
}

// Login response
export interface AuthResponse {
    success: boolean;
    message: string;
    data: {
        token: string;
        user: AuthUser;
    };
}

// Login API
export const loginUser = async (
    credentials: LoginData
): Promise<AuthResponse> => {
    return await apiRequest("/auth/login", {
        method: "POST",
        body: credentials,
    });
};

// Registration API
export const registerUser = async (
    userData: RegisterData
) => {
    return await apiRequest("/auth/register", {
        method: "POST",
        body: userData,
    });
};
