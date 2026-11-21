
export const API_BASE_URL =
  "https://foodshare-backend-u4u1.onrender.com/api";

type ApiOptions = {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
    token?: string;
};

export const apiRequest = async (
    endpoint: string,
    options: ApiOptions = {}
) => {
    const {
        method = "GET",
        body,
        token,
    } = options;

    const headers: Record<string, string> = {
        Accept: "application/json",
    };

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method,
        headers,
        ...(body !== undefined && {
            body: JSON.stringify(body),
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
};
