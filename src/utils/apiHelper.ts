import axios from "axios";
import { storage, setSession } from "./jwt";

const API_URL =
  import.meta.env.VITE_API_URL ||
  // "http://31.97.237.210/krushimall-api/api";
  "http://localhost:5001/api";
// "http://192.168.1.8:5001/api";
const api = axios.create({
  baseURL: API_URL,
  headers: {
    Accept: "application/json",
  },
});

// Automatically attach token
api.interceptors.request.use((config) => {
  const token = storage.getItem("authToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Logout
const Logout = () => {
  setSession(null);

  window.dispatchEvent(new Event("force-logout"));

  window.location.href = "/krushimall-admin/login";
};

// Login endpoints par 401/403 ka matlab "galat password" hai, session expire nahi
const AUTH_ENDPOINTS = [
  "/auth/login",
  "/branch/login",
  "/employees/login",
  "/vendor-admin/login",
  "/franchise/login",
];

const isAuthEndpoint = (url?: string) =>
  !!url && AUTH_ENDPOINTS.some((e) => url.includes(e));

// 401 / 403 handling
api.interceptors.response.use(
  (response) => {
    if (
      (response.data?.status === 401 || response.data?.status === 403) &&
      !isAuthEndpoint(response.config?.url)
    ) {
      Logout();
    }

    return response;
  },
  (error) => {
    if (
      (error.response?.status === 401 || error.response?.status === 403) &&
      !isAuthEndpoint(error.config?.url)
    ) {
      Logout();
    }

    return Promise.reject(error);
  },
);

// Base URL without /api
export const getBaseUrl = () => {
  return API_URL.replace(/\/api\/?$/, "");
};

const apiHelper = {
  // Image URL helper
  getImageUrl: (imagePath: string | null | undefined): string => {
    if (!imagePath || typeof imagePath !== "string") return "";

    // Full URL, base64 ya local preview
    if (
      imagePath.startsWith("http") ||
      imagePath.startsWith("data:") ||
      imagePath.startsWith("blob:")
    ) {
      return imagePath;
    }

    // Windows backslash fix: uploads\abc.jpg -> uploads/abc.jpg
    const path = imagePath.replace(/\\/g, "/");

    // Leading slash
    if (path.startsWith("/")) {
      return `${getBaseUrl()}${path}`;
    }

    // Already "uploads/..." se shuru hai (double uploads na bane)
    if (path.startsWith("uploads/")) {
      return `${getBaseUrl()}/${path}`;
    }

    // Filename only
    return `${getBaseUrl()}/uploads/${path}`;
  },

  // GET
  get: async (url: string, params?: Record<string, any>) => {
    const response = await api.get(url, { params });
    return response.data;
  },

  // GET Blob
  getBlob: async (url: string, params?: Record<string, any>) => {
    const response = await api.get(url, {
      params,
      responseType: "blob",
    });

    return response.data;
  },

  // POST
  post: async (url: string, data?: Record<string, any>) => {
    const response = await api.post(url, data);
    return response.data;
  },

  // PUT
  put: async (url: string, data: any, config?: any) => {
    const response = await api.put(url, data, config);
    return response.data;
  },

  // PATCH
  patch: async (url: string, data?: Record<string, any>) => {
    const response = await api.patch(url, data);
    return response.data;
  },

  // DELETE
  delete: async (url: string) => {
    const response = await api.delete(url);
    return response.data;
  },

  // Upload
  upload: async (url: string, formData: FormData) => {
    const response = await api.post(url, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  },
};

export default apiHelper;
