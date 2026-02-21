import axios from "axios";

const backendBaseUrl = process.env.BACKEND_API_URL;

if (!backendBaseUrl) {
  throw new Error("Missing BACKEND_API_URL environment variable");
}

export const serverApi = axios.create({
  baseURL: backendBaseUrl,
  timeout: 15000
});

serverApi.interceptors.request.use((config) => {
  const rawToken = config.headers?.["x-access-token"];

  if (typeof rawToken === "string" && rawToken.length > 0) {
    config.headers.Authorization = `Bearer ${rawToken}`;
  }

  if (config.headers?.["x-access-token"]) {
    delete config.headers["x-access-token"];
  }

  return config;
});
