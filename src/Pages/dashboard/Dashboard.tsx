import { useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Cookies from 'js-cookie';
import type { ApiResponse } from '../../Interfaces/Auth/Auth.Interfaces';
import { tienda } from '../../Services/Tienda.services';

function texto(datos: FormData, campo: string): string {
  const valor = datos.get(campo);
  if (typeof valor !== 'string' || !valor.trim()) throw new Error('Completa los campos obligatorios.');
  return valor.trim();
}

function numero(datos: FormData, campo: string, minimo: number, entero = true) {
  const valor = Number(texto(datos, campo));
  if (!Number.isFinite(valor) || valor < minimo || (entero && !Number.isSafeInteger(valor))) {
    throw new Error('Revisa los valores numéricos ingresados.');
  }
  return valor;
}

function Campo({ nombre, etiqueta, tipo = 'text', minimo, paso, maximo }: {
  nombre: string; etiqueta: string; tipo?: 'text' | 'number' | 'date';
  minimo?: number; paso?: number; maximo?: number;
}) {
  return <label className="field">{etiqueta}
    <input name={nombre} type={tipo} required min={minimo} step={paso} max={tipo === 'number' ? maximo : undefined}
      maxLength={tipo === 'text' ? maximo : undefined} pattern={tipo === 'text' ? '.*\\S.*' : undefined} />
  </label>;
}

function Codigo({ cliente = false, nombre = 'codigo' }: { cliente?: boolean; nombre?: string }) {
  return <Campo nombre={nombre} etiqueta={cliente ? 'Código de cliente' : 'Código de producto'} maximo={64} />;
}

function LineasVenta() {
  const [filas, setFilas] = useState([0]);
  const siguiente = useRef(1);
  return <>
    {filas.map((fila, indice) => <fieldset className="linea-venta" key={fila}>
      <legend>Producto {indice + 1}</legend>
      <Codigo nombre={'producto-' + fila} />
      <Campo nombre={'cantidad-' + fila} etiqueta="Cantidad" tipo="number" minimo={1} paso={1} />
      {filas.length > 1 && <button className="btn-sm" type="button"
        onClick={() => setFilas(filas.filter(id => id !== fila))}>Quitar</button>}
    </fieldset>)}
    <button type="button" className="btn-sm" onClick={() => {
      const id = siguiente.current++;
      setFilas(actuales => [...actuales, id]);
    }}>Agregar otro producto</button>
  </>;
}

type Solicitud = Promise<{ data: ApiResponse }>;
interface Operacion {
  titulo: string;
  boton: string;
  campos?: ReactNode;
  enviar: (datos: FormData) => Solicitud;
}

const fecha = <Campo nombre="fecha" tipo="date" etiqueta="Fecha de venta" />;
const precio = <Campo nombre="precio" tipo="number" etiqueta="Precio" minimo={0} paso={0.01} />;
const nombre = <Campo nombre="nombre" etiqueta="Nombre" maximo={100} />;

const operaciones: Operacion[] = [
  {
    titulo: 'Registrar producto', boton: 'Registrar producto',
    campos: <><Codigo />{nombre}<Campo nombre="stock" etiqueta="Stock inicial" tipo="number" minimo={0} paso={1} />{precio}</>,
    enviar: d => tienda.registrarProducto({
      codigo: texto(d, 'codigo'), nombre: texto(d, 'nombre'), stock: numero(d, 'stock', 0), precio: numero(d, 'precio', 0, false),
    }),
  },
  {
    titulo: 'Registrar cliente', boton: 'Registrar cliente',
    campos: <><Codigo cliente />{nombre}<Campo nombre="ciudad" etiqueta="Ciudad" maximo={100} />
      <label className="field">Tipo de cliente<select name="tipo"><option value="normal">Normal</option>
        <option value="premium">Premium</option></select></label></>,
    enviar: d => tienda.registrarCliente({
      codigo: texto(d, 'codigo'), nombre: texto(d, 'nombre'), ciudad: texto(d, 'ciudad'),
      tipo: texto(d, 'tipo') === 'premium' ? 'premium' : 'normal',
    }),
  },
  { titulo: 'Deshabilitar producto', boton: 'Deshabilitar', campos: <Codigo />,
    enviar: d => tienda.deshabilitarProducto(texto(d, 'codigo')) },
  { titulo: 'Actualizar precio', boton: 'Actualizar precio', campos: <><Codigo />{precio}</>,
    enviar: d => tienda.actualizarPrecio(texto(d, 'codigo'), numero(d, 'precio', 0, false)) },
  { titulo: 'Desactivar cliente', boton: 'Desactivar', campos: <Codigo cliente />,
    enviar: d => tienda.desactivarCliente(texto(d, 'codigo')) },
  { titulo: 'Actualizar estado de cliente', boton: 'Guardar estado',
    campos: <><Codigo cliente /><label className="field">Estado<select name="estado">
      <option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></label></>,
    enviar: d => tienda.actualizarEstado(texto(d, 'codigo'), texto(d, 'estado') === 'activo') },
  {
    titulo: 'Registrar venta', boton: 'Registrar venta',
    campos: <><Codigo cliente />{fecha}<LineasVenta /></>,
    enviar: d => {
      const productos = [];
      for (const campo of d.keys()) {
        if (campo.startsWith('producto-')) {
          productos.push({ productoId: texto(d, campo), cantidad: numero(d, 'cantidad-' + campo.slice(9), 1) });
        }
      }
      return tienda.registrarVenta({ clienteId: texto(d, 'codigo'), fecha: texto(d, 'fecha'), productos });
    },
  },
  { titulo: 'Detalle de ventas por cliente y fecha', boton: 'Consultar detalle', campos: <><Codigo cliente />{fecha}</>,
    enviar: d => tienda.detalleVentas(texto(d, 'codigo'), texto(d, 'fecha')) },
  { titulo: 'Clientes normales', boton: 'Listar clientes normales', enviar: () => tienda.listarClientes('normal') },
  { titulo: 'Clientes Premium', boton: 'Listar clientes Premium', enviar: () => tienda.listarClientes('premium') },
  { titulo: 'Todos los clientes', boton: 'Listar clientes', enviar: () => tienda.listarClientes() },
  { titulo: 'Productos disponibles', boton: 'Listar productos', enviar: tienda.listarProductos },
  { titulo: 'Productos vendidos esta semana', boton: 'Consultar productos', enviar: tienda.ventasRecientes },
  { titulo: 'Incrementar stock', boton: 'Incrementar stock',
    campos: <><Codigo /><Campo nombre="cantidad" etiqueta="Unidades a agregar" tipo="number" minimo={1} paso={1} /></>,
    enviar: d => tienda.incrementarStock(texto(d, 'codigo'), numero(d, 'cantidad', 1)) },
  { titulo: 'Cantidad de productos vendidos en el año actual', boton: 'Consultar cantidad', enviar: tienda.cantidadAnual },
];

function Formulario({ operacion }: { operacion: Operacion }) {
  const [resultado, setResultado] = useState<ApiResponse | null>(null);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;
    const datos = new FormData(evento.currentTarget);
    setError('');
    setResultado(null);
    setEnviando(true);
    try {
      const respuesta = await operacion.enviar(datos);
      setResultado(respuesta.data);
    } catch (causa) {
      if (axios.isAxiosError(causa)) setError(causa.response?.data?.message || 'No se pudo completar la solicitud.');
      else setError(causa instanceof Error ? causa.message : 'Error al enviar los datos.');
    } finally {
      setEnviando(false);
    }
  }
  return <form className="card" onSubmit={enviar}>
    {operacion.campos && <div className="form-grid">{operacion.campos}</div>}
    <div className="form-actions"><button type="submit" className="btn-sm" disabled={enviando}>
      {enviando ? 'Enviando…' : operacion.boton}</button></div>
    {error && <div className="result error" role="alert">{error}</div>}
    {resultado && <div className="result" role="status">{resultado.message}
      {resultado.data != null && <pre>{JSON.stringify(resultado.data, null, 2)}</pre>}</div>}
  </form>;
}

export default function Dashboard() {
  const navigate = useNavigate();
  return <div className="layout">
    <aside className="sidebar"><div className="sidebar-logo">Tienda Ozzo</div>
      <nav aria-label="Operaciones">{operaciones.map((op, i) =>
        <a key={op.titulo} href={'#s' + (i + 1)}>{i + 1}. {op.titulo}</a>)}</nav>
      <div className="sidebar-footer"><button className="btn-sm btn-danger" onClick={() => {
        Cookies.remove('token'); navigate('/', { replace: true });
      }}>Cerrar sesión</button></div>
    </aside>
    <main className="main"><h1 className="page-title">Panel de gestión</h1><p className="page-sub">Supermercado Ozzo</p>
      {operaciones.map((op, i) => <section className="section" id={'s' + (i + 1)} key={op.titulo}>
        <h2 className="section-header section-title"><span className="section-num">{i + 1}</span>{op.titulo}</h2>
        <Formulario operacion={op} />
      </section>)}
    </main>
  </div>;
}
