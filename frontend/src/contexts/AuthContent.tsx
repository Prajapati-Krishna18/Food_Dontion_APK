
import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from "react";

import {
    AuthUser,
} from "../services/auth.service";

import {
    getAuthToken,
    getStoredUser,
    saveAuthData,
    clearAuthData,
} from "../services/storage.service";

interface AuthContextType {
    user: AuthUser | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    logout: () => Promise<void>;
    updateAuth: (token: string, user: AuthUser) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Restore authentication when the app opens
    useEffect(() => {
        const restoreAuth = async () => {
            try {
                const storedToken = await getAuthToken();
                const storedUser = await getStoredUser();

                if (storedToken && storedUser) {
                    setToken(storedToken);
                    setUser(storedUser as AuthUser);
                }
            } catch (error) {
                console.error("Failed to restore authentication:", error);
                await clearAuthData();
            } finally {
                setIsLoading(false);
            }
        };

        restoreAuth();
    }, []);

    // Save authentication information
    const updateAuth = async (
        newToken: string,
        newUser: AuthUser
    ) => {
        await saveAuthData(newToken, newUser);

        setToken(newToken);
        setUser(newUser);
    };

    // Logout user
    const logout = async () => {
        await clearAuthData();

        setToken(null);
        setUser(null);
    };

    const value: AuthContextType = {
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        logout,
        updateAuth,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook to access authentication
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}
