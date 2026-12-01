import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthService, mensajeAuth } from '../../Services/Auth.services';

export default function Register() {
  const [resultado, setResultado] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function registrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enviando) return;
    const form = event.currentTarget;
    const datos = new FormData(form);
    const campo = (nombre: string) => String(datos.get(nombre) ?? '');
    setResultado('');
    setError('');
    setEnviando(true);
    try {
      await AuthService.register({
        nombre: campo('nombre').trim(), correo: campo('correo').trim(), contrasenia: campo('contrasenia'),
        rut: campo('rut').trim(), sueldo: Number(campo('sueldo')), bono: Number(campo('bono'))
      });
      form.reset();
      setResultado('Trabajador registrado exitosamente.');
    } catch (error) {
      setError(mensajeAuth(error));
    } finally {
      setEnviando(false);
    }
  }

  return <div className="auth-wrap">
    <form className="auth-box" onSubmit={registrar}>
      <h1>Registro en Tienda Ozzo</h1>
      <p>Crear cuenta de trabajador</p>
      <label htmlFor="nombre">Nombre</label>
      <input id="nombre" name="nombre" maxLength={100} required />
      <label htmlFor="correo">Correo</label>
      <input id="correo" name="correo" type="email" autoComplete="username" maxLength={254} required />
      <label htmlFor="contrasenia">Contraseña</label>
      <input id="contrasenia" name="contrasenia" type="password" autoComplete="new-password" required />
      <label htmlFor="rut">RUT</label>
      <input id="rut" name="rut" maxLength={20} required />
      <label htmlFor="sueldo">Sueldo</label>
      <input id="sueldo" name="sueldo" type="number" min="0" step="0.01" required />
      <label htmlFor="bono">Bono</label>
      <input id="bono" name="bono" type="number" min="0" step="0.01" defaultValue="0" required />
      {error && <div role="alert" className="result error">{error}</div>}
      {resultado && <div role="status" className="result">{resultado}</div>}
      <button className="btn-primary" disabled={enviando}>Registrar</button>
      <div className="auth-link">¿Ya tienes cuenta? <Link to="/">Inicia sesión</Link></div>
    </form>
  </div>;
}
