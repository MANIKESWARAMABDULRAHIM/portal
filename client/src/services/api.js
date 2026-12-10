import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

export function extractApiError(error, fallback = "An unexpected error occurred.") {
  const status = error?.response?.status;
  if (error?.response?.data && typeof error.response.data === "object") {
    const { message, errors } = error.response.data;
    if (Array.isArray(errors) && errors.length > 0) {
      return errors.map((e) => e.message).join(" ");
    }
    if (message) return message;
  }
  if (status === 502 || status === 504 || error?.code === "ERR_NETWORK") {
    return "Unable to reach the BIT-BREAK API server. Ensure the backend server is running on port 5000.";
  }
  if (error?.message) return error.message;
  return fallback;
}

export default api;
