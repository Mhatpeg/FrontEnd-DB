export type TipoCliente = 'normal' | 'premium';

export interface Producto {
  codigo: string;
  nombre: string;
  stock: number;
  precio: number;
}

export interface Cliente {
  codigo: string;
  nombre: string;
  ciudad: string;
  tipo: TipoCliente;
}

export interface Venta {
  clienteId: string;
  fecha: string;
  productos: { productoId: string; cantidad: number }[];
}
