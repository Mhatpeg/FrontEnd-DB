export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  ENDPOINTS: {
    AUTH: {
      LOGIN: 'trabajador/iniciarSesion',
      REGISTER: 'trabajador/registrarTrabajador',
    },
    PRODUCTOS: '/productos',
    CLIENTES: '/clientes',
    VENTAS: '/ventas',
  },
};
