import axios from 'axios';
import toast from 'react-hot-toast';

const axiosClient = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000
});

// ✅ Attach token to every request
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Handle 401 errors cleanly
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      toast.error('Session expired. Please log in again.');
      localStorage.clear();
      window.location.href = '/login';
      return Promise.reject(error);
    }

    const message =
      error.response?.data?.error ||
      error.message ||
      'An error occurred';

    toast.error(message);
    return Promise.reject(error);
  }
);

export default axiosClient;
