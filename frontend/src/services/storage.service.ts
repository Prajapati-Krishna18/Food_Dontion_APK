
import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "foodshare_auth_token";
const USER_KEY = "foodshare_user";

export const saveAuthData = async (
    token: string,
    user: object
): Promise<void> => {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
};

export const getAuthToken = async (): Promise<string | null> => {
    return await SecureStore.getItemAsync(TOKEN_KEY);
};

export const getStoredUser = async (): Promise<object | null> => {
    const user = await SecureStore.getItemAsync(USER_KEY);

    return user ? JSON.parse(user) : null;
};

export const clearAuthData = async (): Promise<void> => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
};