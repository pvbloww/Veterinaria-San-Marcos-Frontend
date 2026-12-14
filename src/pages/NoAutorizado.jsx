import { Link } from 'react-router-dom';
import Alert from 'react-bootstrap/Alert';

function NoAutorizado() {
  return (
    <Alert variant="warning">
      <Alert.Heading>Acceso no autorizado</Alert.Heading>
      <p>Tu rol no tiene permisos para acceder a esta sección.</p>
      <Link to="/">Volver al inicio</Link>
    </Alert>
  );
}

export default NoAutorizado;
