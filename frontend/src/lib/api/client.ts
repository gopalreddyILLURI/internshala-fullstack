import axios from "axios";

export const clientApi = axios.create({
  baseURL: "/api",
  withCredentials: true,
  timeout: 15000
});

clientApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error?.response?.data?.message || "Something went wrong";
    return Promise.reject(new Error(message));
  }
);
