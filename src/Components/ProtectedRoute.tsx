import { Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import Cookies from 'js-cookie';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  try {
    const { exp } = jwtDecode(Cookies.get('token') ?? '');
    if (exp && exp * 1000 > Date.now()) return <>{children}</>;
  } catch {
    // La cookie puede estar ausente o contener una sesión anterior.
  }
  return <Navigate to="/" replace />;
}
