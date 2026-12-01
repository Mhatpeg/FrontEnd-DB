import axios from 'axios';
import Cookies from 'js-cookie';
import { API_CONFIG } from '../Config/API_CONFIG';
import type { ApiResponse, LoginRequest, RegisterRequest } from '../Interfaces/Auth/Auth.Interfaces';
import api from './Api';

export const AuthService = {
  async login(datos: LoginRequest) {
    const { data } = await api.post<ApiResponse<{ token: string }>>(API_CONFIG.ENDPOINTS.AUTH.LOGIN, datos);
    if (!data.data?.token) throw new Error('El servidor no devolvió la sesión.');
    Cookies.set('token', data.data.token, { sameSite: 'strict', secure: window.location.protocol === 'https:' });
  },
  async register(datos: RegisterRequest) {
    await api.post(API_CONFIG.ENDPOINTS.AUTH.REGISTER, datos);
  }
};

export function mensajeAuth(error: unknown) {
  if (axios.isAxiosError(error)) return error.response?.data?.message ?? 'Error al conectar con el servidor.';
  return error instanceof Error ? error.message : 'No se pudo completar la solicitud.';
}
