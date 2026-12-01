import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthService, mensajeAuth } from '../../Services/Auth.services';

export default function Login() {
  const [correo, setCorreo] = useState('');
  const [contrasenia, setContrasenia] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  async function ingresar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enviando) return;
    setError('');
    setEnviando(true);
    try {
      await AuthService.login({ correo: correo.trim(), contrasenia });
      navigate('/Dashboard', { replace: true });
    } catch (error) {
      setError(mensajeAuth(error));
    } finally {
      setEnviando(false);
    }
  }

  return <div className="auth-wrap">
    <form className="auth-box" onSubmit={ingresar}>
      <h1>Tienda Ozzo</h1>
      <p>Ingresa con tu cuenta de trabajador</p>
      <label htmlFor="correo">Correo</label>
      <input id="correo" type="email" required autoComplete="username" value={correo} onChange={e => setCorreo(e.target.value)} />
      <label htmlFor="clave">Contraseña</label>
      <input id="clave" type="password" required autoComplete="current-password" value={contrasenia} onChange={e => setContrasenia(e.target.value)} />
      {error && <div role="alert" className="result error">{error}</div>}
      <button className="btn-primary" disabled={enviando}>Iniciar sesión</button>
      <div className="auth-link">¿No tienes cuenta? <Link to="/Register">Regístrate</Link></div>
    </form>
  </div>;
}
