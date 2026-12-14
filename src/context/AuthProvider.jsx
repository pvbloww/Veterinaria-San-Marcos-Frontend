import { useState, useEffect } from 'react';
import { AuthContext } from './AuthContext';
import AuthService from '../services/authService';
import { leerSesion, guardarSesion, borrarSesion } from '../services/sesionStorage';

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(null);
  const [validando, setValidando] = useState(() => Boolean(leerSesion()));

  useEffect(() => {
    if (!leerSesion()) return;
    let vigente = true;
    AuthService.validar()
      .then(({ data }) => {
        if (vigente) setSesion(data);
      })
      .catch(() => {
        if (vigente) borrarSesion();
      })
      .finally(() => {
        if (vigente) setValidando(false);
      });
    return () => { vigente = false; };
  }, []);

  // Si la renovación del token falla (api.js), se cierra la sesión en toda la aplicación
  useEffect(() => {
    const alExpirar = () => setSesion(null);
    window.addEventListener('sesion-expirada', alExpirar);
    return () => window.removeEventListener('sesion-expirada', alExpirar);
  }, []);

  const login = async (username, password) => {
    const respuesta = await AuthService.login(username, password);
    guardarSesion(respuesta.data);
    setSesion(respuesta.data);
  };

  const logout = async () => {
    const refreshToken = leerSesion()?.refreshToken;
    try {
      if (refreshToken) await AuthService.logout(refreshToken);
    } finally {
      borrarSesion();
      setSesion(null);
    }
  };

  if (validando) return <p role="status">Validando sesión…</p>;

  const valor = {
    usuario: sesion ? { username: sesion.username, rol: sesion.rol } : null,
    estaAutenticado: !!sesion,
    esAdmin: sesion?.rol === 'ADMIN',
    login,
    logout,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
