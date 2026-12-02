import axios from "axios";

const baseURL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:4000" : "")
).replace(/\/+$/, "");

export const api = axios.create({
  baseURL,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";

    if (status === 401 && !url.includes("/login") && !url.includes("/me")) {
      window.dispatchEvent(new Event("admin:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export function apiError(error, fallback = "Something went wrong") {
  return error?.response?.data?.error || error?.message || fallback;
}

export function validationDetails(error) {
  const details = error?.response?.data?.details;
  if (!Array.isArray(details)) return "";
  return details.map((item) => `${item.path}: ${item.message}`).join(", ");
}
