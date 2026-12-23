import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (
      err.response?.status === 401 &&
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/auth")
    ) {
      const returnTo = `${window.location.pathname}${window.location.search}`;
      window.location.href = `/auth/login?returnTo=${encodeURIComponent(returnTo)}`;
    }
    return Promise.reject(err);
  }
);
