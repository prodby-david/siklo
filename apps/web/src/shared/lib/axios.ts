import axios from "axios";
import { url } from "@/shared/config/url";
import { isProtectedRoutePath } from "@/shared/utils/isProtectedRoutePath";

export const api = axios.create({
  baseURL: url.api,
  timeout: 30000,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url ?? "";
    const isPasswordVerification = requestUrl.includes("/users/me/password");
    const isProtectedRoute =
      typeof window !== "undefined" &&
      isProtectedRoutePath(window.location.pathname);

    if (
      error.response?.status === 401 &&
      isProtectedRoute &&
      !isPasswordVerification
    ) {
      window.location.replace("/signin");
    }

    return Promise.reject(error);
  },
);
