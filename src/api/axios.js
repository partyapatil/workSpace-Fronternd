import axios from "axios";

const api = axios.create({
baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // sends/receives httpOnly cookies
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

    if (originalRequest.url?.includes("/auth/refresh")) {
      // The refresh call itself failed — no point retrying, session is truly dead.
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
    } catch (refreshError) {
    //   processQueue(refreshError);
    //   window.location.href = "/login";
    //   return Promise.reject(refreshError);
        console.log("Refresh failed:", refreshError.response?.data);

    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
