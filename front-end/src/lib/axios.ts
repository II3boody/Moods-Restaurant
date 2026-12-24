import axios from "axios";

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
})

// لغة الصفحة الحالية، عشان الإيميلات توصل بنفس لغة الموقع
api.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
        config.headers["Accept-Language"] = window.location.pathname.split("/")[1] === "en" ? "en" : "ar";
    }
    return config;
});

export default api;