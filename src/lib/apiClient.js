import axios from "axios";

export const AUTH_TOKEN_KEY = "zetozzusertoken";

const apiClient = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3005",
    contentType: "application/json",
});

apiClient.interceptors.request.use(
    (config) => {
        const token = typeof window !== "undefined"
            ? localStorage.getItem(AUTH_TOKEN_KEY)
            : null;

        if (token) {
            config.headers["Authorization"] = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

apiClient.interceptors.response.use(
    (response) => response,

    (error) => {
        const status = error.response?.status;
        const message = error.response?.data?.message;

        const isTokenExpired =
            status === 401 ||
            status === 403 ||
            message === "Token Expired" ||
            message === "Invalid Token" ||
            message === "jwt expired";

        if (typeof window !== "undefined" && isTokenExpired) {
            // Remove token
            localStorage.removeItem(AUTH_TOKEN_KEY);

            // Notify React to update isLoggedIn state
            window.dispatchEvent(new Event("zetozz-auth-change"));
        }

        return Promise.reject(error);
    }
);
export default apiClient;
