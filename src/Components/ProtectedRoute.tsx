import { Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import Cookies from 'js-cookie';

function sesionVigente(): boolean {
  try {
    const { exp } = jwtDecode(Cookies.get('token') ?? '');
    return Boolean(exp) && (exp as number) * 1000 > new Date().getTime();
  } catch {
    // La cookie puede estar ausente o contener una sesión anterior.
    return false;
  }
}

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  return sesionVigente() ? <>{children}</> : <Navigate to="/" replace />;
}
