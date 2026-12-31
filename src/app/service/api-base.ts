import axios, { type AxiosRequestConfig } from "axios";
import { useFireBaseStore } from "@/store/useFireBaseStore";

// localhost reaches the dev machine through `adb reverse` (npm run dev:phone).
const BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

client.interceptors.request.use((config) => {
  const { accessToken } = useFireBaseStore.getState();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

client.interceptors.response.use(undefined, async (error) => {
  const status = error.response?.status;
  const url = `${error.config?.method?.toUpperCase()} ${error.config?.url}`;
  console.log(
    `API error: ${url} -> ${status ?? error.message}`,
    error.response?.data ?? ""
  );

  // The backend rejected our token (expired, or the user was blocked).
  if (status === 401 && useFireBaseStore.getState().accessToken) {
    await useFireBaseStore.getState().clearSession();
  }
  throw error;
});

// Every method resolves to the response body, not the Axios response.
export const api = {
  get: async <T = any>(url: string, config?: AxiosRequestConfig) =>
    (await client.get<T>(url, config)).data,
  post: async <T = any>(
    url: string,
    body?: unknown,
    config?: AxiosRequestConfig
  ) => (await client.post<T>(url, body, config)).data,
  patch: async <T = any>(
    url: string,
    body?: unknown,
    config?: AxiosRequestConfig
  ) => (await client.patch<T>(url, body, config)).data,
};
