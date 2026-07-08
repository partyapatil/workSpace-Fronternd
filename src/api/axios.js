import axios from "axios";

const api = axios.create({
baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",  withCredentials: true, // sends/receives httpOnly cookies
});

let isRefreshing = false;
let queue = [];

function processQueue(error) {
  queue.forEach(({ resolve, reject }) => (error ? reject(error) : resolve()));
  queue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

const skipRefresh = [
  "/auth/login",
  "/auth/signup",
  "/auth/logout",
  "/auth/refresh",
  "/auth/me",
];

if (skipRefresh.some((url) => originalRequest.url?.includes(url))) {
  return Promise.reject(error);
}

    if (isRefreshing) {
      // A refresh is already in flight — wait for it, then retry this request.
      return new Promise((resolve, reject) => {
        queue.push({ resolve, reject });
      }).then(() => api(originalRequest));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      await api.post("/auth/refresh");
      processQueue(null);
      return api(originalRequest);
    }catch (refreshError) {
  processQueue(refreshError);
  return Promise.reject(refreshError);
} finally {
  isRefreshing = false;
}
  }
);

export default api;
