import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Protege una ruta: exige sesión iniciada y, opcionalmente, uno de los roles indicados
function ProtectedRoute({ roles, children }) {
  const { usuario } = useAuth();
  const location = useLocation();

  if (!usuario) {
    // Recuerda a dónde quería ir para volver ahí después del login
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/no-autorizado" replace />;
  }
  return children;
}

export default ProtectedRoute;
