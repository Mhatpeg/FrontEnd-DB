export interface LoginRequest {
  correo: string;
  contrasenia: string;
}

export interface RegisterRequest extends LoginRequest {
  nombre: string;
  rut: string;
  sueldo: number;
  bono: number;
}

export interface ApiResponse<T = unknown> {
  status: number;
  message: string;
  data: T | null;
}
