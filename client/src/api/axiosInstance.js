import axios from "axios";

/**
 * Pre-configured Axios instance for communicating with the MeTube Express API.
 * `withCredentials: true` ensures HTTP-only auth cookies are sent automatically.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
