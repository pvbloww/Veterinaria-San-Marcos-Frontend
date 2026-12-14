import axios from 'axios';
import { leerSesion, guardarSesion, borrarSesion } from './sesionStorage';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// Instancia de Axios que usan todos los servicios
const api = axios.create({ baseURL: API_URL });

export function detalleErrorApi(error) {
  const datos = error?.response?.data;
  return [datos?.detail, datos?.message]
    .find((texto) => typeof texto === 'string' && texto.trim())?.trim();
}

// 1) Antes de cada petición: agrega el token de acceso en la cabecera Authorization
api.interceptors.request.use((config) => {
  const sesion = leerSesion();
  if (sesion?.accessToken && !config.url?.startsWith('/api/v1/auth/')) {
    config.headers.Authorization = `Bearer ${sesion.accessToken}`;
  }
  return config;
});

// Si varias peticiones fallan a la vez, todas esperan la MISMA renovación
let renovacionEnCurso = null;

function renovarTokens() {
  if (!renovacionEnCurso) {
    const sesion = leerSesion();
    renovacionEnCurso = axios
      .post(`${API_URL}/api/v1/auth/refresh`, { refreshToken: sesion?.refreshToken })
      .then((respuesta) => {
        if (leerSesion()?.refreshToken !== sesion.refreshToken) {
          throw new Error('La sesión cambió durante la renovación.');
        }
        guardarSesion({ ...sesion, ...respuesta.data });
        return respuesta.data.accessToken;
      })
      .finally(() => {
        renovacionEnCurso = null;
      });
  }
  return renovacionEnCurso;
}

// 2) Si el backend responde 401 (token expirado), renueva el token y repite la petición una vez
api.interceptors.response.use(
  (respuesta) => respuesta,
  async (error) => {
    const original = error.config;
    const esAuth = original?.url?.includes('/api/v1/auth/');
    if (error.response?.status === 401 && !original._reintento && !esAuth && leerSesion()) {
      const anterior = leerSesion();
      original._reintento = true;
      try {
        const nuevoToken = await renovarTokens();
        original.headers.Authorization = `Bearer ${nuevoToken}`;
        return api(original);
      } catch (errorRenovacion) {
        // El refresh token también expiró o fue revocado: se cierra la sesión
        if (leerSesion()?.refreshToken === anterior.refreshToken) {
          borrarSesion();
          window.dispatchEvent(new Event('sesion-expirada'));
        }
        return Promise.reject(errorRenovacion);
      }
    }
    return Promise.reject(error);
  },
);

export default api;
