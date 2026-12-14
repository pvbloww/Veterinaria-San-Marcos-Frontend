// Guarda la sesión (tokens, usuario y rol) en localStorage para que sobreviva a la recarga de página
const CLAVE = 'vsm-sesion';

export function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE));
  } catch {
    return null;
  }
}

export function guardarSesion(sesion) {
  localStorage.setItem(CLAVE, JSON.stringify(sesion));
}

export function borrarSesion() {
  localStorage.removeItem(CLAVE);
}
