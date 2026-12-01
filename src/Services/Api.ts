import axios from 'axios';
import Cookies from 'js-cookie';
import { API_CONFIG } from '../Config/API_CONFIG';

const api = axios.create({ baseURL: API_CONFIG.BASE_URL });
const publicRoutes: string[] = [API_CONFIG.ENDPOINTS.AUTH.LOGIN, API_CONFIG.ENDPOINTS.AUTH.REGISTER];

api.interceptors.request.use(config => {
  const token = Cookies.get('token');
  if (token && !publicRoutes.includes(config.url ?? '')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(undefined, error => {
  if (axios.isAxiosError(error) && error.response?.status === 401 &&
      !publicRoutes.includes(error.config?.url ?? '')) {
    Cookies.remove('token');
    window.location.replace('/');
  }
  return Promise.reject(error);
});

export default api;
