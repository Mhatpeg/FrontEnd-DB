import { API_CONFIG } from '../Config/API_CONFIG';
import type { ApiResponse } from '../Interfaces/Auth/Auth.Interfaces';
import type { Cliente, Producto, TipoCliente, Venta } from '../Interfaces/Tienda';
import api from './Api';

const { PRODUCTOS, CLIENTES, VENTAS } = API_CONFIG.ENDPOINTS;

function recurso(base: string, codigo: string) {
  return `${base}/${encodeURIComponent(codigo)}`;
}

export const tienda = {
  registrarProducto: (producto: Producto) => api.post<ApiResponse>(PRODUCTOS, producto),
  registrarCliente: (cliente: Cliente) => api.post<ApiResponse>(CLIENTES, cliente),
  deshabilitarProducto: (codigo: string) => api.delete<ApiResponse>(recurso(PRODUCTOS, codigo)),
  actualizarPrecio: (codigo: string, precio: number) =>
    api.patch<ApiResponse>(recurso(PRODUCTOS, codigo) + '/precio', { precio }),
  desactivarCliente: (codigo: string) => api.delete<ApiResponse>(recurso(CLIENTES, codigo)),
  actualizarEstado: (codigo: string, activo: boolean) =>
    api.patch<ApiResponse>(recurso(CLIENTES, codigo) + '/estado', { activo }),
  registrarVenta: (venta: Venta) => api.post<ApiResponse>(VENTAS, venta),
  detalleVentas: (clienteId: string, fecha: string) =>
    api.get<ApiResponse>(VENTAS + '/detalle', { params: { clienteId, fecha } }),
  listarClientes: (tipo?: TipoCliente) => api.get<ApiResponse>(CLIENTES, { params: { tipo } }),
  listarProductos: () => api.get<ApiResponse>(PRODUCTOS),
  ventasRecientes: () => api.get<ApiResponse>(VENTAS + '/recientes'),
  incrementarStock: (codigo: string, cantidad: number) =>
    api.patch<ApiResponse>(recurso(PRODUCTOS, codigo) + '/stock', { cantidad }),
  cantidadAnual: () => api.get<ApiResponse>(VENTAS + '/cantidad-anual'),
};
