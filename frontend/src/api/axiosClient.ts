import axios from "axios";

const axiosClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

axiosClient.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

//Response Interception: Auto-logout on 401 Unauthorized
axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status == 401) {
            const isAuthEndpoint = error.config?.url?.includes("/auth/login");
            if (!isAuthEndpoint) {
                localStorage.removeItem("token");
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export default axiosClient;