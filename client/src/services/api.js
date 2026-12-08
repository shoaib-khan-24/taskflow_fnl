import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(config => {
  if (['post', 'patch', 'put', 'delete'].includes(config.method) && config.data == null) config.data = {};
  return config;
});
export default api;